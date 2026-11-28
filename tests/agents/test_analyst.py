import pytest
from agents.graph import run_pipeline
from agents.analyst import aggregate_zones
from agents.state import MissionState

def test_analyst_aggregates_zones(monkeypatch):
    # Ensure a valid plan is generated first
    monkeypatch.setenv("MAX_ALTITUDE_M", "200")
    cmd = 'Survey field with altitude {"field": {"polygon": [[0.0,0.0],[0.0,0.001],[0.001,0.001],[0.001,0.0],[0.0,0.0]]}, "altitude": 50}'
    state = run_pipeline(cmd)
    assert state.safety and state.safety.passed
    # Run analyst aggregation (default 4x4 grid => 16 zones)
    state = aggregate_zones(state, grid_rows=4, grid_cols=4)
    assert len(state.zones) == 16
    # Verify each zone bounds lie within the overall waypoint extents
    lats = [wp[0] for wp in state.plan.waypoints]
    lons = [wp[1] for wp in state.plan.waypoints]
    for zone in state.zones:
        min_lat, max_lat, min_lon, max_lon = zone.cell_bounds
        assert min_lat >= min(lats) and max_lat <= max(lats)
        assert min_lon >= min(lons) and max_lon <= max(lons)
