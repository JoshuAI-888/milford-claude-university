import json, hashlib, urllib.request
from pathlib import Path
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[1]
SOURCE_PATH = ROOT / "content/sources/sources.json"
SNAPSHOT_PATH = ROOT / "content/sources/source_hashes.json"

sources = json.loads(SOURCE_PATH.read_text(encoding="utf-8"))
old = json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8")) if SNAPSHOT_PATH.exists() else {}
changes = []
new = {}

def fetch_hash(url):
    req = urllib.request.Request(url, headers={"User-Agent": "MilfordAIUniversitySourceWatch/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        body = resp.read()
    return hashlib.sha256(body).hexdigest()

for s in sources:
    if not s.get("watch", True):
        continue
    sid = s["id"]
    try:
        h = fetch_hash(s["url"])
        new[sid] = {"hash": h, "url": s["url"], "checked_at": datetime.now(timezone.utc).isoformat()}
        previous = old.get(sid, {}).get("hash") or s.get("last_hash")
        if previous and previous != h:
            changes.append(s)
    except Exception as exc:
        new[sid] = {"hash": old.get(sid, {}).get("hash", ""), "url": s["url"], "checked_at": datetime.now(timezone.utc).isoformat(), "error": str(exc)}
        changes.append({**s, "watch_error": str(exc)})

SNAPSHOT_PATH.write_text(json.dumps(new, indent=2), encoding="utf-8")

if changes:
    body = "\n".join([
        f"- **{c['name']}** ({c.get('quality','source')})\n  - {c['url']}\n  - Issue: {c.get('watch_error','content hash changed')}\n  - Source sensitivity: {c.get('source_sensitivity','medium')}"
        for c in changes
    ])
    issue_body = f'''# Official source review required

The source-watch workflow detected changed or unreachable documentation.

{body}

## Required human review

1. Open the source link.
2. Check whether product behaviour, terminology, screenshots, limits, or examples changed.
3. Update affected modules, flashcards, quizzes, certification questions, or glossary items.
4. Run `python3 scripts/validate_content.py`.
5. Commit with `docs: refresh source-grounded Claude content`.

Do not auto-update learning answers without review.
'''
    (ROOT / "source-watch-issue.md").write_text(issue_body, encoding="utf-8")
    print("SOURCE_CHANGES_DETECTED=true")
else:
    print("SOURCE_CHANGES_DETECTED=false")
