# Drone Layer

This package contains the core drone‑control utilities:

- **coverage.py** – Boustrophedon (lawn‑mower) coverage planner.
- **waypoints.py** – Dataclasses and conversion to QGroundControl / Mission Planner WPL format.
- **mavlink_client.py** – Real MAVLink client built on `pymavlink` (placeholder for now).
- **mock_client.py** – In‑memory mock that mimics the client interface for unit tests and replay mode.
