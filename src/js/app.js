const state={data:{},quiz:[],exam:[],score:JSON.parse(localStorage.getItem("mau_score")||'{"correct":0,"answered":0}'),completed:JSON.parse(localStorage.getItem("mau_completed")||"{}")};
const $=id=>document.getElementById(id);
async function loadJson(path){const r=await fetch(path);if(!r.ok)throw new Error(path);return r.json();}
function sample(arr,n){return[...arr].sort(()=>Math.random()-.5).slice(0,n)}
function sourceHtml(refs){return `<div class="source-links"><strong>Read more:</strong> ${(refs||[]).map(r=>`<a href="${r.url}" target="_blank" rel="noopener">${r.label}</a> <small>(${r.quality})</small>`).join(" • ")}</div>`}
async function init(){
 const files=[["modules","content/modules/modules.json"],["agents","content/agents/agents.json"],["glossary","content/glossary/glossary.json"],["flashcards","content/flashcards/flashcards.json"],["quizzes","content/quizzes/quizzes.json"],["certification","content/certification/certification.json"],["certQuestions","content/certification/certification_questions.json"],["formulas","content/formulas/formulas.json"],["sources","content/sources/sources.json"]];
 for(const [k,p] of files)state.data[k]=await loadJson(p);
 renderAll(); bind(); if("serviceWorker"in navigator && location.protocol!=="file:")navigator.serviceWorker.register("service-worker.js").catch(()=>{});
}
function renderAll(){renderModules();renderAgents();renderGlossary();renderFlashcard();renderQuizDomains();newQuiz();renderCertification();renderFormula();renderSources();updateProgress();}
function renderModules(){$("moduleGrid").innerHTML=state.data.modules.map(m=>`<article class="card"><span class="tag">${m.track}</span><h3>${m.title}</h3><p><strong>ELI10:</strong> ${m.eli10}</p><p>${m.plain_english}</p><p><strong>Common trap:</strong> ${m.common_traps[0]}</p>${sourceHtml(m.source_refs)}<button data-complete="${m.id}">Mark complete</button></article>`).join("")}

function renderAgents(){
  const grid = document.getElementById("agentGrid");
  if(!grid || !state.data.agents) return;
  grid.innerHTML = state.data.agents.map(a=>`<article class="card agent-card">
    <span class="tag">${a.function_group}</span>
    <h3>${a.name}</h3>
    <p><strong>Official summary:</strong> ${a.official_summary}</p>
    <p><strong>Trained to do:</strong> ${a.trained_to_do}</p>
    <details open><summary>ELI10 explanation</summary><p>${a.eli10}</p></details>
    <details><summary>Key concepts and abbreviations</summary>
      <p>${a.concepts.map(c=>`<span class="tag">${c}</span>`).join(" ")}</p>
      <ul>${Object.entries(a.abbreviations).map(([k,v])=>`<li><strong>${k}</strong> = ${v}</li>`).join("")}</ul>
    </details>
    <details><summary>How analysts, quants and PMs use it</summary>
      <p><strong>Analyst:</strong> ${a.analyst_use}</p>
      <p><strong>Quant:</strong> ${a.quant_use}</p>
      <p><strong>Portfolio manager:</strong> ${a.pm_use}</p>
    </details>
    <details><summary>Milford return link and cautions</summary>
      <p>${a.milford_return_link}</p>
      <ul>${a.milford_cautions.map(x=>`<li>${x}</li>`).join("")}</ul>
    </details>
    ${sourceHtml(a.source_refs)}
  </article>`).join("");
}

function renderGlossary(){const cats=[...new Set(state.data.glossary.map(g=>g.category))].sort();$("glossaryCategory").innerHTML='<option value="">All categories</option>'+cats.map(c=>`<option>${c}</option>`).join("");filterGlossary();}
function filterGlossary(){const q=$("glossarySearch").value.toLowerCase(),cat=$("glossaryCategory").value;const items=state.data.glossary.filter(g=>(!cat||g.category===cat)&&JSON.stringify(g).toLowerCase().includes(q));$("glossaryList").innerHTML=items.map(g=>`<details><summary>${g.term} <span class="tag">${g.category}</span></summary><p>${g.short_definition}</p><p>${g.expanded_explanation}</p><p><strong>Analyst use:</strong> ${g.analyst_use}</p>${sourceHtml(g.source_refs)}</details>`).join("")}
function renderFlashcard(){const c=sample(state.data.flashcards,1)[0];$("flashcard").classList.remove("flipped");$("flashFront").innerHTML=`<div>${c.front}<br><span class="tag">${c.category}</span></div>`;$("flashBack").innerHTML=`<div><p>${c.back}</p><p>${c.explanation}</p><p><strong>Takeaway:</strong> ${c.quick_learning_takeaway}</p>${sourceHtml(c.source_refs)}</div>`}
function renderQuizDomains(){const d=[...new Set(state.data.quizzes.map(q=>q.domain))].sort();$("quizDomain").innerHTML='<option value="">All domains</option>'+d.map(x=>`<option>${x}</option>`).join("");}
function newQuiz(){const domain=$("quizDomain").value;const pool=state.data.quizzes.filter(q=>!domain||q.domain===domain);state.quiz=sample(pool,10);$("quizBox").innerHTML=state.quiz.map((q,i)=>renderQuestion(q,i,"quiz")).join("")}
function renderQuestion(q,i,mode){return `<article class="quiz-question"><span class="tag">${q.domain}</span><span class="tag">${q.difficulty}</span><h3>${i+1}. ${q.question}</h3>${q.options.map((o,j)=>`<button class="option" data-mode="${mode}" data-qi="${i}" data-ai="${j}">${o}</button>`).join("")}<div id="${mode}-explain-${i}"></div></article>`}
function answer(mode,qi,ai,btn){const q=(mode==="exam"?state.exam:state.quiz)[qi];const correct=ai===q.correct_answer;if(mode==="quiz"){state.score.answered++;if(correct)state.score.correct++;localStorage.setItem("mau_score",JSON.stringify(state.score));}
[...btn.parentElement.querySelectorAll(".option")].forEach((b,idx)=>{b.disabled=true;if(idx===q.correct_answer)b.classList.add("correct");else if(idx===ai)b.classList.add("wrong")});
const html=`<div class="explanation"><p><strong>${correct?"Correct":"Not quite"}.</strong></p><p><strong>Why correct:</strong> ${q.why_correct||q.correct_explanation}</p><p><strong>Why your selected answer is ${correct?"right":"wrong"}:</strong> ${correct?(q.why_correct||q.correct_explanation):q.wrong_explanations[ai]}</p><p><strong>Quick takeaway:</strong> ${q.quick_learning_takeaway}</p>${sourceHtml(q.source_refs)}</div>`;
$(`${mode}-explain-${qi}`).innerHTML=html;updateProgress();updateExamScore();}
function renderCertification(){const cert=state.data.certification;$("certTracks").innerHTML=cert.tracks.map(t=>`<article class="card"><h3>${t.title}</h3><p>${t.description}</p><p><strong>Pass mark:</strong> ${(t.pass_mark*100).toFixed(0)}%</p><ul>${t.domains.map(d=>`<li>${d}</li>`).join("")}</ul></article>`).join("");$("certTrack").innerHTML=cert.tracks.map(t=>`<option value="${t.id}">${t.title}</option>`).join("");$("examMode").innerHTML=cert.exam_modes.map(e=>`<option value="${e.id}">${e.title} (${e.question_count} questions)</option>`).join("")}
function startExam(){const mode=state.data.certification.exam_modes.find(e=>e.id===$("examMode").value);state.exam=sample(state.data.certQuestions,Math.min(mode.question_count,state.data.certQuestions.length));$("examBox").innerHTML=state.exam.map((q,i)=>renderQuestion(q,i,"exam")).join("");$("examScore").textContent=`Exam started: ${state.exam.length} questions. Answer explanations appear after each selection.`}
function updateExamScore(){const answered=[...document.querySelectorAll("#examBox .option:disabled")].length?document.querySelectorAll("#examBox .quiz-question").length:0;}
function renderFormula(){const f=state.data.formulas;$("formulaSelect").innerHTML=f.map(x=>`<option value="${x.id}">${x.name}</option>`).join("");showFormula(f[0].id)}
function showFormula(id){const f=state.data.formulas.find(x=>x.id===id);$("formulaPanel").innerHTML=`<h3>${f.name}</h3><code class="formula">${f.formula}</code><p>${f.interpretation}</p><h4>Variables</h4><ul>${Object.entries(f.variables).map(([k,v])=>`<li><strong>${k}:</strong> ${v}</li>`).join("")}</ul>${sourceHtml(f.source_refs)}`}
function renderSources(){$("sourceList").innerHTML=state.data.sources.map(s=>`<article class="source-item"><h3>${s.name}</h3><p><strong>${s.quality}</strong></p><p>${s.use_for}</p><a href="${s.url}" target="_blank" rel="noopener">${s.url}</a></article>`).join("")}
function updateProgress(){const complete=Object.keys(state.completed).length,total=state.data.modules?.length||1;$("progressSummary").textContent=`${complete}/${total} modules marked complete. Quiz score: ${state.score.correct}/${state.score.answered}`;$("progressPercent").textContent=Math.round(complete/total*100)+"%";$("scoreBox").textContent=`Session score: ${state.score.correct}/${state.score.answered}`}
function bind(){document.body.addEventListener("click",e=>{if(e.target.dataset.jump)document.querySelector(e.target.dataset.jump).scrollIntoView();if(e.target.dataset.complete){state.completed[e.target.dataset.complete]=true;localStorage.setItem("mau_completed",JSON.stringify(state.completed));updateProgress()}if(e.target.classList.contains("option"))answer(e.target.dataset.mode,Number(e.target.dataset.qi),Number(e.target.dataset.ai),e.target)});$("glossarySearch").oninput=filterGlossary;$("glossaryCategory").onchange=filterGlossary;$("expandAll").onclick=()=>document.querySelectorAll("#glossaryList details").forEach(d=>d.open=true);$("collapseAll").onclick=()=>document.querySelectorAll("#glossaryList details").forEach(d=>d.open=false);$("flashcard").onclick=()=>$("flashcard").classList.toggle("flipped");$("flipCard").onclick=()=>$("flashcard").classList.toggle("flipped");$("nextCard").onclick=renderFlashcard;$("newQuiz").onclick=newQuiz;$("resetScore").onclick=()=>{state.score={correct:0,answered:0};localStorage.setItem("mau_score",JSON.stringify(state.score));newQuiz();updateProgress();};$("startExam").onclick=startExam;$("formulaSelect").onchange=e=>showFormula(e.target.value)}
init().catch(err=>document.body.insertAdjacentHTML("afterbegin",`<p style="color:red;padding:1rem">${err.message}</p>`));
