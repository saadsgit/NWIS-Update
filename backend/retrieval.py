"""Small, dependency-free BM25 retriever for the generated NWIS corpus."""

from __future__ import annotations

import json
import math
import re
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path

TOKEN_RE = re.compile(r"[a-z0-9]+(?:['’-][a-z0-9]+)?", re.IGNORECASE)
STOP_WORDS = {
    "a", "about", "an", "and", "are", "as", "at", "be", "been", "but", "by",
    "can", "could", "do", "does", "for", "from", "had", "has", "have", "how",
    "i", "if", "in", "into", "is", "it", "its", "me", "more", "my", "of", "on",
    "or", "our", "please", "should", "so", "that", "the", "their", "them", "there",
    "these", "they", "this", "to", "us", "was", "we", "were", "what", "when",
    "where", "which", "who", "why", "will", "with", "would", "you", "your",
}


def tokenize(text: str) -> list[str]:
    return [token.lower().replace("’", "'") for token in TOKEN_RE.findall(text) if token.lower() not in STOP_WORDS]


@dataclass(frozen=True)
class SearchResult:
    id: str
    title: str
    url: str
    text: str
    score: float
    source_type: str


class CorpusError(RuntimeError):
    pass


class Retriever:
    """Load generated chunks and rank them with BM25 plus small metadata boosts."""

    def __init__(self, corpus_path: str | Path):
        path = Path(corpus_path)
        if not path.exists():
            raise CorpusError(
                f"Corpus not found at {path}. Run `python backend/ingest.py` after building the Astro site."
            )

        payload = json.loads(path.read_text(encoding="utf-8"))
        self.version = str(payload.get("version", "unknown"))
        self.generated_at = str(payload.get("generated_at", "unknown"))
        self.chunks = payload.get("chunks", [])
        if not isinstance(self.chunks, list) or not self.chunks:
            raise CorpusError("The corpus contains no searchable chunks.")

        self._tokens: list[list[str]] = []
        self._term_frequencies: list[Counter[str]] = []
        document_frequency: defaultdict[str, int] = defaultdict(int)

        for chunk in self.chunks:
            tokens = tokenize(f"{chunk.get('title', '')} {chunk.get('text', '')}")
            frequencies = Counter(tokens)
            self._tokens.append(tokens)
            self._term_frequencies.append(frequencies)
            for term in frequencies:
                document_frequency[term] += 1

        self._document_frequency = dict(document_frequency)
        self._document_count = len(self.chunks)
        self._average_length = sum(map(len, self._tokens)) / max(self._document_count, 1)

    def search(self, query: str, limit: int = 6) -> list[SearchResult]:
        query_tokens = tokenize(query)
        if not query_tokens:
            return []

        query_terms = Counter(query_tokens)
        normalized_query = " ".join(query_tokens)
        ranked: list[SearchResult] = []
        k1 = 1.5
        b = 0.72

        for index, chunk in enumerate(self.chunks):
            frequencies = self._term_frequencies[index]
            document_length = max(len(self._tokens[index]), 1)
            score = 0.0

            for term, query_frequency in query_terms.items():
                frequency = frequencies.get(term, 0)
                if not frequency:
                    continue
                document_frequency = self._document_frequency.get(term, 0)
                inverse_document_frequency = math.log(
                    1 + (self._document_count - document_frequency + 0.5) / (document_frequency + 0.5)
                )
                denominator = frequency + k1 * (1 - b + b * document_length / self._average_length)
                score += inverse_document_frequency * (frequency * (k1 + 1) / denominator) * min(query_frequency, 2)

            title_tokens = set(tokenize(str(chunk.get("title", ""))))
            score += 0.28 * len(set(query_tokens) & title_tokens)

            chunk_text = " ".join(tokenize(str(chunk.get("text", ""))))
            if len(query_tokens) > 1 and normalized_query in chunk_text:
                score += 1.25

            if score <= 0:
                continue

            ranked.append(
                SearchResult(
                    id=str(chunk.get("id", index)),
                    title=str(chunk.get("title", "NWIS website")),
                    url=str(chunk.get("url", "")),
                    text=str(chunk.get("text", "")),
                    score=round(score, 4),
                    source_type=str(chunk.get("source_type", "page")),
                )
            )

        ranked.sort(key=lambda result: result.score, reverse=True)
        return ranked[:limit]
