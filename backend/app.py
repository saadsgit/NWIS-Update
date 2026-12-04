"""HTTP API for the grounded NWIS website assistant."""

from __future__ import annotations

import json
import logging
import os
import re
import threading
import time
from collections import defaultdict, deque
from collections.abc import Iterator
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, Response, jsonify, request, stream_with_context

from llm import LLMConfigurationError, rewrite_query_for_retrieval, stream_answer
from retrieval import CorpusError, Retriever, SearchResult
from tts import TTSConfigurationError, TTSProviderError, request_speech

load_dotenv()
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("nwis-chat")

BASE_DIR = Path(__file__).resolve().parent
CORPUS_PATH = Path(os.getenv("RAG_CORPUS_PATH", BASE_DIR / "data" / "corpus.json"))
MAX_MESSAGE_LENGTH = 2_000
MAX_TTS_LENGTH = 4_000
MAX_HISTORY_MESSAGES = 8
REQUESTS_PER_MINUTE = int(os.getenv("CHAT_REQUESTS_PER_MINUTE", "20"))
RELEVANCE_THRESHOLD = float(os.getenv("RAG_RELEVANCE_THRESHOLD", "1.35"))

try:
    retriever = Retriever(CORPUS_PATH)
except CorpusError as error:
    retriever = None
    logger.warning("Chat corpus is unavailable: %s", error)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 24 * 1024

allowed_origins = {
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:4321,http://127.0.0.1:4321,https://www.newworldschool.com.sa",
    ).split(",")
    if origin.strip()
}
rate_buckets: defaultdict[str, deque[float]] = defaultdict(deque)
rate_lock = threading.Lock()


def sse_event(event_type: str, **payload: object) -> str:
    return f"data: {json.dumps({'type': event_type, **payload}, ensure_ascii=False)}\n\n"


def client_ip() -> str:
    forwarded = request.headers.get("X-Forwarded-For", "")
    return (forwarded.split(",", 1)[0] if forwarded else request.remote_addr or "unknown").strip()


def rate_limited() -> bool:
    now = time.monotonic()
    key = client_ip()
    with rate_lock:
        bucket = rate_buckets[key]
        while bucket and bucket[0] < now - 60:
            bucket.popleft()
        if len(bucket) >= REQUESTS_PER_MINUTE:
            return True
        bucket.append(now)
    return False


def validate_messages(value: object) -> tuple[list[dict[str, str]] | None, str | None]:
    if not isinstance(value, list) or not value:
        return None, "Please enter a question."

    validated: list[dict[str, str]] = []
    for message in value[-MAX_HISTORY_MESSAGES:]:
        if not isinstance(message, dict):
            return None, "The conversation format is invalid."
        role = message.get("role")
        content = message.get("content")
        if role not in {"user", "assistant"} or not isinstance(content, str):
            return None, "The conversation format is invalid."
        content = content.strip()
        if not content or len(content) > MAX_MESSAGE_LENGTH:
            return None, f"Each message must contain between 1 and {MAX_MESSAGE_LENGTH} characters."
        validated.append({"role": role, "content": content})

    if validated[-1]["role"] != "user":
        return None, "The latest message must be a visitor question."
    return validated, None


ARABIC_TEXT_RE = re.compile(r"[\u0600-\u06ff]")


def uses_non_latin_letters(value: str) -> bool:
    return any(character.isalpha() and not ("a" <= character.lower() <= "z") for character in value)


def is_greeting(question: str) -> bool:
    compact = re.sub(r"[\s،,.!?؟]+", " ", question.lower()).strip()
    if compact in {"مرحبا", "مرحباً", "أهلا", "أهلاً", "السلام عليكم", "صباح الخير", "مساء الخير"}:
        return True
    normalized = re.sub(r"[^a-z ]", "", question.lower()).strip()
    return normalized in {
        "hello", "hi", "hey", "good morning", "good afternoon", "good evening",
        "hello nwis", "hi nwis", "salam", "assalamu alaikum",
    }


def greeting_answer(question: str) -> str:
    if ARABIC_TEXT_RE.search(question):
        return (
            "مرحباً بكم في مدرسة العالم الجديد العالمية. يمكنني مساعدتكم بمعلومات القبول والبرامج "
            "الدراسية والتقويم والحياة المدرسية والسياسات وبيانات التواصل. كيف يمكنني مساعدتكم؟"
        )
    return (
        "Hello, and welcome to New World International School. I can help with admissions, "
        "academic programmes, school dates, campus life, policies, and contact information. What would you like to know?"
    )


def unrelated_answer(question: str) -> str:
    if ARABIC_TEXT_RE.search(question):
        return (
            "أنا هنا للمساعدة في المعلومات المتعلقة بمدرسة العالم الجديد العالمية، مثل القبول والبرامج "
            "الدراسية والتقويم والمرافق ودعم الطلاب وبيانات التواصل. لا أستطيع الإجابة عن الأسئلة غير المرتبطة بالمدرسة."
        )
    return (
        "I’m here to help with information about New World International School, such as admissions, programmes, "
        "calendar dates, facilities, student support, and school contacts. I’m unable to answer unrelated questions."
    )


SCHOOL_SCOPE_TERMS = {
    "nwis", "school", "admission", "admissions", "admit", "apply", "application", "enrol", "enroll",
    "registration", "registrar", "fee", "fees", "tuition", "payment", "student", "students", "parent",
    "parents", "teacher", "teachers", "staff", "principal", "leadership", "curriculum", "cambridge",
    "edexcel", "igcse", "checkpoint", "exam", "exams", "subject", "subjects", "programme", "programmes",
    "program", "programs", "kindergarten", "grade", "grades", "primary", "middle", "diploma", "level",
    "levels", "term", "calendar", "holiday", "holidays", "eid", "ramadan", "uniform", "transport", "bus",
    "campus", "facility", "facilities", "library", "clinic", "counselling", "counseling", "safety", "attendance",
    "absence", "policy", "policies", "lms", "edconnect", "contact", "phone", "email", "address", "located",
    "location", "hours", "visit", "tour", "accreditation", "cognia", "alumni", "graduate", "graduation",
    "news", "event", "events", "gallery", "house", "houses", "council", "career", "careers", "vacancy",
    "vacancies", "qurtabah", "khobar",
}
FOLLOW_UP_PREFIXES = (
    "what about", "how about", "and ", "tell me more", "can you explain", "how much", "when is it",
    "where is it", "does it", "do they", "is it", "are there", "what documents", "what else",
)


def is_school_scoped(messages: list[dict[str, str]]) -> bool:
    question = messages[-1]["content"].lower().strip()
    terms = set(re.findall(r"[a-z0-9]+", question))
    if terms & SCHOOL_SCOPE_TERMS or "new world international" in question:
        return True

    if question.startswith(FOLLOW_UP_PREFIXES):
        previous_user_messages = [message["content"].lower() for message in messages[:-1] if message["role"] == "user"]
        if previous_user_messages:
            previous_terms = set(re.findall(r"[a-z0-9]+", previous_user_messages[-1]))
            return bool(previous_terms & SCHOOL_SCOPE_TERMS or "new world international" in previous_user_messages[-1])
    return False


def distinct_sources(results: list[SearchResult], limit: int = 6) -> list[SearchResult]:
    distinct: list[SearchResult] = []
    seen: set[str] = set()
    for result in results:
        if result.url in seen:
            continue
        seen.add(result.url)
        distinct.append(result)
        if len(distinct) == limit:
            break
    return distinct


def public_sources(results: list[SearchResult]) -> list[dict[str, str | int]]:
    return [
        {
            "citation": index,
            "title": result.title,
            "url": result.url,
            "type": result.source_type,
        }
        for index, result in enumerate(results, start=1)
    ]


def chat_events(messages: list[dict[str, str]]) -> Iterator[str]:
    question = messages[-1]["content"]

    if is_greeting(question):
        answer = greeting_answer(question)
        yield sse_event("text", content=answer)
        yield sse_event("done", full_text=answer)
        return

    search_query = question
    scope_messages = messages
    initially_scoped = is_school_scoped(messages)

    # The corpus is English, so translate non-English questions before scope
    # classification and retrieval. Also rewrite unknown Latin-script questions
    # so French, Spanish, and similar languages are not rejected as unrelated.
    if uses_non_latin_letters(question) or not initially_scoped:
        try:
            rewritten = rewrite_query_for_retrieval(messages)
        except LLMConfigurationError:
            logger.error("OpenRouter is not configured for multilingual retrieval")
            yield sse_event("error", content="The chat service is not configured yet. Please contact NWIS directly.")
            return
        except Exception:
            logger.exception("Multilingual retrieval query rewrite failed")
            rewritten = ""

        if rewritten:
            search_query = rewritten
            scope_messages = [{"role": "user", "content": rewritten}]

    if is_greeting(search_query):
        answer = greeting_answer(question)
        yield sse_event("text", content=answer)
        yield sse_event("done", full_text=answer)
        return

    if not is_school_scoped(scope_messages):
        answer = unrelated_answer(question)
        yield sse_event("text", content=answer)
        yield sse_event("done", full_text=answer)
        return

    if retriever is None:
        yield sse_event(
            "error",
            content="The school information service is temporarily unavailable. Please use the Contact page to reach NWIS directly.",
        )
        return

    raw_results = retriever.search(search_query, limit=12)
    if not raw_results or raw_results[0].score < RELEVANCE_THRESHOLD:
        answer = unrelated_answer(question)
        yield sse_event("text", content=answer)
        yield sse_event("done", full_text=answer)
        return

    results = distinct_sources(raw_results)
    yield sse_event("sources", sources=public_sources(results))
    full_text = ""
    try:
        for token in stream_answer(messages, results):
            full_text += token
            yield sse_event("text", content=token)
        yield sse_event("done", full_text=full_text.strip(), corpus_version=retriever.version)
    except LLMConfigurationError:
        logger.error("OpenRouter is not configured")
        yield sse_event("error", content="The chat service is not configured yet. Please contact NWIS directly.")
    except Exception:
        logger.exception("The language model request failed")
        yield sse_event(
            "error",
            content="I’m sorry, the chat service could not answer just now. Please try again or contact NWIS directly.",
        )


@app.after_request
def add_response_headers(response: Response) -> Response:
    origin = request.headers.get("Origin", "").rstrip("/")
    if origin in allowed_origins:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/api/chat", methods=["POST", "OPTIONS"])
def chat() -> Response:
    if request.method == "OPTIONS":
        return Response(status=204)
    if rate_limited():
        return jsonify({"error": "Too many requests. Please wait a moment and try again."}), 429

    payload = request.get_json(silent=True) or {}
    messages, error = validate_messages(payload.get("messages"))
    if error or messages is None:
        return jsonify({"error": error}), 400

    return Response(
        stream_with_context(chat_events(messages)),
        content_type="text/event-stream; charset=utf-8",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


@app.route("/api/tts", methods=["POST", "OPTIONS"])
def text_to_speech() -> Response:
    if request.method == "OPTIONS":
        return Response(status=204)
    if rate_limited():
        return jsonify({"error": "Too many requests. Please wait a moment and try again."}), 429

    payload = request.get_json(silent=True) or {}
    text = payload.get("text")
    if not isinstance(text, str) or not text.strip() or len(text) > MAX_TTS_LENGTH:
        return jsonify({"error": f"Speech text must contain between 1 and {MAX_TTS_LENGTH} characters."}), 400

    try:
        upstream = request_speech(text.strip())
    except TTSConfigurationError:
        logger.error("Fish Audio is not configured")
        return jsonify({"error": "Text-to-speech is not configured yet."}), 503
    except TTSProviderError:
        logger.exception("Fish Audio rejected the speech request")
        return jsonify({"error": "Speech is temporarily unavailable."}), 502
    except Exception:
        logger.exception("Fish Audio request failed")
        return jsonify({"error": "Speech is temporarily unavailable."}), 502

    def audio_chunks() -> Iterator[bytes]:
        try:
            for chunk in upstream.iter_content(chunk_size=16 * 1024):
                if chunk:
                    yield chunk
        finally:
            upstream.close()

    return Response(
        stream_with_context(audio_chunks()),
        content_type="audio/mpeg",
        headers={"Cache-Control": "no-store", "Content-Disposition": "inline"},
    )


@app.get("/api/health")
def health() -> Response:
    return jsonify(
        {
            "status": "ok" if retriever is not None else "degraded",
            "corpus_version": retriever.version if retriever else None,
            "corpus_chunks": len(retriever.chunks) if retriever else 0,
            "llm_configured": bool(os.getenv("OPENROUTER_API_KEY", "").strip()),
            "tts_configured": bool(os.getenv("FISH_AUDIO_API_KEY", "").strip()),
        }
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=False, threaded=True)
