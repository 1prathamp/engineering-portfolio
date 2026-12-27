"""Give each page's style and script links a version taken from the file's content.

Browsers keep copies of files. Without a version, a visitor can get an old page
with new styling, which looks broken. Run this after changing anything in assets/:

    python .github/scripts/stamp_assets.py

With --check it changes nothing, and fails if a page is out of date.
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LINK = re.compile(r'((?:href|src)=")([^":?]*assets/[^"?]+\.(?:css|js))(?:\?v=\w+)?"')
stale = []

for page in ROOT.rglob("*.html"):
    def stamp(match):
        # Line endings are ignored, so Windows and Linux give the same version.
        content = (page.parent / match[2]).read_bytes().replace(b"\r\n", b"\n")
        return f'{match[1]}{match[2]}?v={hashlib.sha256(content).hexdigest()[:8]}"'

    old = page.read_text(encoding="utf-8")
    new = LINK.sub(stamp, old)
    if new != old:
        stale.append(str(page.relative_to(ROOT)))
        if "--check" not in sys.argv:
            page.write_text(new, encoding="utf-8", newline="\n")

if "--check" in sys.argv and stale:
    sys.exit("Run python .github/scripts/stamp_assets.py to update: " + ", ".join(stale))
print("Updated: " + ", ".join(stale) if stale else "All versions are up to date.")
