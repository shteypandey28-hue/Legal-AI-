"""
LexDraft AI — Middleware
========================
Request logging, audit trail, and timing middleware.
"""

import time
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger("lexdraft")


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Logs every incoming request with timing information."""

    async def dispatch(self, request: Request, call_next):
        start_time = time.time()

        # Log incoming request
        logger.info(
            f"→ {request.method} {request.url.path} "
            f"[Client: {request.client.host if request.client else 'unknown'}]"
        )

        response = await call_next(request)

        # Log response with timing
        duration_ms = (time.time() - start_time) * 1000
        logger.info(
            f"← {request.method} {request.url.path} "
            f"[{response.status_code}] [{duration_ms:.1f}ms]"
        )

        # Add timing header
        response.headers["X-Process-Time-Ms"] = f"{duration_ms:.1f}"
        return response


class AuditMiddleware(BaseHTTPMiddleware):
    """
    Audit trail middleware for sensitive operations.
    Logs mutations (POST, PUT, PATCH, DELETE) with user context.
    """

    MUTATION_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)

        if request.method in self.MUTATION_METHODS:
            # Extract user from authorization header if present
            auth_header = request.headers.get("Authorization", "anonymous")
            logger.info(
                f"AUDIT: {request.method} {request.url.path} "
                f"[User: {auth_header[:20]}...] "
                f"[Status: {response.status_code}]"
            )

        return response
