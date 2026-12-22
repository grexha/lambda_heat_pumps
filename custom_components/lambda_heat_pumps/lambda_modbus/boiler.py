"""A domestic hot water boiler (BOIL1-n)."""

from __future__ import annotations

from modbus_connection.model import integer

from .enums import BoilerOperatingState, RelaisState
from .model import NO_REQUEST, SENTINELS, LambdaComponent, enum, gauge


def _start_only(value: int) -> int:
    """A start request: the controller acts on a 1 and nothing else is sent."""
    if value != 1:
        raise ValueError(f"a start request is 1, not {value!r}")
    return 1


class Boiler(LambdaComponent):
    """One boiler. Addresses are relative; the block sits at 2000 + 100n."""

    error_number = integer(0)
    operating_state = enum(1, BoilerOperatingState)
    actual_high_temperature = gauge(2, 0.1, unit="°C")
    actual_low_temperature = gauge(3, 0.1, unit="°C")
    actual_circulation_temperature = gauge(4, 0.1, unit="°C")
    actual_circulation_pump_state = enum(5, RelaisState, signed=True)

    # Ad-hoc requests, not settings: writing 1 starts the action. Only 1 is
    # accepted, so nothing else can be sent by mistake.
    # force_fc16: see heating_circuit.py — Lambda's protocol has no FC06.
    # A firmware that answers for the block without offering the request reads
    # 0x8000 (no register), -3000 (nothing connected) or 0xFFFF (no request)
    # here; those read as None, and the button is not offered or goes
    # unavailable (see button.py).
    circulation_interval_start = integer(
        6, signed=False, writable=_start_only, force_fc16=True, nan=SENTINELS + (NO_REQUEST,)
    )
    hot_water_immediate_start = integer(
        7, signed=False, writable=_start_only, force_fc16=True, nan=SENTINELS + (NO_REQUEST,)
    )

    # force_fc16: see heating_circuit.py — Lambda's protocol has no FC06.
    target_high_temperature = gauge(50, 0.1, writable=True, force_fc16=True, unit="°C")
    # PV operation: how far the setpoint is raised while there is solar
    # surplus (Lambda Modbus documentation V006). Outside the read ranges for
    # now, so it is never probed or read; see PV_OFFSET_FIRMWARE_VERSIONS.
    pv_temperature_increase = gauge(51, 0.1, writable=True, force_fc16=True, unit="K")
