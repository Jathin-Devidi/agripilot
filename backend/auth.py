"""
Authentication and role-based authorization (RBAC) using HS256 JWT and PBKDF2-SHA256.
"""
import base64
import hashlib
import hmac
import json
import os
import time
import uuid
from enum import Enum
from typing import Callable, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

from backend.config import settings


class Role(str, Enum):
    ADMIN = "admin"
    OPERATOR = "operator"
    VIEWER = "viewer"


class UserCreate(BaseModel):
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)
    role: Role = Role.OPERATOR


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: str
    email: str
    role: Role


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def hash_password(password: str) -> str:
    """Hash a password with a random 16-byte salt using PBKDF2-SHA256."""
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return f"{_b64url_encode(salt)}${_b64url_encode(digest)}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored PBKDF2-SHA256 hash."""
    try:
        salt_b64, digest_b64 = stored_hash.split("$", 1)
        salt = _b64url_decode(salt_b64)
        expected = _b64url_decode(digest_b64)
    except Exception:
        return False
    actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return hmac.compare_digest(actual, expected)


def create_access_token(user_id: str, email: str, role: Role, expires_minutes: Optional[int] = None) -> str:
    """Create a signed HS256 JWT access token."""
    ttl = (expires_minutes if expires_minutes is not None else settings.jwt_expire_minutes) * 60
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": user_id,
        "email": email,
        "role": role.value,
        "iat": now,
        "exp": now + ttl,
    }
    header_b64 = _b64url_encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
    sig = hmac.new(settings.jwt_secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{header_b64}.{payload_b64}.{_b64url_encode(sig)}"


def decode_access_token(token: str) -> dict:
    """Verify and decode an HS256 JWT token."""
    try:
        header_b64, payload_b64, sig_b64 = token.split(".")
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = hmac.new(
            settings.jwt_secret.encode("utf-8"), signing_input, hashlib.sha256
        ).digest()
        actual_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(actual_sig, expected_sig):
            raise ValueError("Invalid signature")
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    if payload.get("exp", 0) < int(time.time()):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return payload


# In-memory user store (seeded with demo users for offline/replay convenience)
_users_by_email: Dict[str, dict] = {}


def _seed_demo_users() -> None:
    defaults = [
        ("admin@agripilot.local", "admin123", Role.ADMIN),
        ("operator@agripilot.local", "operator123", Role.OPERATOR),
        ("viewer@agripilot.local", "viewer123", Role.VIEWER),
    ]
    for email, password, role in defaults:
        if email not in _users_by_email:
            _users_by_email[email] = {
                "id": str(uuid.uuid4()),
                "email": email,
                "password_hash": hash_password(password),
                "role": role,
            }


_seed_demo_users()

_bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
) -> UserOut:
    """FastAPI dependency that validates the Bearer token and returns the current user."""
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = decode_access_token(credentials.credentials)
    email = payload.get("email")
    user = _users_by_email.get(email) if email else None
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return UserOut(id=user["id"], email=user["email"], role=user["role"])


def require_roles(*allowed_roles: Role) -> Callable[[UserOut], UserOut]:
    """Dependency factory enforcing that the authenticated user has one of ``allowed_roles``."""

    def _checker(current_user: UserOut = Depends(get_current_user)) -> UserOut:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{current_user.role.value}' is not authorized for this action",
            )
        return current_user

    return _checker


auth_router = APIRouter(prefix="/auth", tags=["auth"])


@auth_router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate):
    """Register a new user account (self-registration is restricted to operator or viewer)."""
    email = payload.email.strip().lower()
    if email in _users_by_email:
        raise HTTPException(status_code=409, detail="Email already registered")
    if payload.role == Role.ADMIN:
        raise HTTPException(status_code=403, detail="Cannot self-register as admin")

    user_id = str(uuid.uuid4())
    record = {
        "id": user_id,
        "email": email,
        "password_hash": hash_password(payload.password),
        "role": payload.role,
    }
    _users_by_email[email] = record
    token = create_access_token(user_id, email, payload.role)
    return TokenResponse(
        access_token=token,
        user=UserOut(id=user_id, email=email, role=payload.role),
    )


@auth_router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin):
    """Authenticate with email and password and return a Bearer JWT."""
    email = payload.email.strip().lower()
    record = _users_by_email.get(email)
    if not record or not verify_password(payload.password, record["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token(record["id"], record["email"], record["role"])
    return TokenResponse(
        access_token=token,
        user=UserOut(id=record["id"], email=record["email"], role=record["role"]),
    )


@auth_router.get("/me", response_model=UserOut)
def me(current_user: UserOut = Depends(get_current_user)):
    """Return the currently authenticated user."""
    return current_user
