"""
Safety agent – deterministic validation of a planned mission.
"""
import os
from typing import List
from shapely.geometry import Point, Polygon
from agents.state import SafetyReport, MissionState


def _load_geofence() -> Polygon:
    """Load optional no‑fly zone GeoJSON from env var.
    If not set, return an empty polygon that never triggers.
    """
    # For simplicity we ignore complex GeoJSON parsing – env var could contain a WKT string.
    # In offline mode we just return an empty polygon.
    return Polygon()


def check_geofence(state: MissionState) -> List[str]:
    """Ensure all waypoints lie inside the field polygon (or allowed area)."""
    if not state.plan or not state.params:
        return ["No plan or parameters to validate"]
    field_poly = Polygon(state.params.field.polygon)
    allowed_poly = field_poly.buffer(1e-6)
    errors: List[str] = []
    for wp in state.plan.waypoints:
        pt = Point(wp[0], wp[1])
        if not allowed_poly.covers(pt):
            errors.append(f"Waypoint {wp[:2]} outside field polygon")
    return errors


def check_altitude(state: MissionState) -> List[str]:
    max_alt = float(os.getenv("MAX_ALTITUDE_M", "120"))
    if not state.params:
        return ["Missing parameters"]
    if state.params.altitude > max_alt:
        return [f"Altitude {state.params.altitude} m exceeds max {max_alt} m"]
    return []


def run_safety(state: MissionState) -> MissionState:
    """Run all safety checks and attach a ``SafetyReport`` to the state.
    ``passed`` is True only if every rule returns no errors.
    """
    errors: List[str] = []
    errors.extend(check_geofence(state))
    errors.extend(check_altitude(state))
    # Additional rules (battery, wind, no‑fly zones) can be added similarly.
    report = SafetyReport(passed=not errors, reasons=errors)
    state.safety = report
    return state
