# Evaluation

> [!IMPORTANT]
> All metrics below are **not measured**. They require a labelled crop-stress dataset and GPU inference, which were not available during development. Placeholder values must not be presented as real results.

## Coverage Path Planner

| Metric | Method | Value |
|---|---|---|
| Path efficiency vs. naive grid | Ratio of unique covered area to total distance | *not measured* |
| Waypoint count for 1 ha field | Count from `drone/coverage.py` | *not measured* |

## Vision / Crop Stress Detection

| Metric | Method | Value |
|---|---|---|
| Stress detection F1 (ExG threshold) | Labelled multispectral dataset | *not measured* |
| False positive rate | Same | *not measured* |
| Latency per tile (CPU) | `time.perf_counter` around `compute_exg` | *not measured* |

## End-to-End Latency (Replay Mode)

| Metric | Method | Value |
|---|---|---|
| Command → plan ready | `time.perf_counter` around `run_pipeline` | *not measured* |
| Plan → advice | Same, full pipeline | *not measured* |

## How to Measure (Once Dataset Is Available)

1. Collect multispectral images with ground-truth stress annotations.
2. Run `scripts/make_demo_data.py` to tile images.
3. Run `vision/baseline_exg.py` on each tile and compare to ground truth.
4. Record F1, precision, recall in this file with the commit hash and dataset version.

## CI Green Status

Python tests: `pytest -q` → all pass (see CI badge in README).  
Frontend tests: `npm run test -- --run` → all pass.
