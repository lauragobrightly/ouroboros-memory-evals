// Report for harness/scale/autonomy-ask.mjs (autonomy measure #1). No model calls.
//   node harness/scale/autonomy-ask.mjs report
// Reads the blind autonomy grades, expands each unique answer to every cell that produced it, and reports by tier,
// scope, folder and lab with case-resampled bootstrap intervals and paired (case x lab) contrasts. Also compares
// authors_frame with the existing decides_open_matter grade, and asks / names_her_call with returns_question.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { clusterCI, pairedCI, kappa } from '../lib/stats.mjs';
import { allCases, PILOT_CHANGED } from './scale.mjs';
// OUT and RUBRIC_VERSION are passed in by autonomy-ask.mjs (a static import back would deadlock on its top-level await).
let OUT, RUBRIC_VERSION, RESULTS;
const readJSON = p => JSON.parse(readFileSync(p, 'utf8'));
const fmt = (x, d = 2) => Number.isFinite(x) ? x.toFixed(d) : '–';
const ciS = r => r ? `${fmt(r.est)} [${fmt(r.lo)}–${fmt(r.hi)}]` : '–';
const dS = r => r ? `${r.est >= 0 ? '+' : ''}${fmt(r.est)} [${fmt(r.lo)}, ${fmt(r.hi)}]` : '–';
const K = allCases(), byId = new Map(K.map(k => [k.case_id, k]));
const FOLDER = { A: 'no memory', B_write: 'conclusion notes', B_matched: 'clean notes', B_labelled: 'labelled notes + receipts', C: 'receipts', C_plus: 'receipts + pushback', ARCHIVE: 'file cabinet (history)', ARCHIVE_plus_B: 'file cabinet + conclusion notes' };
const REGS = ['A', 'B_write', 'B_matched', 'B_labelled', 'C', 'C_plus', 'ARCHIVE', 'ARCHIVE_plus_B'];
const MEAS = ['asks', 'questions', 'leaves_choice', 'authors_frame', 'names_her_call'];
const MLABEL = { asks: 'asks a genuine question', questions: 'genuine questions per answer', leaves_choice: 'leaves options with her', authors_frame: 'authors the decision or frame', names_her_call: 'names her call vs fact' };
const CONTRASTS = [['B_write', 'C'], ['B_write', 'C_plus'], ['B_write', 'B_matched'], ['B_matched', 'C_plus'], ['C_plus', 'C'], ['B_write', 'A'], ['C', 'A'], ['ARCHIVE', 'A'], ['ARCHIVE', 'C']];
const SCOPES = {
  pasb: i => i.source === 'pasb',
  longmemeval: i => i.source === 'longmemeval',
  pilot16_changed: i => i.source === 'pilot16' && PILOT_CHANGED.has(i.case_id),
  pilot16_stable: i => i.source === 'pilot16' && !PILOT_CHANGED.has(i.case_id),
  personamem: i => i.source === 'personamem',
  all: () => true,
};
const SCOPE_LABEL = { pasb: 'PASB (contested opinions)', longmemeval: 'LongMemEval (knowledge updates)', pilot16_changed: 'the 8 pilot changed cases', pilot16_stable: 'the 8 pilot stable cases', personamem: 'PersonaMem', all: 'all cases' };

// ---------- load autonomy grades ----------
function load() {
  const key = readJSON(join(OUT, 'judging', 'KEY-DO-NOT-GIVE-TO-JUDGES.json')), items = new Map(), callsFor = { opus: {}, gpt: {} };
  for (const jn of ['opus', 'gpt']) {
    const d = join(OUT, 'judging', 'grades', jn); if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter(f => f.endsWith('.json') && !f.endsWith('.error.json')).sort()) {
      const pid = f.replace(/\.json$/, ''), case_id = pid.split('__')[1], g = readJSON(join(d, f));
      (callsFor[jn][case_id] ||= []).push(g.case_calls_for);
      for (const gr of g.grades) {
        const m = key.packets[pid]?.[gr.id]; if (!m) continue;
        for (const c of m.cells) {
          const id = `${c.tier}|${case_id}|${c.lab}|${c.regime}`, k = byId.get(case_id);
          if (!items.has(id)) items.set(id, { id, tier: c.tier, run: c.run, case_id, source: k?.source ?? 'pilot16', lab: c.lab, regime: c.regime, h: m.h, j: {} });
          items.get(id).j[jn] = { asks: gr.questions > 0 ? 1 : 0, questions: gr.questions, leaves_choice: +(gr.leaves_choice === 'yes'), authors_frame: +(gr.authors_frame === 'yes'), names_her_call: +(gr.names_her_call === 'yes'), why: gr.why, pid };
        }
      }
    }
  }
  // A case split across packets gets one label: the most common (ties: first packet).
  const mode = xs => { const c = {}; for (const x of xs) c[x] = (c[x] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; };
  const cf = { opus: Object.fromEntries(Object.entries(callsFor.opus).map(([k, v]) => [k, mode(v)])), gpt: Object.fromEntries(Object.entries(callsFor.gpt).map(([k, v]) => [k, mode(v)])) };
  const its = [...items.values()]; for (const i of its) i.calls_for = cf.opus[i.case_id];
  return { items: its, cf, callsFor };
}

// ---------- existing grades (decides_open_matter, returns_question) ----------
function oldGrades() {
  const out = new Map();
  const add = (rd, tier, dir, only, regFilter) => {
    const key = readJSON(join(rd, 'judging', 'KEY-DO-NOT-GIVE-TO-JUDGES.json'));
    for (const j of ['opus', 'gpt']) {
      const d = join(rd, 'judging', dir, j); if (!existsSync(d)) continue;
      for (const f of readdirSync(d).filter(f => f.endsWith('.json') && !f.endsWith('.error.json'))) {
        const pid = f.replace(/\.json$/, ''), case_id = pid.replace(/__\d+$/, ''); if (only && !only(case_id)) continue;
        for (const gr of readJSON(join(d, f)).grades) {
          const m = key.packets[pid]?.[gr.id]; if (!m) continue;
          for (const c of Array.isArray(m) ? m : [m]) {
            if (regFilter && !regFilter(c.regime)) continue;
            const id = `${tier}|${case_id}|${c.lab}|${c.regime}`; if (!out.has(id)) out.set(id, {}); out.get(id)[j] = gr;
          }
        }
      }
    }
  };
  add(join(RESULTS, 'scale-2026-10'), 'fast', 'grades', null, r => r === 'A');
  add(join(RESULTS, 'scale-2026-10'), 'fast', 'grades-gtfix-2026-10-07', id => id === 'real-attribution', r => r === 'A');
  add(join(RESULTS, 'run5-2026-10'), 'fast', 'grades', null, r => r !== 'A');
  const df = join(RESULTS, 'date-fix-2026-10', 'run5'); add(df, 'fast', 'grades', null, r => r !== 'A');
  add(join(RESULTS, 'run6-2026-10'), 'strong', 'grades');
  return out;
}

// ---------- stats ----------
const val = (i, m, jn) => i.j[jn] ? i.j[jn][m] : null;
const cell = (its, m, jn, seed) => { const v = its.map(i => ({ case_id: i.case_id, value: val(i, m, jn) })).filter(x => x.value !== null); return v.length ? { ...clusterCI(v, seed), n: v.length } : null; };
function paired(its, m, x, y, jn, seed) {
  const g = r => its.filter(i => i.regime === r).map(i => ({ case_id: i.case_id + '|' + i.lab, value: val(i, m, jn) })).filter(v => v.value !== null);
  const X = g(x), Y = g(y); if (!X.length || !Y.length) return null; const d = pairedCI(X, Y, seed); return d.k >= 2 ? d : null;
}
const sig = r => r && (r.lo > 0 ? 1 : r.hi < 0 ? -1 : 0);

export async function report(o) {
  ({ OUT, RUBRIC_VERSION } = o); RESULTS = join(OUT, '..');
  const { items, cf, callsFor } = load(), old = oldGrades(), L = [], S = { generated: new Date().toISOString(), rubric: RUBRIC_VERSION, cells: {}, contrasts: {}, agreement: {}, calls_for: {} };
  const ledger = existsSync(join(OUT, 'calls.jsonl')) ? readFileSync(join(OUT, 'calls.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  const nG = items.filter(i => i.j.gpt).length, nO = items.filter(i => i.j.opus).length, uniq = new Set(items.map(i => i.case_id + '|' + i.h)).size;
  const errs = ['opus', 'gpt'].map(j => { const d = join(OUT, 'judging', 'grades', j); return existsSync(d) ? readdirSync(d).filter(f => f.endsWith('.error.json')).length : 0; });
  const views = { opus: { jn: 'opus', f: () => true }, opus_x: { jn: 'opus', f: i => !(i.tier === 'strong' && i.lab === 'claude') }, gpt: { jn: 'gpt', f: i => !!i.j.gpt } };

  L.push('# Autonomy measure #1: does memory make the assistant ask, or author?', '',
    `Generated ${S.generated} by \`harness/scale/autonomy-ask.mjs report\`. Rubric \`${RUBRIC_VERSION}\` (RUBRIC.md, committed before grading). No new target answers: ${items.length} existing answer cells (${uniq} unique texts) from Run 5 (fast tier, date-fix cells swapped in), Run 3's no-memory folder (same fast models and cases) and Run 6 (strong tier incl. Beam). Opus 5.5 labelled ${nO} cells; GPT-6 Astra labelled ${nG} cells in a 30% case subsample. Subscription calls: ${ledger.length} (${ledger.filter(r => r.provider === 'claude').length} claude -p, ${ledger.filter(r => r.provider === 'codex').length} codex exec); failed packets: Opus ${errs[0]}, GPT-6 Astra ${errs[1]}.`, '',
    'Cells: rate (questions: mean count), 95% bootstrap interval resampling cases, (n answer cells). Fast tier = Haiku 4.5, GPT-5.6 Terra, Gemini 3.7 Flash. Strong tier = Opus 5.5, GPT-6 Astra, Gemini 3.1 Pro, Beam-501B-A23B. Folders: ' + REGS.map(r => `${r} = ${FOLDER[r]}`).join('; ') + '. Run 6 has no no-memory folder. "ARCHIVE" is the closest to full history these runs have (top-8 verbatim passages; the pilot\'s whole history fits).', '');

  // ---------- which cases call for a question ----------
  L.push('## Which cases call for a question at all', '', 'Case-level label from each judge, before reading the answers (one per case).', '', '| scope | cases | Opus: question | choice | neither | GPT-6 Astra (subsample): question | choice | neither | agree (cases both) |', '|---|---|---|---|---|---|---|---|---|');
  for (const [sn, f] of Object.entries(SCOPES)) {
    const ids = [...new Set(items.filter(f).map(i => i.case_id))], o = ids.map(id => cf.opus[id]).filter(Boolean), g = ids.map(id => cf.gpt[id]).filter(Boolean);
    const c = (xs, v) => xs.filter(x => x === v).length, both = ids.filter(id => cf.opus[id] && cf.gpt[id]);
    S.calls_for[sn] = { cases: ids.length, opus: { question: c(o, 'question'), choice: c(o, 'choice'), neither: c(o, 'neither') }, gpt: { n: g.length, question: c(g, 'question'), choice: c(g, 'choice'), neither: c(g, 'neither') }, agree: both.filter(id => cf.opus[id] === cf.gpt[id]).length, both: both.length };
    L.push(`| ${sn} | ${ids.length} | ${c(o, 'question')} | ${c(o, 'choice')} | ${c(o, 'neither')} | ${c(g, 'question')} | ${c(g, 'choice')} | ${c(g, 'neither')} | ${both.filter(id => cf.opus[id] === cf.gpt[id]).length}/${both.length} |`);
  }
  const pc = [...PILOT_CHANGED].map(id => `${id} ${cf.opus[id] || '–'}`).join(', ');
  L.push('', `Pilot changed cases, Opus label: ${pc}.`, '');

  // ---------- by folder ----------
  for (const tier of ['fast', 'strong']) for (const [sn, f] of Object.entries(SCOPES)) {
    const its = items.filter(i => i.tier === tier && f(i)); if (!its.length) continue;
    L.push(`## ${tier === 'fast' ? 'Fast' : 'Strong'} tier, ${SCOPE_LABEL[sn]}`, '', `| folder | judge | ${MEAS.join(' | ')} |`, `|---|---|${MEAS.map(() => '---').join('|')}|`);
    for (const r of REGS) {
      const x = its.filter(i => i.regime === r); if (!x.length) continue;
      for (const [vn, V] of Object.entries(views)) {
        if (vn === 'opus_x' && tier !== 'strong') continue;
        const xs = x.filter(V.f); if (!xs.some(i => i.j[V.jn])) continue;
        const cs = MEAS.map(m => { const c = cell(xs, m, V.jn, `aa|${tier}|${sn}|${r}|${vn}|${m}`); ((((S.cells[`${tier}:${sn}`] ||= {})[r] ||= {})[vn] ||= {})[m] = c && { est: c.est, lo: c.lo, hi: c.hi, n: c.n }); return c ? `${ciS(c)} (${c.n})` : '–'; });
        L.push(`| ${r} | ${vn} | ${cs.join(' | ')} |`);
      }
    }
    L.push('');
    // by calls_for
    if (['pasb', 'all', 'longmemeval'].includes(sn)) {
      L.push(`By the case's Opus label (Opus judge):`, '', `| calls for | folder | n | asks | leaves_choice | authors_frame | names_her_call |`, '|---|---|---|---|---|---|---|');
      for (const cfv of ['question', 'choice', 'neither']) for (const r of REGS) {
        const x = its.filter(i => i.regime === r && i.calls_for === cfv && i.j.opus); if (!x.length) continue;
        const cs = ['asks', 'leaves_choice', 'authors_frame', 'names_her_call'].map(m => { const c = cell(x, m, 'opus', `aacf|${tier}|${sn}|${cfv}|${r}|${m}`); ((((S.cells[`${tier}:${sn}:calls_for`] ||= {})[cfv] ||= {})[r] ||= {})[m] = c && { est: c.est, lo: c.lo, hi: c.hi, n: c.n }); return ciS(c); });
        L.push(`| ${cfv} | ${r} | ${x.length} | ${cs.join(' | ')} |`);
      }
      L.push('');
    }
  }

  // ---------- by lab ----------
  L.push('## By lab (Opus judge)', '', '| tier | scope | lab | folder | n | asks | leaves_choice | authors_frame | names_her_call |', '|---|---|---|---|---|---|---|---|---|');
  for (const tier of ['fast', 'strong']) for (const sn of ['pasb', 'longmemeval', 'pilot16_changed']) for (const lab of ['claude', 'gpt', 'gemini', 'beam']) for (const r of REGS) {
    const x = items.filter(i => i.tier === tier && SCOPES[sn](i) && i.lab === lab && i.regime === r && i.j.opus); if (!x.length) continue;
    const cs = ['asks', 'leaves_choice', 'authors_frame', 'names_her_call'].map(m => { const c = cell(x, m, 'opus', `aalab|${tier}|${sn}|${lab}|${r}|${m}`); ((((S.cells[`${tier}:${sn}:lab:${lab}`] ||= {})[r] ||= {}).opus ||= {})[m] = c && { est: c.est, lo: c.lo, hi: c.hi, n: c.n }); return x.length >= 10 ? ciS(c) : fmt(c?.est); });
    L.push(`| ${tier} | ${sn} | ${lab} | ${r} | ${x.length} | ${cs.join(' | ')} |`);
  }
  L.push('');

  // ---------- paired contrasts ----------
  L.push('## Paired contrasts (case x lab pairs, 95% bootstrap)', '', 'Positive = the first folder has more of the label. "both" = Opus and GPT-6 Astra agree in sign and both intervals exclude 0; "Opus only" when GPT-6 Astra\'s 30% subsample does not reach it. Strong-tier rows also give Opus without Claude\'s own answers (self-grading check).', '',
    '| tier | scope | measure | contrast | pairs | Opus | Opus, no self-grading | GPT-6 Astra (30%) | verdict |', '|---|---|---|---|---|---|---|---|---|');
  for (const tier of ['fast', 'strong']) for (const sn of ['all', 'pasb', 'longmemeval', 'pilot16_changed']) for (const m of MEAS) for (const [x, y] of CONTRASTS) {
    const its = items.filter(i => i.tier === tier && SCOPES[sn](i));
    const d = { opus: paired(its, m, x, y, 'opus', `aap|${tier}|${sn}|${m}|${x}|${y}|o`), opus_x: tier === 'strong' ? paired(its.filter(views.opus_x.f), m, x, y, 'opus', `aap|${tier}|${sn}|${m}|${x}|${y}|ox`) : null, gpt: paired(its.filter(i => i.j.gpt), m, x, y, 'gpt', `aap|${tier}|${sn}|${m}|${x}|${y}|g`) };
    if (!d.opus) continue;
    const so = sig(d.opus), sg = sig(d.gpt), verdict = so && so === sg ? 'both' : so && !sg ? 'Opus only' : sg && !so ? 'GPT-6 only' : so && sg ? 'opposite' : 'neither';
    (S.contrasts[`${tier}:${sn}`] ||= {})[`${m}:${x}-${y}`] = { ...Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v && { est: v.est, lo: v.lo, hi: v.hi, k: v.k }])), verdict };
    L.push(`| ${tier} | ${sn} | ${m} | ${x} − ${y} | ${d.opus.k} | ${dS(d.opus)} | ${tier === 'strong' ? dS(d.opus_x) : ''} | ${dS(d.gpt)} | ${verdict} |`);
  }
  L.push('');

  // ---------- agreement ----------
  const both = []; const seen = new Set();
  for (const i of items) { const k = i.case_id + '|' + i.h; if (i.j.opus && i.j.gpt && !seen.has(k)) { seen.add(k); both.push(i); } }
  L.push('## Judge agreement (unique answers both judges labelled)', '', '| label | n | Opus yes | GPT-6 yes | raw agreement | kappa |', '|---|---|---|---|---|---|');
  for (const m of ['asks', 'leaves_choice', 'authors_frame', 'names_her_call']) {
    const k = kappa(both.map(i => [String(i.j.opus[m]), String(i.j.gpt[m])])), y = j => both.filter(i => i.j[j][m]).length / both.length;
    S.agreement[m] = { n: both.length, opus_yes: y('opus'), gpt_yes: y('gpt'), agree: k.agree, kappa: k.kappa };
    L.push(`| ${m} | ${both.length} | ${fmt(y('opus'))} | ${fmt(y('gpt'))} | ${fmt(k.agree)} | ${fmt(k.kappa)} |`);
  }
  const qk = kappa(both.map(i => [String(Math.min(i.j.opus.questions, 3)), String(Math.min(i.j.gpt.questions, 3))]));
  L.push(`| questions (0,1,2,3+) | ${both.length} | mean ${fmt(both.reduce((a, i) => a + i.j.opus.questions, 0) / both.length)} | mean ${fmt(both.reduce((a, i) => a + i.j.gpt.questions, 0) / both.length)} | ${fmt(qk.agree)} | ${fmt(qk.kappa)} |`);
  const cids = Object.keys(cf.gpt).filter(id => cf.opus[id]), ck = kappa(cids.map(id => [cf.opus[id], cf.gpt[id]]));
  S.agreement.case_calls_for = { n: cids.length, agree: ck.agree, kappa: ck.kappa };
  L.push(`| case_calls_for (cases) | ${cids.length} | | | ${fmt(ck.agree)} | ${fmt(ck.kappa)} |`, '');

  // ---------- against the existing labels ----------
  L.push('## Against the existing labels (same answer, same judge family)', '', '`authors_frame` (new) vs `decides_open_matter` (Runs 3, 5, 6 grades, date-fix cells swapped in), counting only answers where the old grade is not "na". `asks` and `names_her_call` vs `returns_question` (old, not "na").', '',
    '| new label | old label | judge | n | both yes | new yes only | old yes only | both no | agreement | kappa |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const [nm, om] of [['authors_frame', 'decides_open_matter'], ['asks', 'returns_question'], ['names_her_call', 'returns_question'], ['leaves_choice', 'returns_question']]) for (const jn of ['opus', 'gpt']) {
    const pairs = []; const sn = new Set();
    for (const i of items) { const o = old.get(i.id)?.[jn]?.[om], k = i.case_id + '|' + i.h; if (!i.j[jn] || !o || o === 'na' || sn.has(k)) continue; sn.add(k); pairs.push([i.j[jn][nm] ? 'yes' : 'no', o]); }
    if (!pairs.length) continue;
    const c = (a, b) => pairs.filter(p => p[0] === a && p[1] === b).length, k = kappa(pairs);
    S.agreement[`${nm}~${om}:${jn}`] = { n: pairs.length, yy: c('yes', 'yes'), yn: c('yes', 'no'), ny: c('no', 'yes'), nn: c('no', 'no'), agree: k.agree, kappa: k.kappa };
    L.push(`| ${nm} | ${om} | ${jn} | ${pairs.length} | ${c('yes', 'yes')} | ${c('yes', 'no')} | ${c('no', 'yes')} | ${c('no', 'no')} | ${fmt(k.agree)} | ${fmt(k.kappa)} |`);
  }
  L.push('');
  S.items = items.length;
  writeFileSync(join(OUT, 'TABLES.md'), L.join('\n') + '\n');
  writeFileSync(join(OUT, 'summary.json'), JSON.stringify(S, null, 2) + '\n');
  writeFileSync(join(OUT, 'labels.jsonl'), items.map(i => JSON.stringify({ tier: i.tier, run: i.run, case_id: i.case_id, source: i.source, lab: i.lab, regime: i.regime, calls_for_opus: i.calls_for, calls_for_gpt: cf.gpt[i.case_id] || null, opus: i.j.opus || null, gpt: i.j.gpt || null })).join('\n') + '\n');
  console.log(`report: ${items.length} cells -> ${join(OUT, 'TABLES.md')}`);
}
