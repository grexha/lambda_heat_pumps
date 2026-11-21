"""Button platform for the Lambda Heat Pumps integration.

A button starts an action on the controller, once: a circulation interval and a
hot-water heat-up right now. The controller takes a 1 as the start request and
keeps nothing on the integration's side, so there is nothing to restore after a
restart. Only the boiler carries them, and a button is only made where the
controller serves the register, so an older firmware gets no button at all.
"""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from modbus_connection import ModbusError

from .coordinator import LambdaConfigEntry, LambdaCoordinator
from .entity import LambdaEntity


@dataclass(frozen=True, kw_only=True)
class LambdaActionDescription(ButtonEntityDescription):
    """A start request, written to a boiler register."""

    # The boiler field the request is written to.
    field: str


ACTIONS: tuple[LambdaActionDescription, ...] = (
    LambdaActionDescription(
        key="circulation_interval_start_button",
        field="circulation_interval_start",
    ),
    LambdaActionDescription(
        key="hot_water_immediate_start_button",
        field="hot_water_immediate_start",
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: LambdaConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Make a button for each start request each boiler's register serves."""
    coordinator = entry.runtime_data
    entities: list[ButtonEntity] = []
    for description in ACTIONS:
        for index in range(1, coordinator.counts["boil"] + 1):
            if coordinator.component("boil", index).serves(description.field):
                entities.append(LambdaActionButton(coordinator, description, index))
    async_add_entities(entities)


class LambdaActionButton(LambdaEntity, ButtonEntity):
    """Starts one action on one boiler when pressed."""

    _entity_domain = "button"

    entity_description: LambdaActionDescription

    def __init__(
        self,
        coordinator: LambdaCoordinator,
        description: LambdaActionDescription,
        index: int,
    ) -> None:
        """Bind the button to one boiler."""
        super().__init__(
            coordinator,
            description.key,
            "boil",
            index,
            component=f"boil{index}",
        )
        self.entity_description = description
        self._attr_translation_key = description.key

    async def async_press(self) -> None:
        """Write the start request, then read the boiler back."""
        try:
            await self.coordinator.component("boil", self._index).write(
                self.entity_description.field, 1
            )
        except ModbusError as err:
            raise HomeAssistantError(
                f"Could not start {self.entity_description.key}: {err}"
            ) from err
        await self.coordinator.async_request_refresh()
