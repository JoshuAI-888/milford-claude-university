const CACHE="mau-claude-cert-enhanced-v1";
const ASSETS=["./","./index.html","./src/css/styles.css","./src/js/app.js","./manifest.json","./content/modules/modules.json","./content/agents/agents.json","./content/glossary/glossary.json","./content/flashcards/flashcards.json","./content/quizzes/quizzes.json","./content/certification/certification.json","./content/certification/certification_questions.json","./content/formulas/formulas.json","./content/sources/sources.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).catch(()=>{})));
self.addEventListener("fetch",e=>e.respondWith(caches.match(e.request).then(x=>x||fetch(e.request))));
