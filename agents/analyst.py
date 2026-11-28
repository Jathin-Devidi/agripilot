"""
Analyst agent – aggregates vision detections into a geo‑referenced grid.
For the offline test suite we simulate detections with random values.
"""
import random
from typing import List, Tuple
from agents.state import MissionState, Zone


def generate_fake_detections(num_tiles: int) -> List[Tuple[float, str, float]]:
    """Return a list of fake detections for each tile.
    Each detection is a tuple ``(stress_score, classification, confidence)``.
    """
    classes = ["healthy", "stress", "disease"]
    detections = []
    for _ in range(num_tiles):
        score = random.uniform(0.0, 1.0)
        cls = random.choice(classes)
        conf = random.uniform(0.5, 1.0)
        detections.append((score, cls, conf))
    return detections


def aggregate_zones(state: MissionState, grid_rows: int = 4, grid_cols: int = 4) -> MissionState:
    """Create ``Zone`` objects from the planner's waypoints.
    The field polygon is split into a regular grid (rows × cols). For each cell
    we pick a random detection from ``generate_fake_detections``.
    """
    if not state.plan:
        raise RuntimeError("No coverage plan to analyze")

    num_tiles = grid_rows * grid_cols
    detections = generate_fake_detections(num_tiles)
    # Derive simple bounding box from waypoints (min/max lat/lon)
    lats = [wp[0] for wp in state.plan.waypoints]
    lons = [wp[1] for wp in state.plan.waypoints]
    min_lat, max_lat = min(lats), max(lats)
    min_lon, max_lon = min(lons), max(lons)
    lat_step = (max_lat - min_lat) / grid_rows if grid_rows else 0
    lon_step = (max_lon - min_lon) / grid_cols if grid_cols else 0
    zones: List[Zone] = []
    idx = 0
    for i in range(grid_rows):
        for j in range(grid_cols):
            cell_bounds = (
                min_lat + i * lat_step,
                min_lat + (i + 1) * lat_step,
                min_lon + j * lon_step,
                min_lon + (j + 1) * lon_step,
            )
            score, cls, conf = detections[idx]
            zone = Zone(
                cell_bounds=cell_bounds,
                stress_score=score,
                classification=cls,
                confidence=conf,
            )
            zones.append(zone)
            idx += 1
    state.zones = zones
    return state
