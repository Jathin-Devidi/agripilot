"""
LangGraph‑style orchestrator for the mission pipeline.
We implement a lightweight deterministic loop without the full LangGraph library to keep the offline environment simple.
"""
import os
from agents.state import MissionState
from agents.planner import plan_mission
from agents.safety import run_safety

MAX_ATTEMPTS = int(os.getenv("PLANNER_MAX_ATTEMPTS", "3"))


def run_pipeline(initial_command: str) -> MissionState:
    """Execute the full planning‑safety‑approval pipeline.
    Returns the final ``MissionState``. If safety never passes after the maximum
    number of attempts, ``state.safety.passed`` will be ``False`` and ``attempts``
    will equal ``MAX_ATTEMPTS``.
    """
    state = MissionState(command=initial_command)
    while state.attempts < MAX_ATTEMPTS:
        state = plan_mission(state)
        state = run_safety(state)
        if state.safety and state.safety.passed:
            break
        state.attempts += 1
        # In a real system the planner would adjust parameters here; we simply retry.
    return state

def approve(state: MissionState) -> MissionState:
    """Mark the mission as approved – in a UI this would be an interrupt step.
    """
    state.approved = True
    return state
