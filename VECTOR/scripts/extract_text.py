"""Extract selectable text from the VECTOR source library.

Writes one .txt per source PDF to VECTOR/extraction/text/<subject>/<file>.txt
and a JSON index to VECTOR/extraction/text_index.json.

The extraction is deliberately separate from interpretation: the .txt files are
the verbatim page text of the originals, and the index records the sha256 and
page count of the document each file came from. Authoring tools consume this
text; they never silently edit the originals.

Usage:
    python VECTOR/scripts/extract_text.py [--only SUBJECT] [--limit N]
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

try:
    import pymupdf
except ImportError:  # pragma: no cover
    try:
        import fitz as pymupdf  # type: ignore
    except ImportError:
        sys.exit("PyMuPDF is required: pip install pymupdf")

REPO = Path(__file__).resolve().parents[2]
ORIGINALS = REPO / "VECTOR" / "source_library" / "originals"
INVENTORY = REPO / "VECTOR" / "source_library" / "inventory" / "document_inventory.csv"
OUT_DIR = REPO / "VECTOR" / "extraction" / "text"
INDEX = REPO / "VECTOR" / "extraction" / "text_index.json"


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def safe_name(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "_", name).strip("_") or "document"


def read_inventory() -> list[dict]:
    import csv

    if not INVENTORY.exists():
        return []
    with INVENTORY.open(encoding="utf-8", newline="") as fh:
        return list(csv.DictReader(fh))


def extract(pdf: Path, subject: str) -> dict | None:
    try:
        doc = pymupdf.open(pdf)
    except Exception as exc:  # pragma: no cover - unreadable source
        return {"error": str(exc)}
    pages: list[dict] = []
    for number, page in enumerate(doc, start=1):
        try:
            text = page.get_text("text")
        except Exception:
            text = ""
        pages.append({"page": number, "text": text, "chars": len(text.strip())})
    result = {
        "source_path": str(pdf.relative_to(REPO)).replace("\\", "/"),
        "filename": pdf.name,
        "subject": subject,
        "page_count": doc.page_count,
        "pages": pages,
        "text_chars": sum(p["chars"] for p in pages),
    }
    doc.close()
    return result


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="restrict to a single subject")
    ap.add_argument("--limit", type=int, default=0, help="max documents per subject")
    args = ap.parse_args()

    inventory = read_inventory()
    by_sha = {row["sha256"]: row for row in inventory if row.get("sha256")}

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    index: list[dict] = []
    seen: set[str] = set()

    for pdf in sorted(ORIGINALS.rglob("*")):
        if not pdf.is_file() or pdf.suffix.lower() != ".pdf":
            continue
        subject = pdf.relative_to(ORIGINALS).parts[0].split("-")[0]
        if args.only and subject != args.only:
            continue
        digest = sha256_of(pdf)
        if digest in seen:
            continue
        seen.add(digest)

        record = extract(pdf, subject)
        if record is None:
            continue
        if "error" in record:
            print(f"  ! {pdf.name}: {record['error']}")
            continue

        target_dir = OUT_DIR / safe_name(subject)
        target_dir.mkdir(parents=True, exist_ok=True)
        target = target_dir / (safe_name(pdf.stem) + ".txt")
        with target.open("w", encoding="utf-8", newline="\n") as fh:
            for page in record["pages"]:
                fh.write(f"\n===== PAGE {page['page']} =====\n")
                fh.write(page["text"])

        row = by_sha.get(digest, {})
        index.append(
            {
                "document_id": row.get("document_id", ""),
                "filename": pdf.name,
                "subject": subject,
                "sha256": digest,
                "page_count": record["page_count"],
                "text_chars": record["text_chars"],
                "text_path": str(target.relative_to(REPO)).replace("\\", "/"),
                "source_path": record["source_path"],
            }
        )
        print(
            f"  + {subject:<34} {pdf.name[:48]:<50} "
            f"{record['page_count']:>4}p {record['text_chars']:>8} chars"
        )

    INDEX.write_text(
        json.dumps(
            {
                "generated_at": "2026-11-12",
                "method": "pymupdf get_text('text') - verbatim page text, no interpretation",
                "documents": index,
            },
            indent=2,
            ensure_ascii=False,
        )
        + "\n",
        encoding="utf-8",
    )
    print(f"\n{len(index)} document(s) extracted -> {OUT_DIR.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
