import json, urllib.request
from pathlib import Path
sources=json.loads((Path(__file__).resolve().parents[1]/"content/sources/sources.json").read_text())
for s in sources:
    try:
        req=urllib.request.Request(s["url"],headers={"User-Agent":"MilfordAIUniversitySourceCheck/1.0"})
        with urllib.request.urlopen(req,timeout=10) as r:
            print("OK",r.status,s["id"])
    except Exception as e:
        print("CHECK MANUALLY",s["id"],s["url"],e)
