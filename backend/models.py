"""
Pydantic models for the backend API.
These are simple DTOs; actual persistence is handled via MongoDB (Motor) or in‑memory fallback.
"""
from typing import List, Tuple, Optional
from pydantic import BaseModel, Field

class FieldCreate(BaseModel):
    name: str
    polygon: List[Tuple[float, float]]  # list of (lat, lon)
    crop_type: Optional[str] = None

class FieldOut(FieldCreate):
    id: str = Field(..., description="MongoDB ObjectId as string")

class MissionCreate(BaseModel):
    command: str

class MissionOut(BaseModel):
    id: str
    command: str
    params: Optional[dict] = None
    plan: Optional[dict] = None
    safety: Optional[dict] = None
    attempts: int
    approved: bool
    zones: Optional[List[dict]] = None
