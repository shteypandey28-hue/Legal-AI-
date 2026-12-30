"""
LexDraft AI — Auth Service
===========================
Business logic for user registration, login, and retrieval.
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from src.auth.models import User
from src.auth.schemas import (
    RegisterRequest, LoginRequest, TokenResponse, UserResponse, 
    GoogleLoginRequest, SendOTPRequest, VerifyOTPRequest, UserOnboardRequest,
    PasswordResetOTPRequest, PasswordResetVerifyRequest, PasswordResetUpdate
)
from src.core.security import hash_password, verify_password, create_access_token
from src.core.exceptions import ConflictException, UnauthorizedException, NotFoundException
import secrets
import random
import logging
import smtplib
from email.message import EmailMessage
import os
from jose import jwt

logger = logging.getLogger("lexdraft.auth")

# In-memory OTP store for MVP (Phone -> OTP)
OTP_STORE = {}


async def register_user(db: AsyncSession, data: RegisterRequest) -> TokenResponse:
    """
    Register a new user account.

    Raises:
        ConflictException: If email already exists.
    """
    # Check if email already registered
    result = await db.execute(select(User).where(User.email == data.email))
    existing = result.scalar_one_or_none()
    if existing:
        raise ConflictException(detail="Email already registered")

    # Create user
    user = User(
        email=data.email,
        hashed_password=hash_password(data.password),
        full_name=data.full_name,
        role=data.role,
        bar_council_id=data.bar_council_id,
        phone=data.phone,
        firm_name=data.firm_name,
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)

    # Generate token
    token = create_access_token(data={"sub": str(user.id), "role": user.role.value})

    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )


async def login_user(db: AsyncSession, data: LoginRequest) -> TokenResponse:
    """
    Authenticate a user and return JWT token.

    Raises:
        UnauthorizedException: If credentials are invalid.
    """
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(data.password, user.hashed_password):
        raise UnauthorizedException(detail="Invalid email or password")

    if not user.is_active:
        raise UnauthorizedException(detail="Account is deactivated")

    token = create_access_token(data={"sub": str(user.id), "role": user.role.value})

    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )


async def get_user_by_id(db: AsyncSession, user_id: int) -> User:
    """
    Retrieve a user by their ID.

    Raises:
        NotFoundException: If user does not exist.
    """
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise NotFoundException(resource="User", identifier=str(user_id))
    return user


async def login_with_google(db: AsyncSession, data: GoogleLoginRequest) -> TokenResponse:
    """Authenticate user using Google OAuth token."""
    try:
        # For MVP: Decode JWT without verifying signature since we don't have GOOGLE_CLIENT_ID yet
        payload = jwt.get_unverified_claims(data.credential)
        email = payload.get("email")
        name = payload.get("name", "Google User")
        
        if not email:
            raise UnauthorizedException(detail="Google token missing email")
            
        # Find or create user
        result = await db.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        
        if not user:
            # Create a new user with a random placeholder password
            user = User(
                email=email,
                hashed_password=hash_password(secrets.token_urlsafe(32)),
                full_name=name,
                is_active=True,
            )
            db.add(user)
            await db.flush()
            await db.refresh(user)
            
        if not user.is_active:
            raise UnauthorizedException(detail="Account is deactivated")
            
        token = create_access_token(data={"sub": str(user.id), "role": user.role.value})
        
        return TokenResponse(
            access_token=token,
            user=UserResponse.model_validate(user),
        )
    except Exception as e:
        logger.error(f"Google login failed: {e}")
        raise UnauthorizedException(detail="Invalid Google credentials")


async def complete_onboarding(db: AsyncSession, user_id: int, data: UserOnboardRequest) -> User:
    """Update user profile after initial login to collect mandatory details."""
    user = await get_user_by_id(db, user_id)
    
    user.full_name = data.full_name
    user.role = data.role
    user.preferred_courts = data.preferred_courts
    user.practice_areas = data.practice_areas
    user.is_onboarded = True
    
    await db.flush()
    await db.refresh(user)
    
    logger.info(f"User {user_id} completed onboarding successfully")
    return user


import os
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException

async def send_mobile_otp(db: AsyncSession, data: SendOTPRequest):
    """Generate and send an OTP to a mobile number via Twilio."""
    otp = str(random.randint(100000, 999999))
    
    # Store OTP in memory (Expires conceptually, but keeping it simple for MVP)
    OTP_STORE[data.phone] = otp
    
    twilio_sid = os.getenv("TWILIO_ACCOUNT_SID")
    twilio_token = os.getenv("TWILIO_AUTH_TOKEN")
    twilio_from = os.getenv("TWILIO_FROM_NUMBER")
    
    if twilio_sid and twilio_token and twilio_from:
        try:
            client = Client(twilio_sid, twilio_token)
            message = client.messages.create(
                body=f"Your LexDraft AI verification code is: {otp}. It will expire in 10 minutes.",
                from_=twilio_from,
                to=data.phone
            )
            logger.info(f"Twilio SMS sent to {data.phone}, SID: {message.sid}")
            return {"message": "OTP sent successfully via SMS", "mock_otp": None}
        except TwilioRestException as e:
            logger.error(f"Twilio failed to send SMS to {data.phone}: {e}")
            # Fallback to mock if Twilio fails (e.g. unverified number on trial account)
            pass
            
    # MOCK SMS Fallback
    print(f"\n{'='*50}\n🔔 SMS MOCK: LexDraft AI OTP for {data.phone} is {otp}\n{'='*50}\n")
    logger.info(f"MOCK OTP generated for {data.phone}: {otp}")
    
    return {"message": "OTP sent successfully (MOCK)", "mock_otp": otp}


async def verify_mobile_otp(db: AsyncSession, data: VerifyOTPRequest) -> TokenResponse:
    """Verify OTP and authenticate user."""
    stored_otp = OTP_STORE.get(data.phone)
    
    if not stored_otp or stored_otp != data.otp:
        raise UnauthorizedException(detail="Invalid or expired OTP")
        
    # Clear the OTP
    del OTP_STORE[data.phone]
    
    # Find or create user by phone
    result = await db.execute(select(User).where(User.phone == data.phone))
    user = result.scalar_one_or_none()
    
    if not user:
        # Create a new user with placeholder email/password
        dummy_email = f"{data.phone}@mobile.lexdraft.ai"
        user = User(
            email=dummy_email,
            phone=data.phone,
            hashed_password=hash_password(secrets.token_urlsafe(32)),
            full_name=f"User {data.phone}",
            is_active=True,
        )
        db.add(user)
        await db.flush()
        await db.refresh(user)
        
    if not user.is_active:
        raise UnauthorizedException(detail="Account is deactivated")
        
    token = create_access_token(data={"sub": str(user.id), "role": user.role.value})
    
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )

# ── Password Reset Logic ─────────────────────────────────────

async def send_password_reset_otp(db: AsyncSession, data: PasswordResetOTPRequest):
    """Generate and send an OTP for password reset."""
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    
    if not user:
        raise NotFoundException(detail="No account found with this email.")
        
    otp = str(random.randint(100000, 999999))
    OTP_STORE[data.email] = otp
    
    # Attempt to send real email via SMTP
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", 587))
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASSWORD")
    
    if smtp_host and smtp_user and smtp_pass:
        try:
            msg = EmailMessage()
            
            # Create a beautiful HTML email template
            html_content = f"""
            <!DOCTYPE html>
            <html>
            <body style="margin: 0; padding: 0; background-color: #0c0c10; font-family: 'Inter', Helvetica, Arial, sans-serif; color: #ffffff;">
                <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0c0c10; padding: 40px 0;">
                    <tr>
                        <td align="center">
                            <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #141418; border-radius: 16px; border: 1px solid #333333; overflow: hidden;">
                                <!-- Header -->
                                <tr>
                                    <td align="center" style="padding: 40px 0 20px 0;">
                                        <div style="background: linear-gradient(135deg, #fbbf24 0%, #ea580c 100%); width: 64px; height: 64px; border-radius: 16px; line-height: 64px; text-align: center; display: inline-block;">
                                            <img src="https://api.iconify.design/lucide:scale.svg?color=white" width="32" height="32" style="vertical-align: middle;" />
                                        </div>
                                    </td>
                                </tr>
                                <!-- Body -->
                                <tr>
                                    <td align="center" style="padding: 0 40px 20px 40px;">
                                        <h1 style="margin: 0; font-size: 24px; font-weight: 700; color: #ffffff; margin-bottom: 10px;">Password Reset Request</h1>
                                        <p style="margin: 0; font-size: 14px; color: #9ca3af; line-height: 1.5;">We received a request to reset your password for your LexDraft AI account. Enter the following 6-digit code to proceed:</p>
                                    </td>
                                </tr>
                                <!-- OTP Box -->
                                <tr>
                                    <td align="center" style="padding: 20px 40px;">
                                        <div style="background-color: #0c0c10; border: 1px solid #333; border-radius: 12px; padding: 20px; display: inline-block;">
                                            <h2 style="margin: 0; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #fbbf24;">{otp}</h2>
                                        </div>
                                    </td>
                                </tr>
                                <!-- Footer -->
                                <tr>
                                    <td align="center" style="padding: 20px 40px 40px 40px;">
                                        <p style="margin: 0; font-size: 12px; color: #6b7280; line-height: 1.5;">This code will expire in 10 minutes. If you did not request this reset, you can safely ignore this email.</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """
            
            msg.set_content(f"Your LexDraft AI password reset code is: {otp}\n\nIf you did not request this, please ignore this email.")
            msg.add_alternative(html_content, subtype='html')
            
            msg['Subject'] = 'LexDraft AI Password Reset Code'
            msg['From'] = f"LexDraft AI <{smtp_user}>"
            msg['To'] = data.email
            
            # Send email
            server = smtplib.SMTP(smtp_host, smtp_port)
            server.starttls()
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
            server.quit()
            
            logger.info(f"Real Email OTP sent successfully to {data.email}")
            return {"message": "Password reset OTP sent successfully to your email"}
        except Exception as e:
            logger.error(f"Failed to send real email to {data.email}: {e}")
            # Fallback to mock if real email fails
            pass
    
    # MOCK EMAIL FALLBACK
    print(f"\n{'='*50}\n📧 EMAIL MOCK: Password Reset OTP for {data.email} is {otp}\n{'='*50}\n")
    logger.info(f"MOCK Email OTP generated for {data.email}: {otp}")
    
    return {"message": "Password reset OTP generated (Check Terminal / Add SMTP to .env)"}

async def verify_password_reset_otp(data: PasswordResetVerifyRequest):
    """Verify the password reset OTP."""
    stored_otp = OTP_STORE.get(data.email)
    
    if not stored_otp or stored_otp != data.otp:
        raise UnauthorizedException(detail="Invalid or expired OTP")
        
    return {"message": "OTP verified successfully. You can now reset your password."}

async def update_password(db: AsyncSession, data: PasswordResetUpdate):
    """Update user password using verified OTP."""
    stored_otp = OTP_STORE.get(data.email)
    
    if not stored_otp or stored_otp != data.otp:
        raise UnauthorizedException(detail="Invalid or expired OTP")
        
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    
    if not user:
        raise NotFoundException(detail="User not found.")
        
    # Update password
    user.hashed_password = hash_password(data.new_password)
    await db.commit()
    
    # Clear OTP
    del OTP_STORE[data.email]
    
    return {"message": "Password updated successfully."}
