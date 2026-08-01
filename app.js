// ============================================================
// Shared logic used by both index.html (view-only) and edit.html
// ============================================================

let STATE = { pumpHealth: [], weeklyLog: [], changeLog: [] };

function splitCodes(str) {
  if (!str) return [];
  return String(str).split(",").map(s => s.trim()).filter(Boolean);
}

async function loadData() {
  const res = await fetch(`${API_URL}?action=data`);
  if (!res.ok) throw new Error("Failed to load data from the server");
  STATE = await res.json();
}

// ---- PumpHealth: equipment -> { pumpCode: {status, remarks} } ----
function pumpHealthMap() {
  const map = {};
  STATE.pumpHealth.forEach(row => {
    if (!map[row.equipment]) map[row.equipment] = {};
    map[row.equipment][row.pumpCode] = { status: row.status, remarks: row.remarks };
  });
  return map;
}

// ---- Latest running pumps per equipment, as of "now" (or an optional cutoff date) ----
function runningStatusMap(cutoffDate) {
  const byEquip = {};
  STATE.weeklyLog.forEach(row => {
    const d = new Date(row.date);
    if (cutoffDate && d > cutoffDate) return;
    if (!byEquip[row.equipment] || d > byEquip[row.equipment]._d) {
      byEquip[row.equipment] = { ...row, _d: d };
    }
  });
  const out = {};
  const now = new Date();
  Object.keys(byEquip).forEach(eq => {
    const rec = byEquip[eq];
    const days = Math.floor((now - rec._d) / 86400000);
    out[eq] = {
      pumps: splitCodes(rec.changedTo),
      asFound: splitCodes(rec.asFound),
      lastDate: rec.date,
      daysSince: days,
      status: days > OVERDUE_DAYS ? "Overdue" : "OK",
      deviation: rec.deviation || "",
    };
  });
  return out;
}

// ---- Colour class for one pump cell ----
function colorClass(equipCfg, pumpCode, healthMap, running) {
  const health = (healthMap[equipCfg.name] || {})[pumpCode];
  const status = health ? health.status : "";
  const isAlways = equipCfg.always.includes(pumpCode);
  const runningPumps = running ? running.pumps : [];
  const isRunning = runningPumps.includes(pumpCode);

  if (isAlways) {
    if (status === "N") return "critical";
    if (status === "Y") return "green";
    return "neutral";
  }
  if (status === "N" && isRunning) return "critical";
  if (status === "N") return "red";
  if (status === "Y" && isRunning) return "green";
  return "neutral";
}

// ---- Render: Pump Health dashboard (grouped by block) ----
function renderPumpHealth(container, editable) {
  const healthMap = pumpHealthMap();
  const running = runningStatusMap();
  container.innerHTML = "";

  BLOCK_ORDER.forEach(block => {
    const equips = EQUIPMENT_CONFIG.filter(e => e.block === block);
    if (!equips.length) return;

    const section = document.createElement("section");
    section.className = "block-section";
    section.innerHTML = `<h3>${block}</h3>`;

    equips.forEach(eq => {
      const rec = running[eq.name];
      const row = document.createElement("div");
      row.className = "equip-row";

      const chips = eq.pumps.map(code => {
        const cls = colorClass(eq, code, healthMap, rec);
        return `<span class="chip ${cls}" title="${code}">${code}</span>`;
      }).join("");

      const health = healthMap[eq.name] || {};
      const remarkText = Object.values(health).map(h => h.remarks).filter(Boolean)[0] || "";
      const deviation = rec && rec.deviation ? `<div class="deviation">⚠ ${rec.deviation}</div>` : "";

      row.innerHTML = `
        <div class="equip-name">${eq.name}</div>
        <div class="chip-row">${chips}</div>
        ${remarkText ? `<div class="remark">${remarkText}</div>` : ""}
        ${deviation}
        ${editable ? `<button class="link-btn" onclick="openHealthEditor('${eq.name}')">Update health</button>` : ""}
      `;
      section.appendChild(row);
    });
    container.appendChild(section);
  });
}

// ---- Render: Running Status dashboard ----
function renderRunningStatus(container) {
  const running = runningStatusMap();
  let html = `<table class="status-table"><thead><tr>
    <th>Equipment</th><th>Running Pump(s)</th><th>Last Changeover</th><th>Days Since</th><th>Status</th>
  </tr></thead><tbody>`;
  EQUIPMENT_CONFIG.forEach(eq => {
    const rec = running[eq.name];
    const statusClass = !rec ? "" : rec.status === "Overdue" ? "status-overdue" : "status-ok";
    html += `<tr class="${statusClass}">
      <td>${eq.name}</td>
      <td>${rec ? rec.pumps.join(", ") : "No record"}</td>
      <td>${rec ? rec.lastDate : "-"}</td>
      <td>${rec ? rec.daysSince : "-"}</td>
      <td>${rec ? rec.status : "No data"}</td>
    </tr>`;
  });
  html += "</tbody></table>";
  container.innerHTML = html;
}

// ---- Render: History Lookup for a given date ----
function renderHistoryLookup(container, dateStr) {
  if (!dateStr) { container.innerHTML = "<p class='hint'>Pick a date above.</p>"; return; }
  const cutoff = new Date(dateStr);
  const running = runningStatusMap(cutoff);
  let html = `<table class="status-table"><thead><tr>
    <th>Equipment</th><th>Pump(s) Running (as of ${dateStr})</th><th>Actual Log Date Used</th>
  </tr></thead><tbody>`;
  EQUIPMENT_CONFIG.forEach(eq => {
    const rec = running[eq.name];
    html += `<tr>
      <td>${eq.name}</td>
      <td>${rec ? rec.pumps.join(", ") : "No record on or before that date"}</td>
      <td>${rec ? rec.lastDate : "-"}</td>
    </tr>`;
  });
  html += "</tbody></table>";
  container.innerHTML = html;
}

// ---- Render: Change Log (most recent first) ----
function renderChangeLog(container) {
  const rows = [...STATE.changeLog].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  let html = `<table class="status-table"><thead><tr>
    <th>When</th><th>Who</th><th>Type</th><th>Equipment</th><th>Field</th><th>From</th><th>To</th>
  </tr></thead><tbody>`;
  rows.forEach(r => {
    html += `<tr>
      <td>${new Date(r.timestamp).toLocaleString()}</td>
      <td>${r.editor}</td>
      <td>${r.type}</td>
      <td>${r.equipment}</td>
      <td>${r.field}</td>
      <td>${r.oldValue || "-"}</td>
      <td>${r.newValue || "-"}</td>
    </tr>`;
  });
  html += "</tbody></table>";
  if (!rows.length) html = "<p class='hint'>No changes logged yet.</p>";
  container.innerHTML = html;
}
