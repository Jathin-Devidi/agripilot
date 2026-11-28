import json
import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


@pytest.fixture
def field_polygon():
    # Simple square ~100m side
    d = 0.001
    return [[0.0, 0.0], [0.0, d], [d, d], [d, 0.0], [0.0, 0.0]]


def _login(email: str, password: str) -> dict:
    resp = client.post("/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_auth_required_and_rbac(field_polygon):
    # Unauthenticated access is rejected
    assert client.post("/fields", json={"name": "F", "polygon": field_polygon}).status_code == 401
    assert client.post("/missions", json={"command": "Survey north field"}).status_code == 401

    # Register a new viewer account and verify read-only authorization
    reg = client.post(
        "/auth/register",
        json={"email": "newviewer@agripilot.local", "password": "secret123", "role": "viewer"},
    )
    assert reg.status_code == 201
    viewer_headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    # Self-registering as admin is forbidden
    admin_reg = client.post(
        "/auth/register",
        json={"email": "badadmin@agripilot.local", "password": "secret123", "role": "admin"},
    )
    assert admin_reg.status_code == 403

    # Viewer cannot create fields or missions
    assert (
        client.post(
            "/fields",
            json={"name": "Blocked", "polygon": field_polygon},
            headers=viewer_headers,
        ).status_code
        == 403
    )
    assert (
        client.post(
            "/missions",
            json={"command": "Survey north field"},
            headers=viewer_headers,
        ).status_code
        == 403
    )


def test_full_backend_flow(field_polygon):
    operator_headers = _login("operator@agripilot.local", "operator123")
    viewer_headers = _login("viewer@agripilot.local", "viewer123")

    # 1. Create field as operator
    resp = client.post(
        "/fields",
        json={"name": "Test Field", "polygon": field_polygon, "crop_type": "wheat"},
        headers=operator_headers,
    )
    assert resp.status_code == 200
    field = resp.json()
    assert "id" in field

    # 2. Create mission with altitude within limits
    payload = json.dumps({"field": {"polygon": field_polygon}, "altitude": 50})
    command = f"Survey field with altitude {payload}"
    resp = client.post("/missions", json={"command": command}, headers=operator_headers)
    assert resp.status_code == 200
    mission = resp.json()
    mission_id = mission["id"]
    assert mission["safety"]["passed"] is True

    # 2b. Viewer can read mission, but cannot approve it
    assert client.get(f"/missions/{mission_id}", headers=viewer_headers).status_code == 200
    assert (
        client.post(f"/missions/{mission_id}/approve", headers=viewer_headers).status_code == 403
    )

    # 3. Approve mission as operator (runs analyst, creates zones)
    resp = client.post(f"/missions/{mission_id}/approve", headers=operator_headers)
    assert resp.status_code == 200
    approved = resp.json()
    assert approved["approved"] is True
    assert isinstance(approved["zones"], list)
    assert len(approved["zones"]) == 16

    # 4. Retrieve zones as viewer
    resp = client.get(f"/missions/{mission_id}/zones", headers=viewer_headers)
    assert resp.status_code == 200
    zones = resp.json()
    assert len(zones) == 16

    # 5. Retrieve advice for first zone in English
    resp = client.get(
        "/zones/0/advice",
        params={"mission_id": mission_id, "lang": "en"},
        headers=viewer_headers,
    )
    assert resp.status_code == 200
    advice = resp.json()["advice"]
    assert isinstance(advice, str)
    assert "Zone" in advice
