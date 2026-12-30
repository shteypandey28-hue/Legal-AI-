"""
LexDraft AI — Gemini Client
=============================
High-performance asynchronous client for Google Gemini API via REST.
Features automated model fallbacks, resilient timeout handling,
and clean Markdown/JSON parsing.
"""

import base64
import json
import logging
from typing import Optional, List
import httpx
from src.core.config import settings
from src.core.exceptions import AIServiceException

logger = logging.getLogger("lexdraft.gemini")

GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models"


class GeminiClient:
    """Client wrapper for Google Gemini API using native async HTTP."""

    def __init__(self):
        self._api_key = settings.GEMINI_API_KEY
        self._model_name = settings.GEMINI_MODEL or "gemini-3-flash-preview"
        self._flash_model_name = settings.GEMINI_FLASH_MODEL or "gemini-3.5-flash-lite"
        # Ordered list of fallback models in case the chosen model is overloaded or times out
        self._fallback_models = [
            "gemini-3-flash-preview",
            "gemini-3.5-flash-lite",
            "gemini-3.1-flash-lite",
        ]

    def _get_candidate_models(self, preferred_model: str) -> List[str]:
        models = [preferred_model]
        for m in self._fallback_models:
            if m not in models:
                models.append(m)
        return models

    async def generate(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        use_flash: bool = False,
        temperature: float = 0.3,
        max_tokens: int = 8192,
        mime_type: Optional[str] = None,
        file_data: Optional[bytes] = None,
    ) -> str:
        """
        Generate text using Gemini via REST API with automated model fallback.

        Args:
            prompt: The user prompt.
            system_instruction: System-level instruction for the model.
            use_flash: If True, uses the faster Flash-lite model.
            temperature: Controls randomness (0.0-1.0). Lower = more precise.
            max_tokens: Maximum tokens in response.
            mime_type: MIME type of the file (e.g., 'application/pdf').
            file_data: Raw bytes of the file.

        Returns:
            Generated text string.
        """
        if not self._api_key:
            raise AIServiceException(detail="GEMINI_API_KEY is not configured. Please check backend/.env.")

        preferred_model = self._flash_model_name if use_flash else self._model_name
        candidate_models = self._get_candidate_models(preferred_model)

        # Build request parts
        parts = []
        if file_data and mime_type:
            encoded_data = base64.b64encode(file_data).decode("utf-8")
            parts.append({
                "inlineData": {
                    "mimeType": mime_type,
                    "data": encoded_data
                }
            })
        parts.append({"text": prompt})

        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": parts,
                }
            ],
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens,
            },
        }

        if system_instruction:
            payload["systemInstruction"] = {
                "parts": [{"text": system_instruction}]
            }

        last_error = None

        for model in candidate_models:
            endpoint = f"{GEMINI_API_URL}/{model}:generateContent"
            headers = {
                "x-goog-api-key": self._api_key,
                "Content-Type": "application/json",
            }

            try:
                logger.info(f"Invoking Gemini model: {model}...")
                async with httpx.AsyncClient(timeout=45.0) as client:
                    response = await client.post(endpoint, headers=headers, json=payload)

                if response.status_code == 200:
                    data = response.json()
                    candidates = data.get("candidates", [])
                    if not candidates:
                        prompt_feedback = data.get("promptFeedback", {})
                        logger.warning(f"No candidates returned for {model}: {prompt_feedback}")
                        continue

                    cand = candidates[0]
                    content_parts = cand.get("content", {}).get("parts", [])
                    # Extract text parts while filtering out internal thought blocks
                    text_parts = [
                        p["text"] for p in content_parts
                        if "text" in p and not p.get("thought", False)
                    ]
                    # If all were thought parts or empty, fall back to any available text
                    if not text_parts:
                        text_parts = [p["text"] for p in content_parts if "text" in p]

                    result_text = "".join(text_parts).strip()
                    if result_text:
                        logger.info(f"Gemini generation successful using {model} ({len(result_text)} chars)")
                        return result_text
                    else:
                        logger.warning(f"Empty text content in candidate for model {model}")
                        continue

                elif response.status_code in (429, 500, 503):
                    logger.warning(
                        f"Gemini {model} returned HTTP {response.status_code}: {response.text[:200]}. Attempting fallback..."
                    )
                    last_error = f"Model {model} returned HTTP {response.status_code}"
                    continue
                else:
                    error_msg = response.text[:300]
                    logger.error(f"Gemini API error ({response.status_code}) on {model}: {error_msg}")
                    last_error = f"HTTP {response.status_code}: {error_msg}"
                    continue

            except httpx.TimeoutException:
                logger.warning(f"Gemini model {model} timed out after 45s. Attempting fallback...")
                last_error = f"Model {model} timed out."
                continue
            except Exception as e:
                logger.error(f"Error calling Gemini model {model}: {e}")
                last_error = str(e)
                continue

        logger.error(f"All Gemini models exhausted. Last error: {last_error}")
        raise AIServiceException(detail=f"AI service error: {last_error or 'All models unavailable'}")

    async def generate_json(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        use_flash: bool = False,
        temperature: float = 0.2,
    ) -> dict:
        """
        Generate structured JSON output from Gemini.

        Returns:
            Parsed JSON dictionary or list wrapped in dict.
        """
        json_instruction = (
            (system_instruction or "")
            + "\n\nIMPORTANT: Return ONLY valid JSON. No markdown formatting, "
            "no code blocks, no explanation. Just the raw JSON object or array."
        )

        response_text = await self.generate(
            prompt=prompt,
            system_instruction=json_instruction,
            use_flash=use_flash,
            temperature=temperature,
        )

        # Clean up markdown code blocks if present
        cleaned = response_text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        elif cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()

        # 1. Direct JSON parse
        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            pass

        # 2. Extract balanced JSON block
        try:
            start_brace = cleaned.find("{")
            start_bracket = cleaned.find("[")
            if start_brace != -1 and (start_bracket == -1 or start_brace < start_bracket):
                end_brace = cleaned.rfind("}")
                if end_brace != -1:
                    return json.loads(cleaned[start_brace : end_brace + 1])
            elif start_bracket != -1:
                end_bracket = cleaned.rfind("]")
                if end_bracket != -1:
                    return json.loads(cleaned[start_bracket : end_bracket + 1])
        except Exception as e:
            logger.error(f"Failed to extract JSON from Gemini response: {e}\nResponse: {cleaned[:300]}")

        return {"raw_response": response_text, "parse_error": "Failed to parse JSON response"}


# Singleton instance
gemini_client = GeminiClient()
