"""
Backend API routes – lightweight in-memory implementation with RBAC protection.
"""
import uuid
from typing import Dict
from fastapi import APIRouter, Depends, HTTPException, Query, Path
from backend.auth import Role, UserOut, require_roles
from backend.models import FieldCreate, FieldOut, MissionCreate, MissionOut
from agents.graph import run_pipeline, approve
from agents.analyst import aggregate_zones
from agents.advisor import generate_advice
from agents.state import MissionState, Zone

router = APIRouter()

# Simple in-memory stores
_fields: Dict[str, FieldOut] = {}
_missions: Dict[str, MissionOut] = {}


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/fields", response_model=FieldOut)
def create_field(
    field: FieldCreate,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR)),
):
    field_id = str(uuid.uuid4())
    out = FieldOut(**field.model_dump(), id=field_id)
    _fields[field_id] = out
    return out


@router.get("/fields", response_model=Dict[str, FieldOut])
def list_fields(
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)),
):
    return _fields


@router.post("/missions", response_model=MissionOut)
async def create_mission(
    mission: MissionCreate,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR)),
):
    # Run the agentic pipeline with FakeLLM
    state = await run_pipeline(mission.command)

    mission_id = str(uuid.uuid4())
    plan_dict = state.plan.model_dump() if state.plan else None
    safety_dict = state.safety.model_dump() if state.safety else None

    out = MissionOut(
        id=mission_id,
        command=mission.command,
        status="planned" if (state.safety and state.safety.passed) else "rejected",
        approved=False,
        plan=plan_dict,
        safety=safety_dict,
        zones=None,
    )
    _missions[mission_id] = out
    return out


@router.get("/missions", response_model=Dict[str, MissionOut])
def list_missions(
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)),
):
    return _missions


@router.get("/missions/{mission_id}", response_model=MissionOut)
def get_mission(
    mission_id: str,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)),
):
    if mission_id not in _missions:
        raise HTTPException(status_code=404, detail="Mission not found")
    return _missions[mission_id]


@router.post("/missions/{mission_id}/approve", response_model=MissionOut)
async def approve_mission(
    mission_id: str,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR)),
):
    if mission_id not in _missions:
        raise HTTPException(status_code=404, detail="Mission not found")
    mission = _missions[mission_id]
    if mission.approved:
        return mission

    # Re-run pipeline and approve
    state = await run_pipeline(mission.command)
    state = await approve(state)

    # Convert state zones to simple dicts
    zones_list = [z.model_dump() for z in state.zones] if state.zones else []

    out = MissionOut(
        id=mission_id,
        command=mission.command,
        status="approved",
        approved=True,
        plan=mission.plan,
        safety=mission.safety,
        zones=zones_list,
    )
    _missions[mission_id] = out
    return out


@router.get("/missions/{mission_id}/zones")
def get_zones(
    mission_id: str,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)),
):
    if mission_id not in _missions:
        raise HTTPException(status_code=404, detail="Mission not found")
    mission = _missions[mission_id]
    if not mission.zones:
        raise HTTPException(status_code=404, detail="Zones not generated – approve first")
    return mission.zones


@router.get("/zones/{zone_index}/advice")
def get_advice(
    zone_index: int = Path(..., ge=0),
    mission_id: str = Query(...),
    lang: str = Query("en"),
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)),
):
    if mission_id not in _missions:
        raise HTTPException(status_code=404, detail="Mission not found")
    mission = _missions[mission_id]
    if not mission.zones:
        raise HTTPException(status_code=404, detail="Zones not generated")
    if zone_index >= len(mission.zones):
        raise HTTPException(status_code=400, detail="Invalid zone index")
    state = MissionState(command=mission.command)
    state.zones = [Zone(**z) for z in mission.zones]
    advices = generate_advice(state, lang=lang)
    return {"advice": advices[zone_index]}
