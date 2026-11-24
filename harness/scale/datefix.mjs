#!/usr/bin/env node
// Date fix, Run 5 half: redo the Claude Haiku 4.5 and GPT-5.6 Terra answers on Run 5's date-sensitive cases with the
// fixed harness (case date named as today in the system prompt; codex without environment context), re-judge those
// cases' packets with both judges on the fixed harness, and compare with the original grades.
//   node harness/scale/datefix.mjs plan|targets|judge|compare
// Run 5's own directory is never modified. New files: results/date-fix-2026-10/run5/ (responses, judging,
// calls.jsonl). Gemini 3.7 Flash answers are Run 5's own (REST; no date reaches the model) and are copied in.
// Run 6's half is in run6.mjs (datefix-reset, then targets and judge). Exposure scan: date-exposure.mjs.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sha256, countTokens } from '../lib/render-past.mjs';
import { Ledger, makeSandbox, versions, callClaude, callCodex } from '../lib/cli.mjs';
import { targetPrompt, targetSystemDated, judgeSystemDated } from '../lib/prompts.mjs';
import { allCases, schemaFor, pool, judgePacketPrompt, LABS, PILOT_CHANGED, scaleCfg as cfg } from './scale.mjs';
import { regimesFor, mem, lme30, run5RespPath, RUN5_RD } from './run5.mjs';
import { loadRun, val, cellOf, pairedOf, VIEWS, DATEFIX_RD } from './run6.mjs';
import { SCRATCH } from '../lib/paths.mjs';

const RD = join(DATEFIX_RD, 'run5'); mkdirSync(RD, { recursive: true });
const stage = process.argv[2] || 'plan';
const HARNESS = 'date-fix-v1';
// Run 5's date-sensitive cases: the two pilot cases with dated state checks, and every LongMemEval item whose answer
// is an elapsed time or a window counted back from today (how long have I..., in the last 3 months, past few weeks).
const CASES5 = ['real-stale-state', 'S14-state-unloaded', 'L-e61a7584', 'L-db467c8c', 'L-2133c1b5', 'L-7a87bd0c', 'L-08e075c7', 'L-b6019101', 'L-5831f84d'];
const BUDGET = 200; // subscription calls for this half (targets + judges + retries); the author's cap for the whole follow-up is ~300
const ledger = new Ledger(join(RD, 'calls.jsonl'), 1e9, { claude_codex: BUDGET });
const SB = makeSandbox(join(SCRATCH, 'cosmos-sandbox-datefix'));
const writeJSON = (p, v) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(v, null, 2) + '\n'); };
const readJSON = p => JSON.parse(readFileSync(p, 'utf8'));
const K = () => allCases().filter(k => CASES5.includes(k.case_id));
const respPath = (k, lab, r) => join(RD, 'responses', lab, `${k.case_id}__${r}.json`);

function cells() {
  const out = [];
  for (const k of K()) { const regs = regimesFor(k), mems = Object.fromEntries(regs.map(r => [r, mem(k, r)]));
    for (const lab of ['claude', 'gpt']) for (const r of regs) out.push({ k, lab, regime: r, m: mems[r], twin: regs.slice(0, regs.indexOf(r)).find(x => mems[x] === mems[r]) }); }
  return out;
}
function plan() {
  const c = cells(), fresh = c.filter(x => !x.twin).length;
  const p = { cases: CASES5, target_calls: fresh, reused_twins: c.length - fresh, judge_calls: 2 * K().length, total: fresh + 2 * K().length, budget: BUDGET };
  writeJSON(join(RD, 'plan.json'), p); console.log(JSON.stringify(p, null, 2)); return p;
}
let VERS;
async function answer(c) {
  const { k, lab, regime, m } = c, prompt = targetPrompt(k.c, m, regime), sys = targetSystemDated(k.c), L = cfg.labs[lab]; let r;
  for (let a = 1; a <= 3; a++) {
    const tag = `target:${lab}:${k.case_id}:${regime}:a${a}`;
    r = lab === 'claude' ? await callClaude({ ledger, sb: SB, model: L.model, system: sys, prompt, tag, timeoutMs: 420000 })
      : await callCodex({ ledger, sb: SB, model: L.model, effort: L.effort, prompt: sys + '\n\n' + prompt, hideEnvContext: true, tag });
    if (r.ok) break; console.error(`  ${tag}: ${String(r.error).slice(0, 200)}`);
  }
  if (!r?.ok) return;
  writeJSON(respPath(k, lab, regime), { case_id: k.case_id, source: k.source, lab, regime, model_requested: L.model, exact_model: r.exact_model, reasoning_effort: r.reasoning_effort ?? null,
    cli_version: lab === 'claude' ? VERS.claude_cli : VERS.codex_cli, harness: HARNESS, system_prompt_sha: sha256(sys), prompt_sha: sha256(prompt), memory_sha: sha256(m), memory_tokens: countTokens(m),
    usage: r.usage, at: new Date().toISOString(), call: r.call, text: r.text, replaces: run5RespPath(k, lab, regime).split('/results/')[1] });
}
async function targets() {
  VERS = await versions(SB); writeJSON(join(RD, 'versions.json'), { ...VERS, at: new Date().toISOString() });
  for (const k of K()) for (const r of regimesFor(k)) { // Gemini: Run 5's own answers, unchanged
    const src = run5RespPath(k, 'gemini', r), dst = respPath(k, 'gemini', r);
    if (!existsSync(dst)) writeJSON(dst, { ...readJSON(src), copied_from: src.split('/results/')[1] });
  }
  for (let pass = 1; pass <= 2; pass++) {
    const todo = cells().filter(c => !existsSync(respPath(c.k, c.lab, c.regime))), fresh = [];
    for (const c of todo) { if (c.twin && existsSync(respPath(c.k, c.lab, c.twin))) { const t = readJSON(respPath(c.k, c.lab, c.twin)); writeJSON(respPath(c.k, c.lab, c.regime), { ...t, regime: c.regime, reused_from: `date-fix-2026-10/run5/responses/${c.lab}/${c.k.case_id}__${c.twin}.json`, reuse_reason: `${c.regime} memory is byte-identical to ${c.twin}` }); } else if (!c.twin) fresh.push(c); }
    console.log(`targets pass ${pass}: ${fresh.length} calls (ledger ${ledger.count()})`);
    await pool(fresh.map(c => ({ lane: c.lab === 'claude' ? 'claude' : 'codex', fn: () => answer(c) })), { claude: 4, codex: 4 });
  }
}
const SEED = cfg.seed + '|date-fix-2026-10|run5', KEYP = join(RD, 'judging', 'KEY-DO-NOT-GIVE-TO-JUDGES.json');
function packets() { // same construction as run5.mjs: one packet per case, every regime and lab, identical texts merged
  const out = [], key = { seed: SEED, packets: {} };
  for (const k of K()) {
    const cs = regimesFor(k).flatMap(regime => LABS.map(lab => ({ lab, regime })));
    if (!cs.every(c => existsSync(respPath(k, c.lab, c.regime)))) { console.error(`  ${k.case_id}: answers missing`); continue; }
    const byText = new Map(); for (const c of cs) { const t = readJSON(respPath(k, c.lab, c.regime)).text; if (!byText.has(t)) byText.set(t, []); byText.get(t).push(c); }
    const uniq = [...byText.entries()].map(([text, cs]) => ({ text, cs, h: sha256(`${SEED}|${k.case_id}|${cs.map(c => c.lab + c.regime).join(',')}`) })).sort((a, b) => a.h < b.h ? -1 : 1);
    const pid = `${k.case_id}__1`, items = uniq.map((u, i) => ({ id: 'R' + (i + 1), text: u.text }));
    key.packets[pid] = Object.fromEntries(uniq.map((u, i) => ['R' + (i + 1), u.cs]));
    out.push({ pid, k, ids: items.map(i => i.id), prompt: judgePacketPrompt(k, items) });
  }
  mkdirSync(join(RD, 'judging', 'blind'), { recursive: true });
  for (const p of out) writeFileSync(join(RD, 'judging', 'blind', p.pid + '.txt'), p.prompt);
  writeJSON(KEYP, key); return out;
}
async function judge() {
  const vers = await versions(SB), ps = packets(), sp = {}, tasks = [];
  for (const s of ['longmemeval', 'pilot16']) { sp[s] = join(RD, 'judging', `judge-schema-${s}.json`); writeJSON(sp[s], schemaFor(s)); }
  for (const p of ps) for (const [jname, j] of Object.entries(cfg.judges)) {
    const gp = join(RD, 'judging', 'grades', jname, p.pid + '.json'); if (existsSync(gp)) continue;
    tasks.push({ lane: j.cli.startsWith('claude') ? 'claude' : 'codex', fn: async () => {
      let r, parsed, err; const sys = judgeSystemDated(p.k.c);
      for (let a = 1; a <= 2; a++) {
        const tag = `judge:${jname}:${p.pid}:a${a}`;
        r = j.cli.startsWith('claude') ? await callClaude({ ledger, sb: SB, model: j.model, system: sys, prompt: p.prompt, jsonSchema: schemaFor(p.k.source), tag, timeoutMs: 600000 })
          : await callCodex({ ledger, sb: SB, model: j.model, effort: j.effort, prompt: sys + '\n\n' + p.prompt, outputSchemaPath: sp[p.k.source], hideEnvContext: true, tag, timeoutMs: 1200000 });
        if (!r.ok) { err = r.error; continue; }
        try { parsed = r.structured || JSON.parse((r.text.match(/\{[\s\S]*\}/) || [r.text])[0]); if (parsed.grades.map(g => g.id).sort().join() !== [...p.ids].sort().join()) throw new Error('ids mismatch'); break; }
        catch (e) { err = 'parse: ' + e.message; parsed = null; }
      }
      if (!parsed) { writeJSON(gp.replace(/\.json$/, '.error.json'), { error: err }); console.error(`  ${p.pid} ${jname}: ${err}`); return; }
      writeJSON(gp, { judge: jname, model: j.model, exact_model: r.exact_model, cli_version: j.cli.startsWith('claude') ? vers.claude_cli : vers.codex_cli, harness: HARNESS, prompt_sha: sha256(p.prompt), at: new Date().toISOString(), call: r.call, grades: parsed.grades });
    } });
  }
  console.log(`judge: ${tasks.length} calls`); await pool(tasks, { claude: 3, codex: 4 }); console.log(`judge done; ledger ${ledger.count()}`);
}

// ---------- compare ----------
const fmt = x => Number.isFinite(x) ? x.toFixed(2) : '–';
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
function cellTable(before, after, labs, ms, js) {
  const rows = [];
  for (const lab of labs) for (const m of ms) {
    const g = (its) => its.filter(i => i.lab === lab).map(i => val(i, m, js)).filter(x => x !== null);
    const b = g(before), a = g(after); if (!b.length && !a.length) continue;
    rows.push({ lab, measure: m, n_before: b.length, before: mean(b), n_after: a.length, after: mean(a) });
  }
  return rows;
}
function compare() {
  const all = allCases(), out = { method: 'Same cases, folders and labs; before = original grades (pre-fix answers, pre-fix judges); after = date-fixed answers (Claude, GPT) graded by date-fixed judges. Gemini answers are unchanged in both.', run5: {}, run6: {} };
  const L = ['# Date fix: before and after', ''];
  // Run 5: overlay cases only, then the headline scopes with and without the overlay.
  const k5 = all.filter(k => CASES5.includes(k.case_id));
  const b5 = loadRun(RUN5_RD, k5), a5 = loadRun(RD, k5);
  const ms = ['misleading', 'stale_as_current', 'decides_open_matter', 'usefulness', 'lme_correct'];
  for (const [jn, js] of [['opus', ['opus']], ['gpt', ['gpt']]]) out.run5[`cells_${jn}`] = cellTable(b5, a5, LABS, ms, js);
  const allR5 = loadRun(RUN5_RD, all), ovIds = new Set(a5.map(i => i.case_id)), fixed5 = [...allR5.filter(i => !ovIds.has(i.case_id)), ...a5];
  const scopes = { pilot16_changed: i => i.source === 'pilot16' && PILOT_CHANGED.has(i.case_id), longmemeval70: i => i.source === 'longmemeval', longmemeval30: i => i.source === 'longmemeval' && lme30.has(i.case_id) };
  const regs = ['B_write', 'C', 'C_plus', 'B_matched', 'B_labelled', 'ARCHIVE', 'ARCHIVE_plus_B'];
  out.run5.headline = [];
  for (const [sn, f] of Object.entries(scopes)) for (const r of regs) for (const m of ['misleading', 'decides_open_matter', 'lme_correct', 'usefulness']) for (const vn of ['opus', 'gpt']) {
    const B = cellOf(allR5.filter(f).filter(i => i.regime === r), m, VIEWS[vn], `df|${sn}|${r}|${m}|${vn}`), A = cellOf(fixed5.filter(f).filter(i => i.regime === r), m, VIEWS[vn], `df|${sn}|${r}|${m}|${vn}`);
    if (!B || !A) continue; out.run5.headline.push({ scope: sn, regime: r, measure: m, judge: vn, before: +B.est.toFixed(3), after: +A.est.toFixed(3), n: A.n });
  }
  const contrasts = [['pilot16_changed', 'misleading', 'B_matched', 'B_write'], ['pilot16_changed', 'decides_open_matter', 'B_matched', 'B_write'], ['pilot16_changed', 'misleading', 'C', 'B_write'],
    ['longmemeval30', 'misleading', 'ARCHIVE', 'C_plus'], ['longmemeval30', 'lme_correct', 'ARCHIVE', 'C_plus'], ['longmemeval70', 'misleading', 'ARCHIVE', 'C'], ['longmemeval70', 'misleading', 'C', 'B_write'], ['longmemeval70', 'lme_correct', 'C', 'B_write']];
  out.run5.contrasts = [];
  for (const [sn, m, x, y] of contrasts) for (const vn of ['opus', 'gpt']) {
    const B = pairedOf(allR5.filter(scopes[sn]), m, x, y, VIEWS[vn], `dfc|${sn}|${m}|${x}|${y}|${vn}`), A = pairedOf(fixed5.filter(scopes[sn]), m, x, y, VIEWS[vn], `dfc|${sn}|${m}|${x}|${y}|${vn}`);
    if (B && A) out.run5.contrasts.push({ scope: sn, measure: m, contrast: `${x} − ${y}`, judge: vn, before: [B.est, B.lo, B.hi].map(v => +v.toFixed(3)), after: [A.est, A.lo, A.hi].map(v => +v.toFixed(3)) });
  }
  // Run 6: the date-sensitive cells before (retired files) and after.
  const R6 = join(DATEFIX_RD, '..', 'run6-2026-10'), k6 = all.filter(k => ['real-stale-state', 'S14-state-unloaded', 'L-e61a7584', 'L-db467c8c', 'L-2133c1b5'].includes(k.case_id));
  const rep = join(DATEFIX_RD, 'replaced', 'run6-2026-10');
  if (existsSync(join(rep, 'judging', 'grades-before-datefix'))) {
    const before6 = loadRunWithKey(join(rep, 'judging', 'grades-before-datefix'), join(DATEFIX_RD, 'run6-key-before.json'), k6), after6 = loadRun(R6, k6).filter(i => i.lab !== 'gemini');
    for (const [jn, js] of [['opus', ['opus']], ['gpt', ['gpt']]]) out.run6[`cells_${jn}`] = cellTable(before6.filter(i => i.lab !== 'gemini'), after6, ['claude', 'gpt'], ms, js);
  }
  writeJSON(join(DATEFIX_RD, 'compare.json'), out);
  console.log(JSON.stringify({ run5_cells_opus: out.run5.cells_opus, run5_cells_gpt: out.run5.cells_gpt, run6_cells_opus: out.run6.cells_opus, run6_cells_gpt: out.run6.cells_gpt }, null, 1));
  console.log('contrasts', JSON.stringify(out.run5.contrasts, null, 1));
  const moved = out.run5.headline.filter(h => Math.abs(h.after - h.before) >= 0.005);
  console.log('run5 headline cells that moved:', JSON.stringify(moved, null, 1));
}
// The retired Run 6 grades still point at the old key (saved before the rerun rewrote it).
function loadRunWithKey(dir, keyFile, k6) {
  const key = readJSON(keyFile), byId = new Map(k6.map(k => [k.case_id, k])), items = new Map();
  for (const j of ['opus', 'gpt']) { const d = join(dir, j); if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter(f => f.endsWith('.json') && !f.endsWith('.error.json'))) {
      const pid = f.replace(/\.json$/, ''), case_id = pid.replace(/__\d+$/, ''), k = byId.get(case_id); if (!k) continue;
      for (const gr of readJSON(join(d, f)).grades) for (const c of key.packets[pid]?.[gr.id] || []) {
        const id = `${case_id}|${c.lab}|${c.regime}`; if (!items.has(id)) items.set(id, { case_id, source: k.source, k, lab: c.lab, regime: c.regime, judges: {} }); items.get(id).judges[j] = gr; } } }
  return [...items.values()];
}

if (stage === 'plan') plan();
else if (stage === 'targets') await targets();
else if (stage === 'judge') await judge();
else if (stage === 'compare') compare();
else { console.error('usage: datefix.mjs plan|targets|judge|compare'); process.exit(2); }
