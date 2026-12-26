"""Request shapes. FastAPI validates incoming JSON against these."""
from pydantic import BaseModel, Field


class SignupRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=6, max_length=100)


class LoginRequest(BaseModel):
    email: str
    password: str


class ComplaintRequest(BaseModel):
    product: str = Field(min_length=1, max_length=100)
    text: str = Field(min_length=3, max_length=2000)


class InsightRequest(BaseModel):
    category: str
