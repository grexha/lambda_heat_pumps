"""The boiler's start requests: circulation interval and hot water right now."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .conftest import Controller
from .test_init import setup_entry

CIRCULATION = "boil1_circulation_interval_start_button"
HOT_WATER = "boil1_hot_water_immediate_start_button"


def _buttons(hass: HomeAssistant, entry_id: str) -> dict[str, str]:
    """The integration's buttons, unique id -> entity id."""
    registry = er.async_get(hass)
    return {
        entity.unique_id: entity.entity_id
        for entity in er.async_entries_for_config_entry(registry, entry_id)
        if entity.domain == "button"
    }


async def test_a_press_writes_the_start_request(
    hass: HomeAssistant, controller: Controller
) -> None:
    """Each button writes a 1 to its own register, and nothing to the other."""
    entry = await setup_entry(hass, controller)
    buttons = _buttons(hass, entry.entry_id)
    assert set(buttons) == {CIRCULATION, HOT_WATER}

    await hass.services.async_call(
        "button", "press", {"entity_id": buttons[CIRCULATION]}, blocking=True
    )
    assert controller.registers[2006] == 1
    assert controller.registers.get(2007, 0) == 0

    await hass.services.async_call(
        "button", "press", {"entity_id": buttons[HOT_WATER]}, blocking=True
    )
    assert controller.registers[2007] == 1


async def test_no_button_without_the_registers(
    hass: HomeAssistant, controller: Controller
) -> None:
    """A firmware that does not serve the start requests gets no button."""
    controller.refuse(2006)
    controller.refuse(2007)
    entry = await setup_entry(hass, controller)

    assert _buttons(hass, entry.entry_id) == {}


async def test_only_the_served_request_gets_a_button(
    hass: HomeAssistant, controller: Controller
) -> None:
    """Each register is judged on its own: a missing one costs only its button."""
    controller.refuse(2006)
    entry = await setup_entry(hass, controller)

    assert set(_buttons(hass, entry.entry_id)) == {HOT_WATER}


async def test_a_sentinel_at_setup_means_no_button(
    hass: HomeAssistant, controller: Controller
) -> None:
    """A register that answers with a sentinel does not offer the request."""
    controller.registers[2006] = 0x8000  # no register on this firmware
    controller.registers[2007] = 0
    entry = await setup_entry(hass, controller)

    assert set(_buttons(hass, entry.entry_id)) == {HOT_WATER}


async def test_a_sentinel_later_makes_the_button_unavailable(
    hass: HomeAssistant, controller: Controller
) -> None:
    """The button goes unavailable while the request reads a sentinel, and back."""
    entry = await setup_entry(hass, controller)
    entity_id = _buttons(hass, entry.entry_id)[HOT_WATER]
    coordinator = entry.runtime_data

    controller.registers[2007] = 0xFFFF  # no request
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    assert hass.states.get(entity_id).state == "unavailable"

    controller.registers[2007] = 0
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    assert hass.states.get(entity_id).state != "unavailable"
