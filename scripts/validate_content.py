import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def load(p): return json.loads((root/p).read_text(encoding="utf-8"))
quizzes=load("content/quizzes/quizzes.json")
cert=load("content/certification/certification_questions.json")
flash=load("content/flashcards/flashcards.json")
agents=load("content/agents/agents.json")
for collection,name in [(quizzes,"quiz"),(cert,"certification")]:
    for q in collection:
        assert q.get("question"), f"{name} missing question"
        assert len(q.get("options",[]))==4, f"{name} {q.get('id')} must have four options"
        assert isinstance(q.get("correct_answer"),int), f"{name} {q.get('id')} missing correct_answer"
        assert q.get("why_correct") or q.get("correct_explanation"), f"{name} {q.get('id')} missing why_correct"
        assert len(q.get("wrong_explanations",[]))==4, f"{name} {q.get('id')} needs four wrong explanations"
        assert q.get("quick_learning_takeaway"), f"{name} {q.get('id')} missing takeaway"
        assert q.get("source_refs"), f"{name} {q.get('id')} missing source_refs"
        for r in q["source_refs"]:
            assert r.get("url") and r.get("label"), f"{name} {q.get('id')} bad source ref"
for f in flash:
    assert f.get("front") and f.get("back"), f"flashcard {f.get('id')} missing front/back"
    assert f.get("explanation"), f"flashcard {f.get('id')} missing explanation"
    assert f.get("quick_learning_takeaway"), f"flashcard {f.get('id')} missing takeaway"
    assert f.get("source_refs"), f"flashcard {f.get('id')} missing source refs"
print(f"Validated {len(quizzes)} quizzes, {len(cert)} certification questions, {len(flash)} flashcards.")

for a in agents:
    assert a.get("trained_to_do"), f"agent {a.get('id')} missing trained_to_do"
    assert a.get("eli10"), f"agent {a.get('id')} missing eli10"
    assert a.get("analyst_use") and a.get("quant_use") and a.get("pm_use"), f"agent {a.get('id')} missing persona usage"
    assert a.get("milford_return_link"), f"agent {a.get('id')} missing Milford return link"
    assert a.get("source_refs"), f"agent {a.get('id')} missing source refs"
print(f"Validated {len(agents)} agent profiles.")
