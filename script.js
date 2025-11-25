const dbName = "FitTrackDB";
let entries = JSON.parse(localStorage.getItem(dbName)) || [];
let goals = JSON.parse(localStorage.getItem("FitGoals")) || {};

document.addEventListener("DOMContentLoaded", () => {
  setupNavigation();
  setupDarkMode();
  setTodayDate();
  loadGoals();
  updateDashboard();
  renderHistory();
});

function setupNavigation() {
  document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
      document.querySelectorAll("nav a").forEach(a => a.classList.remove("active"));
      document.querySelector(link.getAttribute("href")).classList.add("active");
      link.classList.add("active");
    });
  });
}

function setupDarkMode() {
  const toggle = document.getElementById("dark-mode-toggle");
  if (localStorage.getItem("darkMode") === "enabled") document.body.classList.add("dark-mode");
  toggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    toggle.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("darkMode", isDark ? "enabled" : "disabled");
  });
  toggle.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
}

function setTodayDate() {
  document.getElementById("logDate").valueAsDate = new Date();
}

document.getElementById("logForm").addEventListener("submit", e => {
  e.preventDefault();
  const entry = {
    date: document.getElementById("logDate").value,
    weight: parseFloat(document.getElementById("weight").value) || null,
    workoutType: document.getElementById("workoutType").value,
    duration: parseInt(document.getElementById("duration").value) || 0,
    steps: parseInt(document.getElementById("steps").value) || 0,
    water: parseFloat(document.getElementById("water").value) || 0,
    sleep: parseFloat(document.getElementById("sleep").value) || 0,
    notes: document.getElementById("notes").value
  };
  entries.push(entry);
  entries.sort((a,b) => new Date(a.date) - new Date(b.date));
  localStorage.setItem(dbName, JSON.stringify(entries));
  e.target.reset();
  setTodayDate();
  updateDashboard();
  renderHistory();
  alert("Entry saved!");
});

document.getElementById("goalsForm").addEventListener("submit", e => {
  e.preventDefault();
  goals.targetWeight = parseFloat(document.getElementById("targetWeight").value) || null;
  goals.weeklyGoal = parseInt(document.getElementById("weeklyGoal").value) || 0;
  goals.stepsGoal = parseInt(document.getElementById("stepsGoal").value) || 0;
  localStorage.setItem("FitGoals", JSON.stringify(goals));
  loadGoals();
  updateDashboard();
});

function loadGoals() {
  const div = document.getElementById("currentGoals");
  if (!goals || Object.keys(goals).length === 0) {
    div.innerHTML = "<p>No goals set yet.</p>";
    return;
  }
  div.innerHTML = `
    <ul>
      ${goals.targetWeight ? `<li>Target Weight: ${goals.targetWeight} kg</li>` : ''}
      ${goals.weeklyGoal ? `<li>Workouts per week: ${goals.weeklyGoal}</li>` : ''}
      ${goals.stepsGoal ? `<li>Daily Steps: ${goals.stepsGoal}</li>` : ''}
    </ul>
  `;
}

function updateDashboard() {
  const latest = entries[entries.length - 1];
  document.getElementById("current-weight").textContent = latest?.weight ? `${latest.weight} kg` : "-- kg";

  const thisWeek = getCurrentWeekEntries();
  document.getElementById("weekly-workouts").textContent = thisWeek.filter(e => e.workoutType).length;

  const progress = goals.targetWeight && latest?.weight 
    ? Math.round((1 - (latest.weight - goals.targetWeight) / (entries[0]?.weight || latest.weight - goals.targetWeight)) * 100)
    : 0;
  document.getElementById("goal-progress").textContent = `${Math.max(0, progress)}%`;

  createChart(entries);
}

function getCurrentWeekEntries() {
  const today = new Date();
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  return entries.filter(e => new Date(e.date) >= weekAgo);
}

function renderHistory() {
  const list = document.getElementById("historyList");
  if (entries.length === 0) {
    list.innerHTML = "<p>No entries yet.</p>";
    return;
  }
  list.innerHTML = entries.map(e => `
    <div>
      <strong>${new Date(e.date).toLocaleDateString()}</strong><br>
      ${e.weight ? `Weight: ${e.weight} kg | ` : ''}
      ${e.workoutType ? `${e.workoutType} (${e.duration} min) | ` : ''}
      Steps: ${e.steps.toLocaleString()} | Sleep: ${e.sleep}h
      ${e.notes ? `<br><em>${e.notes}</em>` : ''}
    </div>
  `).reverse().join("");
}