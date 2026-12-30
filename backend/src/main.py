"""
LexDraft AI — Application Entry Point
=======================================
FastAPI application initialization with all routers,
middleware, CORS, and lifecycle management.
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.core.config import settings
from src.core.database import init_db, close_db
from src.core.middleware import RequestLoggingMiddleware, AuditMiddleware

# ── Configure Logging ────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO if settings.DEBUG else logging.WARNING,
    format="%(asctime)s | %(name)s | %(levelname)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("lexdraft")


# ── Application Lifecycle ────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    logger.info(f"🚀 {settings.APP_NAME} v{settings.APP_VERSION} starting...")
    await init_db()
    logger.info("✅ Database initialized")
    yield
    await close_db()
    logger.info("👋 Application shutdown complete")


# ── Create Application ───────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Enterprise-Grade Legal AI Operating System specialized for "
        "Writ Petitions & Service Matters of Government Employees in Uttar Pradesh"
    ),
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/api/docs" if settings.DEBUG else None,
    redoc_url="/api/redoc" if settings.DEBUG else None,
)


# ── CORS ─────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Custom Middleware ────────────────────────────────────────
app.add_middleware(RequestLoggingMiddleware)
app.add_middleware(AuditMiddleware)


# ── Register Routers ────────────────────────────────────────
from src.auth.router import router as auth_router
from src.cases.router import router as cases_router
from src.cases.template_router import router as template_router
from src.documents.router import router as documents_router
from src.ai.router import router as ai_router
from src.export.router import router as export_router
from src.admin.router import router as admin_router
from src.library.router import router as library_router

app.include_router(auth_router, prefix="/api")
app.include_router(cases_router, prefix="/api")
app.include_router(template_router, prefix="/api")
app.include_router(documents_router, prefix="/api")
app.include_router(ai_router, prefix="/api")
app.include_router(export_router, prefix="/api")
app.include_router(admin_router, prefix="/api")
app.include_router(library_router, prefix="/api")

# ── Health Check ─────────────────────────────────────────────
@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.get("/")
async def root():
    """Root endpoint redirect."""
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "docs": "/api/docs",
        "health": "/api/health",
    }
