import math
import pytest
from drone.coverage import plan_coverage

@pytest.fixture
def square_field():
    # Simple square field around (0,0) approx 100m side (lat/lon degrees approximated)
    # Use small degree offsets ~0.0009 deg ~100m at equator
    d = 0.0009
    return [
        (0.0, 0.0),
        (0.0, d),
        (d, d),
        (d, 0.0),
        (0.0, 0.0),
    ]

def test_basic_coverage(square_field):
    result = plan_coverage(
        field_coords=square_field,
        altitude=50.0,
        fov_deg=70.0,
        sidelap=0.3,
        heading_deg=0.0,
        speed=5.0,
    )
    # Ensure waypoints are returned
    assert len(result["waypoints"]) > 0
    # Verify line spacing respects side‑lap (actual spacing <= footprint*(1-sidelap))
    fov_rad = math.radians(70.0)
    footprint = 2 * 50.0 * math.tan(fov_rad / 2)
    max_spacing = footprint * (1 - 0.3)
    assert result["line_spacing"] <= max_spacing + 1e-6
    # Check ETA reasonable (field ~100m side, speed 5 m/s should be < 60s)
    assert result["eta_seconds"] < 120

def test_heading_rotation(square_field):
    # With 90° heading, sweep lines should be roughly north‑south (lat varies)
    result = plan_coverage(
        field_coords=square_field,
        altitude=50.0,
        fov_deg=70.0,
        sidelap=0.3,
        heading_deg=90.0,
        speed=5.0,
    )
    wps = result["waypoints"]
    # Extract latitudes of successive waypoints; they should alternate increasing/decreasing
    lat_vals = [wp[0] for wp in wps]
    # Detect change direction at least once
    diffs = [lat_vals[i+1] - lat_vals[i] for i in range(len(lat_vals)-1)]
    # There should be both positive and negative diffs indicating back‑and‑forth motion
    assert any(d > 0 for d in diffs)
    assert any(d < 0 for d in diffs)
