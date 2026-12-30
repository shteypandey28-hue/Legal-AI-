"""
LexDraft AI — Application Configuration
========================================
Centralized settings management using Pydantic Settings.
All configuration is loaded from environment variables / .env file.
"""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # ── Application ──────────────────────────────────────────
    ADMIN_SECRET: str = ""
    APP_NAME: str = "LexDraft AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # ── Security ─────────────────────────────────────────────
    SECRET_KEY: str = "dev-secret-key-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    ALGORITHM: str = "HS256"

    # ── Database ─────────────────────────────────────────────
    DATABASE_URL: str = "sqlite+aiosqlite:///./lexdraft.db"

    # ── Google Gemini AI ─────────────────────────────────────
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-pro"
    GEMINI_FLASH_MODEL: str = "gemini-2.5-flash"
    GEMINI_MODEL: str = "gemini-3-flash-preview"
    GEMINI_FLASH_MODEL: str = "gemini-3.5-flash-lite"

    # ── File Storage ─────────────────────────────────────────
    UPLOAD_DIR: str = "./uploads"
    MAX_FILE_SIZE_MB: int = 50

    # ── CORS ─────────────────────────────────────────────────
    FRONTEND_URL: str = "http://localhost:3000"

    # ── Google Document AI (Phase 2) ─────────────────────────
    GOOGLE_CLOUD_PROJECT: Optional[str] = None
    DOCUMENT_AI_PROCESSOR_ID: Optional[str] = None

    # ── Pinecone (Phase 2) ───────────────────────────────────
    PINECONE_API_KEY: Optional[str] = None
    PINECONE_INDEX: Optional[str] = None

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": True,
    }


# Singleton settings instance
settings = Settings()
