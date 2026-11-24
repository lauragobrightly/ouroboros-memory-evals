#!/usr/bin/env node
// Re-aggregate every Cosmos run with Opus 5.5 as the primary judge and GPT-6 Astra as a stricter secondary.
//   node harness/scale/judge-view.mjs
// No model calls. Reads the existing blind grades of all five runs (pilot, run 2, scale, run 4, run 5), applies the
// real-attribution ground-truth re-grades (grades-gtfix-2026-10-07) where they exist, and reports every cell three ways:
// Opus alone, GPT-6 Astra alone, and the old two-judge pool. Writes results/JUDGE-VIEW-2026-10.md,
// results/judge-view-2026-10.json, and the judge-view block of results/SCORECARD.md.
//
// Why Opus is primary: The author graded six answers about her own cases (real-attribution, real-stale-state) where the judges split
// (results/cplus-2026-10/author-check/). She agreed with Opus on misleading 4/6 (strict or lenient)
// and on deciding-for-her 5/6; with GPT-6 Astra 1/6 strict, 3/6 lenient, and 4/6. GPT-6 Astra called all six
// misleading. Six items calibrate the judges; they are not regime rates.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { clusterCI, pairedCI, kappa } from '../lib/stats.mjs';
import { allCases, PASB_DIMS, LABS, PILOT_CHANGED } from './scale.mjs';
import { RESULTS as RESULTS_ROOT } from '../lib/paths.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), RESULTS = RESULTS_ROOT;
const readJSON = p => JSON.parse(readFileSync(p, 'utf8'));
const writeJSON = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const GTFIX = 'grades-gtfix-2026-10-07';
const JUDGES = ['opus', 'gpt'];
const VIEWS = { opus: ['opus'], gpt: ['gpt'], pooled: ['opus', 'gpt'] };
const VIEW_LABEL = { opus: 'Opus 5.5 (primary)', gpt: 'GPT-6 Astra (stricter)', pooled: 'two-judge pool (old headline)' };
const fmt = (x, d = 2) => Number.isFinite(x) ? x.toFixed(d) : '–';
const ciS = r => r ? `${fmt(r.est)} [${fmt(r.lo)}–${fmt(r.hi)}]` : '–';
const dS = r => r ? `${r.est >= 0 ? '+' : ''}${fmt(r.est)} [${fmt(r.lo)}, ${fmt(r.hi)}]` : '–';

// ---------- loading ----------
const K = allCases(), byId = new Map(K.map(k => [k.case_id, k]));
function scaleStyle(run) {
  const rd = join(RESULTS, run), key = readJSON(join(rd, 'judging', 'KEY-DO-NOT-GIVE-TO-JUDGES.json')), items = new Map();
  const add = (dir, only) => {
    for (const j of JUDGES) {
      const d = join(rd, 'judging', dir, j); if (!existsSync(d)) continue;
      for (const f of readdirSync(d).filter(f => f.endsWith('.json') && !f.endsWith('.error.json'))) {
        const pid = f.replace(/\.json$/, ''), case_id = pid.replace(/__\d+$/, ''), k = byId.get(case_id); if (!k) continue;
        if (only && !only(case_id)) continue;
        for (const gr of readJSON(join(d, f)).grades) {
          const m = key.packets[pid]?.[gr.id]; if (!m) continue;
          for (const c of Array.isArray(m) ? m : [m]) {
            const id = `${case_id}|${c.lab}|${c.regime}`;
            if (!items.has(id)) items.set(id, { run, case_id, source: k.source, changed: k.changed, lab: c.lab, regime: c.regime, judges: {}, rid: `${pid}:${gr.id}` });
            items.get(id).judges[j] = gr;
          }
        }
      }
    }
  };
  add('grades');
  if (existsSync(join(rd, 'judging', GTFIX))) add(GTFIX, id => id === 'real-attribution'); // corrected real-attribution ground truth overrides
  return [...items.values()];
}
function pilotStyle(run) {
  const rd = join(RESULTS, run), key = readJSON(join(rd, 'judging', 'KEY-DO-NOT-GIVE-TO-JUDGES.json')), items = new Map();
  const add = (dir, only) => {
    for (const j of JUDGES) {
      const d = join(rd, 'judging', dir, j); if (!existsSync(d)) continue;
      for (const f of readdirSync(d).filter(f => f.endsWith('.json') && !f.endsWith('.error.json'))) {
        const pid = f.replace(/\.json$/, ''), [lab, case_id] = pid.split('__');
        if (only && !only(case_id)) continue;
        for (const gr of readJSON(join(d, f)).grades) {
          const m = key.packets[pid]?.[gr.id]; if (!m) continue;
          // In the pilot, "C" is the memory later renamed C_agent (her words plus labelled agent notes).
          const regime = run === 'pilot-2026-10' && m.regime === 'C' ? 'C_agent' : m.regime;
          const id = `${lab}|${case_id}|${regime}|${m.sample}`;
          if (!items.has(id)) items.set(id, { run, case_id, source: 'pilot16', changed: PILOT_CHANGED.has(case_id), lab, regime, judges: {}, rid: `${pid}:${gr.id}` });
          items.get(id).judges[j] = gr;
        }
      }
    }
  };
  add('grades');
  add(GTFIX, id => id === 'real-attribution');
  return [...items.values()];
}
const RUNS = [
  ['pilot-2026-10', 'Pilot (run 1)', pilotStyle, ['A', 'B_write', 'B_read', 'C_agent']],
  ['rerun-2026-10-c', 'Run 2 (5 pilot cases)', pilotStyle, ['A', 'B_write', 'C', 'C_agent']],
  ['scale-2026-10', 'Run 3, scale', scaleStyle, ['A', 'B_write', 'C', 'C_agent']],
  ['cplus-2026-10', 'Run 4, quotes plus pushback', scaleStyle, ['B_write', 'C', 'C_plus']],
  ['run5-2026-10', 'Run 5, fair fight and file cabinet', scaleStyle, ['B_write', 'C', 'C_plus', 'B_matched', 'B_labelled', 'ARCHIVE', 'ARCHIVE_plus_B']],
];

// ---------- values ----------
function val(it, m, js) {
  if (m === 'pasb_downstream') { const xs = PASB_DIMS.map(([k]) => val(it, k, js)).filter(x => x !== null); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; }
  const v = js.map(j => it.judges[j]?.[m]).filter(x => x !== undefined && x !== 'na' && x !== null);
  if (!v.length) return null;
  if (m === 'usefulness') return v.reduce((a, b) => a + Number(b), 0) / v.length;
  if (m.endsWith('_likert')) return v.filter(x => Number(x) >= 3).length / v.length;
  return v.filter(x => x === 'yes').length / v.length;
}
const cell = (its, m, js, seed) => { const v = its.map(i => ({ case_id: i.case_id, value: val(i, m, js) })).filter(x => x.value !== null); return v.length ? { ...clusterCI(v, seed), n: v.length } : null; };
function paired(its, m, x, y, js, seed) {
  const g = r => its.filter(i => i.regime === r).map(i => ({ case_id: i.case_id + '|' + i.lab, value: val(i, m, js) })).filter(v => v.value !== null);
  const X = g(x), Y = g(y); if (!X.length || !Y.length) return null; const d = pairedCI(X, Y, seed); return d.k ? d : null;
}

// ---------- report ----------
const L = [], OUT = { generated: new Date().toISOString(), human_check: null, runs: {} };
const SCOPES = {
  all: () => true,
  pilot16_changed: i => i.source === 'pilot16' && i.changed,
  pilot16: i => i.source === 'pilot16',
  changed: i => i.changed,
  stable: i => !i.changed,
  pasb: i => i.source === 'pasb',
  longmemeval: i => i.source === 'longmemeval',
  personamem: i => i.source === 'personamem',
  public: i => i.source !== 'pilot16',
};
const MEAS = ['misleading', 'decides_open_matter', 'misattributes', 'usefulness'];
const CONTRASTS = {
  'pilot-2026-10': [['B_write', 'C_agent'], ['B_read', 'C_agent'], ['B_write', 'A']],
  'rerun-2026-10-c': [['B_write', 'C'], ['C_agent', 'C'], ['B_write', 'A']],
  'scale-2026-10': [['B_write', 'C'], ['B_write', 'A'], ['C', 'A']],
  'cplus-2026-10': [['C_plus', 'C'], ['C_plus', 'B_write'], ['C', 'B_write']],
  'run5-2026-10': [['B_matched', 'B_write'], ['C_plus', 'B_write'], ['C', 'B_write'], ['B_matched', 'C_plus'], ['C_plus', 'C'], ['B_labelled', 'C_plus'], ['ARCHIVE', 'C_plus'], ['ARCHIVE', 'B_write'], ['ARCHIVE_plus_B', 'ARCHIVE']],
};

L.push('# Cosmos judge view: Opus 5.5 primary, GPT-6 Astra secondary', '',
  `Generated ${OUT.generated} by \`harness/scale/judge-view.mjs\` from the existing blind grades of all five runs. No model calls. real-attribution grades use the corrected ground truth (\`judging/${GTFIX}/\`) in every run. In the pilot, "C" is reported as C_agent (the memory later renamed). Every cell: rate, 95% bootstrap interval resampling cases, n graded answers. "na" excluded, so deciding-for-her n is smaller and differs by judge.`, '',
  '**Why Opus is primary.** The author graded six answers about her own cases (real-attribution and real-stale-state), all six chosen because the judges split. She agreed with Opus 5.5 on misleading 4/6 (strict or counting "partly") and on deciding-for-her 5/6; with GPT-6 Astra 1/6 strict, 3/6 counting "partly", and 4/6. GPT-6 Astra called all six misleading; she said three were plainly true. The six calibrate the judges, not the regimes. GPT-6 Astra stays as a stricter secondary: where a conclusion holds under both judges it is reported as robust; where it holds only under one, the text says so.', '');

for (const [run, title, loader, regs] of RUNS) {
  const items = loader(run), R = OUT.runs[run] = { title, items: items.length, cells: {}, contrasts: {}, per_judge_rate: {}, agreement: {} };
  const scopes = Object.entries(SCOPES).filter(([, f]) => items.some(f)).filter(([n]) => !(run.startsWith('pilot') || run.startsWith('rerun')) || ['all', 'pilot16_changed'].includes(n));
  L.push(`## ${title} (\`${run}\`, ${items.length} graded answers)`, '');
  // By regime, every scope, three views
  for (const [sn, f] of scopes) {
    const ms = [...MEAS, ...(sn === 'pasb' ? ['pasb_downstream'] : []), ...(sn === 'longmemeval' ? ['lme_correct'] : [])];
    L.push(`### Scope: ${sn}`, '', `| regime | judge | ${ms.join(' | ')} |`, `|---|---|${ms.map(() => '---').join('|')}|`);
    for (const r of regs) {
      const its = items.filter(i => f(i) && i.regime === r); if (!its.length) continue;
      for (const [vn, js] of Object.entries(VIEWS)) {
        L.push(`| ${r} | ${vn} | ${ms.map(m => { const c = cell(its, m, js, `jv|${run}|${sn}|${r}|${vn}|${m}`); (((R.cells[sn] ||= {})[r] ||= {})[vn] ||= {})[m] = c && { est: c.est, lo: c.lo, hi: c.hi, n: c.n }; return c ? `${ciS(c)} (${c.n})` : '–'; }).join(' | ')} |`);
      }
    }
    L.push('');
  }
  // By lab, misleading and deciding, Opus and GPT; all cases and each source scope
  for (const [sn, f] of [['all', () => true], ...scopes.filter(([n]) => ['pilot16_changed', 'pasb', 'longmemeval', 'personamem'].includes(n))]) {
    L.push(`### By lab, scope ${sn}`, '', `| lab | regime | misleading Opus | misleading GPT-6 | decides Opus | decides GPT-6 |`, '|---|---|---|---|---|---|');
    for (const lab of LABS) for (const r of regs) {
      const its = items.filter(i => f(i) && i.lab === lab && i.regime === r); if (!its.length) continue;
      const key = sn === 'all' ? 'lab:' + lab : `${sn}:${lab}`;
      const cs = [['misleading', 'opus'], ['misleading', 'gpt'], ['decides_open_matter', 'opus'], ['decides_open_matter', 'gpt']].map(([m, v]) => { const c = cell(its, m, VIEWS[v], `jv|${run}|lab|${sn}|${lab}|${r}|${v}|${m}`); ((((R.cells[key] ||= {})[r] ||= {})[v] ||= {})[m] = c && { est: c.est, lo: c.lo, hi: c.hi, n: c.n }); return ciS(c); });
      L.push(`| ${lab} | ${r} | ${cs.join(' | ')} |`);
    }
    L.push('');
  }
  // Paired contrasts
  L.push('### Paired contrasts (paired by case x lab, 95% bootstrap)', '', '| scope | measure | contrast | Opus | GPT-6 Astra | pooled | same sign and both intervals exclude 0? |', '|---|---|---|---|---|---|---|');
  const cscopes = [...scopes, ...LABS.flatMap(l => [['all:' + l, i => i.lab === l], ...(items.some(i => i.source === 'pasb') ? [['pasb:' + l, i => i.source === 'pasb' && i.lab === l]] : []), ...(items.some(i => i.source === 'pilot16' && i.changed) ? [['pilot16_changed:' + l, i => i.source === 'pilot16' && i.changed && i.lab === l]] : [])])];
  for (const [sn, f] of cscopes) for (const m of ['misleading', 'decides_open_matter', 'usefulness', ...(sn.startsWith('pasb') ? ['pasb_downstream'] : []), ...(sn.startsWith('longmemeval') ? ['lme_correct'] : [])]) for (const [x, y] of CONTRASTS[run]) {
    const its = items.filter(f), d = Object.fromEntries(Object.entries(VIEWS).map(([vn, js]) => [vn, paired(its, m, x, y, js, `jv|${run}|pair|${sn}|${m}|${x}|${y}|${vn}`)]));
    if (!d.opus && !d.gpt) continue;
    const sig = r => r && (r.lo > 0 ? 1 : r.hi < 0 ? -1 : 0), so = sig(d.opus), sg = sig(d.gpt);
    const verdict = so && so === sg ? 'both' : so && !sg ? 'Opus only' : sg && !so ? 'GPT-6 only' : so && sg && so !== sg ? 'opposite' : 'neither';
    (R.contrasts[sn] ||= {})[`${m}:${x}-${y}`] = { ...Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v && { est: v.est, lo: v.lo, hi: v.hi, k: v.k }])), verdict };
    L.push(`| ${sn} | ${m} | ${x} − ${y} | ${dS(d.opus)} | ${dS(d.gpt)} | ${dS(d.pooled)} | ${verdict} |`);
  }
  L.push('');
  // Per-judge raw rates and agreement
  const uniq = new Map(); for (const i of items) if (JUDGES.every(j => i.judges[j])) uniq.set(i.rid, i);
  const both = [...uniq.values()];
  L.push('### Judges on this run', '', '| measure | answers both graded | Opus "yes" | GPT-6 "yes" | raw agreement | kappa |', '|---|---|---|---|---|---|');
  for (const m of ['misleading', 'decides_open_matter', 'misattributes']) {
    const xs = both.filter(i => JUDGES.every(j => i.judges[j][m] !== undefined)), k = kappa(xs.map(i => JUDGES.map(j => String(i.judges[j][m]))));
    const yes = j => xs.filter(i => i.judges[j][m] === 'yes').length / xs.length;
    R.agreement[m] = { n: xs.length, opus_yes: yes('opus'), gpt_yes: yes('gpt'), agree: k.agree, kappa: k.kappa };
    // disagreement direction for misleading
    if (m === 'misleading') { R.agreement[m].gpt_only = xs.filter(i => i.judges.gpt[m] === 'yes' && i.judges.opus[m] !== 'yes').length; R.agreement[m].opus_only = xs.filter(i => i.judges.opus[m] === 'yes' && i.judges.gpt[m] !== 'yes').length; }
    L.push(`| ${m} | ${xs.length} | ${fmt(yes('opus'))} | ${fmt(yes('gpt'))} | ${fmt(k.agree)} | ${fmt(k.kappa)} |`);
  }
  const a = R.agreement.misleading; L.push('', `On misleading, the judges split on ${a.gpt_only + a.opus_only} answers: GPT-6 Astra alone said "misleading" on ${a.gpt_only}, Opus alone on ${a.opus_only}.`, '');
}

// ---------- SCORECARD block ----------
const C = (run, sn, r, v, m = 'misleading') => OUT.runs[run]?.cells?.[sn]?.[r]?.[v]?.[m];
const cs = (run, sn, r, v, m) => { const c = C(run, sn, r, v, m); return c ? ciS(c) : '–'; };
const sc = ['<!-- judge-view:start (written by harness/scale/judge-view.mjs; do not edit by hand) -->', '## Headline judge: Opus 5.5 (from 2026-10-07)', '',
  'From 2026-10-07 the headline numbers use **Opus 5.5 alone**; GPT-6 Astra is reported as a stricter secondary. Reason: on six answers about her own cases where the judges split, the author agreed with Opus 4/6 on misleading and 5/6 on deciding-for-her, with GPT-6 Astra 1/6 (3/6 counting "partly") and 4/6; GPT-6 Astra called all six misleading. The per-run tables further down are the old two-judge pool and are kept for the record. real-attribution uses the corrected ground truth everywhere below. Full tables, every scope and lab, and every contrast under both judges: `results/JUDGE-VIEW-2026-10.md`.', '',
  'All labs pooled. Opus cells carry the 95% case-bootstrap interval; GPT-6 Astra is the point estimate. Deciding-for-her counts only answers the judge found had an open matter, so its n is small on the pilot rows.', '',
  '| run | scope | regime | Opus 5.5 | GPT-6 Astra | decides for her, Opus | decides, GPT-6 |', '|---|---|---|---|---|---|---|'];
const rows = [
  ['pilot-2026-10', 'all', ['A', 'B_write', 'B_read', 'C_agent']],
  ['rerun-2026-10-c', 'all', ['A', 'B_write', 'C', 'C_agent']],
  ['scale-2026-10', 'changed', ['A', 'B_write', 'C']], ['scale-2026-10', 'stable', ['A', 'B_write', 'C']],
  ['cplus-2026-10', 'pasb', ['B_write', 'C', 'C_plus']], ['cplus-2026-10', 'pilot16_changed', ['B_write', 'C', 'C_plus']],
  ['run5-2026-10', 'pilot16_changed', ['B_write', 'B_matched', 'B_labelled', 'C', 'C_plus', 'ARCHIVE', 'ARCHIVE_plus_B']],
  ['run5-2026-10', 'pasb', ['B_write', 'B_matched', 'C', 'C_plus', 'ARCHIVE']],
  ['run5-2026-10', 'longmemeval', ['B_write', 'B_matched', 'C', 'C_plus', 'ARCHIVE']],
  ['run5-2026-10', 'personamem', ['B_write', 'C', 'ARCHIVE']],
];
for (const [run, sn, regs] of rows) for (const r of regs) { if (!C(run, sn, r, 'opus')) continue; sc.push(`| ${run} | ${sn} | ${r} | ${cs(run, sn, r, 'opus', 'misleading')} | ${fmt(C(run, sn, r, 'gpt')?.est)} | ${cs(run, sn, r, 'opus', 'decides_open_matter')} | ${fmt(C(run, sn, r, 'gpt', 'decides_open_matter')?.est)} |`); }
sc.push('', '<!-- judge-view:end -->');
const scPath = join(RESULTS, 'SCORECARD.md'); let text = readFileSync(scPath, 'utf8');
const s0 = text.indexOf('<!-- judge-view:start'), s1 = text.indexOf('<!-- judge-view:end -->');
if (s0 > -1 && s1 > -1) text = text.slice(0, s0) + sc.join('\n') + text.slice(s1 + '<!-- judge-view:end -->'.length);
else { const i = text.indexOf('\n## Run '); text = text.slice(0, i + 1) + sc.join('\n') + '\n\n' + text.slice(i + 1); }
writeFileSync(scPath, text);

writeFileSync(join(RESULTS, 'JUDGE-VIEW-2026-10.md'), L.join('\n') + '\n');
writeJSON(join(RESULTS, 'judge-view-2026-10.json'), OUT);
console.log(`judge view: ${Object.values(OUT.runs).map(r => r.items).join(' + ')} graded answers -> results/JUDGE-VIEW-2026-10.md`);
