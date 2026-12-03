"""Fish Audio text-to-speech adapter."""

from __future__ import annotations

import os
import re

import requests

CITATION_RE = re.compile(r"\s*\[\d+(?:\s*,\s*\d+)*\]")
MARKDOWN_BOLD_RE = re.compile(r"\*\*([^*]+)\*\*")


class TTSConfigurationError(RuntimeError):
    pass


class TTSProviderError(RuntimeError):
    pass


def clean_for_speech(text: str) -> str:
    without_citations = CITATION_RE.sub("", text)
    return MARKDOWN_BOLD_RE.sub(r"\1", without_citations).strip()


def request_speech(text: str) -> requests.Response:
    api_key = os.getenv("FISH_AUDIO_API_KEY", "").strip()
    if not api_key:
        raise TTSConfigurationError("FISH_AUDIO_API_KEY is not configured")

    payload: dict[str, object] = {
        "text": clean_for_speech(text),
        "format": "mp3",
        "sample_rate": 44100,
        "mp3_bitrate": 128,
        "normalize": True,
        "language": "en",
        "latency": os.getenv("FISH_AUDIO_LATENCY", "balanced"),
        "prosody": {
            "speed": float(os.getenv("FISH_AUDIO_SPEED", "0.95")),
            "volume": 0,
            "normalize_loudness": True,
        },
    }
    reference_id = os.getenv("FISH_AUDIO_REFERENCE_ID", "").strip()
    if reference_id:
        payload["reference_id"] = reference_id

    response = requests.post(
        "https://api.fish.audio/v1/tts",
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "model": os.getenv("FISH_AUDIO_MODEL", "s3-pro").strip(),
        },
        json=payload,
        stream=True,
        timeout=(10, int(os.getenv("FISH_AUDIO_TIMEOUT_SECONDS", "180"))),
    )
    if response.status_code != 200:
        response.close()
        raise TTSProviderError(f"Fish Audio returned HTTP {response.status_code}")
    return response
