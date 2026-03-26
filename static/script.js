let conversationHistory = [];
const QUICK_SYMPTOMS = [
  "Headache", "Fever", "Cough", "Fatigue", "Nausea",
  "Chest pain", "Shortness of breath", "Dizziness", "Sore throat", "Back pain"
];
const SEVERITY_CONFIG = {
  Low:       { color: "#22c55e", bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.25)",   icon: "✓",  label: "Low Severity" },
  Medium:    { color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.25)",  icon: "⚠",  label: "Moderate Severity" },
  High:      { color: "#ef4444", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.25)",   icon: "!",  label: "High Severity" },
  Emergency: { color: "#dc2626", bg: "rgba(220,38,38,0.18)",   border: "rgba(220,38,38,0.35)",   icon: "🚨", label: "EMERGENCY" },
};
const LIKELIHOOD_COLORS = {
  Common:   { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   border: "rgba(34,197,94,0.3)" },
  Possible: { color: "#f59e0b", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.3)" },
  Rare:     { color: "#94a3b8", bg: "rgba(148,163,184,0.1)", border: "rgba(148,163,184,0.3)" },
};
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("quick-chips");
  QUICK_SYMPTOMS.forEach(sym => {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.textContent = "+ " + sym;
    chip.onclick = () => addSymptom(sym);
    container.appendChild(chip);
  });
});
function addSymptom(sym) {
  const ta = document.getElementById("symptom-input");
  ta.value = ta.value ? ta.value + ", " + sym : sym;
  ta.focus();
}
async function analyzeSymptoms() {
  const input = document.getElementById("symptom-input").value.trim();
  if (!input) return;
  conversationHistory.push({ role: "user", content: input });
  await callAPI();
}
async function sendFollowUp() {
  const input = document.getElementById("followup-input").value.trim();
  if (!input) return;
  conversationHistory.push({ role: "user", content: input });
  document.getElementById("followup-input").value = "";
  await callAPI();
}
async function callAPI() {
  setLoading(true);
  hideResults();
  hideError();
  try {
    const response = await fetch("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversationHistory }),
    });
    const data = await response.json();
    if (data.error) {
      showError(data.error);
      return;
    }
    conversationHistory.push({
      role: "assistant",
      content: JSON.stringify(data.result)
    });
    renderResults(data.result);
  } catch (err) {
    showError("Network error. Is the Flask server running?");
  } finally {
    setLoading(false);
  }
}
function renderResults(r) {
  const sev = SEVERITY_CONFIG[r.severity] || SEVERITY_CONFIG["Low"];
  const banner = document.getElementById("sev-banner");
  banner.style.background = sev.bg;
  banner.style.border = `1px solid ${sev.border}`;
  document.getElementById("sev-icon").textContent = sev.icon;
  document.getElementById("sev-label").textContent = sev.label;
  document.getElementById("sev-label").style.color = sev.color;
  document.getElementById("sev-reason").textContent = r.severityReason;
  document.getElementById("summary-text").textContent = r.summary;
  const spec = document.getElementById("specialist-badge");
  spec.textContent = "🩺 " + r.specialist;
  const condList = document.getElementById("conditions-list");
  condList.innerHTML = "";
  (r.possibleConditions || []).forEach(c => {
    const lk = LIKELIHOOD_COLORS[c.likelihood] || LIKELIHOOD_COLORS["Rare"];
    condList.innerHTML += `<div class="condition-item"><div class="condition-header"><span class="condition-name">${c.name}</span><span class="likelihood-badge" style="color:${lk.color};background:${lk.bg};border:1px solid ${lk.border}">${c.likelihood}</span></div><p class="condition-desc">${c.description}</p></div>`;
  });
  const stepsList = document.getElementById("steps-list");
  stepsList.innerHTML = "";
  (r.immediateSteps || []).forEach((step, i) => {
    stepsList.innerHTML += `<div class="step-item"><span class="step-num">${i + 1}</span><span class="step-text">${step}</span></div>`;
  });
  const fqDiv = document.getElementById("followup-questions");
  fqDiv.innerHTML = "";
  (r.followUpQuestions || []).forEach(q => {
    const div = document.createElement("div");
    div.className = "followup-q";
    div.textContent = "💬 " + q;
    div.onclick = () => {
      document.getElementById("followup-input").value = q;
    };
    fqDiv.appendChild(div);
  });
  document.getElementById("disclaimer-text").innerHTML = `<strong style="color:#fbbf24">⚠ Disclaimer:</strong> ${r.disclaimer}`;
  document.getElementById("input-section").classList.add("hidden");
  document.getElementById("results").classList.remove("hidden");
  document.getElementById("results").scrollIntoView({ behavior: "smooth" });
}
function resetApp() {
  conversationHistory = [];
  document.getElementById("symptom-input").value = "";
  document.getElementById("followup-input").value = "";
  hideResults();
  hideError();
  document.getElementById("input-section").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function setLoading(state) {
  document.getElementById("loading").classList.toggle("hidden", !state);
  document.getElementById("analyze-btn").disabled = state;
}
function hideResults() {
  document.getElementById("results").classList.add("hidden");
}
function hideError() {
  document.getElementById("error-box").classList.add("hidden");
}
function showError(msg) {
  const el = document.getElementById("error-box");
  el.textContent = msg;
  el.classList.remove("hidden");
}