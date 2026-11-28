# 🚁 AgriPilot

**Agentic drone mission planner for precision agriculture.**
Type one command, and a team of AI agents plans a safe drone survey, flies it in simulation, detects crop stress, and explains what to do next in the farmer's own language.

> *"Survey the north field and flag anything abnormal."*

![status](https://img.shields.io/badge/status-in%20development-yellow)
![python](https://img.shields.io/badge/python-3.11%2B-blue)
![simulation](https://img.shields.io/badge/flights-simulation%20only-lightgrey)

---

## Why this exists

Farmers lose a large share of yield to pests, disease, and water stress that are noticed too late. Walking acres of crops is slow and impractical, especially in India.

Drones can see the whole field, but operating them well takes trained pilots and careful mission planning.

**AgriPilot removes both barriers:** you describe the goal in plain language, and the system handles planning, safety checks, flying, analysis, and advice.

---

## How it works

```mermaid
flowchart TD
    UI["React + Leaflet dashboard"] <--> API["FastAPI backend"]
    API <--> DB[("MongoDB")]
    API --> AG

    subgraph AG["LangGraph agent system"]
        direction LR
        P["Planner"] --> S["Safety"]
        S -- rejected --> P
        S -- approved --> H["Human approval"]
        H --> E["Executor"]
        E --> A["Analyst"]
        A --> V["Advisor"]
    end

    E --> M["pymavlink + MAVProxy"]
    M --> SIM["ArduPilot SITL"]
    MP["Mission Planner (debug view)"] -.-> M
    A --> VIS["Vision service (PyTorch)"]
    IMG["Aerial image tiles"] --> VIS
```

| Agent | What it does |
|---|---|
| **Planner** | Turns the command into survey parameters. Deterministic code computes the coverage path. |
| **Safety** | Validates the plan. A rejection goes back to the Planner (up to 3 attempts). |
| **Human approval** | The operator reviews the planned path before anything flies. |
| **Executor** | Uploads the mission over MAVLink, flies it, and streams telemetry. Safety rules keep running in-flight. |
| **Analyst** | Runs crop-stress detection on the captured images and scores every field zone. |
| **Advisor** | Writes a treatment plan per zone in English, Telugu, or Hindi. |

---

## Design principles

- **Safety first.** No mission reaches the drone without passing deterministic rules. The LLM never overrides them.
- **LLM for intent, code for geometry.** The model chooses parameters; plain code computes waypoints — so flights are predictable and testable.
- **Honest evaluation.** No invented numbers. Anything not measured is labeled *"not measured"*.
- **Runs offline.** A fake LLM, a mock drone, and a replay mode let the whole system run without API keys or a simulator.

---

## Project status

| Component | Status |
|---|---|
| Coverage path planner (lawnmower survey) | ✅ Built and unit tested |
| Mission builder and `.waypoints` export (Mission Planner / QGC) | ✅ Built and unit tested |
| MAVLink client (upload, arm, run, telemetry, RTL) | 🟡 Written, still to be validated against SITL |
| Landing page with animated drone hero | ✅ Built |
| LangGraph agents (Planner, Safety, Executor, Analyst, Advisor) | ⬜ Planned |
| Vision pipeline (tiling, ExG baseline, YOLO / U-Net) | ⬜ Planned |
| FastAPI + MongoDB backend, WebSocket telemetry, replay mode | ⬜ Planned |
| React + Leaflet mission-control dashboard | ⬜ Planned |
| Docker Compose, CI, evaluation report, demo video | ⬜ Planned |

---

## Quick start (what runs today)

```bash
git clone https://github.com/Jathin-Devidi/agripilot.git
cd agripilot
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Run the tests
python -m pytest -q

# Plan a survey and export a Mission Planner file (no simulator needed)
python run_demo.py --dry-run
```

This writes `survey.waypoints`, which you can open in **Mission Planner** or **QGroundControl** to inspect the planned path.

---

## Fly it in the simulator (ArduPilot SITL)

**1. Install ArduPilot SITL and start a copter:**
```bash
sim_vehicle.py -v ArduCopter
```

**2. Fan out the MAVLink connection with MAVProxy:**
```bash
mavproxy.py --master=tcp:127.0.0.1:5760 \
            --out=udp:127.0.0.1:14550 \
            --out=udp:127.0.0.1:14551
```

**3. Run the mission:**
```bash
python run_demo.py --connection udpin:127.0.0.1:14551
```

> Arming can take a minute while the simulated EKF settles. If it fails, check the pre-arm messages in Mission Planner.

---

## Tech stack

| Layer | Technology |
|---|---|
| Languages | Python 3.11+, TypeScript |
| Drone control | MAVLink, pymavlink, MAVProxy |
| Simulation | ArduPilot ArduCopter SITL (Gazebo / AirSim optional) |
| Debug ground station | Mission Planner or QGroundControl |
| Agents | LangGraph, Pydantic structured outputs |
| LLM | Provider-agnostic (Gemini, Anthropic, OpenAI, or built-in fake for tests) |
| Vision | PyTorch, Ultralytics YOLO and/or U-Net, OpenCV |
| Geospatial | Shapely, GeoJSON |
| Backend | FastAPI, Uvicorn, WebSockets, Motor |
| Database | MongoDB |
| Frontend | React, Vite, Tailwind CSS, Leaflet, Recharts, react-i18next |
| Testing & CI | pytest, Ruff, Vitest, GitHub Actions |
| Packaging | Docker, Docker Compose |

---

## Repository structure

```
agripilot/
│
├── drone/                   # ✅ Core drone layer
│   ├── __init__.py
│   ├── coverage.py          #    Boustrophedon survey path planner
│   ├── waypoints.py         #    WPL-110 waypoint file export
│   └── mock_client.py       #    Async mock MAVLink client (no hardware needed)
│
├── agents/                  # ✅ AI agent pipeline
│   ├── __init__.py
│   ├── graph.py             #    run_pipeline() orchestrator
│   ├── planner.py           #    Planner agent
│   ├── safety.py            #    Deterministic safety checker
│   ├── executor.py          #    Mission executor
│   ├── analyst.py           #    Crop stress aggregator
│   ├── advisor.py           #    Multilingual agronomic advisor
│   ├── llm.py               #    LLM wrapper + FakeLLM for offline use
│   └── state.py             #    Pydantic models (MissionState, Zone, …)
│
├── vision/                  # ✅ Vision pipeline
│   ├── __init__.py
│   ├── tile.py              #    Image tiling and stitching
│   └── baseline_exg.py      #    ExG (Excess Green) crop stress baseline
│
├── backend/                 # ✅ FastAPI REST API
│   ├── __init__.py
│   ├── main.py              #    App factory, CORS, router mounting
│   ├── auth.py              #    JWT auth, RBAC (admin / operator / viewer)
│   ├── routes.py            #    Mission, field, zone, advice endpoints
│   ├── models.py            #    Pydantic request/response models
│   └── config.py            #    Settings from environment variables
│
├── frontend/                # ✅ React dashboard
│   ├── src/
│   │   ├── components/
│   │   │   ├── HeroSection.tsx      # Animated drone hero
│   │   │   ├── AgentsSection.tsx    # Five-agent card grid
│   │   │   ├── DashboardSection.tsx # Auth-gated mission UI
│   │   │   ├── LoginPanel.tsx
│   │   │   ├── CommandBox.tsx
│   │   │   ├── PlanReview.tsx
│   │   │   ├── MapView.tsx
│   │   │   ├── Heatmap.tsx
│   │   │   ├── AdviceCard.tsx
│   │   │   ├── FooterSection.tsx
│   │   │   └── LanguageSwitch.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css        #    Dark-green theme, drone animations
│   │   └── i18n.ts          #    EN / TE / HI translations
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.cjs
│   └── tsconfig.json
│
├── tests/                   # ✅ Test suites
│   ├── drone/
│   │   └── test_coverage.py
│   ├── agents/
│   │   ├── test_pipeline.py
│   │   └── test_analyst.py
│   └── backend/
│       └── test_api.py
│
├── docs/                    # Reference documentation
│   ├── architecture.md      #    Full Mermaid pipeline diagram
│   ├── SITL_SETUP.md        #    ArduCopter SITL + MAVProxy guide
│   ├── LIMITATIONS.md       #    Known limitations and caveats
│   └── EVALUATION.md        #    Metric definitions (results: not measured yet)
│
├── scripts/                 # Utility scripts
│   ├── make_demo_data.py    #    Generate synthetic field image tiles
│   └── record_replay.py     #    Record a mock mission run to replay.json
│
├── docker/
│   ├── backend.Dockerfile
│   └── frontend.Dockerfile
│
├── .github/
│   └── workflows/
│       └── ci.yml           #    Ruff + pytest + vitest + build
│
├── run_demo.py              # Plan, export, and optionally fly a survey
├── run_backend.py           # Quick helper: uvicorn backend.main:app
├── docker-compose.yml       # One-command start (backend + frontend)
├── requirements.txt
├── .env.example
└── README.md
```

---

## Safety rules

Every plan is checked before flight, and the same rules keep running during flight:

| Rule | Purpose |
|---|---|
| Geofence containment | Every waypoint stays inside the allowed area |
| Altitude cap | Respects the configured and local-regulation limit |
| Battery reserve | Flight time plus return trip leaves a safe reserve |
| Endurance | Estimated flight time fits within vehicle capacity |
| Wind limit | Rejects flights in unsafe wind |
| Return-home feasibility | The drone can always get back |
| No-fly zones | Configured polygons are avoided |

---

## Configuration

Copy `.env.example` to `.env`:

| Variable | Description |
|---|---|
| `LLM_PROVIDER` | `gemini`, `anthropic`, `openai`, or `fake` |
| `MONGO_URI` | MongoDB connection string |
| `MAVLINK_CONNECTION` | Default `udpin:127.0.0.1:14551` |
| `REPLAY_MODE` | Play back a recorded mission with no simulator or API keys |
| `MAX_ALTITUDE_M` | Safety altitude limit (default 120 m) |
| `BATTERY_RESERVE_PCT` | Minimum battery to keep in reserve (default 30%) |
| `MAX_WIND_MS` | Maximum safe wind speed (default 5 m/s) |
| `JWT_SECRET` | Secret key for auth tokens |

---

## Evaluation

Results will be published in [`docs/EVALUATION.md`](docs/EVALUATION.md) once the vision pipeline is trained: detection precision/recall or IoU, comparison against a vegetation-index baseline, planning latency, and safety-rejection rates.

> No metrics are claimed yet.

---

## Limitations

- Flights are simulated; nothing here has flown on real hardware.
- Public crop datasets differ from real drone imagery (domain gap), so detection quality on real fields will vary.
- The coverage planner treats fields as convex; split concave fields into parts.
- Treatment advice is advisory only. Confirm any chemical treatment with a local agronomist.
- Check your local drone regulations before any real-world use.

---

## Roadmap

- [x] Coverage path planner and waypoint export
- [x] MAVLink client and demo script
- [x] JWT auth with RBAC (admin / operator / viewer)
- [x] Dark-themed React dashboard with animated drone hero
- [ ] Validate end-to-end in ArduPilot SITL
- [ ] LangGraph agents with safety rejection loop and approval step
- [ ] Vision pipeline (YOLO / U-Net) and honest evaluation
- [ ] FastAPI backend with WebSocket telemetry and replay mode
- [ ] React mission-control dashboard with heatmap overlay
- [ ] Multilingual advice (English, Telugu, Hindi)
- [ ] Docker Compose, CI, demo video

---

## Author

**Jathin**
GitHub: [Jathin-Devidi](https://github.com/Jathin-Devidi) · LinkedIn: [jathindevidi](https://linkedin.com/in/jathindevidi)

---

## License

MIT License — see [LICENSE](LICENSE) for details.
