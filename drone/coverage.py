"""
Drone coverage planner utilities.
"""
import math
from typing import List, Tuple, Dict

from shapely.geometry import Polygon, LineString, MultiPoint, LineString as _LS
from shapely import affinity


def _latlon_to_xy(lat: float, lon: float, ref_lat: float) -> Tuple[float, float]:
    """Approximate conversion from lat/lon to planar meters using equirectangular projection.
    ref_lat is the latitude of the reference point (centroid) used for scaling longitude.
    """
    earth_radius = 6371000  # meters
    lat_rad = math.radians(lat)
    lon_rad = math.radians(lon)
    ref_lat_rad = math.radians(ref_lat)
    x = earth_radius * lon_rad * math.cos(ref_lat_rad)
    y = earth_radius * lat_rad
    return x, y


def _xy_to_latlon(x: float, y: float, ref_lat: float) -> Tuple[float, float]:
    """Inverse of _latlon_to_xy using the same reference latitude.
    Returns latitude and longitude in degrees.
    """
    earth_radius = 6371000
    ref_lat_rad = math.radians(ref_lat)
    lon = x / (earth_radius * math.cos(ref_lat_rad))
    lat = y / earth_radius
    return math.degrees(lat), math.degrees(lon)


def plan_coverage(
    field_coords: List[Tuple[float, float]],
    altitude: float,
    fov_deg: float = 70.0,
    sidelap: float = 0.3,
    heading_deg: float = 0.0,
    speed: float = 5.0,
) -> Dict:
    """Generate a boustrophedon (lawn-mower) coverage plan.

    Parameters
    ----------
    field_coords: List of (lat, lon) tuples defining the field polygon.
    altitude: Flight altitude in meters.
    fov_deg: Camera across-track field of view.
    sidelap: Desired side-lap fraction (0-1).
    heading_deg: Sweep line heading, clockwise from north.
    speed: Flight speed (m/s) for ETA calculation.

    Returns
    -------
    dict with keys:
        waypoints: List[(lat, lon, alt)] ordered for the mission.
        line_spacing: Actual spacing between sweep lines (m).
        line_count: Number of sweep lines generated.
        path_length: Approximate total travelled distance (m).
        eta_seconds: Estimated flight time (s).
    """
    if len(field_coords) < 3:
        raise ValueError("Field polygon must have at least 3 vertices")

    # Ensure polygon is closed
    if field_coords[0] != field_coords[-1]:
        field_coords = field_coords + [field_coords[0]]

    # Compute centroid latitude for projection scaling
    centroid_lat = sum(lat for lat, _ in field_coords) / len(field_coords)
    xy_coords = [_latlon_to_xy(lat, lon, centroid_lat) for lat, lon in field_coords]
    poly = Polygon(xy_coords)
    if not poly.is_valid:
        raise ValueError("Invalid field polygon")

    origin = poly.centroid
    # Rotate polygon to align sweep lines with the requested heading
    rotated = affinity.rotate(poly, -heading_deg, origin=origin, use_radians=False)
    minx, miny, maxx, maxy = rotated.bounds

    # Compute camera footprint width and desired line spacing
    fov_rad = math.radians(fov_deg)
    footprint = 2 * altitude * math.tan(fov_rad / 2)
    spacing = footprint * (1 - sidelap)
    if spacing <= 0:
        raise ValueError("Side-lap too high, resulting in non-positive spacing")

    # Number of sweep lines needed to cover the field width
    width = maxy - miny
    line_count = max(1, math.ceil(width / spacing))
    actual_spacing = width / line_count

    # Generate alternating sweep lines within the rotated polygon
    rotated_waypoints_xy: List[Tuple[float, float]] = []
    reverse = False
    for i in range(line_count + 1):
        y = miny + i * actual_spacing
        line = LineString([(minx - 1e4, y), (maxx + 1e4, y)])
        segment = line.intersection(rotated)
        if segment.is_empty:
            continue
        if segment.geom_type == "Point":
            continue
        parts = list(segment.geoms) if segment.geom_type == "MultiLineString" else [segment]
        line_parts = [p for p in parts if p.geom_type == "LineString" and len(p.coords) >= 2]
        if reverse:
            line_parts = list(reversed(line_parts))
        for part in line_parts:
            coords = list(part.coords)
            if reverse:
                coords = list(reversed(coords))
            rotated_waypoints_xy.extend((float(x), float(y_pt)) for x, y_pt in coords)
        reverse = not reverse

    # Rotate waypoints back to original frame
    if rotated_waypoints_xy:
        if heading_deg % 360 != 0:
            rotated_ls = _LS(rotated_waypoints_xy)
            unrotated_ls = affinity.rotate(rotated_ls, heading_deg, origin=origin, use_radians=False)
            waypoints_xy = [(float(x), float(y)) for x, y in unrotated_ls.coords]
        else:
            waypoints_xy = rotated_waypoints_xy
    else:
        waypoints_xy = []

    # Convert waypoints back to geographic coordinates and attach altitude
    waypoints = [(_xy_to_latlon(x, y, centroid_lat) + (altitude,)) for x, y in waypoints_xy]

    # Approximate total path length (Euclidean in XY)
    path_len = 0.0
    for (x1, y1), (x2, y2) in zip(waypoints_xy, waypoints_xy[1:]):
        path_len += math.hypot(x2 - x1, y2 - y1)

    eta = path_len / speed if speed > 0 else float('inf')

    return {
        "waypoints": waypoints,
        "line_spacing": actual_spacing,
        "line_count": line_count + 1,
        "path_length": path_len,
        "eta_seconds": eta,
    }
