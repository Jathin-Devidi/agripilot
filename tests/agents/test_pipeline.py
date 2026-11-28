import json
import os
import pytest
from agents.graph import run_pipeline, approve
from agents.state import MissionState

# Simple square field ~100m side (approx 0.0009 deg)
SQUARE_FIELD = [
    [0.0, 0.0],
    [0.0, 0.0009],
    [0.0009, 0.0009],
    [0.0009, 0.0],
    [0.0, 0.0],
]

def _make_command(altitude: float) -> str:
    payload = json.dumps({"field": {"polygon": SQUARE_FIELD}, "altitude": altitude})
    return f"Survey field with altitude {payload}"

def test_pipeline_passes_when_altitude_ok(monkeypatch):
    # Set high max altitude so plan passes
    monkeypatch.setenv("MAX_ALTITUDE_M", "200")
    cmd = _make_command(50.0)
    state = run_pipeline(cmd)
    assert state.safety is not None
    assert state.safety.passed
    assert state.attempts == 0  # succeeded on first try
    assert state.plan is not None
    # Approve should set flag
    state = approve(state)
    assert state.approved

def test_pipeline_retries_and_fails_on_high_altitude(monkeypatch):
    # Set low max altitude to force failure
    monkeypatch.setenv("MAX_ALTITUDE_M", "30")
    cmd = _make_command(50.0)  # altitude > max
    state = run_pipeline(cmd)
    # Should have attempted max attempts
    assert state.attempts == int(os.getenv("PLANNER_MAX_ATTEMPTS", "3"))
    assert state.safety is not None
    assert not state.safety.passed
    # Reason should mention altitude
    assert any("Altitude" in r for r in state.safety.reasons)
