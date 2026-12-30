"""
LexDraft AI — Auth Schemas
==========================
Pydantic schemas for authentication request/response validation.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from src.auth.models import UserRole


# ── Request Schemas ──────────────────────────────────────────

class RegisterRequest(BaseModel):
    """Schema for user registration."""
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=255)
    role: UserRole = UserRole.ADVOCATE
    bar_council_id: Optional[str] = None
    phone: Optional[str] = None
    firm_name: Optional[str] = None


class LoginRequest(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


# ── Response Schemas ─────────────────────────────────────────

class TokenResponse(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class UserResponse(BaseModel):
    """Schema for user data in responses."""
    id: int
    email: str
    full_name: str
    role: UserRole
    bar_council_id: Optional[str] = None
    phone: Optional[str] = None
    firm_name: Optional[str] = None
    is_onboarded: bool
    preferred_courts: Optional[str] = None
    practice_areas: Optional[str] = None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}

# ── Google Auth ──────────────────────────────────────────────

class GoogleLoginRequest(BaseModel):
    """Request to authenticate via Google OAuth."""
    credential: str

# ── Mobile OTP Auth ──────────────────────────────────────────

class SendOTPRequest(BaseModel):
    """Request to send an OTP to a mobile number."""
    phone: str

class VerifyOTPRequest(BaseModel):
    """Request to verify an OTP and login."""
    phone: str
    otp: str

class UserOnboardRequest(BaseModel):
    """Request to complete user onboarding (updated schema)."""
    full_name: str
    role: UserRole
    preferred_courts: Optional[str] = None
    practice_areas: Optional[str] = None

# ── Password Reset ───────────────────────────────────────────

class PasswordResetOTPRequest(BaseModel):
    """Request to send a password reset OTP to an email."""
    email: EmailStr

class PasswordResetVerifyRequest(BaseModel):
    """Request to verify the reset OTP."""
    email: EmailStr
    otp: str

class PasswordResetUpdate(BaseModel):
    """Request to update the password with verified OTP."""
    email: EmailStr
    otp: str
    new_password: str = Field(..., min_length=8, max_length=128)
