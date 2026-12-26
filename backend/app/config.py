"""All settings, read once from environment variables."""
import os

from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
LLM_BASE_URL = "https://api.groq.com/openai/v1"  # Groq speaks the OpenAI API format
JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret-change-me")
DB_PATH = os.getenv("DB_PATH", "data/app.db")
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")]
