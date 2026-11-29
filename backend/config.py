"""
Backend configuration – reads environment variables (and optional .env file) with sensible defaults.
"""
import os
from pathlib import Path
from pydantic import BaseModel


def _load_dotenv_if_present() -> None:
    """Load key=value pairs from agripilot/.env without requiring python-dotenv."""
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if not env_path.is_file():
        return
    try:
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key:
                os.environ.setdefault(key, val)
    except OSError:
        pass


_load_dotenv_if_present()


class Settings(BaseModel):
    mongo_uri: str = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    mavlink_connection: str = os.getenv("MAVLINK_CONNECTION", "udpin:127.0.0.1:14551")
    replay_mode: bool = os.getenv("REPLAY_MODE", "false").lower() == "true"
    max_altitude_m: float = float(os.getenv("MAX_ALTITUDE_M", "120.0"))
    battery_reserve_pct: float = float(os.getenv("BATTERY_RESERVE_PCT", "30.0"))
    max_wind_ms: float = float(os.getenv("MAX_WIND_MS", "5.0"))
    no_fly_zones_geojson: str = os.getenv("NO_FLY_ZONES_GEOJSON", "")
    vision_model_path: str = os.getenv("VISION_MODEL_PATH", "")
    jwt_secret: str = os.getenv("JWT_SECRET", "agripilot-dev-secret-change-in-prod")
    jwt_expire_minutes: int = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))
    google_client_id: str = os.getenv("GOOGLE_CLIENT_ID", "")


settings = Settings()
