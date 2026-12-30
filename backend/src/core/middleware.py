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


def route_pattern(request: Request) -> str:
    return getattr(request.scope.get("route"), "path", "unmatched")


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Logs every incoming request with timing information."""

    async def dispatch(self, request: Request, call_next):
        start_time = time.time()

        response = await call_next(request)

        # Log response with timing
        duration_ms = (time.time() - start_time) * 1000
        logger.info(
            f"← {request.method} {route_pattern(request)} "
            f"[{response.status_code}] [{duration_ms:.1f}ms]"
        )

        # Add timing header
        response.headers["X-Process-Time-Ms"] = f"{duration_ms:.1f}"
        return response


class AuditMiddleware(BaseHTTPMiddleware):
    """
    Audit trail middleware for sensitive operations.
    Log mutation outcomes without storing credentials.
    """

    MUTATION_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)

        if request.method in self.MUTATION_METHODS:
            has_auth = "Authorization" in request.headers
            logger.info(
                f"AUDIT: {request.method} {route_pattern(request)} "
                f"[Authorization present: {has_auth}] "
                f"[Status: {response.status_code}]"
            )

        return response
