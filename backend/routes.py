"""
Backend API routes – lightweight in-memory implementation with RBAC protection.
"""
import uuid
from typing import Dict
from fastapi import APIRouter, Depends, HTTPException, Query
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


@router.get("/fields/{field_id}", response_model=FieldOut)
def get_field(
    field_id: str,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)),
):
    if field_id not in _fields:
        raise HTTPException(status_code=404, detail="Field not found")
    return _fields[field_id]


@router.post("/missions", response_model=MissionOut)
def create_mission(
    mission: MissionCreate,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR)),
):
    state = run_pipeline(mission.command)
    mission_id = str(uuid.uuid4())
    out = MissionOut(
        id=mission_id,
        command=mission.command,
        params=state.params.model_dump() if state.params else None,
        plan=state.plan.model_dump() if state.plan else None,
        safety=state.safety.model_dump() if state.safety else None,
        attempts=state.attempts,
        approved=state.approved,
        zones=None,
    )
    _missions[mission_id] = out
    return out


@router.get("/missions/{mission_id}", response_model=MissionOut)
def get_mission(
    mission_id: str,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)),
):
    if mission_id not in _missions:
        raise HTTPException(status_code=404, detail="Mission not found")
    return _missions[mission_id]


@router.post("/missions/{mission_id}/approve", response_model=MissionOut)
def approve_mission(
    mission_id: str,
    _user: UserOut = Depends(require_roles(Role.ADMIN, Role.OPERATOR)),
):
    if mission_id not in _missions:
        raise HTTPException(status_code=404, detail="Mission not found")
    prev = _missions[mission_id]
    state = run_pipeline(prev.command)
    state = approve(state)
    state = aggregate_zones(state)
    out = MissionOut(
        id=mission_id,
        command=prev.command,
        params=state.params.model_dump() if state.params else None,
        plan=state.plan.model_dump() if state.plan else None,
        safety=state.safety.model_dump() if state.safety else None,
        attempts=state.attempts,
        approved=state.approved,
        zones=[z.model_dump() for z in state.zones],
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
    mission_id: str,
    zone_index: int = Query(..., ge=0),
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
