"""Signup and login."""
import sqlite3

from fastapi import APIRouter, Depends, HTTPException

from app import auth
from app.db import get_db
from app.schemas import LoginRequest, SignupRequest

router = APIRouter(prefix="/auth")


@router.post("/signup")
def signup(body: SignupRequest, db=Depends(get_db)):
    try:
        cur = db.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            (body.name, body.email.lower(), auth.hash_password(body.password)),
        )
        db.commit()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    return {"token": auth.create_token(cur.lastrowid), "name": body.name}


@router.post("/login")
def login(body: LoginRequest, db=Depends(get_db)):
    user = db.execute("SELECT * FROM users WHERE email = ?", (body.email.lower(),)).fetchone()
    if not user or not auth.verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Wrong email or password.")
    return {"token": auth.create_token(user["id"]), "name": user["name"]}
