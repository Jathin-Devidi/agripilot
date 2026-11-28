"""
scripts/record_replay.py
─────────────────────────
Record a mock mission run to JSON for replay mode.

Usage:
    python scripts/record_replay.py --out replay.json

Runs the full agent pipeline with FakeLLM and saves the resulting MissionState
(without HTTP overhead) to a JSON file that can be used as a fixture in tests
or replayed in the frontend without a live backend.
"""

import asyncio
import json
import argparse
import sys
import os

# Allow running from repo root
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from agents.graph import run_pipeline


DEMO_COMMAND = (
    "Survey the field with corners at "
    "[[0,0],[0,1],[1,1],[1,0]] "
    "at 50 m altitude with 70% overlap"
)


async def record(out_path: str) -> None:
    print(f"Running pipeline with command:\n  {DEMO_COMMAND}\n")
    state = await run_pipeline(DEMO_COMMAND, language="EN")
    data = state.model_dump()
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, default=str)
    print(f"Saved replay to: {out_path}")
    print(f"Status: {state.status}")
    if state.safety:
        print(f"Safety: passed={state.safety.passed}, reason={state.safety.reason}")
    if state.zones:
        print(f"Zones: {len(state.zones)} zones analysed")


def main() -> None:
    parser = argparse.ArgumentParser(description="Record a mock mission to JSON")
    parser.add_argument("--out", default="replay.json", help="Output file path")
    args = parser.parse_args()
    asyncio.run(record(args.out))


if __name__ == "__main__":
    main()
