const storageKey = "atomGoalsDemo.v1";

const seed = {
  role: "employee",
  view: "dashboard",
  pitchMode: true,
  users: [
    { id: "u1", name: "Khyati Goyal", role: "employee", managerId: "u3", department: "Product" },
    { id: "u2", name: "Aarav Mehta", role: "employee", managerId: "u3", department: "Sales" },
    { id: "u3", name: "Neha Rao", role: "manager", managerId: "u5", department: "Product" },
    { id: "u4", name: "Rohan Iyer", role: "employee", managerId: "u5", department: "Operations" },
    { id: "u5", name: "Priya Shah", role: "admin", managerId: null, department: "HR" }
  ],
  goals: [
    {
      id: "g1",
      ownerId: "u1",
      thrustArea: "Revenue Growth",
      title: "Improve ecommerce conversion rate",
      description: "Lift checkout completion through funnel experiments and weekly review.",
      uom: "min",
      target: "4.2",
      weightage: 35,
      status: "Submitted",
      progressStatus: "On Track",
      actual: "3.8",
      progress: 90,
      sharedGroup: null,
      comments: []
    },
    {
      id: "g2",
      ownerId: "u1",
      thrustArea: "Customer Experience",
      title: "Reduce app complaint resolution TAT",
      description: "Resolve priority customer tickets faster with service workflow changes.",
      uom: "max",
      target: "24",
      weightage: 30,
      status: "Approved",
      progressStatus: "On Track",
      actual: "28",
      progress: 86,
      sharedGroup: null,
      comments: [{ quarter: "Q1", actual: "28", status: "On Track", comment: "SLA dashboard live; remaining delay is vendor handoff." }]
    },
    {
      id: "g3",
      ownerId: "u1",
      thrustArea: "Operations Excellence",
      title: "Launch warranty automation",
      description: "Release claims automation before the Q3 deadline.",
      uom: "timeline",
      target: "2026-01-15",
      weightage: 20,
      status: "Draft",
      progressStatus: "Not Started",
      actual: "",
      progress: 0,
      sharedGroup: null,
      comments: []
    },
    {
      id: "g4",
      ownerId: "u2",
      thrustArea: "Revenue Growth",
      title: "Grow key account pipeline",
      description: "Build qualified pipeline for strategic accounts.",
      uom: "min",
      target: "120",
      weightage: 45,
      status: "Submitted",
      progressStatus: "On Track",
      actual: "72",
      progress: 60,
      sharedGroup: "shared-sales",
      comments: []
    },
    {
      id: "g5",
      ownerId: "u4",
      thrustArea: "Operations Excellence",
      title: "Reduce dispatch cost per unit",
      description: "Optimize fulfilment routing and packaging cost.",
      uom: "max",
      target: "82",
      weightage: 40,
      status: "Approved",
      progressStatus: "Completed",
      actual: "79",
      progress: 100,
      sharedGroup: null,
      comments: [{ quarter: "Q1", actual: "79", status: "Completed", comment: "Target achieved through route consolidation." }]
    }
  ],
  audit: [
    { at: "19 May 2026, 10:05", actor: "System", action: "FY26 cycle opened for goal setting" },
    { at: "19 May 2026, 10:08", actor: "Khyati Goyal", action: "Submitted goal: Improve ecommerce conversion rate" },
    { at: "19 May 2026, 10:12", actor: "Neha Rao", action: "Approved goal: Reduce app complaint resolution TAT" }
  ],
  escalations: [
    { employee: "Aarav Mehta", reason: "Manager approval pending beyond 3 days", level: "Manager" },
    { employee: "Khyati Goyal", reason: "Goal draft not submitted", level: "Employee" }
  ]
};

let state = loadState();

const roleLabels = {
  employee: "Employee workspace",
  manager: "Manager approval workspace",
  admin: "Admin / HR control room"
};

const views = {
  dashboard: "Dashboard",
  goals: "Goals",
  checkins: "Check-ins",
  approvals: "Approvals",
  reports: "Reports",
  admin: "Admin"
};

const employees = () => state.users.filter((user) => user.role === "employee");
const userById = (id) => state.users.find((user) => user.id === id);
const activeEmployee = () => state.role === "employee" ? "u1" : null;

function loadState() {
  const saved = localStorage.getItem(storageKey);
  return saved ? JSON.parse(saved) : structuredClone(seed);
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function logAction(actor, action) {
  state.audit.unshift({
    at: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
    actor,
    action
  });
  saveState();
}

function scopedGoals() {
  if (state.role === "employee") {
    return state.goals.filter((goal) => goal.ownerId === "u1");
  }
  if (state.role === "manager") {
    const teamIds = state.users.filter((user) => user.managerId === "u3").map((user) => user.id);
    return state.goals.filter((goal) => teamIds.includes(goal.ownerId));
  }
  return state.goals;
}

function render() {
  document.querySelectorAll(".role-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.role === state.role);
  });
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
  });

  document.getElementById("roleEyebrow").textContent = roleLabels[state.role];
  document.getElementById("pageTitle").textContent = views[state.view];
  renderMetrics();

  const renderer = {
    dashboard: renderDashboard,
    goals: renderGoals,
    checkins: renderCheckins,
    approvals: renderApprovals,
    reports: renderReports,
    admin: renderAdmin
  }[state.view];
  renderer();
}

function renderMetrics() {
  const goals = scopedGoals();
  const submitted = goals.filter((goal) => goal.status === "Submitted").length;
  const approved = goals.filter((goal) => goal.status === "Approved").length;
  const completion = goals.length ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length) : 0;
  const locked = goals.filter((goal) => goal.status === "Approved").length;
  const risk = goals.filter((goal) => riskLevel(goal).level !== "Healthy").length;
  document.getElementById("metrics").innerHTML = [
    metric("Total Goals", goals.length, "Across visible scope"),
    metric("Pending Approval", submitted, "Needs L1 action"),
    metric("Approved / Locked", locked || approved, "Audit-ready goals"),
    metric("Risk Signals", risk || `${completion}%`, risk ? "Needs intervention" : "Average progress")
  ].join("");
}

function metric(label, value, hint) {
  return `<article class="metric"><span>${label}</span><strong>${value}</strong><small>${hint}</small></article>`;
}

function renderDashboard() {
  const goals = scopedGoals();
  document.getElementById("view").innerHTML = `
    ${hero()}
    <section class="grid-2">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h2>Live Goal Health</h2>
            <p>Every card tells the user what changed, what is blocked, and what to do next.</p>
          </div>
        </div>
        <div class="goal-list">${goals.map(goalCard).join("") || empty("No goals available.")}</div>
      </div>
      <div class="panel">
        <h2>Next Best Actions</h2>
        ${insightPanel(goals)}
      </div>
    </section>
    <section class="grid-3">
      <div class="panel">
        <h2>Quarterly Windows</h2>
        ${scheduleTable()}
      </div>
      <div class="panel">
        <h2>Goal Quality Score</h2>
        ${qualityScore(goals)}
      </div>
      <div class="panel">
        <h2>Hackathon Differentiators</h2>
        <div class="insight-list">
          <div class="insight"><strong>Human nudges</strong>Role-aware prompts turn compliance into guided action.</div>
          <div class="insight"><strong>Explainable progress</strong>Scores show the formula behind each UoM.</div>
          <div class="insight"><strong>Governance by design</strong>Locking, audit events, and escalation views are built into the flow.</div>
        </div>
      </div>
    </section>
    <section class="panel">
      <h2>Recent Audit Trail</h2>
      ${auditList(state.audit.slice(0, 5))}
    </section>
  `;
  bindGoalActions();
}

function renderGoals() {
  const canCreate = state.role === "employee" || state.role === "admin";
  const goals = scopedGoals();
  document.getElementById("view").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Goal Sheet Builder</h2>
          <p>${goalBuilderGuidance(goals)}</p>
        </div>
        <div class="score-ring" style="--score:${Math.min(goalWeightTotal(goals), 100)}%"><span>${goalWeightTotal(goals)}%</span></div>
      </div>
    </section>
    <section class="toolbar">
      <div class="filters">
        <select id="statusFilter">
          <option value="all">All statuses</option>
          <option>Draft</option>
          <option>Submitted</option>
          <option>Approved</option>
          <option>Returned</option>
        </select>
        <select id="areaFilter">
          <option value="all">All thrust areas</option>
          <option>Revenue Growth</option>
          <option>Operations Excellence</option>
          <option>Customer Experience</option>
          <option>People & Culture</option>
          <option>Innovation</option>
        </select>
      </div>
      ${canCreate ? '<button class="primary-button" id="newGoal">Create Goal</button>' : ""}
    </section>
    <section class="goal-list" id="goalList"></section>
  `;
  document.getElementById("newGoal")?.addEventListener("click", () => openGoalDialog());
  document.getElementById("statusFilter").addEventListener("change", renderGoalList);
  document.getElementById("areaFilter").addEventListener("change", renderGoalList);
  renderGoalList();
}

function renderGoalList() {
  const status = document.getElementById("statusFilter")?.value || "all";
  const area = document.getElementById("areaFilter")?.value || "all";
  const goals = scopedGoals().filter((goal) => {
    return (status === "all" || goal.status === status) && (area === "all" || goal.thrustArea === area);
  });
  document.getElementById("goalList").innerHTML = goals.map(goalCard).join("") || empty("No matching goals.");
  bindGoalActions();
}

function renderCheckins() {
  const goals = scopedGoals().filter((goal) => goal.status === "Approved");
  document.getElementById("view").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Quarterly Achievement Capture</h2>
          <p>Employees log actuals, managers get structured context, and the system computes progress consistently.</p>
        </div>
      </div>
      <div class="goal-list">${goals.map(goalCard).join("") || empty("Approved goals appear here for check-ins.")}</div>
    </section>
  `;
  bindGoalActions();
}

function renderApprovals() {
  const queue = state.role === "employee" ? scopedGoals().filter((goal) => goal.status === "Submitted") : scopedGoals().filter((goal) => goal.status === "Submitted");
  document.getElementById("view").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Manager Approval Queue</h2>
          <p>Managers can correct targets or weightage early, before bad goal data reaches appraisal season.</p>
        </div>
        <span class="chip ${queue.length ? "amber" : "green"}">${queue.length ? `${queue.length} waiting` : "Clear"}</span>
      </div>
      <div class="goal-list">${queue.map(goalCard).join("") || empty("No goals waiting for approval.")}</div>
    </section>
  `;
  bindGoalActions();
}

function renderReports() {
  const goals = scopedGoals();
  document.getElementById("view").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Executive Summary</h2>
          <p>${executiveSummary(goals)}</p>
        </div>
        <button class="primary-button" id="exportCsvInline">Export Achievement Report</button>
      </div>
    </section>
    <section class="grid-2">
      <div class="panel">
        <h2>Goal Distribution</h2>
        ${barChart(groupCounts(goals, "thrustArea"))}
      </div>
      <div class="panel">
        <h2>Completion by Status</h2>
        ${barChart(groupCounts(goals, "progressStatus"))}
      </div>
    </section>
    <section class="table-wrap">
      ${achievementReport(goals)}
    </section>
  `;
  document.getElementById("exportCsvInline").addEventListener("click", exportCsv);
}

function renderAdmin() {
  const complete = state.goals.filter((goal) => goal.comments.length).length;
  document.getElementById("view").innerHTML = `
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>Control Tower</h2>
          <p>Admin / HR can see cycle readiness, exceptions, auditability, and reporting completeness from one place.</p>
        </div>
        <button class="primary-button" id="pushSharedKpi">Push Shared KPI</button>
      </div>
    </section>
    <section class="grid-2">
      <div class="panel">
        <h2>Cycle Governance</h2>
        ${scheduleTable()}
      </div>
      <div class="panel">
        <h2>Completion Dashboard</h2>
        ${barChart({ "Goal submitted": state.goals.filter((goal) => goal.status !== "Draft").length, "Check-in done": complete, "Needs action": state.escalations.length })}
      </div>
    </section>
    <section class="panel">
      <h2>Escalation Log</h2>
      ${state.escalations.map((item) => `<div class="audit-item"><strong>${item.employee}</strong><br>${item.reason}<br><span class="label">${item.level}</span></div>`).join("")}
    </section>
    <section class="panel">
      <h2>Audit Trail</h2>
      ${auditList(state.audit)}
    </section>
  `;
  document.getElementById("pushSharedKpi").addEventListener("click", pushSharedKpi);
}

function goalCard(goal) {
  const owner = userById(goal.ownerId);
  const statusClass = goal.status === "Approved" ? "green" : goal.status === "Returned" ? "red" : goal.status === "Submitted" ? "amber" : "";
  const risk = riskLevel(goal);
  return `
    <article class="goal-card">
      <div class="goal-top">
        <div>
          <h3>${escapeHtml(goal.title)}</h3>
          <p>${escapeHtml(goal.description)}</p>
        </div>
        <span class="chip ${statusClass}">${goal.status}</span>
      </div>
      <div class="goal-meta">
        <span class="chip">${owner.name}</span>
        <span class="chip">${goal.thrustArea}</span>
        <span class="chip">${uomLabel(goal.uom)}</span>
        <span class="chip">Target ${escapeHtml(goal.target)}</span>
        <span class="chip">Weight ${goal.weightage}%</span>
        ${goal.sharedGroup ? '<span class="chip green">Shared KPI</span>' : ""}
      </div>
      <div class="progress" aria-label="Progress ${goal.progress}%"><span style="width:${goal.progress}%"></span></div>
      <div class="goal-meta">
        <span class="chip ${goal.progressStatus === "Completed" ? "green" : goal.progressStatus === "On Track" ? "amber" : ""}">${goal.progressStatus}</span>
        <span class="chip">Actual ${escapeHtml(goal.actual || "Pending")}</span>
        <span class="chip">Score ${goal.progress}%</span>
        <span class="chip ${risk.className}">${risk.level}</span>
      </div>
      <div class="insight"><strong>${escapeHtml(goalNudge(goal))}</strong>${escapeHtml(progressFormula(goal))}</div>
      <div class="goal-actions">
        ${goalActions(goal)}
      </div>
    </article>
  `;
}

function goalActions(goal) {
  const actions = [];
  const isOwner = state.role === "employee" && goal.ownerId === "u1";
  if ((isOwner || state.role === "admin" || (state.role === "manager" && goal.status === "Submitted")) && goal.status !== "Approved") {
    actions.push(`<button class="ghost-button" data-action="edit" data-id="${goal.id}">Edit</button>`);
  }
  if (isOwner && goal.status === "Draft") {
    actions.push(`<button class="primary-button" data-action="submit" data-id="${goal.id}">Submit</button>`);
  }
  if ((state.role === "manager" || state.role === "admin") && goal.status === "Submitted") {
    actions.push(`<button class="primary-button" data-action="approve" data-id="${goal.id}">Approve</button>`);
    actions.push(`<button class="ghost-button" data-action="return" data-id="${goal.id}">Return</button>`);
  }
  if ((isOwner || state.role === "manager" || state.role === "admin") && goal.status === "Approved") {
    actions.push(`<button class="ghost-button" data-action="checkin" data-id="${goal.id}">Add Check-in</button>`);
  }
  if (state.role === "admin" && goal.status === "Approved") {
    actions.push(`<button class="ghost-button" data-action="unlock" data-id="${goal.id}">Unlock</button>`);
  }
  return actions.join("");
}

function bindGoalActions() {
  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const goal = state.goals.find((item) => item.id === button.dataset.id);
      const action = button.dataset.action;
      if (action === "edit") openGoalDialog(goal);
      if (action === "checkin") openCheckinDialog(goal);
      if (action === "submit") updateGoalStatus(goal, "Submitted", "submitted");
      if (action === "approve") updateGoalStatus(goal, "Approved", "approved and locked");
      if (action === "return") updateGoalStatus(goal, "Returned", "returned for rework");
      if (action === "unlock") updateGoalStatus(goal, "Returned", "unlocked by Admin / HR");
    });
  });
}

function hero() {
  const copy = {
    employee: ["Clarity without chasing spreadsheets.", "Employees see exactly what is expected, why it matters, and what is still missing before they submit."],
    manager: ["A manager cockpit for better conversations.", "L1 managers review goals, spot weak targets, and keep quarterly check-ins anchored in evidence."],
    admin: ["Governance that is visible, not hidden.", "HR gets completion, exceptions, audit history, and exportable reports without stitching together emails."]
  }[state.role];
  return `
    <section class="hero">
      <div class="hero-main">
        <span class="eyebrow">AtomQuest Hackathon 1.0 solution</span>
        <h2>${copy[0]}</h2>
        <p>${copy[1]}</p>
        <div class="hero-strip">
          <div><strong>100%</strong><br>weightage validation</div>
          <div><strong>4</strong><br>quarterly check-ins</div>
          <div><strong>Audit</strong><br>every change logged</div>
        </div>
      </div>
      <div class="hero-side">
        <div class="moment"><strong>Demo moment 1</strong>Create a goal sheet and trigger validation.</div>
        <div class="moment"><strong>Demo moment 2</strong>Switch to Manager and lock the approved goals.</div>
        <div class="moment"><strong>Demo moment 3</strong>Switch to Admin and export governance-ready reports.</div>
      </div>
    </section>
  `;
}

function insightPanel(goals) {
  const items = [];
  const submitted = goals.filter((goal) => goal.status === "Submitted");
  const drafts = goals.filter((goal) => goal.status === "Draft");
  const risks = goals.filter((goal) => riskLevel(goal).level !== "Healthy");
  if (submitted.length) items.push(`<div class="insight"><strong>Approval attention</strong>${submitted.length} submitted goal${submitted.length > 1 ? "s are" : " is"} waiting for L1 decision.</div>`);
  if (drafts.length) items.push(`<div class="insight"><strong>Submission gap</strong>${drafts.length} draft goal${drafts.length > 1 ? "s" : ""} should be completed before the lock date.</div>`);
  if (risks.length) items.push(`<div class="insight"><strong>Risk watch</strong>${risks.length} goal${risks.length > 1 ? "s have" : " has"} low progress or missing actuals.</div>`);
  if (!items.length) items.push(`<div class="insight"><strong>All clear</strong>Visible goals are approved, current, and ready for reporting.</div>`);
  return `<div class="insight-list">${items.join("")}</div>`;
}

function goalBuilderGuidance(goals) {
  const total = goalWeightTotal(goals);
  if (total < 100) return `Current visible weightage is ${total}%. Submit when the sheet reaches exactly 100%.`;
  if (total === 100) return "This goal sheet is submission-ready: weightage is exactly 100%.";
  return `Weightage is ${total}%, which is above the allowed 100%. Adjust before submission.`;
}

function goalWeightTotal(goals) {
  if (state.role !== "employee") return Math.min(100, Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / Math.max(goals.length, 1)));
  return goals.filter((goal) => goal.status !== "Returned").reduce((sum, goal) => sum + Number(goal.weightage), 0);
}

function qualityScore(goals) {
  const approved = goals.filter((goal) => goal.status === "Approved").length;
  const withComments = goals.filter((goal) => goal.comments.length).length;
  const withoutRisk = goals.filter((goal) => riskLevel(goal).level === "Healthy").length;
  const score = goals.length ? Math.round(((approved + withComments + withoutRisk) / (goals.length * 3)) * 100) : 0;
  return `
    <div class="quality">
      <div class="score-ring" style="--score:${score}%"><span>${score}</span></div>
      <div class="quality-row"><strong>Approved</strong><span>${approved}/${goals.length}</span></div>
      <div class="quality-row"><strong>Check-ins</strong><span>${withComments}/${goals.length}</span></div>
      <div class="quality-row"><strong>Healthy</strong><span>${withoutRisk}/${goals.length}</span></div>
    </div>
  `;
}

function executiveSummary(goals) {
  const completion = goals.length ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length) : 0;
  const approved = goals.filter((goal) => goal.status === "Approved").length;
  const risks = goals.filter((goal) => riskLevel(goal).level !== "Healthy").length;
  return `${approved} of ${goals.length} visible goals are locked, average progress is ${completion}%, and ${risks} risk signal${risks === 1 ? "" : "s"} need follow-up.`;
}

function riskLevel(goal) {
  if (goal.status === "Draft" || goal.status === "Returned") return { level: "Needs action", className: "red" };
  if (!goal.actual && goal.status === "Approved") return { level: "Actual pending", className: "amber" };
  if (goal.progress < 65) return { level: "At risk", className: "red" };
  return { level: "Healthy", className: "green" };
}

function goalNudge(goal) {
  if (goal.status === "Draft") return "Nudge: finish and submit this goal sheet.";
  if (goal.status === "Submitted") return "Nudge: manager review is the next unlock.";
  if (goal.status === "Returned") return "Nudge: revise the target or weightage and resubmit.";
  if (!goal.comments.length) return "Nudge: add the first quarterly check-in.";
  return "Nudge: keep the next check-in evidence-based.";
}

function progressFormula(goal) {
  return {
    min: "Progress = actual / target because higher is better.",
    max: "Progress = target / actual because lower is better.",
    timeline: "Progress compares completion date against deadline.",
    zero: "Progress is 100% only when the actual value is zero."
  }[goal.uom];
}

function updateGoalStatus(goal, status, phrase) {
  goal.status = status;
  logAction(currentActor(), `${goal.title} ${phrase}`);
  saveState();
  render();
}

function pushSharedKpi() {
  const sharedGroup = `shared-${Date.now()}`;
  const recipients = ["u1", "u2"];
  recipients.forEach((ownerId) => {
    state.goals.push({
      id: `g${Date.now()}-${ownerId}`,
      ownerId,
      thrustArea: "Operations Excellence",
      title: "Department KPI: Improve service readiness",
      description: "Shared departmental KPI pushed by Admin / HR. Employees may tune weightage before submission.",
      uom: "min",
      target: "95",
      weightage: 10,
      status: "Draft",
      progressStatus: "Not Started",
      actual: "",
      progress: 0,
      sharedGroup,
      comments: []
    });
  });
  logAction("Priya Shah", "Pushed shared departmental KPI to Product and Sales employees");
  saveState();
  render();
}

function openGoalDialog(goal = null) {
  fillOwners();
  document.getElementById("goalError").textContent = "";
  document.getElementById("goalFormTitle").textContent = goal ? "Edit Goal" : "Create Goal";
  document.getElementById("goalId").value = goal?.id || "";
  document.getElementById("thrustArea").value = goal?.thrustArea || "Revenue Growth";
  document.getElementById("title").value = goal?.title || "";
  document.getElementById("description").value = goal?.description || "";
  document.getElementById("uom").value = goal?.uom || "min";
  document.getElementById("target").value = goal?.target || "";
  document.getElementById("weightage").value = goal?.weightage || "";
  document.getElementById("ownerId").value = goal?.ownerId || activeEmployee() || employees()[0].id;
  document.getElementById("goalDialog").showModal();
}

function fillOwners() {
  document.getElementById("ownerId").innerHTML = employees().map((user) => `<option value="${user.id}">${user.name}</option>`).join("");
}

function validateGoal(formData, mode) {
  const ownerId = formData.get("ownerId");
  const weightage = Number(formData.get("weightage"));
  const goalId = formData.get("goalId");
  const ownerGoals = state.goals.filter((goal) => goal.ownerId === ownerId && goal.id !== goalId && goal.status !== "Returned");
  const newTotal = ownerGoals.reduce((sum, goal) => sum + Number(goal.weightage), 0) + weightage;
  if (ownerGoals.length >= 8 && !goalId) return "An employee can have a maximum of 8 goals.";
  if (weightage < 10) return "Minimum weightage per goal is 10%.";
  if (mode === "submit" && newTotal !== 100) return `Total weightage must equal 100% before submission. Current total would be ${newTotal}%.`;
  if (newTotal > 100) return `Total weightage cannot exceed 100%. Current total would be ${newTotal}%.`;
  return "";
}

function openCheckinDialog(goal) {
  document.getElementById("checkinGoalId").value = goal.id;
  document.getElementById("actual").value = goal.actual || "";
  document.getElementById("status").value = goal.progressStatus;
  document.getElementById("comment").value = "";
  document.getElementById("checkinDialog").showModal();
}

function scheduleTable() {
  const rows = [
    ["Phase 1 - Goal Setting", "1st May", "Goal Creation, Submission & Approval"],
    ["Q1 Check-in", "July", "Progress Update - Planned vs. Actual"],
    ["Q2 Check-in", "October", "Progress Update - Planned vs. Actual"],
    ["Q3 Check-in", "January", "Progress Update - Planned vs. Actual"],
    ["Q4 / Annual", "March / April", "Final Achievement Capture"]
  ];
  return table(["Period", "Window Opens", "Action"], rows);
}

function achievementReport(goals) {
  return table(
    ["Employee", "Goal", "Planned Target", "Actual", "Weightage", "Status", "Progress"],
    goals.map((goal) => [userById(goal.ownerId).name, goal.title, goal.target, goal.actual || "-", `${goal.weightage}%`, goal.progressStatus, `${goal.progress}%`])
  );
}

function table(headers, rows) {
  return `<table><thead><tr>${headers.map((head) => `<th>${head}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(String(cell))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function auditList(items) {
  return `<div class="audit-list">${items.map((item) => `<div class="audit-item"><strong>${escapeHtml(item.actor)}</strong> ${escapeHtml(item.action)}<br><span class="label">${escapeHtml(item.at)}</span></div>`).join("")}</div>`;
}

function groupCounts(goals, key) {
  return goals.reduce((acc, goal) => {
    acc[goal[key]] = (acc[goal[key]] || 0) + 1;
    return acc;
  }, {});
}

function barChart(data) {
  const max = Math.max(...Object.values(data), 1);
  return `<div class="bars">${Object.entries(data).map(([label, value]) => `<div class="bar-row"><span>${escapeHtml(label)}</span><div class="bar"><span style="width:${(value / max) * 100}%"></span></div><strong>${value}</strong></div>`).join("")}</div>`;
}

function empty(message) {
  return `<div class="empty">${message}</div>`;
}

function uomLabel(uom) {
  return {
    min: "Min",
    max: "Max",
    timeline: "Timeline",
    zero: "Zero"
  }[uom];
}

function currentActor() {
  return state.role === "employee" ? "Khyati Goyal" : state.role === "manager" ? "Neha Rao" : "Priya Shah";
}

function computeProgress(goal, actual) {
  if (goal.uom === "zero") return Number(actual) === 0 ? 100 : 0;
  if (goal.uom === "timeline") {
    if (!actual) return 0;
    return new Date(actual) <= new Date(goal.target) ? 100 : 60;
  }
  const target = Number(goal.target);
  const value = Number(actual);
  if (!Number.isFinite(target) || !Number.isFinite(value) || target === 0) return goal.progress;
  const ratio = goal.uom === "min" ? value / target : target / value;
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

function exportCsv() {
  const headers = ["Employee", "Department", "Thrust Area", "Goal", "UoM", "Target", "Actual", "Weightage", "Approval Status", "Progress Status", "Progress"];
  const rows = scopedGoals().map((goal) => {
    const owner = userById(goal.ownerId);
    return [owner.name, owner.department, goal.thrustArea, goal.title, uomLabel(goal.uom), goal.target, goal.actual || "", goal.weightage, goal.status, goal.progressStatus, goal.progress];
  });
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "atomgoals-achievement-report.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

document.querySelectorAll(".role-button").forEach((button) => {
  button.addEventListener("click", () => {
    state.role = button.dataset.role;
    if (state.role === "employee" && state.view === "admin") state.view = "dashboard";
    saveState();
    render();
  });
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    state.view = button.dataset.view;
    saveState();
    render();
  });
});

document.getElementById("goalForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const submitter = event.submitter?.id === "saveDraft" ? "draft" : "submit";
  const formData = new FormData(event.currentTarget);
  const error = validateGoal(formData, submitter);
  if (error) {
    document.getElementById("goalError").textContent = error;
    return;
  }
  const goalId = formData.get("goalId");
  const data = {
    ownerId: formData.get("ownerId"),
    thrustArea: formData.get("thrustArea"),
    title: formData.get("title"),
    description: formData.get("description"),
    uom: formData.get("uom"),
    target: formData.get("target"),
    weightage: Number(formData.get("weightage")),
    status: submitter === "draft" ? "Draft" : "Submitted"
  };
  if (goalId) {
    const goal = state.goals.find((item) => item.id === goalId);
    Object.assign(goal, data);
    logAction(currentActor(), `Updated goal: ${data.title}`);
  } else {
    state.goals.push({
      id: `g${Date.now()}`,
      ...data,
      progressStatus: "Not Started",
      actual: "",
      progress: 0,
      sharedGroup: null,
      comments: []
    });
    logAction(currentActor(), `${submitter === "draft" ? "Created draft" : "Submitted goal"}: ${data.title}`);
  }
  document.getElementById("goalDialog").close();
  saveState();
  render();
});

document.getElementById("checkinForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const goal = state.goals.find((item) => item.id === document.getElementById("checkinGoalId").value);
  const actual = document.getElementById("actual").value;
  const status = document.getElementById("status").value;
  const entry = {
    quarter: document.getElementById("quarter").value,
    actual,
    status,
    comment: document.getElementById("comment").value
  };
  goal.actual = actual;
  goal.progressStatus = status;
  goal.progress = computeProgress(goal, actual);
  goal.comments.push(entry);
  if (goal.sharedGroup) {
    state.goals.filter((item) => item.sharedGroup === goal.sharedGroup && item.id !== goal.id).forEach((sharedGoal) => {
      sharedGoal.actual = actual;
      sharedGoal.progress = goal.progress;
      sharedGoal.progressStatus = status;
    });
  }
  logAction(currentActor(), `Added ${entry.quarter} check-in for ${goal.title}`);
  document.getElementById("checkinDialog").close();
  saveState();
  render();
});

document.getElementById("closeGoalDialog").addEventListener("click", () => document.getElementById("goalDialog").close());
document.getElementById("closeCheckinDialog").addEventListener("click", () => document.getElementById("checkinDialog").close());
document.getElementById("resetDemo").addEventListener("click", () => {
  state = structuredClone(seed);
  saveState();
  render();
});
document.getElementById("exportCsv").addEventListener("click", exportCsv);

render();
