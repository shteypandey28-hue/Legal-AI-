"""
LexDraft AI — Auth Router
==========================
API endpoints for user registration, login, and profile.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.database import get_db
from src.auth.schemas import (
    RegisterRequest, LoginRequest, TokenResponse, UserResponse, 
    GoogleLoginRequest, SendOTPRequest, VerifyOTPRequest, UserOnboardRequest,
    PasswordResetOTPRequest, PasswordResetVerifyRequest, PasswordResetUpdate
)
from src.auth.dependencies import get_current_user
from src.auth.models import User
from src.auth import service as auth_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=201)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Register a new user account and return JWT token."""
    return await auth_service.register_user(db, data)


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return JWT token."""
    return await auth_service.login_user(db, data)


@router.get("/me", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    """Get the current authenticated user's profile."""
    return UserResponse.model_validate(current_user)

@router.post("/google", response_model=TokenResponse)
async def google_login(data: GoogleLoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user with Google OAuth."""
    return await auth_service.login_with_google(db, data)

@router.post("/otp/send")
async def send_otp(data: SendOTPRequest, db: AsyncSession = Depends(get_db)):
    """Send OTP to mobile number."""
    return await auth_service.send_mobile_otp(db, data)

@router.post("/otp/verify", response_model=TokenResponse)
async def verify_otp(data: VerifyOTPRequest, db: AsyncSession = Depends(get_db)):
    """Verify OTP and authenticate user."""
    return await auth_service.verify_mobile_otp(db, data)

@router.post("/onboard", response_model=UserResponse)
async def onboard_user(
    data: UserOnboardRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Complete user onboarding and update profile."""
    return await auth_service.complete_onboarding(db, current_user.id, data)

# ── Password Reset Endpoints ─────────────────────────────────

@router.post("/password-reset/send-otp")
async def send_password_reset_otp(data: PasswordResetOTPRequest, db: AsyncSession = Depends(get_db)):
    """Send OTP to email for password reset."""
    return await auth_service.send_password_reset_otp(db, data)

@router.post("/password-reset/verify-otp")
async def verify_password_reset_otp(data: PasswordResetVerifyRequest):
    """Verify email OTP for password reset."""
    return await auth_service.verify_password_reset_otp(data)

@router.post("/password-reset/update")
async def update_password(data: PasswordResetUpdate, db: AsyncSession = Depends(get_db)):
    """Update password using verified OTP."""
    return await auth_service.update_password(db, data)
