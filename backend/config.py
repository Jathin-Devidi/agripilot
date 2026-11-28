"""
Backend configuration – reads environment variables with sensible defaults.
"""
import os
from pydantic import BaseModel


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


settings = Settings()
