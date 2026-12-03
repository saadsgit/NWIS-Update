"""Build the chatbot corpus from rendered NWIS pages and public PDF documents."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote

from bs4 import BeautifulSoup
from pypdf import PdfReader

SPACE_RE = re.compile(r"\s+")


def clean_text(value: str) -> str:
    return SPACE_RE.sub(" ", value).strip()


def split_words(text: str, size: int = 190, overlap: int = 32) -> list[str]:
    words = text.split()
    if not words:
        return []
    chunks: list[str] = []
    step = max(size - overlap, 1)
    for start in range(0, len(words), step):
        chunk = words[start : start + size]
        if len(chunk) < 35 and chunks:
            chunks[-1] = f"{chunks[-1]} {' '.join(chunk)}"
            break
        chunks.append(" ".join(chunk))
        if start + size >= len(words):
            break
    return chunks


def source_url_for_html(path: Path, site_dir: Path, base_url: str) -> str:
    relative = path.relative_to(site_dir).as_posix()
    if relative == "index.html":
        route = "/"
    elif relative.endswith("/index.html"):
        route = f"/{relative[:-10]}"
    else:
        route = f"/{relative}"
    return f"{base_url.rstrip('/')}{route}"


def make_id(url: str, index: int) -> str:
    digest = hashlib.sha256(f"{url}:{index}".encode()).hexdigest()[:14]
    return f"nwis-{digest}"


def page_chunks(path: Path, site_dir: Path, base_url: str) -> list[dict[str, str]]:
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    main = soup.find("main")
    if main is None:
        return []

    for element in main.select("script, style, svg, noscript, [data-chat-widget]"):
        element.decompose()

    title = clean_text((soup.title.get_text(" ") if soup.title else path.stem).split("|")[0])
    text = clean_text(main.get_text(" ", strip=True))
    url = source_url_for_html(path, site_dir, base_url)

    return [
        {
            "id": make_id(url, index),
            "title": title,
            "url": url,
            "text": chunk,
            "source_type": "page",
        }
        for index, chunk in enumerate(split_words(text))
    ]


def pdf_chunks(path: Path, site_dir: Path, base_url: str) -> list[dict[str, str]]:
    relative = path.relative_to(site_dir).as_posix()
    url = f"{base_url.rstrip('/')}/{quote(relative)}"
    title = path.stem.replace("-", " ").title()
    chunks: list[dict[str, str]] = []

    try:
        reader = PdfReader(str(path))
    except Exception as error:  # malformed optional downloads should not block page ingestion
        print(f"warning: could not read {path}: {error}")
        return []

    chunk_index = 0
    for page_number, page in enumerate(reader.pages, start=1):
        text = clean_text(page.extract_text() or "")
        for text_chunk in split_words(text):
            chunks.append(
                {
                    "id": make_id(url, chunk_index),
                    "title": f"{title}, page {page_number}",
                    "url": f"{url}#page={page_number}",
                    "text": text_chunk,
                    "source_type": "document",
                }
            )
            chunk_index += 1
    return chunks


def build_corpus(site_dir: Path, output: Path, base_url: str) -> dict:
    if not site_dir.exists():
        raise SystemExit(f"Site directory does not exist: {site_dir}. Run `npm run build` first.")

    chunks: list[dict[str, str]] = []
    for path in sorted(site_dir.rglob("*.html")):
        if path.name == "404.html":
            continue
        chunks.extend(page_chunks(path, site_dir, base_url))

    for path in sorted(site_dir.rglob("*.pdf")):
        chunks.extend(pdf_chunks(path, site_dir, base_url))

    generated_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    fingerprint = hashlib.sha256(
        "\n".join(f"{chunk['url']}\n{chunk['text']}" for chunk in chunks).encode()
    ).hexdigest()[:16]
    payload = {
        "version": fingerprint,
        "generated_at": generated_at,
        "base_url": base_url,
        "chunk_count": len(chunks),
        "chunks": chunks,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-dir", type=Path, default=Path("dist"))
    parser.add_argument("--output", type=Path, default=Path("backend/data/corpus.json"))
    parser.add_argument("--base-url", default="https://www.newworldschool.com.sa")
    args = parser.parse_args()
    payload = build_corpus(args.site_dir, args.output, args.base_url)
    print(f"Wrote {payload['chunk_count']} chunks to {args.output} (version {payload['version']}).")


if __name__ == "__main__":
    main()
