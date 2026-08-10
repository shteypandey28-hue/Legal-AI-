"""
LexDraft AI — Gemini Client
=============================
Wrapper around the Google Generative AI SDK with retry logic,
model selection, and structured output handling.
"""

import logging
import json
from typing import Optional
from src.core.config import settings
from src.core.exceptions import AIServiceException

logger = logging.getLogger("lexdraft.gemini")


class GeminiClient:
    """Client wrapper for Google Gemini API."""

    def __init__(self):
        self._client = None
        self._model_name = settings.GEMINI_MODEL
        self._flash_model_name = settings.GEMINI_FLASH_MODEL

    def _get_client(self):
        """Lazy initialization of the Gemini client."""
        if self._client is None:
            try:
                import google.generativeai as genai
                genai.configure(api_key=settings.GEMINI_API_KEY)
                self._client = genai
            except Exception as e:
                logger.error(f"Failed to initialize Gemini client: {e}")
                raise AIServiceException(
                    detail="AI service configuration error. Please check API key."
                )
        return self._client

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
        Generate text using Gemini.

        Args:
            prompt: The user prompt.
            system_instruction: System-level instruction for the model.
            use_flash: If True, uses the faster/cheaper Flash model.
            temperature: Controls randomness (0.0-1.0). Lower = more precise.
            max_tokens: Maximum tokens in response.
            mime_type: MIME type of the file (e.g., 'image/png').
            file_data: Raw bytes of the file.

        Returns:
            Generated text string.
        """
        genai = self._get_client()
        model_name = self._flash_model_name if use_flash else self._model_name

        try:
            model = genai.GenerativeModel(
                model_name=model_name,
                system_instruction=system_instruction,
                generation_config=genai.types.GenerationConfig(
                    temperature=temperature,
                    max_output_tokens=max_tokens,
                ),
            )

            contents = []
            if file_data and mime_type:
                contents.append({
                    "mime_type": mime_type,
                    "data": file_data
                })
            contents.append(prompt)

            response = await model.generate_content_async(contents)

            if response and response.text:
                return response.text
            else:
                logger.warning(f"Empty response from Gemini for model {model_name}")
                raise AIServiceException(
                    detail="AI generated an empty response. Please try again."
                )

        except AIServiceException:
            raise
        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            raise AIServiceException(
                detail=f"AI service error: {str(e)}"
            )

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
            Parsed JSON dictionary.
        """
        json_instruction = (
            (system_instruction or "")
            + "\n\nIMPORTANT: Return ONLY valid JSON. No markdown formatting, "
            "no code blocks, no explanation. Just the raw JSON object."
        )

        response_text = await self.generate(
            prompt=prompt,
            system_instruction=json_instruction,
            use_flash=use_flash,
            temperature=temperature,
        )

        # Clean up the response — remove markdown code blocks if present
        cleaned = response_text.strip()
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        if cleaned.startswith("```"):
            cleaned = cleaned[3:]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()

        try:
            return json.loads(cleaned)
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse Gemini JSON response: {e}\nResponse: {cleaned[:500]}")
            # Return as wrapped text if JSON parsing fails
            return {"raw_response": response_text, "parse_error": str(e)}


# Singleton instance
gemini_client = GeminiClient()
