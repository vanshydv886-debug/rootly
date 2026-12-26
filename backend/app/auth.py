"""Password hashing and login tokens (JWT)."""
import hashlib
import hmac
import os
import time

import jwt
from fastapi import Header, HTTPException

from app import config


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt.hex() + ":" + digest.hex()


def verify_password(password: str, stored: str) -> bool:
    salt_hex, digest_hex = stored.split(":")
    digest = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt_hex), n=2**14, r=8, p=1)
    return hmac.compare_digest(digest.hex(), digest_hex)


def create_token(user_id: int) -> str:
    payload = {"sub": str(user_id), "exp": int(time.time()) + 7 * 24 * 3600}
    return jwt.encode(payload, config.JWT_SECRET, algorithm="HS256")


def current_user_id(authorization: str = Header(default="")) -> int:
    """FastAPI dependency: reads 'Authorization: Bearer <token>' and returns the user id."""
    try:
        token = authorization.removeprefix("Bearer ")
        return int(jwt.decode(token, config.JWT_SECRET, algorithms=["HS256"])["sub"])
    except Exception:
        raise HTTPException(status_code=401, detail="Please log in.")
