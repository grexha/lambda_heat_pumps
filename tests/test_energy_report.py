"""The cockpit's solar and grid analysis: choosing the house's meters, and handing
them to the card."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components.energy.data import async_get_manager
from homeassistant.components.recorder.models import StatisticMeanType
from homeassistant.components.recorder.statistics import async_add_external_statistics
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest

from custom_components.lambda_heat_pumps.const import (
    CONF_ENERGY_REPORT,
    CONF_GRID_EXPORT_METERS,
    CONF_GRID_IMPORT_METERS,
    CONF_PV_POWER_SENSOR_ENTITY,
    CONF_PV_SURPLUS,
    CONF_PV_YIELD_METERS,
    CONF_SEPARATE_GRID_METER,
)
from custom_components.lambda_heat_pumps.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.lambda_heat_pumps.energy_report import async_suggest_meters

from .conftest import Controller
from .test_init import setup_entry
from .test_options_flow import _default, _init_input, _start

# The recorder has to be there before Home Assistant is.
pytestmark = pytest.mark.usefixtures("recorder_mock", "enable_custom_integrations")

PV = "sensor.inverter_yield"
IMPORT = "sensor.grid_import"
EXPORT = "sensor.grid_export"
GET = "lambda_heat_pumps/energy_report"


def _meter(hass: HomeAssistant, entity_id: str, **attributes) -> None:
    hass.states.async_set(
        entity_id,
        "100",
        {
            "device_class": "energy",
            "state_class": "total_increasing",
            "unit_of_measurement": "kWh",
        }
        | attributes,
    )


async def _report_step(hass: HomeAssistant, entry, **overrides) -> dict:
    """Go through the options up to the meters."""
    result = await _start(hass, entry)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], _init_input(**{CONF_ENERGY_REPORT: True} | overrides)
    )
    assert result["type"] is FlowResultType.FORM
    return result


def _suggested(result: dict) -> dict:
    return {
        str(key): key.description["suggested_value"]
        for key in result["data_schema"].schema
        if key.description and "suggested_value" in key.description
    }


async def _energy_dashboard(hass: HomeAssistant, sources: list[dict]) -> None:
    assert await async_setup_component(hass, "energy", {})
    (await async_get_manager(hass)).data = {
        "energy_sources": sources,
        "device_consumption": [],
    }


async def test_the_energy_dashboards_meters_are_offered_and_saved(
    hass: HomeAssistant, controller: Controller
) -> None:
    """The form comes filled in; sending it as it is stores the meters."""
    for meter in (PV, IMPORT, EXPORT):
        _meter(hass, meter)
    await _energy_dashboard(
        hass,
        [
            {"type": "solar", "stat_energy_from": PV},
            {"type": "grid", "stat_energy_from": IMPORT, "stat_energy_to": EXPORT},
            {
                "type": "battery",
                "stat_energy_from": "sensor.bat_out",
                "stat_energy_to": "sensor.bat_in",
            },
        ],
    )
    entry = await setup_entry(hass, controller)
    result = await _report_step(hass, entry)
    assert result["step_id"] == "energy_report"
    meters = {
        CONF_PV_YIELD_METERS: [PV],
        CONF_GRID_IMPORT_METERS: [IMPORT],
        CONF_GRID_EXPORT_METERS: [EXPORT],
    }
    assert _suggested(result) == meters

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], meters | {CONF_SEPARATE_GRID_METER: False}
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options[CONF_PV_YIELD_METERS] == [PV]

    # The next time the saved ones are offered, whatever the dashboard says.
    (await async_get_manager(hass)).data["energy_sources"] = []
    result = await _report_step(hass, entry)
    assert _suggested(result)[CONF_GRID_IMPORT_METERS] == [IMPORT]


async def test_both_grid_formats_of_the_energy_dashboard_are_read(
    hass: HomeAssistant,
) -> None:
    """One connection per source, or the older lists of flows; parts may be missing."""
    await _energy_dashboard(
        hass,
        [
            {"type": "solar", "stat_energy_from": PV},
            {"type": "solar", "stat_energy_from": "sensor.balcony"},
            {
                "type": "grid",
                "flow_from": [
                    {"stat_energy_from": "sensor.low"},
                    {"stat_energy_from": "sensor.high"},
                ],
                "flow_to": [{"stat_energy_to": EXPORT}],
            },
            {"type": "grid", "stat_energy_from": IMPORT, "stat_energy_to": None},
            {"type": "gas", "stat_energy_from": "sensor.gas"},
        ],
    )
    assert await async_suggest_meters(hass) == {
        CONF_PV_YIELD_METERS: [PV, "sensor.balcony"],
        CONF_GRID_IMPORT_METERS: ["sensor.low", "sensor.high", IMPORT],
        CONF_GRID_EXPORT_METERS: [EXPORT],
    }


async def test_without_an_energy_dashboard_nothing_is_offered(
    hass: HomeAssistant, controller: Controller
) -> None:
    """Neither without the integration nor with one never set up."""
    entry = await setup_entry(hass, controller)
    assert not any(_suggested(await _report_step(hass, entry)).values())
    assert await async_setup_component(hass, "energy", {})
    assert not any((await async_suggest_meters(hass)).values())


SOLAR = {"type": "solar", "stat_energy_from": PV}
GRID = {"type": "grid", "stat_energy_from": IMPORT, "stat_energy_to": EXPORT}


@pytest.mark.parametrize(
    ("sources", "offered_on"),
    [
        ([SOLAR, GRID], True),
        # Nothing is fed in, or it is not measured: the form does not need it.
        ([SOLAR, GRID | {"stat_energy_to": None}], True),
        ([SOLAR], False),
        ([GRID], False),
        ([], False),
        # Would be refused, so the user is not sent there.
        ([SOLAR | {"stat_energy_from": "sensor.gone"}, GRID], False),
    ],
)
async def test_the_analysis_is_offered_on_with_a_complete_energy_dashboard(
    hass: HomeAssistant,
    controller: Controller,
    sources: list[dict],
    offered_on: bool,
) -> None:
    """Only if the step that follows needs no more than a click."""
    for meter in (PV, IMPORT, EXPORT):
        _meter(hass, meter)
    await _energy_dashboard(hass, sources)
    entry = await setup_entry(hass, controller)

    assert _default(await _start(hass, entry), CONF_ENERGY_REPORT) is offered_on
    # Offering is all: nothing is switched on by itself.
    assert CONF_ENERGY_REPORT not in entry.options


async def test_an_analysis_switched_off_stays_off(
    hass: HomeAssistant, controller: Controller
) -> None:
    """A saved choice counts more than what the energy dashboard has."""
    for meter in (PV, IMPORT, EXPORT):
        _meter(hass, meter)
    await _energy_dashboard(hass, [SOLAR, GRID])
    entry = await setup_entry(hass, controller, options={CONF_ENERGY_REPORT: False})

    assert _default(await _start(hass, entry), CONF_ENERGY_REPORT) is False


async def test_without_an_energy_dashboard_the_analysis_is_offered_off(
    hass: HomeAssistant, controller: Controller
) -> None:
    entry = await setup_entry(hass, controller)

    assert _default(await _start(hass, entry), CONF_ENERGY_REPORT) is False


def _choices(result: dict, key: str) -> dict[str, str]:
    """What the form offers for one field, as value: label."""
    for field, selector in result["data_schema"].schema.items():
        if str(field) == key:
            return {o["value"]: o["label"] for o in selector.config["options"]}
    raise AssertionError(key)


def _heat_pump_meter(hass: HomeAssistant) -> None:
    Path(hass.config.path("lambda_wp_config.yaml")).write_text(
        "energy_consumption_sensors:\n  hp1:\n    sensor_entity_id: sensor.shelly\n"
    )


async def _supplier_statistic(hass: HomeAssistant) -> None:
    """A supplier's integration that only imports statistics, no entity."""
    async_add_external_statistics(
        hass,
        {
            "mean_type": StatisticMeanType.NONE,
            "has_sum": True,
            "name": "Supplier",
            "source": "supplier",
            "statistic_id": "supplier:import",
            "unit_class": "energy",
            "unit_of_measurement": "kWh",
        },
        [
            {
                "start": dt_util.utcnow().replace(minute=0, second=0, microsecond=0),
                "sum": 1.0,
            }
        ],
    )
    from homeassistant.components.recorder import get_instance

    await get_instance(hass).async_block_till_done()


async def test_only_energy_meters_are_offered(
    hass: HomeAssistant, controller: Controller
) -> None:
    """Sensors of the device class energy and imported statistics, nothing else."""
    _heat_pump_meter(hass)
    for meter in (PV, IMPORT, "sensor.shelly"):
        _meter(hass, meter)
    _meter(hass, "sensor.wh", unit_of_measurement="Wh", state_class="total")
    _meter(
        hass,
        "sensor.power",
        device_class="power",
        state_class="measurement",
        unit_of_measurement="W",
    )
    _meter(hass, "sensor.water", device_class="water", unit_of_measurement="L")
    _meter(hass, "sensor.no_class", device_class=None)
    _meter(hass, "sensor.not_counting", state_class="measurement")
    await _supplier_statistic(hass)
    entry = await setup_entry(hass, controller)
    result = await _report_step(hass, entry)

    offered = _choices(result, CONF_PV_YIELD_METERS)
    assert offered == _choices(result, CONF_GRID_EXPORT_METERS)
    assert set(offered) == {PV, IMPORT, "sensor.wh", "supplier:import"}
    assert offered["supplier:import"] == "Supplier (supplier:import)"
    assert offered[PV].endswith(f"({PV})")
    # Not the integration's own counters either, although they count energy.
    registry = er.async_get(hass)
    assert any(
        e.platform == "lambda_heat_pumps" and e.original_device_class == "energy"
        for e in registry.entities.values()
    )


@pytest.mark.parametrize(
    ("saved", "meters", "errors"),
    [
        (
            None,
            {},
            {
                CONF_PV_YIELD_METERS: "meter_required",
                CONF_GRID_IMPORT_METERS: "meter_required",
            },
        ),
        (
            None,
            {CONF_PV_YIELD_METERS: [PV], CONF_GRID_IMPORT_METERS: [PV]},
            {
                CONF_PV_YIELD_METERS: "meter_twice",
                CONF_GRID_IMPORT_METERS: "meter_twice",
            },
        ),
        # Saved ones stay in the list even when they no longer qualify, so the
        # form can say what is wrong with them.
        (
            {CONF_PV_YIELD_METERS: ["sensor.gone"], CONF_GRID_IMPORT_METERS: [IMPORT]},
            None,
            {CONF_PV_YIELD_METERS: "not_an_energy_meter"},
        ),
        (
            {CONF_PV_YIELD_METERS: ["sensor.water"], CONF_GRID_IMPORT_METERS: [IMPORT]},
            None,
            {CONF_PV_YIELD_METERS: "not_an_energy_meter"},
        ),
        (
            {CONF_PV_YIELD_METERS: [PV], CONF_GRID_IMPORT_METERS: ["sensor.shelly"]},
            None,
            {CONF_GRID_IMPORT_METERS: "heat_pump_meter"},
        ),
    ],
)
async def test_meters_that_cannot_work_are_refused(
    hass: HomeAssistant,
    controller: Controller,
    saved: dict | None,
    meters: dict | None,
    errors: dict,
) -> None:
    """Each field says what is wrong with it, and the answer stays in the form."""
    _heat_pump_meter(hass)
    for meter in (PV, IMPORT, "sensor.shelly"):
        _meter(hass, meter)
    _meter(hass, "sensor.water", device_class="water", unit_of_measurement="L")
    options = {CONF_ENERGY_REPORT: True} | (saved or {})
    entry = await setup_entry(hass, controller, options=options)
    result = await _report_step(hass, entry)
    meters = saved if meters is None else meters
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], meters | {CONF_SEPARATE_GRID_METER: False}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == errors
    assert {k: v for k, v in _suggested(result).items() if k in meters} == meters


async def test_a_statistic_without_an_entity_and_watt_hours_are_accepted(
    hass: HomeAssistant, controller: Controller
) -> None:
    """Some suppliers' integrations only import statistics."""
    _meter(hass, PV, unit_of_measurement="Wh", state_class="total")
    await _supplier_statistic(hass)
    entry = await setup_entry(hass, controller)
    result = await _report_step(hass, entry)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            CONF_PV_YIELD_METERS: [PV],
            CONF_GRID_IMPORT_METERS: ["supplier:import"],
            CONF_SEPARATE_GRID_METER: False,
        },
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY


async def test_the_meters_come_last_after_the_surplus_sensor(
    hass: HomeAssistant, controller: Controller
) -> None:
    """Both solar features are on: surplus first, then the meters."""
    entry = await setup_entry(hass, controller)
    result = await _report_step(hass, entry, **{CONF_PV_SURPLUS: True})
    assert result["step_id"] == "pv_sensor"
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_PV_POWER_SENSOR_ENTITY: "sensor.pv_surplus"}
    )
    assert result["step_id"] == "energy_report"


async def test_the_card_gets_the_meters_of_its_controller(
    hass: HomeAssistant, controller: Controller, hass_ws_client
) -> None:
    """Asked for with any entity of the controller; off or unknown says so."""
    options = {
        CONF_ENERGY_REPORT: True,
        CONF_PV_YIELD_METERS: [PV],
        CONF_GRID_IMPORT_METERS: [IMPORT],
        CONF_SEPARATE_GRID_METER: True,
    }
    entry = await setup_entry(hass, controller, legacy=True, options=options)
    ws = await hass_ws_client(hass)

    async def ask(number: int, entity_id: str) -> dict:
        await ws.send_json({"id": number, "type": GET, "entity_id": entity_id})
        return (await ws.receive_json())["result"]

    own = "sensor.eu08l_hp1_heating_energy_total"
    assert await ask(1, own) == {
        "enabled": True,
        "pv": [PV],
        "import": [IMPORT],
        "export": [],
        "separate": True,
    }
    assert await ask(2, "sensor.unknown") == {"enabled": False}
    hass.config_entries.async_update_entry(
        entry, options=options | {CONF_ENERGY_REPORT: False}
    )
    assert await ask(3, own) == {"enabled": False}


async def test_the_meters_are_redacted_in_diagnostics(
    hass: HomeAssistant, controller: Controller
) -> None:
    """Their ids name devices and suppliers."""
    entry = await setup_entry(
        hass,
        controller,
        options={CONF_ENERGY_REPORT: True, CONF_GRID_IMPORT_METERS: [IMPORT]},
    )
    diagnostics = await async_get_config_entry_diagnostics(hass, entry)
    assert diagnostics["entry"]["options"][CONF_GRID_IMPORT_METERS] == "**REDACTED**"
    assert IMPORT not in str(diagnostics)
