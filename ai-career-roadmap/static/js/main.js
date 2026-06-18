"use strict";

const form        = document.getElementById("roadmapForm");
const generateBtn = document.getElementById("generateBtn");
const loader      = document.getElementById("loader");
const errorToast  = document.getElementById("error-toast");
const errorMsg    = document.getElementById("error-message");

/* ── Loader step cycling ── */
let stepTimer = null;
function startSteps() {
  const steps = document.querySelectorAll(".lstep");
  let i = 0;
  steps.forEach(s => s.classList.remove("active"));
  steps[0].classList.add("active");
  stepTimer = setInterval(() => {
    steps[i].classList.remove("active");
    i = (i + 1) % steps.length;
    steps[i].classList.add("active");
  }, 1500);
}
function stopSteps() { clearInterval(stepTimer); stepTimer = null; }

/* ── Helpers ── */
function showError(msg) {
  errorMsg.textContent = msg;
  errorToast.classList.remove("hidden");
  setTimeout(() => errorToast.classList.add("hidden"), 6000);
}

function setLoading(on) {
  if (on) {
    loader.classList.remove("hidden");
    generateBtn.disabled = true;
    document.getElementById("btn-label").textContent = "Generating…";
    startSteps();
  } else {
    loader.classList.add("hidden");
    generateBtn.disabled = false;
    document.getElementById("btn-label").textContent = "Generate roadmap";
    stopSteps();
  }
}

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function priorityPill(p) {
  const map = { High: "pill-high", Medium: "pill-med", Low: "pill-low" };
  return `<span class="pill ${map[p] || 'pill-gray'}">${esc(p)}</span>`;
}

function difficultyPill(d) {
  const map = { Beginner: "pill-low", Intermediate: "pill-med", Advanced: "pill-high" };
  return `<span class="pill ${map[d] || 'pill-gray'}">${esc(d)}</span>`;
}

/* ── Renderers ── */
function renderSkills(skills) {
  const el = document.getElementById("skills-grid");
  if (!skills?.length) { el.innerHTML = "<p style='color:var(--text-muted)'>No data.</p>"; return; }
  el.innerHTML = skills.map(s => `
    <div class="r-card">
      <div class="r-card-header">
        <span class="r-card-title">${esc(s.category)}</span>
        ${priorityPill(s.priority)}
      </div>
      <p class="r-card-body">${esc(s.description)}</p>
      <div class="tag-row">
        ${(s.skills||[]).map(sk => `<span class="tag">${esc(sk)}</span>`).join("")}
      </div>
    </div>`).join("");
}

function renderProjects(projects) {
  const el = document.getElementById("projects-grid");
  if (!projects?.length) { el.innerHTML = "<p style='color:var(--text-muted)'>No data.</p>"; return; }
  el.innerHTML = projects.map(p => `
    <div class="r-card">
      <div class="r-card-header">
        <span class="r-card-title">${esc(p.title)}</span>
        ${difficultyPill(p.difficulty)}
      </div>
      <p class="r-card-body">${esc(p.description)}</p>
      <div class="tag-row">
        ${(p.technologies||[]).map(t => `<span class="tag">${esc(t)}</span>`).join("")}
      </div>
      <div class="r-card-footer">
        <span class="r-card-meta">⏱ ${esc(p.estimated_time)}</span>
        ${difficultyPill(p.difficulty)}
      </div>
    </div>`).join("");
}

function renderCerts(certs) {
  const el = document.getElementById("certs-grid");
  if (!certs?.length) { el.innerHTML = "<p style='color:var(--text-muted)'>No data.</p>"; return; }
  el.innerHTML = certs.map(c => `
    <div class="cert-row">
      <div>
        <div class="cert-name">${esc(c.name)}</div>
        <div class="cert-meta">${esc(c.provider)} · ${esc(c.url_hint)}</div>
      </div>
      <div class="cert-right">
        <span class="cert-cost">${esc(c.cost_range)}</span>
        ${difficultyPill(c.difficulty)}
      </div>
    </div>`).join("");
}

function renderInterview(tips) {
  const el = document.getElementById("interview-grid");
  if (!tips?.length) { el.innerHTML = "<p style='color:var(--text-muted)'>No data.</p>"; return; }
  el.innerHTML = tips.map(t => `
    <div class="r-card">
      <div class="r-card-title">${esc(t.category)}</div>
      <ul class="tip-list">
        ${(t.tips||[]).map(tip => `<li>${esc(tip)}</li>`).join("")}
      </ul>
      ${t.sample_questions?.length ? `
        <div class="q-label">Sample questions</div>
        <div class="q-list">
          ${t.sample_questions.map(q => `<div class="q-item">${esc(q)}</div>`).join("")}
        </div>` : ""}
    </div>`).join("");
}

function renderPlan(plan) {
  const el = document.getElementById("plan-grid");
  if (!plan) { el.innerHTML = "<p style='color:var(--text-muted)'>No data.</p>"; return; }
  const months = [
    { label: "Month 01", data: plan.month_1 },
    { label: "Month 02", data: plan.month_2 },
    { label: "Month 03", data: plan.month_3 },
  ];
  el.innerHTML = months.filter(m => m.data).map(m => `
    <div class="month-card">
      <div class="month-num">${m.label}</div>
      <div class="month-theme">${esc(m.data.theme)}</div>
      <div class="focus-tags">
        ${(m.data.focus_areas||[]).map(f => `<span class="tag">${esc(f)}</span>`).join("")}
      </div>
      <div class="weeks">
        ${(m.data.weekly_goals||[]).map(w => `
          <div class="week-row">
            <span class="wk-num">W${w.week}</span>
            <span class="wk-goal">${esc(w.goal)}</span>
          </div>`).join("")}
      </div>
      <div class="milestone">
        <span class="milestone-lbl">Milestone</span>
        ${esc(m.data.milestone)}
      </div>
    </div>`).join("");
}

function renderMetrics(metrics) {
  const el = document.getElementById("metrics-grid");
  if (!metrics?.length) { el.innerHTML = "<p style='color:var(--text-muted)'>No data.</p>"; return; }
  el.innerHTML = metrics.map((m, i) => `
    <div class="metric-card">
      <div class="metric-index">${String(i + 1).padStart(2, "0")}</div>
      <div class="metric-text">${esc(m)}</div>
    </div>`).join("");
}

/* ── Form submit ── */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const careerGoal      = document.getElementById("career_goal").value.trim();
  const currentSkills   = document.getElementById("current_skills").value.trim();
  const levelInput      = document.querySelector('input[name="experience_level"]:checked');

  if (!careerGoal)    { showError("Please enter your career goal."); return; }
  if (!currentSkills) { showError("Please list your current skills."); return; }
  if (!levelInput)    { showError("Please select an experience level."); return; }

  setLoading(true);

  try {
    const res  = await fetch("/api/generate-roadmap", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({
        career_goal:      careerGoal,
        current_skills:   currentSkills,
        experience_level: levelInput.value,
      }),
    });

    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.error || "Server error.");

    const r = json.roadmap;

    document.getElementById("results-title").textContent = `Your career roadmap`;
    document.getElementById("career-summary").textContent = r.career_summary || "";
    document.getElementById("meta-goal").textContent  = careerGoal;
    document.getElementById("meta-level").textContent = levelInput.value;

    renderSkills(r.skills_to_learn);
    renderProjects(r.recommended_projects);
    renderCerts(r.certifications);
    renderInterview(r.interview_tips);
    renderPlan(r.three_month_plan);
    renderMetrics(r.success_metrics);

    setLoading(false);
    switchView("results");

  } catch (err) {
    setLoading(false);
    showError(err.message || "Something went wrong. Please try again.");
    console.error(err);
  }
});
