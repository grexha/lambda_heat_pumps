"""Diagnostics for the Lambda Heat Pumps integration.

The download dumps the controller's raw registers — the undecoded words, block by
block, exactly as they come off the wire. That is what makes a diagnostics
download worth having here: a value that reads wrong in Home Assistant can be
checked against the datasheet without a Modbus tool, and a register the
integration does not model yet can be read straight out of the dump.
"""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant
from modbus_connection import ModbusExceptionError

from .const import CONF_HOST, CONF_NAME_PREFIX
from .coordinator import LambdaConfigEntry
from .energy_report import METER_OPTIONS
from .lambda_modbus.ranges import readable_ranges

# What says who or where the user is: the host on their network and the name
# they gave the controller (often a place or a person). Everything else in the
# entry describes the appliance.
TO_REDACT = {CONF_HOST, CONF_NAME_PREFIX}


def _entity_options(options: dict[str, Any]) -> set[str]:
    """The options that hold another entity's id, e.g. a room's thermometer.

    Those ids carry room and device names (``sensor.bedroom_temperature``), so
    they are redacted; whether one is set is still visible.
    """
    return {
        key
        for key in options
        if key.endswith("_entity") or "_entity_" in key or key in METER_OPTIONS
    }


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: LambdaConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    coordinator = entry.runtime_data

    return {
        "entry": {
            "data": async_redact_data(dict(entry.data), TO_REDACT),
            "options": async_redact_data(
                dict(entry.options), _entity_options(entry.options)
            ),
        },
        "detected_modules": coordinator.counts,
        # What the last poll made of the controller, so a module that is not
        # answering can be told from one whose registers read oddly.
        "poll": {
            "updated": sorted(coordinator.updated),
            "failed": {name: str(err) for name, err in coordinator.failed.items()},
        },
        "registers": await _async_read_registers(coordinator),
        # What the integration counts for itself, so a wrong cycle or energy
        # figure can be told apart from a wrong register.
        "totals": {
            index: {
                "cycles": totals.cycles,
                "electrical": totals.electrical,
                "thermal": totals.thermal,
            }
            for index, totals in coordinator.totals.items()
        },
    }


async def _async_read_registers(coordinator) -> dict[str, Any]:
    """The controller's raw holding registers, address -> value.

    Reads the ranges the model polls; a range the controller refuses (a firmware
    that does not serve every register a module could have) is retried one
    register at a time, so the dump shows exactly the registers this controller
    serves rather than stopping at the first it does not.
    """
    registers: dict[int, int] = {}
    for low, high in readable_ranges(coordinator.counts):
        try:
            values = await coordinator.unit.read_holding_registers(low, high - low + 1)
        except ModbusExceptionError:
            await _read_by_register(coordinator, low, high, registers)
        else:
            registers.update(zip(range(low, high + 1), values, strict=True))
    # JSON object keys are strings; keep them numeric-looking and sorted so the
    # dump reads like an address map.
    return {str(address): registers[address] for address in sorted(registers)}


async def _read_by_register(
    coordinator, low: int, high: int, registers: dict[int, int]
) -> None:
    """Read a refused range a register at a time, keeping the served ones."""
    for address in range(low, high + 1):
        try:
            (value,) = await coordinator.unit.read_holding_registers(address, 1)
        except ModbusExceptionError:
            continue  # a register this controller does not serve
        registers[address] = value
