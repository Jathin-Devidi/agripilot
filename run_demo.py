"""
run_demo.py
───────────
Plan a boustrophedon survey, export a .waypoints file, and optionally fly it.

Usage
─────
  # Dry run – plan and export only (no simulator needed)
  python run_demo.py --dry-run

  # Fly via SITL (MAVProxy must be running)
  python run_demo.py --connection udpin:127.0.0.1:14551

Options
───────
  --dry-run                 Plan only; write survey.waypoints and exit.
  --connection CONNECTION   MAVLink connection string (default: udpin:127.0.0.1:14551)
  --out OUT                 Output .waypoints file path (default: survey.waypoints)
  --altitude ALT            Survey altitude in metres (default: 50)
  --sidelap SIDELAP         Side-lap fraction 0-1 (default: 0.7)
  --heading HEADING         Sweep heading degrees clockwise from north (default: 0)
"""

import argparse
import asyncio
import json
import sys

from drone.coverage import plan_coverage
from drone.waypoints import write_waypoints_file


# ── Default demo field: a small rectangular area near Hyderabad, India ──────
DEMO_FIELD = [
    (17.3850, 78.4867),
    (17.3870, 78.4867),
    (17.3870, 78.4897),
    (17.3850, 78.4897),
]


def plan_and_export(args: argparse.Namespace) -> list:
    """Run the coverage planner and write the waypoints file."""
    print(f"\n📐 Planning survey …")
    result = plan_coverage(
        field_coords=DEMO_FIELD,
        altitude=args.altitude,
        sidelap=args.sidelap,
        heading_deg=args.heading,
    )

    waypoints = result["waypoints"]
    print(f"   Lines     : {result['line_count']}")
    print(f"   Waypoints : {len(waypoints)}")
    print(f"   Spacing   : {result['line_spacing']:.1f} m")
    print(f"   Path      : {result['path_length']:.0f} m")
    print(f"   ETA       : {result['eta_seconds']:.0f} s  ({result['eta_seconds']/60:.1f} min)")

    write_waypoints_file(waypoints, args.out)
    print(f"\n✅ Waypoints written → {args.out}")
    print("   Open in Mission Planner or QGroundControl to inspect the path.")

    return waypoints


async def fly(connection: str, waypoints: list) -> None:
    """Upload and execute the mission via MAVLink."""
    from drone.mock_client import MockMavlinkClient

    print(f"\n🛸 Connecting to {connection} …")
    client = MockMavlinkClient(connection)
    await client.connect()

    print("   Uploading mission …")
    await client.upload_mission(waypoints)

    print("   Arming …")
    await client.arm()

    print("   Flying …\n")
    async for telemetry in client.fly_mission():
        lat, lon, alt = telemetry["lat"], telemetry["lon"], telemetry["alt"]
        bat = telemetry.get("battery_pct", "?")
        print(f"   → lat={lat:.5f}  lon={lon:.5f}  alt={alt:.1f}m  bat={bat}%")

    print("\n✅ Mission complete. Returning to home.")
    await client.return_to_launch()


def main() -> None:
    parser = argparse.ArgumentParser(description="AgriPilot demo script")
    parser.add_argument("--dry-run", action="store_true", help="Plan only, do not fly")
    parser.add_argument("--connection", default="udpin:127.0.0.1:14551")
    parser.add_argument("--out", default="survey.waypoints")
    parser.add_argument("--altitude", type=float, default=50.0)
    parser.add_argument("--sidelap", type=float, default=0.7)
    parser.add_argument("--heading", type=float, default=0.0)
    args = parser.parse_args()

    waypoints = plan_and_export(args)

    if args.dry_run:
        print("\nDry run complete. Pass --connection to fly in the simulator.\n")
        return

    asyncio.run(fly(args.connection, waypoints))


if __name__ == "__main__":
    main()
