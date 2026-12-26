"""SQLite database: schema, connection helper, and sample-data seeding. All SQL lives in this project as plain SQL."""
import json
import sqlite3
from pathlib import Path

from app import config

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS complaints (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    product    TEXT NOT NULL,
    text       TEXT NOT NULL,
    category   TEXT NOT NULL,
    root_cause TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (date('now'))
);
"""


def get_db():
    """FastAPI dependency: one connection per request, always closed."""
    # check_same_thread=False: async routes and this dependency run on different threads
    conn = sqlite3.connect(config.DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row  # rows behave like dicts
    try:
        yield conn
    finally:
        conn.close()


def init_db():
    """Create tables, and load sample complaints if the table is empty."""
    Path(config.DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(config.DB_PATH)
    conn.executescript(SCHEMA)
    if conn.execute("SELECT COUNT(*) FROM complaints").fetchone()[0] == 0:
        rows = json.loads(Path("data/sample_complaints.json").read_text(encoding="utf-8"))
        conn.executemany(
            "INSERT INTO complaints (product, text, category, root_cause, created_at) "
            "VALUES (:product, :text, :category, :root_cause, :created_at)",
            rows,
        )
    conn.commit()
    conn.close()
