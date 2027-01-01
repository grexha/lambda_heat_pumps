"""Config flow for the Lambda Heat Pumps integration.

The user is asked how to reach the controller, and nothing else. Which modules it
has is not a question they should have to answer — the controller is probed for
that on every setup.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import (
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
    OptionsFlowWithReload,
)
from homeassistant.const import CONF_HOST, CONF_NAME, CONF_PORT
from homeassistant.core import callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.selector import (
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
)
from homeassistant.helpers.service_info.dhcp import DhcpServiceInfo
from modbus_connection import ModbusError, ModbusTcpParams
from modbus_connection.tmodbus import ModbusConnection

from .const import (
    CONF_COOLING_MODE,
    CONF_ENERGY_REPORT,
    CONF_FIRMWARE_VERSION,
    CONF_GRID_IMPORT_METERS,
    CONF_HEATING_CIRCUIT_MAX_TEMP,
    CONF_HEATING_CIRCUIT_MIN_TEMP,
    CONF_HEATING_CIRCUIT_TEMP_STEP,
    CONF_HOT_WATER_MAX_TEMP,
    CONF_HOT_WATER_MIN_TEMP,
    CONF_INSTALL_DASHBOARD,
    CONF_INT32_REGISTER_ORDER,
    CONF_PERIOD_SENSORS_ENABLED,
    CONF_PV_POWER_SENSOR_ENTITY,
    CONF_PV_SURPLUS,
    CONF_PV_SURPLUS_MODE,
    CONF_ROOM_TEMPERATURE_ENTITY,
    CONF_ROOM_THERMOSTAT_CONTROL,
    CONF_SEPARATE_GRID_METER,
    CONF_SLAVE_ID,
    CONF_UPDATE_INTERVAL,
    CONF_USE_LEGACY_MODBUS_NAMES,
    DEFAULT_HEATING_CIRCUIT_MAX_TEMP,
    DEFAULT_HEATING_CIRCUIT_MIN_TEMP,
    DEFAULT_HEATING_CIRCUIT_TEMP_STEP,
    DEFAULT_HOT_WATER_MAX_TEMP,
    DEFAULT_HOT_WATER_MIN_TEMP,
    DEFAULT_INT32_REGISTER_ORDER,
    DEFAULT_NAME,
    DEFAULT_PORT,
    DEFAULT_PV_SURPLUS_MODE,
    DEFAULT_SLAVE_ID,
    DEFAULT_UPDATE_INTERVAL,
    DOMAIN,
    ENTRY_VERSION,
    FIRMWARE_VERSIONS,
    ISSUE_UNKNOWN_FIRMWARE,
    OPTIONS_DOCS_URL,
    PV_SURPLUS_MODE_OPTIONS,
    REGISTER_ORDER_HIGH_FIRST,
    REGISTER_ORDER_LOW_FIRST,
)

from .energy_report import (
    METER_OPTIONS,
    async_check_meters,
    async_meter_choices,
    async_suggest_meters,
)
from .firmware import default_register_order

# The MAC prefix Lambda controllers are shipped with.
DHCP_MACADDRESS = "0050F4*"

# Register 0 is the general error number: every controller answers it.
_PROBE_REGISTER = 0


def _number(minimum: float, maximum: float, step: float = 1) -> NumberSelector:
    return NumberSelector(
        NumberSelectorConfig(
            min=minimum, max=maximum, step=step, mode=NumberSelectorMode.BOX
        )
    )


def _select(options: list[str]) -> SelectSelector:
    return SelectSelector(
        SelectSelectorConfig(options=options, mode=SelectSelectorMode.DROPDOWN)
    )


CONNECTION_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_NAME, default=DEFAULT_NAME): TextSelector(),
        vol.Required(CONF_HOST): TextSelector(),
        vol.Required(CONF_PORT, default=DEFAULT_PORT): _number(1, 65535),
        vol.Required(CONF_SLAVE_ID, default=DEFAULT_SLAVE_ID): _number(1, 247),
        vol.Required(CONF_FIRMWARE_VERSION, default=FIRMWARE_VERSIONS[0]): _select(
            FIRMWARE_VERSIONS
        ),
    }
)


def _trimmed(user_input: dict[str, Any]) -> dict[str, Any]:
    """What the user typed, without the spaces copying tends to add around it."""
    return {
        key: value.strip() if isinstance(value, str) else value
        for key, value in user_input.items()
    }


async def async_can_connect(data: dict[str, Any]) -> bool:
    """Whether the controller answers where the user says it is."""
    # Building the connection does no I/O; the read below is what reaches out.
    connection = ModbusConnection(
        ModbusTcpParams(host=data[CONF_HOST], port=int(data[CONF_PORT]))
    )
    try:
        unit = connection.for_unit(int(data[CONF_SLAVE_ID]))
        await unit.read_holding_registers(_PROBE_REGISTER, 1)
    except ModbusError:
        return False
    else:
        return True
    finally:
        await connection.close()


class LambdaConfigFlow(ConfigFlow, domain=DOMAIN):
    """Ask the user how to reach the controller."""

    VERSION = ENTRY_VERSION

    def __init__(self) -> None:
        """Start with no discovered host."""
        self._discovered_host: str | None = None

    async def async_step_dhcp(self, discovery_info: DhcpServiceInfo) -> ConfigFlowResult:
        """A controller announced itself on the network."""
        await self.async_set_unique_id(discovery_info.macaddress)
        self._abort_if_unique_id_configured(updates={CONF_HOST: discovery_info.ip})
        # An entry created before discovery set the unique id has no MAC to match
        # on, so fall back to the address — otherwise a controller that is already
        # set up keeps being offered as a new one.
        self._async_abort_entries_match({CONF_HOST: discovery_info.ip})
        self._discovered_host = discovery_info.ip
        return await self.async_step_user()

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the connection."""
        errors: dict[str, str] = {}
        if user_input is not None:
            user_input = _trimmed(user_input)
            data = {
                **user_input,
                CONF_PORT: int(user_input[CONF_PORT]),
                CONF_SLAVE_ID: int(user_input[CONF_SLAVE_ID]),
                # Entries made from here on name their entities the way Home
                # Assistant does; only older ones carry the name prefix.
                CONF_USE_LEGACY_MODBUS_NAMES: False,
            }
            self._async_abort_entries_match(
                {
                    CONF_HOST: data[CONF_HOST],
                    CONF_PORT: data[CONF_PORT],
                    CONF_SLAVE_ID: data[CONF_SLAVE_ID],
                }
            )
            if await async_can_connect(data):
                # A controller set up from here on gets the cockpit; entries
                # made before keep what they have.
                return self.async_create_entry(
                    title=data[CONF_NAME],
                    data=data,
                    options={CONF_INSTALL_DASHBOARD: True},
                )
            errors["base"] = "cannot_connect"

        schema = self.add_suggested_values_to_schema(
            CONNECTION_SCHEMA,
            user_input or ({CONF_HOST: self._discovered_host} if self._discovered_host else {}),
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """The controller moved, or was given a different address."""
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            user_input = _trimmed(user_input)
            data = {
                **entry.data,
                **user_input,
                CONF_PORT: int(user_input[CONF_PORT]),
                CONF_SLAVE_ID: int(user_input[CONF_SLAVE_ID]),
            }
            if await async_can_connect(data):
                # Only what changes is passed on: leaving `options` out keeps
                # the entry's own. (Home Assistant's UNDEFINED sentinel would
                # say the same, but 2026.12 deprecates it and the type that
                # replaces it does not exist before then.)
                updates: dict[str, Any] = {"data_updates": data}
                # A different firmware may lay out its 32-bit counters the other
                # way round, so an order chosen for the old one is dropped and
                # the new firmware's own applies. It can be set again under
                # "Configure".
                if (
                    data[CONF_FIRMWARE_VERSION] != entry.data.get(CONF_FIRMWARE_VERSION)
                    and CONF_INT32_REGISTER_ORDER in entry.options
                ):
                    updates["options"] = {
                        key: value
                        for key, value in entry.options.items()
                        if key != CONF_INT32_REGISTER_ORDER
                    }
                # Choosing a firmware here answers the migration's question
                # about one it did not know.
                ir.async_delete_issue(
                    self.hass, DOMAIN, f"{ISSUE_UNKNOWN_FIRMWARE}_{entry.entry_id}"
                )
                return self.async_update_reload_and_abort(entry, **updates)
            errors["base"] = "cannot_connect"

        schema = self.add_suggested_values_to_schema(
            CONNECTION_SCHEMA, user_input or entry.data
        )
        return self.async_show_form(
            step_id="reconfigure", data_schema=schema, errors=errors
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry) -> OptionsFlow:
        """Get the options flow."""
        return LambdaOptionsFlow()


class LambdaOptionsFlow(OptionsFlowWithReload):
    """Everything about the controller that is a preference, not a fact."""

    def __init__(self) -> None:
        """Collect the options across the steps."""
        self._options: dict[str, Any] = {}

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the setpoint bounds, the features, and the polling."""
        errors: dict[str, str] = {}
        if user_input is not None:
            if user_input[CONF_HOT_WATER_MIN_TEMP] >= user_input[CONF_HOT_WATER_MAX_TEMP]:
                errors[CONF_HOT_WATER_MIN_TEMP] = "min_temp_higher"
            if (
                user_input[CONF_HEATING_CIRCUIT_MIN_TEMP]
                >= user_input[CONF_HEATING_CIRCUIT_MAX_TEMP]
            ):
                errors[CONF_HEATING_CIRCUIT_MIN_TEMP] = "min_temp_higher"
            if not errors:
                self._options = dict(user_input)
                if user_input[CONF_ROOM_THERMOSTAT_CONTROL] or user_input[
                    CONF_COOLING_MODE
                ]:
                    return await self.async_step_room_sensors()
                if user_input[CONF_PV_SURPLUS]:
                    return await self.async_step_pv_sensor()
                return await self._async_report_or_done()

        options = self.config_entry.options
        schema = vol.Schema(
            {
                vol.Required(
                    CONF_ROOM_THERMOSTAT_CONTROL,
                    default=options.get(CONF_ROOM_THERMOSTAT_CONTROL, False),
                ): BooleanSelector(),
                vol.Required(
                    CONF_COOLING_MODE,
                    default=options.get(CONF_COOLING_MODE, False),
                ): BooleanSelector(),
                vol.Required(
                    CONF_PV_SURPLUS, default=options.get(CONF_PV_SURPLUS, False)
                ): BooleanSelector(),
                vol.Required(
                    CONF_PV_SURPLUS_MODE,
                    # 2.x also had "entry", which is written the same way as
                    # "pos" (services.py only tells "neg" apart); a value the
                    # list does not have would leave the form without a valid
                    # default, so it is offered as "pos".
                    default=(
                        mode
                        if (mode := options.get(CONF_PV_SURPLUS_MODE))
                        in PV_SURPLUS_MODE_OPTIONS
                        else DEFAULT_PV_SURPLUS_MODE
                    ),
                ): _select(PV_SURPLUS_MODE_OPTIONS),
                vol.Required(
                    CONF_PERIOD_SENSORS_ENABLED,
                    default=options.get(CONF_PERIOD_SENSORS_ENABLED, False),
                ): BooleanSelector(),
                vol.Required(
                    CONF_INSTALL_DASHBOARD,
                    default=options.get(CONF_INSTALL_DASHBOARD, False),
                ): BooleanSelector(),
                vol.Required(
                    CONF_ENERGY_REPORT,
                    default=options[CONF_ENERGY_REPORT]
                    if CONF_ENERGY_REPORT in options
                    else await self._energy_dashboard_is_enough(),
                ): BooleanSelector(),
                vol.Required(
                    CONF_INT32_REGISTER_ORDER,
                    # Unset means the firmware's own order is in effect, so that
                    # is what the form offers; saving it as is changes nothing.
                    default=options.get(CONF_INT32_REGISTER_ORDER)
                    or default_register_order(
                        self.config_entry.data.get(CONF_FIRMWARE_VERSION)
                    )
                    or DEFAULT_INT32_REGISTER_ORDER,
                ): _select([REGISTER_ORDER_HIGH_FIRST, REGISTER_ORDER_LOW_FIRST]),
                vol.Required(
                    CONF_HOT_WATER_MIN_TEMP,
                    default=options.get(
                        CONF_HOT_WATER_MIN_TEMP, DEFAULT_HOT_WATER_MIN_TEMP
                    ),
                ): _number(25, 65),
                vol.Required(
                    CONF_HOT_WATER_MAX_TEMP,
                    default=options.get(
                        CONF_HOT_WATER_MAX_TEMP, DEFAULT_HOT_WATER_MAX_TEMP
                    ),
                ): _number(25, 65),
                vol.Required(
                    CONF_HEATING_CIRCUIT_MIN_TEMP,
                    default=options.get(
                        CONF_HEATING_CIRCUIT_MIN_TEMP,
                        DEFAULT_HEATING_CIRCUIT_MIN_TEMP,
                    ),
                ): _number(10, 40),
                vol.Required(
                    CONF_HEATING_CIRCUIT_MAX_TEMP,
                    default=options.get(
                        CONF_HEATING_CIRCUIT_MAX_TEMP,
                        DEFAULT_HEATING_CIRCUIT_MAX_TEMP,
                    ),
                ): _number(10, 40),
                vol.Required(
                    CONF_HEATING_CIRCUIT_TEMP_STEP,
                    default=options.get(
                        CONF_HEATING_CIRCUIT_TEMP_STEP,
                        DEFAULT_HEATING_CIRCUIT_TEMP_STEP,
                    ),
                ): _number(0.1, 2.0, step=0.1),
                vol.Required(
                    CONF_UPDATE_INTERVAL,
                    default=options.get(
                        CONF_UPDATE_INTERVAL, DEFAULT_UPDATE_INTERVAL
                    ),
                ): _number(10, 300),
            }
        )
        return self.async_show_form(
            step_id="init",
            data_schema=schema,
            errors=errors,
            description_placeholders={"docs_url": OPTIONS_DOCS_URL},
        )

    async def async_step_room_sensors(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask which entity knows the temperature in each circuit's room."""
        if user_input is not None:
            self._options.update(user_input)
            if self._options[CONF_PV_SURPLUS]:
                return await self.async_step_pv_sensor()
            return await self._async_report_or_done()

        options = self.config_entry.options
        temperature = EntitySelector(
            EntitySelectorConfig(domain="sensor", device_class="temperature")
        )
        schema = vol.Schema(
            {
                vol.Optional(
                    key,
                    description={"suggested_value": options.get(key)},
                ): temperature
                for index in range(1, self._num_heating_circuits() + 1)
                if (key := CONF_ROOM_TEMPERATURE_ENTITY.format(index))
            }
        )
        return self.async_show_form(step_id="room_sensors", data_schema=schema)

    async def async_step_pv_sensor(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask which entity knows how much solar power is going spare."""
        if user_input is not None:
            self._options.update(user_input)
            return await self._async_report_or_done()

        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_PV_POWER_SENSOR_ENTITY,
                    description={
                        "suggested_value": self.config_entry.options.get(
                            CONF_PV_POWER_SENSOR_ENTITY
                        )
                    },
                ): EntitySelector(
                    EntitySelectorConfig(domain="sensor", device_class="power")
                )
            }
        )
        return self.async_show_form(step_id="pv_sensor", data_schema=schema)

    async def _async_report_or_done(self) -> ConfigFlowResult:
        """The last step, if the cockpit's solar and grid analysis is on."""
        if self._options.get(CONF_ENERGY_REPORT):
            return await self.async_step_energy_report()
        return self.async_create_entry(data=self._options)

    async def async_step_energy_report(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for the house's meters, offering the energy dashboard's."""
        errors: dict[str, str] = {}
        if user_input is not None:
            errors = await async_check_meters(
                self.hass, user_input, self._heat_pump_meters()
            )
            if not errors:
                self._options.update(user_input)
                return self.async_create_entry(data=self._options)
            suggested = user_input
        elif CONF_GRID_IMPORT_METERS in self.config_entry.options:
            suggested = self.config_entry.options
        else:
            suggested = await async_suggest_meters(self.hass)

        # Only energy meters to choose from, see async_meter_choices; what is
        # saved or suggested stays in the list so the check can explain it.
        keep = {meter for key in METER_OPTIONS for meter in suggested.get(key) or []}
        meters = SelectSelector(
            SelectSelectorConfig(
                options=await async_meter_choices(self.hass, keep, self._heat_pump_meters()),
                multiple=True,
                mode=SelectSelectorMode.DROPDOWN,
                sort=True,
            )
        )
        schema = vol.Schema(
            {
                # Optional to the form, so that an empty one is answered with an
                # explanation (async_check_meters) instead of a bare "required".
                **{vol.Optional(key): meters for key in METER_OPTIONS},
                vol.Required(CONF_SEPARATE_GRID_METER, default=False): BooleanSelector(),
            }
        )
        return self.async_show_form(
            step_id="energy_report",
            data_schema=self.add_suggested_values_to_schema(schema, suggested),
            errors=errors,
        )

    async def _energy_dashboard_is_enough(self) -> bool:
        """Whether the energy dashboard's meters can be taken over as they are.

        Only then is the analysis offered switched on: its step comes filled in and
        needs no more than a click. Without them it would ask everybody who opens
        the options for meters they may not have.
        """
        suggested = await async_suggest_meters(self.hass)
        return not await async_check_meters(
            self.hass, suggested, self._heat_pump_meters()
        )

    def _heat_pump_meters(self) -> set[str]:
        """The external meters the heat pumps' own energy is counted from."""
        # None while the controller cannot be reached.
        coordinator = getattr(self.config_entry, "runtime_data", None)
        if coordinator is None:
            return set()
        return {
            meter
            for index in range(1, coordinator.counts["hp"] + 1)
            if (meter := coordinator.file_config.meter(index, thermal=False))
        }

    def _num_heating_circuits(self) -> int:
        """How many circuits the controller was found to have."""
        return self.config_entry.runtime_data.counts["hc"]
