"""
Mock drone client implementing the same public API as the real MAVLink client, but without hardware.
"""
from typing import List, Tuple, Callable
import asyncio
import random

class MockDroneClient:
    """A lightweight in‑memory mock of the MAVLink client.
    
    Provides async methods mirroring the real client used by the executor:
        - connect()
        - upload_mission(waypoints)
        - arm()
        - start_mission()
        - get_telemetry(callback)
        - return_to_launch()
    """

    def __init__(self):
        self.waypoints: List[Tuple[float, float, float]] = []
        self.armed = False
        self.mission_started = False
        self.position_index = 0
        self.battery = 100.0
        self._running = False

    async def connect(self) -> None:
        """Pretend to open a connection – succeeds instantly."""
        await asyncio.sleep(0)

    async def upload_mission(self, waypoints: List[Tuple[float, float, float]]) -> None:
        self.waypoints = waypoints
        self.position_index = 0
        await asyncio.sleep(0)

    async def arm(self) -> None:
        self.armed = True
        await asyncio.sleep(0)

    async def start_mission(self) -> None:
        if not self.armed:
            raise RuntimeError("Drone must be armed before starting mission")
        if not self.waypoints:
            raise RuntimeError("No mission uploaded")
        self.mission_started = True
        self._running = True
        await asyncio.sleep(0)

    async def _step(self) -> dict:
        """Advance one waypoint and return a telemetry dict.
        Simulates position, battery drain, mode.
        """
        if not self._running:
            return {}
        wp = self.waypoints[self.position_index]
        lat, lon, alt = wp
        # Simple battery drain
        self.battery = max(0.0, self.battery - random.uniform(0.1, 0.5))
        telemetry = {
            "lat": lat,
            "lon": lon,
            "alt": alt,
            "battery": self.battery,
            "mode": "AUTO" if self.mission_started else "MANUAL",
            "waypoint_index": self.position_index,
        }
        # Move to next waypoint
        self.position_index += 1
        if self.position_index >= len(self.waypoints):
            self._running = False
        return telemetry

    async def get_telemetry(self, callback: Callable[[dict], bool]) -> None:
        """Continuously call ``callback`` with telemetry until it returns ``False``.
        ``callback`` may request abort by returning ``False``.
        """
        while self._running:
            telemetry = await self._step()
            if not telemetry:
                break
            continue_mission = callback(telemetry)
            if continue_mission is False:
                self._running = False
                break
            await asyncio.sleep(0.01)

    async def return_to_launch(self) -> None:
        """Simulate RTL by stopping the mission loop."""
        self._running = False
        self.mission_started = False
        await asyncio.sleep(0)
