"""
Planner agent – extracts mission parameters and generates a coverage plan.
"""
import os
from typing import Dict
from agents.llm import get_llm
from agents.state import MissionState, MissionParams, CoveragePlan
from drone.coverage import plan_coverage


def extract_params(command: str) -> MissionParams:
    """Use the LLM (FakeLLM) to parse a natural‑language command into ``MissionParams``.
    The FakeLLM expects a JSON block in the prompt; for the offline tests we simply
    return defaults.
    """
    llm = get_llm(os.getenv("LLM_PROVIDER", "fake"))
    # Prompt could be the raw command; FakeLLM will fall back to defaults.
    return llm.generate_structured(command, MissionParams)


def plan_mission(state: MissionState) -> MissionState:
    """Generate a coverage plan using the drone planner.
    The function mutates ``state`` (adds ``params`` and ``plan``) and returns it.
    """
    if not state.params:
        state.params = extract_params(state.command)
    # Call the coverage planner
    cov: Dict = plan_coverage(
        field_coords=state.params.field.polygon,
        altitude=state.params.altitude,
        fov_deg=state.params.fov_deg,
        sidelap=state.params.sidelap,
        heading_deg=state.params.heading_deg,
        speed=state.params.speed,
    )
    state.plan = CoveragePlan(**cov)
    return state
