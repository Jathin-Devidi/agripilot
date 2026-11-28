# SITL Setup

This guide explains how to run AgriPilot against **ArduCopter SITL** (Software In The Loop) instead of the mock MAVLink client.

> [!NOTE]
> SITL requires Linux or WSL2. The default mock client works on all platforms without any extra setup.

## Prerequisites

- Ubuntu 22.04 (or WSL2 on Windows)
- Python 3.10+
- MAVProxy: `pip install MAVProxy`
- ArduPilot SITL: follow the [official guide](https://ardupilot.org/dev/docs/SITL-setup-landvehicles.html)

## 1. Start ArduCopter SITL

```bash
cd ~/ardupilot/ArduCopter
sim_vehicle.py -v ArduCopter --console --map
```

This opens a MAVProxy console and a map window. SITL listens on `tcp:127.0.0.1:5760`.

## 2. Configure AgriPilot

In your `.env`:

```
MAVLINK_URI=tcp:127.0.0.1:5760
USE_MOCK=false
```

## 3. Start the Backend

```bash
uvicorn backend.main:app --reload --port 8000
```

The executor will now connect to SITL instead of the mock client.

## 4. Home Location

SITL defaults to Canberra, Australia. To use a custom home location:

```bash
sim_vehicle.py -v ArduCopter -L MyFarm --add-param-file=my_params.parm
```

Create `locations.txt` with:
```
MyFarm=17.3850,78.4867,540,0
```
(lat, lon, alt_m, heading)

## Troubleshooting

| Problem | Fix |
|---|---|
| `Connection refused` on `tcp:5760` | SITL not running yet; wait for `APM: EKF2 IMU0 is using GPS` |
| Drone won't arm | Set `ARMING_CHECK=0` in MAVProxy: `param set ARMING_CHECK 0` |
| Waypoints rejected by safety agent | Field polygon in mission command must match SITL home lat/lon |
