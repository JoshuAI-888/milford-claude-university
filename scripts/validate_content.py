import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
def load(rel):
    path = root / rel
    assert path.exists(), f"Missing {rel}"
    return json.loads(path.read_text(encoding="utf-8"))

topics = {t["id"] for t in load("content/taxonomy/topics.json")}
quizzes = load("content/quizzes/quizzes.json")
cert = load("content/certification/certification_questions.json")
flash = load("content/flashcards/flashcards.json")
modules = load("content/modules/modules.json")
sources = load("content/sources/sources.json")

def validate_refs(item, label):
    refs = item.get("source_refs")
    assert refs, f"{label} {item.get('id')} missing source_refs"
    for r in refs:
        assert r.get("url") and (r.get("label") or r.get("id")), f"{label} {item.get('id')} bad source ref"

def validate_learning_item(item, label):
    assert item.get("topic") in topics, f"{label} {item.get('id')} invalid/missing topic: {item.get('topic')}"
    assert item.get("difficulty"), f"{label} {item.get('id')} missing difficulty"
    assert item.get("source_sensitivity"), f"{label} {item.get('id')} missing source_sensitivity"
    validate_refs(item, label)

for collection, label in [(quizzes, "quiz"), (cert, "certification")]:
    for q in collection:
        validate_learning_item(q, label)
        assert len(q.get("options", [])) == 4, f"{label} {q.get('id')} must have four options"
        assert isinstance(q.get("correct_answer"), int), f"{label} {q.get('id')} missing correct_answer"
        assert q.get("why_correct") or q.get("correct_explanation"), f"{label} {q.get('id')} missing correct explanation"
        assert len(q.get("wrong_explanations", [])) == 4, f"{label} {q.get('id')} needs four wrong explanations"
        assert q.get("quick_learning_takeaway"), f"{label} {q.get('id')} missing takeaway"

for f in flash:
    validate_learning_item(f, "flashcard")
    assert f.get("front") and f.get("back"), f"flashcard {f.get('id')} missing front/back"
    assert f.get("explanation"), f"flashcard {f.get('id')} missing explanation"
    assert f.get("quick_learning_takeaway"), f"flashcard {f.get('id')} missing takeaway"

for m in modules:
    validate_learning_item(m, "module")

for s in sources:
    assert s.get("id") and s.get("url") and s.get("quality"), f"bad source record: {s}"

print(f"Validated {len(quizzes)} quizzes, {len(cert)} certification questions, {len(flash)} flashcards, {len(modules)} modules, {len(sources)} sources.")
