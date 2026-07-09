# Source Watch Workflow

The portal is static. It cannot safely rewrite learning content when Claude documentation changes.

Instead, GitHub Actions runs `scripts/source_watch.py` weekly.

## What it does

1. Reads `content/sources/sources.json`.
2. Downloads watched documentation pages.
3. Calculates a content hash.
4. Compares the new hash to the previous hash.
5. If a page changed or fails to load, creates a GitHub issue.
6. A human reviews and updates affected modules, quizzes, flashcards and certification questions.

## Why not auto-update answers?

Because financial-services learning content needs human validation and auditability.
