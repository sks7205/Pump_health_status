Content is user-generated and unverified.
Learn how to customize
// ============================================================
// EQUIPMENT CONFIG - mirrors the Excel Pump Health sheet exactly.
// "always" pumps (only LUL/AB/BP/TP/CM's P4) are fixed recirculation
// pumps - always expected running, not part of the weekly duty swap.
// ============================================================
const EQUIPMENT_CONFIG = [
  // --- ARS-2 main equipment ---
  { name: "LUL-1",  block: "ARS-2", pumps: ["P1", "P2", "P4"], always: ["P4"] },
  { name: "LUL-2",  block: "ARS-2", pumps: ["P1", "P2", "P4"], always: ["P4"] },
  { name: "AB-1",   block: "ARS-2", pumps: ["P1", "P2", "P3", "P4"], always: ["P4"] },
  { name: "AB-2",   block: "ARS-2", pumps: ["P1", "P2", "P3", "P4"], always: ["P4"] },
  { name: "BP-1",   block: "ARS-2", pumps: ["P1", "P2", "P3", "P4", "P5", "P6"], always: ["P4"] },
  { name: "BP-2",   block: "ARS-2", pumps: ["P1", "P2", "P3", "P4", "P5", "P6"], always: ["P4"] },
  { name: "TP-1",   block: "ARS-2", pumps: ["P1", "P2", "P4"], always: ["P4"] },
  { name: "TP-2",   block: "ARS-2", pumps: ["P1", "P2", "P4"], always: ["P4"] },
  { name: "TP-3",   block: "ARS-2", pumps: ["P1", "P2", "P4"], always: ["P4"] },
  { name: "CM-1",   block: "ARS-2", pumps: ["P1", "P2", "P4"], always: ["P4"] },
  { name: "CM-2",   block: "ARS-2", pumps: ["P1", "P2", "P4"], always: ["P4"] },
  { name: "DM (Furnace)", block: "ARS-2", pumps: ["P1", "P2", "P3"], always: [] },
  { name: "F-HPU-1", block: "ARS-2", pumps: ["P1", "P2"], always: [] },
  { name: "F-HPU-2", block: "ARS-2", pumps: ["P1", "P2"], always: [] },
  { name: "F-HPU-3", block: "ARS-2", pumps: ["P1", "P2"], always: [] },

  // --- Pump House ---
  { name: "Hot Well",  block: "Pump House", pumps: ["B", "C", "D"], always: [] },
  { name: "Cold Well", block: "Pump House", pumps: ["A", "B", "C", "D"], always: [] },

  // --- ARS-3 main equipment ---
  { name: "PT-1", block: "ARS-3", pumps: ["P1", "P2"], always: [] },
  { name: "PT-2", block: "ARS-3", pumps: ["P1", "P2"], always: [] },
  { name: "PT-3", block: "ARS-3", pumps: ["P1", "P2"], always: [] },
  { name: "F-HPU-1 (ARS-3)", block: "ARS-3", pumps: ["P1", "P2"], always: [] },
  { name: "F-HPU-2 (ARS-3)", block: "ARS-3", pumps: ["P1", "P2"], always: [] },
  { name: "F-HPU-3 (ARS-3)", block: "ARS-3", pumps: ["P1", "P2"], always: [] },

  // --- Cooling system ---
  { name: "Main Pump",  block: "Cooling System", pumps: ["P1", "P2"], always: [] },
  { name: "Spray pump", block: "Cooling System", pumps: ["P1", "P2"], always: [] },
  { name: "DM water circulation", block: "Cooling System", pumps: ["P4", "P5"], always: [] },
  { name: "DM HE cooling",        block: "Cooling System", pumps: ["P6", "P7"], always: [] },
  { name: "Distilled HE cooling", block: "Cooling System", pumps: ["P8", "P9"], always: [] },
];

// Order in which blocks are rendered as separate tables on the dashboard
const BLOCK_ORDER = ["ARS-2", "Pump House", "ARS-3", "Cooling System"];

// ============================================================
// >>> SET THIS to your deployed Apps Script Web App URL <<<
// (Deploy > New deployment > Web app > copy the /exec URL here)
// ============================================================
const API_URL = "https://script.google.com/macros/s/AKfycbw3zjvsTcKYQnZLlsSrRHTGYyYGjij0OICUZgZVK77wVUn3yA0EosrTkGSZ0IFW_sGGMg/exec";

// How many days a duty pump can run before Running Status flags "Overdue"
const OVERDUE_DAYS = 7;

