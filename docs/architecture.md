# Architecture

AgriPilot is a full-stack agentic application. This document describes each layer in detail.

## High-Level Diagram

```mermaid
flowchart TD
    User["👤 User\n(browser or CLI)"] -->|"POST /api/missions\n{command: 'Survey field…'}"| Backend

    subgraph Backend["FastAPI Backend (port 8000)"]
        Auth["JWT Auth\nPBKDF2 + HS256"]
        Router["REST Router"]
        Auth --> Router
    end

    Backend -->|run_pipeline| AgentGraph

    subgraph AgentGraph["Agent Pipeline"]
        direction LR
        P["🗺 Planner\nagents/planner.py"]
        S["🛡 Safety\nagents/safety.py"]
        E["✈ Executor\nagents/executor.py"]
        A["📊 Analyst\nagents/analyst.py"]
        V["💬 Advisor\nagents/advisor.py"]
        P --> S --> E --> A --> V
    end

    E -->|async MAVLink| Drone["Mock MAVLink\n(or ArduCopter SITL)"]
    A -->|zones| Vision["Vision Pipeline\nvision/baseline_exg.py"]

    Backend -->|JSON| Frontend

    subgraph Frontend["React + Vite (port 5173)"]
        Hero["HeroSection\n(animated drone)"]
        Agents["AgentsSection\n(5 cards)"]
        Dash["DashboardSection\n(auth-gated)"]
        Hero --> Agents --> Dash
    end
```

## Agent Details

### Planner (`agents/planner.py`)
- Receives natural-language command
- Calls `FakeLLM` (or real OpenAI) to extract `MissionParams` (field polygon, altitude, overlap)
- Calls `drone/coverage.py` to generate boustrophedon waypoints
- Writes `CoveragePlan` into shared `MissionState`

### Safety (`agents/safety.py`)
- Checks every waypoint against field geofence (`field_poly.buffer(1e-6).covers(pt)`)
- Validates altitude bounds (5–120 m)
- Validates battery reserve (minimum 20%)
- Writes `SafetyReport`; raises `ValueError` on failure

### Executor (`agents/executor.py`)
- Iterates waypoints, calls `MockClient.goto(lat, lon, alt)`
- Streams simulated telemetry
- On completion, triggers Analyst

### Analyst (`agents/analyst.py`)
- Calls `aggregate_zones` — produces 4×4 grid of `Zone` objects
- Each zone has `ndvi_mean`, `stress_level` (healthy / moderate / severe)

### Advisor (`agents/advisor.py`)
- Picks multilingual template for each zone's stress level
- Applies LLM guardrails regex to strip policy-violating content
- Returns advice string in `EN`, `TE`, or `HI`

## Data Flow

```
POST /api/missions
  → run_pipeline(command, language)
      → Planner → MissionParams + CoveragePlan
      → Safety → SafetyReport (pass/fail)
      → Executor → telemetry list
      → Analyst → zones[]
      → Advisor → advice text
  ← MissionState (stored in-memory, returned as MissionOut)

GET /api/missions/{id}
  ← MissionOut (status, waypoints, zones)

POST /api/missions/{id}/approve
  ← 204 No Content (sets approved=True)

GET /api/missions/{id}/zones
  ← Zone[]

GET /api/zones/{idx}/advice?lang=EN
  ← advice string
```

## Auth Flow

```mermaid
sequenceDiagram
    Browser->>Backend: POST /api/auth/login {email, password}
    Backend->>Backend: PBKDF2-SHA256 verify
    Backend-->>Browser: {access_token, token_type}
    Browser->>Backend: GET /api/missions (Authorization: Bearer <token>)
    Backend->>Backend: jwt.decode → user role
    Backend-->>Browser: missions[]
```

Roles:
- **admin** – full access + user management
- **operator** – create + approve missions
- **viewer** – read-only
