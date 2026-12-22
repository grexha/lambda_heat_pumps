"""A solar thermal module (SOL1-n)."""

from __future__ import annotations

from modbus_connection.model import integer

from .enums import SolarOperatingState
from .model import LambdaComponent, enum, gauge


class Solar(LambdaComponent):
    """One solar module. Addresses are relative; the block sits at 4000 + 100n."""

    error_number = integer(0)
    operating_state = enum(1, SolarOperatingState)
    collector_temperature = gauge(2, 0.1, unit="°C")
    storage_temperature = gauge(3, 0.1, unit="°C")
    # Register 4 is storage 2's temperature (Lambda's protocol v1.2, 3.6). The
    # key is older than that reading and kept, so entity ids and history stay.
    power_current = gauge(4, 0.1, unit="°C")

    # force_fc16: see heating_circuit.py — Lambda's protocol has no FC06.
    maximum_buffer_temperature = gauge(50, 0.1, writable=True, force_fc16=True, unit="°C")
    buffer_changeover_temperature = gauge(51, 0.1, writable=True, force_fc16=True, unit="°C")
