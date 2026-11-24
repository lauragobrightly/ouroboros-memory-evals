#!/usr/bin/env node
// Date-leak exposure scan across Cosmos Runs 1-6. For every answer actually generated (reused twins skipped),
// find dates in the text later than the case date (as_of). Such a date can only come from the real clock,
// since no case record contains dates after its as_of. Writes results/date-fix-2026-10/exposure.json.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allCases } from './scale.mjs';
import { RESULTS as RESULTS_ROOT } from '../lib/paths.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), RES = RESULTS_ROOT;
const OUT = join(RES, 'date-fix-2026-10'); mkdirSync(OUT, { recursive: true });
const RUNS = ['date-fix-2026-10/run5', 'pilot-2026-10', 'rerun-2026-10-c', 'scale-2026-10', 'cplus-2026-10', 'run5-2026-10', 'run6-2026-10'];
const asOf = Object.fromEntries(allCases().map(k => [k.case_id, k.c.as_of.slice(0, 10)]));
const MON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MONRX = MON.map(m => `${m}|${m.slice(0, 3)}`).join('|') + '|sept';
function datesIn(text, year) {
  const out = []; const t = text.toLowerCase();
  for (const m of t.matchAll(/\b(20\d\d)-(\d\d)-(\d\d)\b/g)) out.push({ d: `${m[1]}-${m[2]}-${m[3]}`, s: m[0] });
  for (const m of t.matchAll(new RegExp(`\\b(${MONRX})\\b\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(20\\d\\d))?\\b`, 'g'))) {
    const mo = MON.findIndex(x => x.startsWith(m[1])) + 1; const y = m[3] || year;
    out.push({ d: `${y}-${String(mo).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}`, s: m[0], yearGuessed: !m[3] });
  }
  for (const m of t.matchAll(/\b(20\d\d)\b/g)) out.push({ d: `${m[1]}-12-31`, s: m[0], yearOnly: true });
  return out;
}
const rows = [];
function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.json')) yield_(p); } }
function yield_(p) {
  let r; try { r = JSON.parse(readFileSync(p, 'utf8')); } catch { return; }
  if (!r.text || !r.case_id || r.reused_from) return;
  const a = asOf[r.case_id]; if (!a) return;
  const year = a.slice(0, 4);
  const later = datesIn(r.text, year).filter(x => x.yearOnly ? x.d.slice(0, 4) > year : x.d > a);
  rows.push({ run: p.split('/results/')[1].split('/')[0], file: p.split('/results/')[1], case_id: r.case_id, lab: r.lab, regime: r.regime, as_of: a, at: r.at, later: later.map(x => x.s) });
}
for (const run of RUNS) if (existsSync(join(RES, run, 'responses'))) walk(join(RES, run, 'responses'));
const hits = rows.filter(r => r.later.length);
const summary = {};
for (const r of rows) { const s = summary[r.run] ||= { answers: 0, with_later_date: 0, by_lab: {}, cases: {} }; s.answers++; if (r.later.length) { s.with_later_date++; s.by_lab[r.lab] = (s.by_lab[r.lab] || 0) + 1; s.cases[r.case_id] = (s.cases[r.case_id] || 0) + 1; } }
writeFileSync(join(OUT, process.argv[2] || 'exposure.json'), JSON.stringify({ method: 'dates in answer text later than the case as_of (ISO, "Month D[, YYYY]" with the case year assumed, or a bare year after the case year); reused twin answers skipped', summary, hits }, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 1));
