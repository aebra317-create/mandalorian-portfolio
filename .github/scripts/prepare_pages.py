#!/usr/bin/env python3
"""Prepare the exported WordPress site for GitHub Pages project hosting."""
from __future__ import annotations

import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "_site"
BASE_PATH = "/mandalorian-portfolio"
PAGES_ORIGIN = "https://aebra317-create.github.io"
OLD_ORIGINS = (
    "https://mandalorian-portfolio.vercel.app",
    "http://mandalorian-portfolio.vercel.app",
    "http://mandalorian.local",
    "https://mandalorian.local",
    "mandalorian.local",
)

SKIP_NAMES = {
    ".git", ".github", ".vercel", "_site", "node_modules",
    "reports", "backups", "__pycache__",
}
SKIP_FILES = {
    ".gitignore", ".gitleaksignore", "README.md",
    "vercel.json",
}


def ignore_entries(directory: str, names: list[str]) -> set[str]:
    ignored = {name for name in names if name in SKIP_NAMES or name in SKIP_FILES}
    return ignored


def prefix_root_path(value: str) -> str:
    if not value.startswith("/") or value.startswith("//"):
        return value
    if value == BASE_PATH or value.startswith(BASE_PATH + "/"):
        return value
    return BASE_PATH + value


def rewrite_attribute(match: re.Match[str]) -> str:
    prefix, quote, value = match.group(1), match.group(2), match.group(3)
    return prefix + quote + prefix_root_path(value) + quote


def rewrite_srcset(match: re.Match[str]) -> str:
    quote = match.group(1)
    value = match.group(2)
    candidates = []
    for candidate in value.split(","):
        parts = candidate.strip().split()
        if parts:
            parts[0] = prefix_root_path(parts[0])
            candidates.append(" ".join(parts))
    return "srcset=" + quote + ", ".join(candidates) + quote


def rewrite_css_urls(text: str) -> str:
    pattern = re.compile(r"url\\(\\s*(['\\"]?)(/[^)'\"\\s]+)\\1\\s*\\)", re.IGNORECASE)
    return pattern.sub(
        lambda m: "url(" + m.group(1) + prefix_root_path(m.group(2)) + m.group(1) + ")",
        text,
    )


def main() -> None:
    if not (ROOT / "index.html").is_file():
        raise SystemExit("index.html was not found at repository root.")

    if SITE.exists():
        shutil.rmtree(SITE)

    shutil.copytree(ROOT, SITE, ignore=ignore_entries)

    attribute_pattern = re.compile(
        r"\\b(href|src|action|poster|data-src|data-thumb|data-large_image)\\s*=\\s*"
        r"([\"'])(/[^\\2]*?)\\2",
        re.IGNORECASE,
    )

    # A clearer parser for attributes with quoted root-relative URLs.
    attribute_pattern = re.compile(
        r"""\\b(href|src|action|poster|data-src|data-thumb|data-large_image)\\s*=\\s*(["'])(/[^"']*)\\2""",
        re.IGNORECASE,
    )

    for path in SITE.rglob("*"):
        if not path.is_file():
            continue

        suffix = path.suffix.lower()
        if suffix not in {".html", ".htm", ".css", ".xml", ".txt", ".webmanifest", ".json"}:
            continue

        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue

        for old_origin in OLD_ORIGINS:
            content = content.replace(old_origin, PAGES_ORIGIN + BASE_PATH)

        if suffix in {".html", ".htm"}:
            content = attribute_pattern.sub(rewrite_attribute, content)
            content = re.sub(
                r"""\\bsrcset\\s*=\\s*(["'])(.*?)\\1""",
                rewrite_srcset,
                content,
                flags=re.IGNORECASE | re.DOTALL,
            )
            content = rewrite_css_urls(content)
        elif suffix == ".css":
            content = rewrite_css_urls(content)

        path.write_text(content, encoding="utf-8")

    (SITE / ".nojekyll").write_text("", encoding="utf-8")
    print(f"Prepared GitHub Pages artifact at {SITE}")
    print(f"Project base path: {BASE_PATH}/")
    print(f"Published files: {sum(1 for p in SITE.rglob('*') if p.is_file())}")


if __name__ == "__main__":
    main()
