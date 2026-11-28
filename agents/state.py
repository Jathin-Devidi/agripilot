"""
Agent state models.
"""
from typing import List, Tuple, Optional
from pydantic import BaseModel, Field

class FieldSpec(BaseModel):
    """Simple field polygon definition.
    Coordinates are (lat, lon) tuples.
    """
    polygon: List[Tuple[float, float]]

class MissionParams(BaseModel):
    """Parameters extracted from the natural‑language command.
    All fields have sensible defaults.
    """
    field: FieldSpec
    altitude: float = Field(default=50.0, ge=10.0, le=200.0)
    fov_deg: float = Field(default=70.0, ge=10.0, le=180.0)
    sidelap: float = Field(default=0.3, ge=0.0, le=0.9)
    heading_deg: float = Field(default=0.0, ge=0.0, le=360.0)
    speed: float = Field(default=5.0, ge=1.0, le=20.0)

class CoveragePlan(BaseModel):
    waypoints: List[Tuple[float, float, float]]
    line_spacing: float
    line_count: int
    path_length: float
    eta_seconds: float

class SafetyReport(BaseModel):
    passed: bool
    reasons: List[str] = []

class Zone(BaseModel):
    """Aggregated grid cell information from Analyst.
    ``cell_bounds`` = (min_lat, max_lat, min_lon, max_lon).
    """
    cell_bounds: Tuple[float, float, float, float]
    stress_score: float
    classification: str
    confidence: float


class MissionState(BaseModel):
    """Overall state passed between agents.
    ``attempts`` tracks planner re‑tries after safety failures.
    """
    command: str
    params: Optional[MissionParams] = None
    plan: Optional[CoveragePlan] = None
    safety: Optional[SafetyReport] = None
    attempts: int = 0
    approved: bool = False
    zones: List[Zone] = []
