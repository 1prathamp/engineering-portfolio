"""Fail if a page or README points at a file in this repository that does not exist."""
import re
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[2]
SKIP = ("http:", "https:", "mailto:", "data:", "#")
missing = []

for page in [*ROOT.rglob("*.html"), *ROOT.rglob("*.md")]:
    if page.name == "project-readme-template.md":  # its links are examples
        continue
    text = page.read_text(encoding="utf-8")
    text = re.sub(r"<base [^>]*>", "", text)  # sets where links start, not a link itself
    links = re.findall(r'(?:href|src)="([^"]+)"', text)
    if page.suffix == ".md":
        links += re.findall(r"\]\(([^)\s]+)\)", text)
    for link in links:
        if link.startswith(SKIP):
            continue
        if not (page.parent / unquote(link.split("#")[0].split("?")[0])).exists():
            missing.append(f"{page.relative_to(ROOT)}: {link}")

print("\n".join(missing) or "All local links work.")
sys.exit(bool(missing))
