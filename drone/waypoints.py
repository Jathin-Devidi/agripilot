"""
Utility to convert waypoints into QGroundControl / Mission Planner WPL 110 format.
"""
from dataclasses import dataclass
from typing import List, Tuple


@dataclass
class MissionItem:
    """Represents a single MAVLink mission item.

    The fields follow the WPL 110 column order:
    0: seq
    1: current (0=next, 1=current)
    2: frame (3=global relative altitude)
    3: command (e.g., 16=MAV_CMD_NAV_WAYPOINT)
    4: param1 – hold time
    5: param2 – pass radius
    6: param3 – pass altitude (unused)
    7: param4 – yaw
    8: x – latitude (degrees)
    9: y – longitude (degrees)
    10: z – altitude (meters)
    11: autocontinue (1=yes)
    """
    seq: int
    current: int
    frame: int
    command: int
    param1: float = 0.0
    param2: float = 0.0
    param3: float = 0.0
    param4: float = 0.0
    lat: float = 0.0
    lon: float = 0.0
    alt: float = 0.0
    autocontinue: int = 1


def waypoints_to_wpl(waypoints: List[Tuple[float, float, float]]) -> str:
    """Convert a list of (lat, lon, alt) tuples into WPL 110 text.

    The first item is a Home (command 16 with altitude 0) followed by a Takeoff
    (command 22) and then the survey waypoints. Finally an RTL (command 20) is
    appended. This minimal set is sufficient for the simulator and Mission Planner.
    """
    if not waypoints:
        return ""

    items: List[MissionItem] = []
    seq = 0
    # Home (we set latitude/longitude to first waypoint for simplicity)
    home_lat, home_lon, home_alt = waypoints[0]
    items.append(MissionItem(seq=seq, current=1, frame=3, command=16, lat=home_lat, lon=home_lon, alt=0.0))
    seq += 1
    # Takeoff – altitude same as survey altitude
    items.append(MissionItem(seq=seq, current=0, frame=3, command=22, param1=0, param2=0, param3=0, param4=0, lat=home_lat, lon=home_lon, alt=home_alt))
    seq += 1
    # Survey waypoints
    for lat, lon, alt in waypoints:
        items.append(MissionItem(seq=seq, current=0, frame=3, command=16, lat=lat, lon=lon, alt=alt))
        seq += 1
    # RTL
    items.append(MissionItem(seq=seq, current=0, frame=3, command=20, lat=home_lat, lon=home_lon, alt=0.0))

    # Build tab-separated lines
    lines = []
    for it in items:
        line = "\t".join([
            str(it.seq),
            str(it.current),
            str(it.frame),
            str(it.command),
            f"{it.param1:.6f}",
            f"{it.param2:.6f}",
            f"{it.param3:.6f}",
            f"{it.param4:.6f}",
            f"{it.lat:.7f}",
            f"{it.lon:.7f}",
            f"{it.alt:.2f}",
            str(it.autocontinue),
        ])
        lines.append(line)
    return "\n".join(lines) + "\n"


def write_waypoints_file(waypoints: List[Tuple[float, float, float]], out_path: str = "survey.waypoints") -> None:
    """Write waypoints to a QGroundControl / Mission Planner compatible WPL 110 file.

    Parameters
    ----------
    waypoints: List of (lat, lon, alt) tuples.
    out_path: Destination file path.
    """
    content = "QGC WPL 110\n" + waypoints_to_wpl(waypoints)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(content)
