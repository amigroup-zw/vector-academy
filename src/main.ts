import { renderLampLab } from "./views/labLamp";
import courseJson from "../content/courses/electrical-fundamentals.json";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";
import { CourseSchema } from "../schemas/course";
import type { Course } from "../schemas/course";
import { listAttempts, getAttempt } from "./storage";
import { installCoursePackage, removeCoursePackage, getCoursePackage, verifyCoursePackage } from "./packageStore";

const app = document.getElementById("app")!;
const course = CourseSchema.parse(courseJson) as unknown as Course;

interface Progress { completedLessons: string[]; completedLabs: string[]; lastRoute: string; }
function loadProgress(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem("vector_progress") || "{}");
    return { completedLessons: p.completedLessons || [], completedLabs: p.completedLabs || [], lastRoute: p.lastRoute || "#/home" };
  } catch { return { completedLessons: [], completedLabs: [], lastRoute: "#/home" }; }
}
function saveProgress(p: Progress): void { localStorage.setItem("vector_progress", JSON.stringify(p)); }
let progress = loadProgress();

function allLessons() { return course.modules.flatMap((m) => m.lessons); }
function isLessonComplete(id: string): boolean { return progress.completedLessons.includes(id); }
function markLessonComplete(id: string): void { if (!progress.completedLessons.includes(id)) progress.completedLessons.push(id); saveProgress(progress); }
function courseCompleted(): boolean { return allLessons().every((l) => isLessonComplete(l.id)); }

function setActiveNav(route: string): void {
  document.querySelectorAll("#nav button").forEach((b) => {
    const r = b.getAttribute("data-route");
    b.classList.toggle("active", r === route || (route.startsWith("#/lesson") && r === "#/paths") || (route.startsWith("#/lab") && r === "#/labs") || (route.startsWith("#/attempt") && r === "#/competencies"));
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
  if (path === "#/attempt") return renderAttempt(params.get("id") || "");
  if (path === "#/instructor") return renderInstructor();
  return renderHome();
}

window.addEventListener("hashchange", () => { route(); });

function el(html: string): void { app.innerHTML = html; }
function card(title: string, body: string): string { return `<div class="card"><h2>${title}</h2>${body}</div>`; }

async function renderHome(): Promise<void> {
  const lessons = allLessons();
  const done = progress.completedLessons.length;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const nextIncomplete = lessons.find((l) => !isLessonComplete(l.id));
  const pkg = await getCoursePackage().catch(() => null);
  const offline = !!pkg || navigator.onLine === false;
  el(`
    ${card("Welcome to Vector Practice", `<p>Offline-first practical technical learning. <b>${course.title}</b></p>
      <div class="progress"><div style="width:${pct}%"></div></div>
      <p class="muted">${done}/${lessons.length} activities complete (${pct}%) · Course: ${courseCompleted() ? "Completed (content)" : "In progress"}</p>
      <div class="row">
        <button class="action" onclick="location.hash='${nextIncomplete ? `#/lesson?id=${nextIncomplete.id}` : '#/paths'}'">Continue Learning${nextIncomplete ? `: ${nextIncomplete.title}` : ""}</button>
        <button class="action secondary" onclick="location.hash='#/library'">Browse Courses</button>
      </div>`)}
    ${card("Offline & Package", `<p class="status">Course package: ${pkg ? `Installed v${pkg.version} (${pkg.installedAt.slice(0,10)})` : "Not installed as package (bundled in app build)"}<br>Browser online: ${navigator.onLine ? "yes" : "no"}<br>App shell and bundled content available locally via PWA/build assets.</p>`)}
    ${card("Recent Activity", `<p class="muted">Completed lessons: ${progress.completedLessons.length ? progress.completedLessons.join(", ") : "none yet"}</p>
      <p class="muted">Completed labs: ${progress.completedLabs.length ? progress.completedLabs.join(", ") : "none yet"}</p>
      <div class="row"><button class="action secondary" onclick="location.hash='#/competencies'">View Attempts</button></div>`)}
  `);
}

function renderLearning(): void {
  const lessons = allLessons();
  el(card("My Learning", `
    <p>Track your progress across courses and modules. Course completion indicates content completed; it does not by itself certify independently verified practical competency.</p>
    <h3>${course.title}</h3>
    <p class="muted">Overall: ${progress.completedLessons.length}/${lessons.length} activities · ${courseCompleted() ? "Course content completed" : "In progress"}</p>
    <ul class="clean">
      ${course.modules.map((m) => `<li><b>${m.title}</b> — ${m.lessons.filter((l) => isLessonComplete(l.id)).length}/${m.lessons.length} complete</li>`).join("")}
    </ul>
    <div class="row"><button class="action" onclick="location.hash='#/paths'">Open Learning Path</button></div>
  `));
}

async function renderLibrary(): Promise<void> {
  const pkg = await getCoursePackage().catch(() => null);
  const downloaded = !!pkg || localStorage.getItem("vector_course_electrical-fundamentals") === "1";
  let verifyText = "";
  if (pkg) {
    const v = await verifyCoursePackage().catch(() => ({ ok: false }));
    verifyText = v.ok ? "Integrity: verified (SHA-256 match)" : "Integrity: check failed or not verifiable";
  }
  el(card("Course Library", `
    <div class="card" style="background:#0b1220">
      <h3>${course.title}</h3>
      <p>${course.description}</p>
      <p class="muted">Difficulty: ${course.difficulty} · ~${course.estimatedHours} hours · ${course.modules.length} modules</p>
      <p><b>Learning outcomes:</b></p>
      <ul class="clean">${course.outcomes.map((o) => `<li>${o}</li>`).join("")}</ul>
      <p><b>Prerequisites:</b> ${course.prerequisites.join(", ")}</p>
      <p><b>Reviewer:</b> ${course.reviewer} · ${course.reviewDate} (v${course.reviewVersion})</p>
      <div class="row">
        <button class="action" onclick="location.hash='#/paths'">Open Course</button>
        <button class="action secondary" id="dlCourse">${pkg ? "Reinstall Package" : "Download Package"}</button>
        ${pkg ? `<button class="action secondary" id="rmCourse">Remove Package</button>` : ""}
      </div>
      <p class="muted">Package: electrical-fundamentals@1.0.0 · ${pkg ? `Installed ${pkg.installedAt.slice(0,19).replace("T"," ")}` : "Not installed"} · ${verifyText || "Manifest + assets bundled in app"}</p>
      <p class="note">Download stores course/scenario package metadata in local storage (IndexedDB) and enables offline availability state. No server required.</p>
    </div>
  `));
  document.getElementById("dlCourse")?.addEventListener("click", async () => {
    const res = await installCoursePackage();
    alert(`Package installed. Integrity: ${res.integrity.slice(0,16)}…`);
    renderLibrary();
  });
  document.getElementById("rmCourse")?.addEventListener("click", async () => { await removeCoursePackage(); renderLibrary(); });
}

function renderPaths(): void {
  const lessons = allLessons();
  const pct = lessons.length ? Math.round((progress.completedLessons.length / lessons.length) * 100) : 0;
  el(card("Learning Path — " + course.title, `
    <p>${course.description}</p>
    <div class="progress"><div style="width:${pct}%"></div></div>
    <p class="muted">${progress.completedLessons.length}/${lessons.length} complete</p>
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
  if (!lesson) { el(card("Lesson not found", `<p>No lesson with id ${id}.</p><button class="action" onclick="location.hash='#/paths'">Back</button>`)); return; }
  const idx = allLessons().findIndex((l) => l.id === id);
  const next = idx >= 0 ? allLessons()[idx + 1] : null;
  el(card(lesson.title, `
    <p class="muted">${module.title} · ${lesson.type} · ~${lesson.estimatedMinutes || 0} min · ${isLessonComplete(lesson.id) ? "Completed" : "Not completed"}</p>
    <div style="white-space:pre-wrap; line-height:1.6">${lesson.content}</div>
    ${lesson.outcomes?.length ? `<h3>Learning outcomes</h3><ul class="clean">${lesson.outcomes.map((o: string) => `<li>${o}</li>`).join("")}</ul>` : ""}
    ${lesson.knowledgeChecks?.length ? `<h3>Knowledge Check</h3>` + lesson.knowledgeChecks.map((kc: any) => `
      <div class="card" style="background:#0b1220" id="kc-${kc.id}">
        <p><b>${kc.question}</b></p>
        ${kc.options.map((opt: string, i: number) => `<label style="display:block;margin:4px 0"><input type="radio" name="${kc.id}" value="${i}"> ${opt}</label>`).join("")}
        <button class="action" data-kc="${kc.id}" data-correct="${kc.correctIndex}" data-expl="${encodeURIComponent(kc.explanation)}">Check</button>
        <div id="kcres-${kc.id}" class="note"></div>
      </div>
    `).join("") : ""}
    ${lesson.type === "assessment" ? `<p class="note">Final assessment: complete knowledge checks and the practical lab diagnosis/score. Scores reflect simulated performance, not a professional qualification.</p>` : ""}
    <div class="row" style="margin-top:10px">
      ${lesson.type === "lab" && lesson.labId ? `<button class="action" onclick="location.hash='#/lab?id=${lesson.labId}'">Start Laboratory</button>` : ""}
      <button class="action secondary" id="markComplete">Mark Complete</button>
      ${next ? `<button class="action secondary" onclick="location.hash='#/lesson?id=${next.id}'">Next: ${next.title}</button>` : ""}
      <button class="action secondary" onclick="location.hash='#/paths'">Back to Path</button>
    </div>
  `));
  document.getElementById("markComplete")?.addEventListener("click", () => { markLessonComplete(lesson.id); route(); });
  document.querySelectorAll("[data-kc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kcid = (btn as HTMLElement).dataset.kc!;
      const correct = parseInt((btn as HTMLElement).dataset.correct!, 10);
      const expl = decodeURIComponent((btn as HTMLElement).dataset.expl || "");
      const sel = document.querySelector(`input[name="${kcid}"]:checked`) as HTMLInputElement | null;
      const res = document.getElementById(`kcres-${kcid}`)!;
      if (!sel) { res.textContent = "Select an answer."; res.style.color = "#f59e0b"; return; }
      const idx = parseInt(sel.value, 10);
      res.textContent = (idx === correct ? "Correct. " : "Incorrect. ") + expl;
      res.style.color = idx === correct ? "#22c55e" : "#ef4444";
      if (idx === correct) { markLessonComplete(lesson.id); }
    });
  });
}

function renderLabs(): void {
  el(card("Practice Laboratories", `
    <p>Laboratories run using the Vector Engine as a reusable simulation service. Sessions produce attempt records (actions, measurements, safety events, scores).</p>
    <div class="card" style="background:#0b1220">
      <h3>12 V DC Lamp — Open Fuse Fault</h3>
      <p>Scenario: ${scenarioJson.title}</p>
      <p><b>Objectives:</b> ${(scenarioJson as any).learningOutcomes?.join("; ") || ""}</p>
      <p><b>Prerequisites:</b> Lessons 1–7 (measurement and safe isolation)</p>
      <p class="muted">Symptom: ${(scenarioJson as any).initialSymptoms?.join(" ")}</p>
      <div class="row">
        <button class="action" onclick="location.hash='#/lab?id=lamp-12v-open-fuse'">Start New Session</button>
        <button class="action secondary" onclick="location.hash='#/competencies'">Review Attempts</button>
      </div>
      <p class="note">In-progress sessions are saved locally and resume automatically when you return to this lab (same scenario version). “Start over” in the lab clears the saved session.</p>
    </div>
  `));
}

function renderLab(id: string): void {
  app.innerHTML = `<div class="card"><div class="row"><button class="action secondary" onclick="location.hash='#/labs'">Back to Labs</button><button class="action secondary" onclick="location.hash='#/paths'">Back to Path</button></div></div><div id="labroot"></div>`;
  const root = document.getElementById("labroot")!;
  renderLampLab(root);
}

function renderAssessments(): void {
  const attemptsP = listAttempts().catch(() => []);
  el(card("Assessments", `
    <p>Knowledge assessments (in lessons) and practical simulator assessments. Scores are simulated and educational; they do not represent a professional qualification.</p>
    <div class="card" style="background:#0b1220">
      <h3>Final Knowledge and Practical Assessment</h3>
      <p>Complete Module 3 Lesson 10 knowledge checks and submit a diagnosis in the laboratory to receive a breakdown (diagnosis, method, safety).</p>
      <div class="row">
        <button class="action" onclick="location.hash='#/lesson?id=l10'">Open Final Assessment Lesson</button>
        <button class="action secondary" onclick="location.hash='#/lab?id=lamp-12v-open-fuse'">Open Practical Lab</button>
      </div>
    </div>
    <div id="assessAttempts" class="muted">Loading attempts…</div>
  `));
  attemptsP.then((attempts) => {
    const elA = document.getElementById("assessAttempts");
    if (!elA) return;
    if (!attempts.length) { elA.innerHTML = "<p class='muted'>No scored attempts yet.</p>"; return; }
    elA.innerHTML = `<h3>Scored Attempts</h3>` + attempts.map((a) => `<div class="card" style="background:#0b1220"><b>${a.attemptId}</b> · ${a.scenarioId} · ${a.status} · Score ${a.score ? a.score.total + "/100" : "n/a"} <a href="#/attempt?id=${a.attemptId}" style="color:#93c5fd">View</a></div>`).join("");
  });
}

async function renderCompetencies(): Promise<void> {
  const attempts = await listAttempts().catch(() => []);
  const lessons = allLessons();
  const complete = courseCompleted();
  const passed = attempts.some((a) => a.score && a.score.total >= 70);
  el(card("My Competencies & Records", `
    <p><b>Course content completion:</b> ${complete ? "Completed" : "Not completed"} (${progress.completedLessons.length}/${lessons.length}). Completion indicates lessons/activities marked done in this app.</p>
    <p><b>Demonstrated competency (simulated):</b> ${passed ? "Evidence of passing practical attempt (>=70) recorded locally" : "No passing practical attempt recorded"}. This is <u>not</u> independently verified practical competency or a professional qualification.</p>
    <h3>Laboratory Attempts</h3>
    ${attempts.length ? attempts.map((a) => `<div class="card" style="background:#0b1220">
      <p><b>${a.attemptId}</b> · ${a.scenarioId} v${a.scenarioVersion} · ${a.status}</p>
      <p class="muted">Started: ${a.startedAt} · Score: ${a.score ? `${a.score.total}/100 (D${a.score.diagnosis} M${a.score.method} S${a.score.safety})` : "n/a"} · Safety events: ${a.safetyEvents?.length || 0}</p>
      <div class="row"><button class="action secondary" onclick="location.hash='#/attempt?id=${a.attemptId}'">View Details</button></div>
    </div>`).join("") : "<p class='muted'>No attempts yet. Complete the lab and export/submit diagnosis to create records.</p>"}
    <div class="row"><button class="action secondary" onclick="location.hash='#/instructor'">Open Instructor Workspace</button></div>
  `));
}

async function renderAttempt(id: string): Promise<void> {
  const a = await getAttempt(id).catch(() => undefined);
  if (!a) { el(card("Attempt not found", `<p>No local attempt with id ${id}.</p><button class="action" onclick="location.hash='#/competencies'">Back</button>`)); return; }
  const measSeq = (a.measurements || []).map((m: any) => `${m.timestamp?.slice(11,19)||""} ${m.mode} ${m.redPoint}-${m.blackPoint} = ${m.display || m.value}`).join("<br>");
  el(card("Attempt Details", `
    <p><b>${a.attemptId}</b> · ${a.scenarioId} v${a.scenarioVersion} · ${a.status}</p>
    <p>Started: ${a.startedAt} · Completed: ${a.completedAt || "n/a"}</p>
    <p><b>Score:</b> ${a.score ? JSON.stringify(a.score) : "n/a"}</p>
    <p><b>Diagnosis:</b> ${a.diagnosis ? `${a.diagnosis.componentId} (${a.diagnosis.faultType}) - ${a.diagnosis.notes || ""}` : "n/a"}</p>
    <p><b>Safety events:</b> ${a.safetyEvents?.length || 0}</p>
    <h3>Measurement Sequence</h3><div class="log">${measSeq || "none"}</div>
    <h3>Action Log</h3><div class="log">${(a.actionLog || []).map((e: any) => `${e.timestamp?.slice(11,19)||""} ${e.type} ${JSON.stringify(e.payload)}`).join("\n") || "none"}</div>
    <h3>Model Diagnostic Path</h3><div class="status" style="white-space:pre-wrap">${(scenarioJson as any).modelSolution?.join("\n") || ""}</div>
    <div class="row"><button class="action secondary" onclick="location.hash='#/competencies'">Back</button></div>
  `));
}

async function renderInstructor(): Promise<void> {
  app.innerHTML = `
    ${card("Instructor Workspace", `
      <p>Import an exported attempt JSON file to inspect it locally. No backend or accounts.</p>
      <input type="file" id="imp" accept="application/json" />
      <div id="impout" class="status" style="margin-top:8px">No file loaded.</div>
    `)}
  `;
  const inp = document.getElementById("imp") as HTMLInputElement;
  inp.addEventListener("change", async () => {
    const f = inp.files?.[0]; if (!f) return;
    const data = JSON.parse(await f.text());
    const out = document.getElementById("impout")!;
    const measSeq = (data.measurements || []).map((m: any) => `${m.timestamp?.slice(11,19)||""} ${m.mode} ${m.redPoint}-${m.blackPoint} = ${m.display || m.value}`).join("<br>");
    const model = (scenarioJson as any).modelSolution || [];
    const unsafe = (data.actionLog || []).filter((e: any) => e.type === "unsafe_measurement_attempt").length;
    out.innerHTML = `<b>Attempt:</b> ${data.attemptId}<br>
      <b>Scenario:</b> ${data.scenarioId} v${data.scenarioVersion}<br>
      <b>Status:</b> ${data.status}<br>
      <b>Score:</b> ${data.score ? JSON.stringify(data.score) : "n/a"}<br>
      <b>Diagnosis:</b> ${data.diagnosis ? JSON.stringify(data.diagnosis) : "n/a"}<br>
      <b>Measurements:</b> ${data.measurements?.length || 0} · <b>Safety events:</b> ${data.safetyEvents?.length || 0} · <b>Unsafe attempts (log):</b> ${unsafe}<br>
      <h3>Measurement Sequence</h3><div class="log">${measSeq || "none"}</div>
      <h3>Action Log</h3><div class="log">${(data.actionLog || []).map((e: any) => `${e.timestamp?.slice(11,19)||""} ${e.type} ${JSON.stringify(e.payload)}`).join("\n") || "none"}</div>
      <h3>Model Diagnostic Path (comparison reference)</h3><div class="log">${model.join("\n") || "n/a"}</div>
      <h3>Assessment Breakdown</h3><div class="log">${data.score ? JSON.stringify(data.score, null, 2) : "n/a"}</div>`;
  });
}

route().catch((e) => { console.error(e); el(card("Error", `<pre>${String(e)}</pre>`)); });
if (!location.hash) location.hash = progress.lastRoute || "#/home";
