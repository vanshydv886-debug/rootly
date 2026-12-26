"""App entry point."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import config
from app.db import init_db
from app.routes import auth, complaints


@asynccontextmanager
async def lifespan(app):
    init_db()  # runs once at startup
    yield


app = FastAPI(title="Complaint Root-Cause Analyzer", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=config.ALLOWED_ORIGINS, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router)
app.include_router(complaints.router)


@app.get("/health")
def health():
    return {"status": "ok"}
