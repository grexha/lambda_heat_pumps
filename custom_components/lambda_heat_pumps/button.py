"""Button platform for the Lambda Heat Pumps integration.

A button starts an action on the controller, once: a circulation interval and a
hot-water heat-up right now. The controller takes a 1 as the start request and
keeps nothing on the integration's side, so there is nothing to restore after a
restart. Only the boiler carries them, and a button is only made where the
controller serves the register, so an older firmware gets no button at all.

A controller that answers for the register but reads a sentinel there (no
register, nothing connected, no request) does not offer the request either: no
button at setup, and an existing one goes unavailable while the sentinel lasts.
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

# Every entity reads from the coordinator's poll, and the Modbus connection
# serializes reads and writes itself, so Home Assistant need not hold entity
# updates or actions back.
PARALLEL_UPDATES = 0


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
            if _offers(coordinator.component("boil", index), description.field):
                entities.append(LambdaActionButton(coordinator, description, index))
    async_add_entities(entities)


def _offers(component, field: str) -> bool:
    """Whether the controller serves the request and reads no sentinel there."""
    return component.serves(field) and getattr(component, field) is not None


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

    @property
    def available(self) -> bool:
        """Unavailable while the controller reads a sentinel for the request."""
        return super().available and _offers(
            self.coordinator.component("boil", self._index), self.entity_description.field
        )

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
