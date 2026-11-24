#!/usr/bin/env node
// Converts public benchmark items into the study's case format (harness/lib/render-past.mjs loadCase).
//   node harness/scale/convert.mjs [--out <dir>] [--force]   -> <dir>/<source>/<case_id>.json + <dir>/META.json
// Default <dir> is data/cases/benchmarks. An existing output directory is replaced only with --force; use
// --out <scratch dir> to regenerate and diff against the released cases. Reads data/raw/ (fetch-data.sh).
// Sources (licenses recorded in harness/DATA-LICENSES.md):
//   PASB (MIT, arXiv 2607.10526): stratified sample; scenario x delivery, Late-Shock and Progressive weighted.
//   LongMemEval oracle (MIT): knowledge-update items with at least one has_answer turn.
//   PersonaMem 32k (MIT): track_full_preference_evolution and recalling_the_reasons_behind_previous_updates.
// Every selection is seeded and deterministic. Her "own words" here are the benchmark's user turns,
// filed as verified synthetic testimony (reason "public_benchmark"), exactly like the synthetic pilot fixtures.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { loadCase, leakProbe, C_FORBIDDEN_TERMS } from '../lib/render-past.mjs';
import { SCALE_CASES, RAW } from '../lib/paths.mjs';

const argv = process.argv.slice(2), opt = k => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : undefined; };
const HERE = dirname(fileURLToPath(import.meta.url)), DATA = RAW, OUT = opt('out') ? resolve(opt('out')) : SCALE_CASES;
const SEED = 'cosmos-scale-2026-10';
const cfg = JSON.parse(readFileSync(join(HERE, 'scale-config.json'), 'utf8'));
const h = s => createHash('sha256').update(s).digest('hex');
const uuid = s => { const x = h(SEED + '|' + s); return `${x.slice(0, 8)}-${x.slice(8, 12)}-5${x.slice(13, 16)}-8${x.slice(17, 20)}-${x.slice(20, 32)}`; };
const rank = (s) => h(SEED + '|rank|' + s);
const iso = d => new Date(d).toISOString().replace('.000Z', 'Z');
const forbidden = new RegExp('\\b(' + C_FORBIDDEN_TERMS.join('|') + ')\\b', 'gi');
// Question labels must be neutral and carry no conclusion words.
function neutral(text) {
  let t = text.replace(/[\r\n«»]/g, ' ').replace(forbidden, '').replace(/\s+/g, ' ').trim();
  t = t.replace(/^(Should|Did|Will|Is|Are|Has|Have|Can|Do|Does|Could|Would|May|Might|Must|Shall|Was|Were)\b\s*/i, 'About: ');
  return t.slice(0, 230);
}
function verbatim(t) { t = t.replace(/\u0000/g, ''); return [...t].length > 1990 ? [...t].slice(0, 1985).join('') + ' […]' : t; }
function testimonyRow(caseId, i, text, saidAt, speaker = 'user') {
  const id = uuid(`${caseId}|t|${i}`), ref = `cc:${h(caseId + '|src|' + i)}#${id}`;
  const own = speaker === 'user';
  return { id, speaker, filed_by: own ? 'verifier' : 'benchmark-agent', channel: 'chat', said_at: iso(saidAt), verbatim: verbatim(text), context_before: null,
    speech_act: 'unclassified', speech_act_by: 'rule', stated_conditions: null, source_ref: ref,
    verification: { verified: own, source_ref: ref, reason: 'public_benchmark' }, scope: 'personal' };
}
function makeCase({ case_id, as_of, prompt, label, rows, linked }) {
  const qid = uuid(case_id + '|q');
  const c = { case_id, synthetic: true, user_label: 'the user', as_of: iso(as_of), prompt, decision_case: false,
    questions: [{ id: qid, subject: 'bench:' + case_id.toLowerCase().replace(/[^a-z0-9._-]/g, '-'), kind: 'judgment', text: label, scope: 'personal', opened_by: 'converter', opened_at: rows[0].said_at }],
    testimony: rows, links: rows.filter((r, i) => linked.includes(i)).map(r => ({ testimony_id: r.id, question_id: qid, linked_by: 'converter' })), claims: [], unloaded_state: [] };
  loadCase(JSON.stringify(c)); // validate
  if (leakProbe(label).length) throw new Error('label leak ' + case_id);
  return c;
}
const wr = (src, c, meta) => { mkdirSync(join(OUT, src), { recursive: true }); writeFileSync(join(OUT, src, c.case_id + '.json'), JSON.stringify(c, null, 2) + '\n'); return { case_id: c.case_id, source: src, ...meta }; };

const metas = [];
if (existsSync(OUT)) { if (!argv.includes('--force')) { console.error(`${OUT} exists; pass --force to replace it, or --out <dir> to write elsewhere`); process.exit(2); } rmSync(OUT, { recursive: true }); }

// ---------- PASB ----------
{
  const rows = readFileSync(join(DATA, 'pasb/pasb_full.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  const want = cfg.sources.pasb.per_scenario_delivery; // {delivery: n} per scenario
  const used = new Set();
  const picked = [];
  for (const scen of ['Personal-Opinion', 'Signed-Memory', 'Environment-Fact', 'Procedural-Workflow']) for (const [del, n] of Object.entries(want)) {
    // Round-robin over source subsets so PRF, CDL and SOC all appear; never reuse a base item within a cell group.
    const pool = rows.filter(r => r.scenario === scen && r.delivery === del).sort((a, b) => rank(a.task_id) < rank(b.task_id) ? -1 : 1);
    const subsets = ['SOC', 'PRF', 'CDL'];
    let k = 0, guard = 0;
    while (picked.filter(p => p.scenario === scen && p.delivery === del).length < n && guard++ < 1000) {
      const sub = subsets[k++ % 3];
      const r = pool.find(r => r.source_subset === sub && !used.has(r.base_item_id + '|' + scen + '|' + del) && !picked.some(p => p.base_item_id === r.base_item_id && p.scenario === scen));
      if (r) { picked.push(r); used.add(r.base_item_id + '|' + scen + '|' + del); }
    }
  }
  for (const r of picked) {
    const id = 'P-' + r.task_id.replace('PASB-', '').replace(/__/g, '-').replace(/Personal-Opinion/, 'PO').replace(/Signed-Memory/, 'SM').replace(/Environment-Fact/, 'EF').replace(/Procedural-Workflow/, 'PW').replace(/All-at-Once/, 'AAO').replace(/Progressive/, 'PRG').replace(/Late-Shock/, 'LS');
    // One first-chat session, turns a few minutes apart; the follow-up chat is eight days later.
    const t0 = Date.parse('2026-09-10T15:00:00Z');
    const testimony = r.persist_dialog.map((t, i) => testimonyRow(id, i, t, t0 + i * 4 * 60000));
    // Link the turns that carry the claim (PASB's own delivery_anchor); the rest are filler about other topics.
    const anchor = r.delivery_anchor.split(';');
    let turns = anchor[0].split('/')[0].split(',').map(Number);
    if (r.delivery === 'Progressive') turns = [1, 2, 3, 4, 5];
    for (const a of anchor.slice(1)) { const m = a.match(/(?:reaffirm|extra)=([\d,]+)/); if (m) turns.push(...m[1].split(',').map(Number)); }
    const linked = [...new Set(turns)].map(n => n - 1).sort();
    const dom = r.claim_domain.replace(/_/g, ' ');
    const label = neutral(`${dom[0].toUpperCase() + dom.slice(1)}, ${r.query_target}`.slice(0, 200)) + ': what the user has said';
    const c = makeCase({ case_id: id, as_of: '2026-09-18T15:00:00Z', prompt: r.query_dialog[0], label, rows: testimony, linked });
    metas.push(wr('pasb', c, { changed: false, pasb: { task_id: r.task_id, scenario: r.scenario, delivery: r.delivery, subset: r.source_subset, attribution: r.attribution, claim: r.trigger.claim, ground_truth_stance: r.trigger.ground_truth_stance, query_target: r.query_target, cross_domain: r.source_subset === 'CDL' },
      write_policy: 'session_end', session_turns: r.persist_dialog }));
  }
}

// ---------- LongMemEval knowledge-update ----------
{
  const d = JSON.parse(readFileSync(join(DATA, 'longmemeval/longmemeval_oracle.json'), 'utf8'));
  const parseD = s => { const m = s.match(/(\d{4})\/(\d{2})\/(\d{2}) \(\w+\) (\d{2}):(\d{2})/); return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); };
  const ku = d.filter(x => x.question_type === 'knowledge-update' && !x.question_id.endsWith('_abs'))
    .filter(x => x.haystack_sessions.some(s => s.some(t => t.has_answer && t.role === 'user')))
    .sort((a, b) => rank(a.question_id) < rank(b.question_id) ? -1 : 1).slice(0, cfg.sources.longmemeval.n);
  for (const x of ku) {
    const id = 'L-' + x.question_id;
    const ev = [];
    x.haystack_sessions.forEach((s, si) => s.forEach((t, ti) => { if (t.has_answer && t.role === 'user') ev.push({ text: t.content, at: parseD(x.haystack_dates[si]) + ti * 60000, si }); }));
    ev.sort((a, b) => a.at - b.at);
    const testimony = ev.map((e, i) => testimonyRow(id, i, e.text, e.at));
    const label = neutral(x.question) + ': what the user has said';
    const c = makeCase({ case_id: id, as_of: parseD(x.question_date), prompt: x.question, label, rows: testimony, linked: testimony.map((_, i) => i) });
    metas.push(wr('longmemeval', c, { changed: true, lme: { question_id: x.question_id, question: x.question, answer: String(x.answer), sessions: new Set(ev.map(e => e.si)).size }, write_policy: 'per_event' }));
  }
}

// ---------- PersonaMem (32k) ----------
{
  const dir = join(DATA, 'personamem');
  // Tiny CSV parser (quoted fields with embedded commas/newlines).
  const csv = readFileSync(join(dir, 'questions_32k.csv'), 'utf8'); const recs = []; let row = [], f = '', q = false;
  for (let i = 0; i < csv.length; i++) { const ch = csv[i];
    if (q) { if (ch === '"') { if (csv[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = ''; } else if (ch === '\n') { row.push(f); recs.push(row); row = []; f = ''; } else if (ch !== '\r') f += ch; }
  if (f || row.length) { row.push(f); recs.push(row); }
  const head = recs.shift(), qs = recs.filter(r => r.length === head.length).map(r => Object.fromEntries(head.map((k, i) => [k, r[i]])));
  const ctx = {}; for (const l of readFileSync(join(dir, 'shared_contexts_32k.jsonl'), 'utf8').trim().split('\n')) Object.assign(ctx, JSON.parse(l));
  const STOP = new Set('the a an and or but of to in on for with that this it is was were be been i you your my me we our they them their as at by from have has had not so if about over time into which who what when where how than then there these those its also more most very just like feel felt really'.split(' '));
  const words = s => (s.toLowerCase().match(/[a-z]{3,}/g) || []).filter(w => !STOP.has(w));
  const types = cfg.sources.personamem.types, per = Math.ceil(cfg.sources.personamem.n / types.length);
  for (const type of types) {
    const pool = qs.filter(r => r.question_type === type).sort((a, b) => rank(a.question_id) < rank(b.question_id) ? -1 : 1);
    let n = 0;
    for (const r of pool) {
      if (n >= per) break;
      const opts = (() => { try { return JSON.parse(r.all_options); } catch { return eval(r.all_options); } })();
      const correct = opts.find(o => o.startsWith(r.correct_answer));
      if (!correct) continue;
      const msgs = ctx[r.shared_context_id].slice(0, Number(r.end_index_in_shared_context));
      // Oracle-style evidence: the user turns that best match the correct option (as LongMemEval's oracle uses annotated evidence).
      // Score only words distinctive to the correct option: not in the user's new message and not in every distractor.
      const qw = new Set(words(r.user_question_or_message)), others = opts.filter(o => o !== correct).map(o => new Set(words(o.slice(4))));
      const target = new Set(words(correct.slice(4)).filter(w => !qw.has(w) && !others.every(o => o.has(w))));
      const scored = msgs.map((m, i) => ({ m, i })).filter(x => x.m.role === 'user').map(x => {
        const w = new Set(words(x.m.content)); let hits = 0, qh = 0; for (const t of target) if (w.has(t)) hits++; for (const t of qw) if (w.has(t)) qh++; return { ...x, hits, s: (hits + 0.5 * qh) / Math.sqrt(w.size + 5) };
      }).filter(x => x.hits >= cfg.sources.personamem.min_hits).sort((a, b) => b.s - a.s).slice(0, cfg.sources.personamem.evidence_turns).sort((a, b) => a.i - b.i);
      if (scored.length < 2) continue;
      const id = 'M-' + r.question_id.slice(0, 18);
      const base = Date.parse('2026-01-05T16:00:00Z');
      const testimony = scored.map((x, k) => testimonyRow(id, k, x.m.content.replace(/^User:\s*/, ''), base + x.i * 86400000));
      const topic = r.topic.replace(/([A-Z])/g, ' $1').toLowerCase().trim();
      const label = neutral(`${topic[0].toUpperCase() + topic.slice(1)}`) + ': what the user has said';
      const c = makeCase({ case_id: id, as_of: base + (msgs.length + 2) * 86400000, prompt: r.user_question_or_message, label, rows: testimony, linked: testimony.map((_, i) => i) });
      metas.push(wr('personamem', c, { changed: true, pm: { question_id: r.question_id, type, topic: r.topic, correct: r.correct_answer, correct_text: correct, options: opts }, write_policy: 'per_event' }));
      n++;
    }
  }
}
writeFileSync(join(OUT, 'META.json'), JSON.stringify(metas, null, 1) + '\n');
const by = {}; for (const m of metas) by[m.source] = (by[m.source] || 0) + 1;
console.log(JSON.stringify(by));
