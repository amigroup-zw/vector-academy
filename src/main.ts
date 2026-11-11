import { renderLampLab } from "./views/labLamp";
import courseJson from "../content/courses/electrical-fundamentals.json";
import { CourseSchema } from "../schemas/course";
import type { Course } from "../schemas/course";
import { listAttempts } from "./storage";

const app = document.getElementById("app")!;

const course = CourseSchema.parse(courseJson) as unknown as Course;

// --- Progress store (localStorage) ---
interface Progress { completedLessons: string[]; completedLabs: string[]; lastRoute: string; }
function loadProgress(): Progress {
  try { return JSON.parse(localStorage.getItem("vector_progress") || "{}") || { completedLessons: [], completedLabs: [], lastRoute: "#/home" }; }
  catch { return { completedLessons: [], completedLabs: [], lastRoute: "#/home" }; }
}
function saveProgress(p: Progress): void { localStorage.setItem("vector_progress", JSON.stringify(p)); }
let progress = loadProgress();

function isLessonComplete(id: string): boolean { return progress.completedLessons.includes(id); }
function markLessonComplete(id: string): void { if (!progress.completedLessons.includes(id)) progress.completedLessons.push(id); saveProgress(progress); }

// --- Router ---
function setActiveNav(route: string): void {
  document.querySelectorAll("#nav button").forEach((b) => {
    const r = b.getAttribute("data-route");
    b.classList.toggle("active", r === route || (route.startsWith("#/lesson") && r === "#/paths") || (route.startsWith("#/lab") && r === "#/labs"));
  });
}

async function route(): Promise<void> {
  const hash = location.hash || "#/home";
  progress.lastRoute = hash; saveProgress(progress);
  setActiveNav(hash.split("?")[0]);
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query || "");
  if (path === "#/home") return renderHome();
  if (path === "#/learning") return renderLearning();
  if (path === "#/library") return renderLibrary();
  if (path === "#/paths") return renderPaths();
  if (path === "#/labs") return renderLabs();
  if (path === "#/lab" || path.startsWith("#/lab/")) return renderLab(params.get("id") || "lamp-12v-open-fuse");
  if (path === "#/lesson") return renderLesson(params.get("id") || "");
  if (path === "#/assessments") return renderAssessments();
  if (path === "#/competencies") return renderCompetencies();
  if (path === "#/instructor") return renderInstructor();
  return renderHome();
}

window.addEventListener("hashchange", () => { route(); });
if (!location.hash) location.hash = progress.lastRoute || "#/home";

// --- Helpers ---
function el(html: string): void { app.innerHTML = html; }
function card(title: string, body: string): string { return `<div class="card"><h2>${title}</h2>${body}</div>`; }

// --- Views ---
function renderHome(): void {
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const totalLessons = allLessons.length;
  const done = progress.completedLessons.length;
  const pct = totalLessons ? Math.round((done / totalLessons) * 100) : 0;
  const nextIncomplete = allLessons.find((l) => !isLessonComplete(l.id));
  el(`
    ${card("Welcome to Vector Practice", `<p>Offline-first practical technical learning. Start with <b>Electrical Fundamentals and Safe Fault-Finding</b>.</p>
      <div class="progress"><div style="width:${pct}%"></div></div>
      <p class="muted">${done}/${totalLessons} lessons complete (${pct}%)</p>
      <div class="row">
        <button class="action" onclick="location.hash=${nextIncomplete ? `#/lesson?id=${nextIncomplete.id}` : '#/paths'}">Continue Learning${nextIncomplete ? `: ${nextIncomplete.title}` : ""}</button>
        <button class="action secondary" onclick="location.hash='#/library'">Browse Courses</button>
      </div>`)}
    ${card("Offline Status", `<p class="status">Application shell and course content are bundled locally. No internet required after load.</p>`)}
    ${card("Recent Activity", `<p class="muted">Completed lessons: ${progress.completedLessons.join(", ") || "none yet"}</p>
      <p class="muted">Completed labs: ${progress.completedLabs.join(", ") || "none yet"}</p>`)}
  `);
}

function renderLearning(): void {
  el(card("My Learning", `
    <p>Track your progress across courses and modules.</p>
    <h3>Electrical Fundamentals and Safe Fault-Finding</h3>
    <ul class="clean">
      ${course.modules.map((m) => `<li><b>${m.title}</b> — ${m.lessons.filter((l) => isLessonComplete(l.id)).length}/${m.lessons.length} complete</li>`).join("")}
    </ul>
    <div class="row"><button class="action" onclick="location.hash='#/paths'">Open Course</button></div>
  `));
}

function renderLibrary(): void {
  const downloaded = localStorage.getItem("vector_course_electrical-fundamentals") === "1";
  el(card("Course Library", `
    <div class="card" style="background:#0b1220">
      <h3>${course.title}</h3>
      <p>${course.description}</p>
      <p class="muted">Difficulty: ${course.difficulty} · ~${course.estimatedHours} hours · ${course.modules.length} modules</p>
      <p><b>Learning outcomes:</b></p>
      <ul class="clean">${course.outcomes.map((o) => `<li>${o}</li>`).join("")}</ul>
      <p><b>Prerequisites:</b> ${course.prerequisites.join(", ")}</p>
      <div class="row">
        <button class="action" onclick="location.hash='#/paths'">Open Course</button>
        <button class="action secondary" id="dlCourse">${downloaded ? "Available Offline" : "Download (bundle)"}</button>
        ${downloaded ? `<button class="action secondary" id="rmCourse">Remove</button>` : ""}
      </div>
      <p class="muted">Package: electrical-fundamentals@1.0.0 · ${downloaded ? "Marked offline" : "Bundled in app (download to mark)"} · Manifest present</p>
    </div>
  `));
  document.getElementById("dlCourse")?.addEventListener("click", () => { localStorage.setItem("vector_course_electrical-fundamentals", "1"); renderLibrary(); });
  document.getElementById("rmCourse")?.addEventListener("click", () => { localStorage.removeItem("vector_course_electrical-fundamentals"); renderLibrary(); });
}

function renderPaths(): void {
  el(card("Learning Path — " + course.title, `
    <p>${course.description}</p>
    <div class="progress"><div style="width:${Math.round((progress.completedLessons.length / course.modules.reduce((a,m)=>a+m.lessons.length,0))*100)}%"></div></div>
    ${course.modules.map((m) => `
      <div class="card" style="background:#0b1220">
        <h3>${m.title}</h3>
        <p class="muted">${m.description}</p>
        <ul class="clean">
          ${m.lessons.map((l) => `<li>
            <a href="#/lesson?id=${l.id}" style="color:#93c5fd">${l.title}</a>
            <span class="muted"> (${l.type}, ~${l.estimatedMinutes || 0} min)</span>
            ${isLessonComplete(l.id) ? " ✅" : ""}
          </li>`).join("")}
        </ul>
      </div>
    `).join("")}
  `));
}

function renderLesson(id: string): void {
  let lesson: any = null; let module: any = null;
  for (const m of course.modules) for (const l of m.lessons) if (l.id === id) { lesson = l; module = m; }
  if (!lesson) { el(card("Lesson not found", `<p>No lesson with id ${id}.</p>`)); return; }
  let html = card(lesson.title, `
    <p class="muted">${module.title} · ${lesson.type} · ~${lesson.estimatedMinutes || 0} min</p>
    <div style="white-space:pre-wrap; line-height:1.5">${lesson.content}</div>
    ${lesson.outcomes?.length ? `<h3>Learning outcomes</h3><ul class="clean">${lesson.outcomes.map((o: string) => `<li>${o}</li>`).join("")}</ul>` : ""}
    ${lesson.knowledgeChecks?.length ? `<h3>Knowledge Check</h3>` + lesson.knowledgeChecks.map((kc: any) => `
      <div class="card" style="background:#0b1220" id="kc-${kc.id}">
        <p><b>${kc.question}</b></p>
        ${kc.options.map((opt: string, i: number) => `<label style="display:block;margin:4px 0"><input type="radio" name="${kc.id}" value="${i}"> ${opt}</label>`).join("")}
        <button class="action" onclick="window.__checkKC('${kc.id}', ${kc.correctIndex}, '${kc.explanation.replace(/'/g, "\\'")}')">Check</button>
        <div id="kcres-${kc.id}" class="note"></div>
      </div>
    `).join("") : ""}
    <div class="row" style="margin-top:10px">
      ${lesson.type === "lab" && lesson.labId ? `<button class="action" onclick="location.hash='#/lab?id=${lesson.labId}'">Start Laboratory</button>` : ""}
      <button class="action secondary" onclick="window.__markLesson('${lesson.id}')">Mark Complete</button>
      <button class="action secondary" onclick="location.hash='#/paths'">Back to Path</button>
    </div>
  `);
  el(html);
  (window as any).__markLesson = (lid: string) => { markLessonComplete(lid); alert("Marked complete"); route(); };
  (window as any).__checkKC = (kcid: string, correct: number, expl: string) => {
    const sel = document.querySelector(`input[name="${kcid}"]:checked`) as HTMLInputElement | null;
    const res = document.getElementById(`kcres-${kcid}`)!;
    if (!sel) { res.textContent = "Select an answer."; return; }
    const idx = parseInt(sel.value, 10);
    res.textContent = (idx === correct ? "Correct. " : "Incorrect. ") + expl;
    res.style.color = idx === correct ? "#22c55e" : "#ef4444";
    if (idx === correct) markLessonComplete(lesson.id);
  };
}

function renderLabs(): void {
  el(card("Practice Laboratories", `
    <div class="card" style="background:#0b1220">
      <h3>12 V DC Lamp — Open Fuse Fault</h3>
      <p>Diagnose and repair an open fuse in a 12 V DC lamp circuit using a virtual multimeter.</p>
      <p class="muted">Objectives: voltage measurement, safe isolation, continuity testing, repair, verification.</p>
      <div class="row">
        <button class="action" onclick="location.hash='#/lab?id=lamp-12v-open-fuse'">Start Lab</button>
      </div>
    </div>
  `));
}

function renderLab(id: string): void {
  // container for lab
  app.innerHTML = `<div id="labroot"></div>`;
  const root = document.getElementById("labroot")!;
  renderLampLab(root);
}

function renderAssessments(): void {
  el(card("Assessments", `
    <p>Knowledge and practical assessment are embedded in the course (Module 3, Lesson 10). Complete the guided lab and submit a diagnosis to receive a score breakdown.</p>
    <div class="row">
      <button class="action" onclick="location.hash='#/lesson?id=l10'">Open Final Assessment</button>
      <button class="action secondary" onclick="location.hash='#/lab?id=lamp-12v-open-fuse'">Practice Lab</button>
    </div>
  `));
}

async function renderCompetencies(): Promise<void> {
  const attempts = await listAttempts().catch(() => []);
  el(card("My Competencies", `
    <p>Completed lessons: ${progress.completedLessons.length}</p>
    <p>Completed labs: ${progress.completedLabs.length}</p>
    <h3>Laboratory Attempts</h3>
    ${attempts.length ? attempts.map((a) => `<div class="card" style="background:#0b1220">
      <p><b>${a.attemptId}</b> · ${a.scenarioId} v${a.scenarioVersion} · ${a.status}</p>
      <p class="muted">Score: ${a.score ? a.score.total + "/100" : "n/a"} · Safety: ${a.score ? a.score.safety : "n/a"}</p>
    </div>`).join("") : "<p class='muted'>No attempts yet.</p>"}
    <div class="row"><button class="action secondary" onclick="location.hash='#/instructor'">Open Instructor Workspace</button></div>
  `));
}

async function renderInstructor(): Promise<void> {
  app.innerHTML = `
    ${card("Instructor Workspace", `
      <p>Import an exported attempt JSON file to inspect it.</p>
      <input type="file" id="imp" accept="application/json" />
      <div id="impout" class="status" style="margin-top:8px">No file loaded.</div>
    `)}
  `;
  const inp = document.getElementById("imp") as HTMLInputElement;
  inp.addEventListener("change", async () => {
    const f = inp.files?.[0]; if (!f) return;
    const data = JSON.parse(await f.text());
    const out = document.getElementById("impout")!;
    out.innerHTML = `<b>Attempt:</b> ${data.attemptId}<br>
      <b>Scenario:</b> ${data.scenarioId} v${data.scenarioVersion}<br>
      <b>Status:</b> ${data.status}<br>
      <b>Score:</b> ${data.score ? JSON.stringify(data.score) : "n/a"}<br>
      <b>Measurements:</b> ${data.measurements?.length || 0}<br>
      <b>Safety events:</b> ${data.safetyEvents?.length || 0}<br>
      <h3>Action Log</h3><div class="log">${(data.actionLog || []).map((e: any) => `${e.timestamp.slice(11,19)} ${e.type} ${JSON.stringify(e.payload)}`).join("\n")}</div>`;
  });
}

route();
