# Limitations

> [!CAUTION]
> AgriPilot is a research prototype. **Do not use it for real drone operations** without full regulatory compliance, certified hardware, and professional agronomic validation.

## Simulation Only

- The executor uses a **mock MAVLink client** that simulates drone movement without communicating with real hardware.
- SITL support is documented but **not tested in CI** — hardware-in-the-loop validation is out of scope.

## Field Shape Assumption

- The coverage planner assumes the field is representable as a **convex (or near-convex) polygon**.
- Irregular, L-shaped, or multi-part fields may produce suboptimal or invalid coverage paths.

## Vision Pipeline

- Crop stress detection uses **ExG (Excess Green Index)** as a proxy for NDVI.
- Real NDVI requires a **multispectral camera** (e.g., Micasense RedEdge) — not available in this prototype.
- The vision pipeline is tested on **synthetic/noise data only** — accuracy on real imagery is unknown.

## Language Support

- Advice templates are available in **English, Telugu, and Hindi** only.
- Translations are human-authored templates, not professional agronomic translations.

## Storage

- Mission data is stored **in-memory** in a Python dictionary.
- All data is lost when the backend restarts.
- A production system would use PostgreSQL or MongoDB.

## LLM Reliability

- The `FakeLLM` always returns valid, deterministic output.
- Real LLMs (OpenAI GPT-4o) may hallucinate field polygons or invalid parameters.
- The safety agent provides a deterministic backstop but cannot catch all LLM errors.

## Security

- The demo JWT secret (`change-me-in-production`) is insecure.
- Password hashing uses PBKDF2-SHA256 (acceptable) but bcrypt would be stronger in production.
- No rate limiting, CSRF protection, or audit logging is implemented.

## Metrics

- All evaluation metrics in the README are marked **"not measured"** because no labelled dataset or GPU inference was available during development.
