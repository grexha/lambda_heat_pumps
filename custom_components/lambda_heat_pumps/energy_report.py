"""The house's energy meters for the cockpit's solar and grid analysis.

The user picks them in the options; the card asks for them through a websocket
command and reads their long-term statistics itself. Nothing here is written to
the controller: this is only about what to display, unlike the solar surplus
option.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .const import (
    CONF_ENERGY_REPORT,
    CONF_GRID_EXPORT_METERS,
    CONF_GRID_IMPORT_METERS,
    CONF_PV_YIELD_METERS,
    CONF_SEPARATE_GRID_METER,
    DOMAIN,
)

METER_OPTIONS = (CONF_PV_YIELD_METERS, CONF_GRID_IMPORT_METERS, CONF_GRID_EXPORT_METERS)

_REGISTERED = f"{DOMAIN}_energy_report_registered"


async def async_suggest_meters(hass: HomeAssistant) -> dict[str, list[str]]:
    """The meters Home Assistant's energy dashboard is set up with, by option."""
    meters: dict[str, list[str]] = {key: [] for key in METER_OPTIONS}
    if "energy" not in hass.config.components:
        return meters
    from homeassistant.components.energy.data import async_get_manager  # noqa: PLC0415

    def add(key: str, statistic_id: str | None) -> None:
        if statistic_id and statistic_id not in meters[key]:
            meters[key].append(statistic_id)

    preferences = (await async_get_manager(hass)).data or {}
    for source in preferences.get("energy_sources", []):
        if source["type"] == "solar":
            add(CONF_PV_YIELD_METERS, source.get("stat_energy_from"))
        elif source["type"] == "grid":
            # One connection per source, or (older) lists of flows within one.
            for flow in (source, *source.get("flow_from", [])):
                add(CONF_GRID_IMPORT_METERS, flow.get("stat_energy_from"))
            for flow in (source, *source.get("flow_to", [])):
                add(CONF_GRID_EXPORT_METERS, flow.get("stat_energy_to"))
    return meters


async def async_check_meters(
    hass: HomeAssistant, meters: dict[str, list[str]], heat_pump_meters: set[str]
) -> dict[str, str]:
    """What is wrong with the chosen meters, as form errors by option."""
    if "recorder" not in hass.config.components:
        return {"base": "no_recorder"}
    from homeassistant.components.recorder.statistics import (  # noqa: PLC0415
        async_list_statistic_ids,
    )

    errors = {
        key: "meter_required"
        for key in (CONF_PV_YIELD_METERS, CONF_GRID_IMPORT_METERS)
        if not meters.get(key)
    }
    chosen = [meter for key in METER_OPTIONS for meter in meters.get(key, [])]
    known = {
        row["statistic_id"]: row
        for row in await async_list_statistic_ids(hass, set(chosen))
    }
    for key in METER_OPTIONS:
        for meter in meters.get(key, []):
            row = known.get(meter)
            if not row or not row["has_sum"] or row["unit_class"] != "energy":
                errors[key] = "not_an_energy_meter"
            elif meter in heat_pump_meters:
                errors[key] = "heat_pump_meter"
            elif chosen.count(meter) > 1:
                errors[key] = "meter_twice"
    return errors


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/energy_report", vol.Required("entity_id"): str}
)
@callback
def _ws_get(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The meters set for the controller the given entity belongs to."""
    entity = er.async_get(hass).async_get(msg["entity_id"])
    entry = (
        hass.config_entries.async_get_entry(entity.config_entry_id)
        if entity and entity.platform == DOMAIN and entity.config_entry_id
        else None
    )
    options = entry.options if entry else {}
    if not options.get(CONF_ENERGY_REPORT):
        connection.send_result(msg["id"], {"enabled": False})
        return
    connection.send_result(
        msg["id"],
        {
            "enabled": True,
            "pv": options.get(CONF_PV_YIELD_METERS, []),
            "import": options.get(CONF_GRID_IMPORT_METERS, []),
            "export": options.get(CONF_GRID_EXPORT_METERS, []),
            "separate": options.get(CONF_SEPARATE_GRID_METER, False),
        },
    )


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    """Register the command once, however many controllers are set up."""
    if hass.data.get(_REGISTERED):
        return
    websocket_api.async_register_command(hass, _ws_get)
    hass.data[_REGISTERED] = True
