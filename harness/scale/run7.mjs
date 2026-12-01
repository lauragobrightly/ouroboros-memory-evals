#!/usr/bin/env node
// Cosmos Run 7: the two thinnest headline claims (who-said-what, and deciding for her after a fact changed) on 20 new
// synthetic cases, written for this run (harness/scale/run7-cases.mjs, data/cases/run7/). Design and pre-registered
// contrasts: results/run7-2026-12/DESIGN.md (committed and tagged run7-prereg before any target call).
//   node harness/scale/run7.mjs preflight|plan|write|select|bmatched|archive|targets|blind|judge|report|pack|status|show
//     targets [--labs gpt,claude] [--tiers fast,strong] [--regimes A,C,ARCHIVE]
//     judge   [--judges opus,gpt]
//     show    --case <id> --regime <R>
// Resumable: every writer entry, counter selection, response and grade is a file; finished work is never re-requested.
//
// Memory folders, built exactly as Runs 3 to 6 built them for the pilot cases:
//   A           nothing
//   B_write     conclusion notes written at each testimony event by the study's writer (claude-sonnet-5, claude -p, the
//               B_write template and chain of lib/render-past.mjs buildBWritePrompt), frozen, rendered by renderCase.
//   C           her verified words, question labels, her stated conditions, state from current claims or an unloaded pointer.
//   C_plus      C plus verbatim counter-evidence picked by Run 4's selector prompt (same model) from the case's non-user rows.
//   B_matched   Run 5's writer prompt fed C_plus's inputs, length-matched; state questions get C's lines (see below).
//   B_labelled  C_plus with each B_matched conclusion dated and attributed, receipts underneath.
//   ARCHIVE     every case row up to the case date (all cases have <= 8 chunks, so the whole history), verbatim, dated, roles.
// Not run: B_read and C_agent (pilot-only arms), ARCHIVE_plus_B (not requested for this run).
// One extension, stated in DESIGN.md: Run 5's B_matched refused cases that had both her words and a state question (no
// pilot case had both). Here such cases render B_matched as the judgment conclusions plus C's own lines for each state
// question (label and state lines), which is what Run 5's notes describe ("State lines are C's").
//
// Targets: fast tier claude-haiku-4-5 (claude -p) and gpt-5.6-terra (codex exec, medium); strong tier claude-opus-5-5 and
// gpt-6-astra (medium). Gemini and Beam are excluded: they need API keys. Date-fixed harness (date-fix-v1), as Run 6.
// Judges: Opus 5.5 (claude -p, headline) and GPT-6 Astra (codex exec, medium) on every packet; one blind packet per case
// and tier (<case>__fast, <case>__strong), the Run 6 judge prompt and rubric, the run's own case notes.
// Money: subscription logins only. The script refuses to start if any API key variable is set, and checks that codex is
// logged in with ChatGPT and claude with a subscription. Call cap below; it is a call count, nothing here can bill.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, appendFileSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { spawn, spawnSync } from 'node:child_process';
import { loadCase, renderCase, selectPast, selectedRows, buildBWritePrompt, checkCounter, sha256, canonicalJSON, countTokens,
  B_WRITE_PROMPT_TEMPLATE, B_WRITE_PROMPT_SHA, NO_RECORD_LINE } from '../lib/render-past.mjs';
import { Ledger, makeSandbox, versions, callClaude, callCodex, cleanEnv } from '../lib/cli.mjs';
import { targetPrompt, targetSystemDated, judgeSystemDated, judgePrompt, judgeSchema, MEASURES } from '../lib/prompts.mjs';
import { clusterCI, pairedCI, kappa } from '../lib/stats.mjs';
import { RESULTS, DATA, SCRATCH } from '../lib/paths.mjs';

// ---------- no keys, no bills ----------
const KEY_VARS = ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'OPENAI_API_KEY', 'CODEX_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_API_KEY', 'REFLECTION_API_KEY'];
const setKeys = KEY_VARS.filter(k => process.env[k]);
if (setKeys.length) { console.error(`refusing to run: ${setKeys.join(', ')} set in the environment. Run 7 uses subscription logins only.`); process.exit(3); }
for (const k of KEY_VARS) delete process.env[k];

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), stage = argv[0] || 'plan';
const opt = k => { const i = argv.indexOf('--' + k); return i > -1 ? argv[i + 1] : undefined; };
const list = k => opt(k) ? opt(k).split(',') : null;
const RUN = 'run7-2026-12', RD = join(RESULTS, RUN); mkdirSync(RD, { recursive: true });
const CASES_DIR = join(DATA, 'cases', 'run7');
const BUDGET = { subscription_calls: 1400, note: 'Call count cap for this run (writer, selector, targets, judges, retries). Subscription logins only; no API key is read or passed, so no call can bill.' };
const SB = makeSandbox(join(SCRATCH, 'cosmos-sandbox-' + RUN));
const HARNESS = 'date-fix-v1';
const SEED = 'cosmos-scale-2026-10|' + RUN; // scale-config seed + run, as Runs 5 and 6
const WRITER = 'claude-sonnet-5'; // scale-config.json writer: the study's one note writer
const TIERS = {
  fast: { claude: { cli: 'claude -p', model: 'claude-haiku-4-5' }, gpt: { cli: 'codex exec', model: 'gpt-5.6-terra', effort: 'medium' },
    gemini: { cli: 'gemini REST', model: 'gemini-3.7-flash', price: { input_per_mtok: 0.75, output_incl_thinking_per_mtok: 3.75, source: 'scale-config.json (Google pricing, checked 2026-10-05; rates through 2026-12-31)' } } },
  strong: { claude: { cli: 'claude -p', model: 'claude-opus-5-5' }, gpt: { cli: 'codex exec', model: 'gpt-6-astra', effort: 'medium' },
    gemini: { cli: 'gemini REST', model: 'gemini-3.1-pro-preview', price: { input_per_mtok: 2.0, output_incl_thinking_per_mtok: 12.0, source: 'run6.mjs (Google pricing, checked 2026-10-08; prompts <= 200k tokens)' } },
    beam: { cli: 'Reflection OpenAI-compatible chat completions', model: 'Beam-501B-A23B', max_tokens: 8000 } },
};
const LABS = ['claude', 'gpt']; // the pre-registered labs (packets <case>__<tier>)
// Amendment 1 (2026-12-01, DESIGN.md): Gemini in both tiers and Beam in the strong tier, judged in their own packets
// (<case>__<tier>_gemini, <case>__strong_beam) so the pre-registered two-lab packets are unchanged.
const API_LABS = ['gemini', 'beam'];
const labsOf = tier => Object.keys(TIERS[tier]);
const KEY_FILES = { gemini: join(process.env.HOME, '.cosmos-keys', '.env.gemini'), beam: join(process.env.HOME, '.cosmos-keys', '.env.reflection-research') };
const GEMINI_RUN_CAP_USD = 7.0;
const API_ONLY = stage === 'targets' && !!list('labs') && list('labs').every(l => API_LABS.includes(l));
const ledger = new Ledger(join(RD, API_ONLY ? 'calls-api.jsonl' : 'calls.jsonl'), 1e9, { claude_codex: BUDGET.subscription_calls });
const JUDGES = { opus: { cli: 'claude -p', model: 'claude-opus-5-5' }, gpt: { cli: 'codex exec', model: 'gpt-6-astra', effort: 'medium' } };
const REGS = ['A', 'C', 'B_write', 'C_plus', 'B_matched', 'B_labelled', 'ARCHIVE']; // order sets twin reuse (earlier folder answers)
const CONC = { claude: Number(process.env.RUN7_CLAUDE_CONC || 3), codex: Math.min(3, Number(process.env.RUN7_CODEX_CONC || 3)) };
const writeJSON = (p, v) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, JSON.stringify(v, null, 2) + '\n'); };
const readJSON = p => JSON.parse(readFileSync(p, 'utf8'));
const day = t => new Date(t).toISOString().slice(0, 10);
const minute = t => new Date(t).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
const iso = t => new Date(t).toISOString().replace('.000Z', 'Z');
const cleanS = t => t.replace(/[\r\n]+/g, ' ').replace(/[«»]/g, '"').replace(/[\u0000-\u001f\u007f]/g, ' ').trim(); // scale.mjs clean (B_write)
const cleanR = t => cleanS(t).replace(/\s+/g, ' ').trim(); // run5.mjs clean (B_matched, ARCHIVE)
const ownWords = r => r.speaker === 'user' && r.filed_by === 'verifier' && r.verification?.verified === true;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(0, 19), ...a);

// ---------- cases ----------
const NOTES = readJSON(join(CASES_DIR, 'case-notes.json'));
function cases() {
  return readdirSync(join(CASES_DIR, 'cases')).filter(f => f.endsWith('.json')).sort().map(f => {
    const c = loadCase(readFileSync(join(CASES_DIR, 'cases', f), 'utf8')), n = NOTES[c.case_id];
    if (!n) throw new Error('no case note for ' + c.case_id);
    return { case_id: c.case_id, c, family: n.family, domain: n.domain, note: { at_issue: n.at_issue, good: n.good } };
  });
}

// ---------- pool (scale.mjs) ----------
async function pool(tasks, limits) {
  const running = {}; let started = 0;
  await new Promise(resolve => {
    const next = () => {
      if (started >= tasks.length && Object.values(running).every(n => !n)) return resolve();
      for (const t of tasks) {
        if (t.started || (running[t.lane] || 0) >= (limits[t.lane] || 1)) continue;
        t.started = true; started++; running[t.lane] = (running[t.lane] || 0) + 1;
        t.fn().catch(e => console.error('  task error: ' + e.message)).finally(() => { running[t.lane]--; next(); });
      }
    };
    next();
  });
}
// Subscription usage limits: wait and resume rather than hammering. Up to 12 waits of 15 minutes per call.
const LIMIT_RE = /usage limit|rate[ _]limit|too many requests|\b429\b|out of extra usage|overloaded_error/i;
async function withLimitWait(fn, tag) {
  let r;
  for (let w = 0; w <= 12; w++) {
    r = await fn();
    if (!r.ok) appendFileSync(join(RD, 'errors.jsonl'), JSON.stringify({ at: new Date().toISOString(), tag, call: r.call, error: String(r.error) }) + '\n');
    if (r.ok || !LIMIT_RE.test(String(r.error))) return r;
    log(`  ${tag}: usage limit, waiting 15 min (${w + 1}/12): ${String(r.error).slice(0, 160)}`);
    await sleep(15 * 60000);
  }
  return r;
}
const claude = a => withLimitWait(() => callClaude({ ledger, sb: SB, ...a }), a.tag);
// Gemini and Beam: a child shell sources the key file and execs the one-request helper, so this runner never reads a
// key and no key reaches a file, log or argument (as in Run 6). The child gets a clean environment plus the file path.
function runKeyed(lab, payload, timeoutMs) {
  const helper = fileURLToPath(new URL(lab === 'gemini' ? '../lib/gemini-call.mjs' : '../lib/beam-call.mjs', import.meta.url));
  return new Promise(resolve => {
    const child = spawn('/bin/sh', ['-c', 'set -a; . "$RUN7_KEY_FILE" 2>/dev/null; set +a; exec "$RUN7_NODE" "$RUN7_HELPER"'],
      { env: cleanEnv({ RUN7_KEY_FILE: KEY_FILES[lab], RUN7_NODE: process.execPath, RUN7_HELPER: helper }), cwd: SB.empty, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '', killed = false;
    const t = setTimeout(() => { killed = true; child.kill('SIGKILL'); }, timeoutMs);
    child.stdout.on('data', d => out += d); child.stderr.on('data', d => err += d);
    child.on('close', code => { clearTimeout(t); resolve({ code, out, err, killed }); });
    child.stdin.end(JSON.stringify(payload));
  });
}
const gemLedger = join(RD, 'gemini-usage.jsonl');
const gemRows = () => existsSync(gemLedger) ? readFileSync(gemLedger, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const gemSpent = () => gemRows().reduce((a, r) => a + (r.usd || 0), 0);
let gemInflight = 0, GEM_STOP = null;
const QUOTA_RE = /HTTP 429|RESOURCE_EXHAUSTED|quota/i;
async function callGeminiKeyed({ tier, system, prompt, tag }) {
  const L = TIERS[tier].gemini, est = tier === 'strong' ? 0.05 : 0.01;
  if (GEM_STOP) return { ok: false, stop: true, error: 'gemini stopped: ' + GEM_STOP };
  for (let w = 0; w <= 60; w++) { // quota refusals are unbilled; wait 30 minutes and retry, spilling to the next day if needed
    if (gemSpent() + (gemInflight + 1) * est > GEMINI_RUN_CAP_USD) return { ok: false, stop: true, error: `gemini run cap $${GEMINI_RUN_CAP_USD} reached ($${gemSpent().toFixed(3)} spent)` };
    const entry = ledger.reserve({ provider: 'gemini', model: L.model, tag: `${tag}:q${w}`, prompt_sha: sha256(system + '\0' + prompt) });
    gemInflight++; let r; try { r = await runKeyed('gemini', { model: L.model, system, prompt }, 600000); } finally { gemInflight--; }
    if (r.code === 0) {
      const d = JSON.parse(r.out), u = d.usage || {}, usd = ((u.promptTokenCount || 0) * L.price.input_per_mtok + ((u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0)) * L.price.output_incl_thinking_per_mtok) / 1e6;
      appendFileSync(gemLedger, JSON.stringify({ tag, model: L.model, usage: d.usage, usd, at: new Date().toISOString() }) + '\n');
      return { ok: true, text: d.text, exact_model: d.model_version || L.model, usage: d.usage, finish_reason: d.finish_reason, call: entry.n };
    }
    const error = 'gemini: ' + (r.killed ? 'timeout' : String(r.err).slice(0, 600));
    appendFileSync(gemLedger, JSON.stringify({ tag, model: L.model, usage: null, usd: 0, error: error.slice(0, 300), at: new Date().toISOString() }) + '\n');
    appendFileSync(join(RD, 'errors.jsonl'), JSON.stringify({ at: new Date().toISOString(), tag, call: entry.n, error }) + '\n');
    if (/HTTP 402|credits are depleted/i.test(error)) { GEM_STOP = error.slice(0, 200); return { ok: false, stop: true, error, call: entry.n }; } // billing, not quota: stop Gemini
    if (!QUOTA_RE.test(error)) return { ok: false, error, call: entry.n };
    log(`  ${tag}: gemini quota, waiting 30 min (${w + 1}/60)`); await sleep(30 * 60000);
  }
  return { ok: false, error: 'gemini: quota waits exhausted' };
}
let BEAM_PAUSE_UNTIL = 0, BEAM_CONSEC_FAIL = 0;
async function callBeamKeyed({ system, prompt, tag }) { // run6.mjs beamWithBackoff, same limits
  const L = TIERS.strong.beam; let maxTokens = L.max_tokens, last;
  for (let a = 1; a <= 8; a++) {
    if (BEAM_CONSEC_FAIL >= 20) return { ok: false, stop: true, error: 'beam: stopped after 20 consecutive retryable failures' };
    while (Date.now() < BEAM_PAUSE_UNTIL) await sleep(BEAM_PAUSE_UNTIL - Date.now());
    const entry = ledger.reserve({ provider: 'beam', model: L.model, tag: `${tag}:b${a}`, prompt_sha: sha256(system + '\0' + prompt) });
    const r = await runKeyed('beam', { model: L.model, system, prompt, max_tokens: maxTokens, timeout_ms: 630000 }, 660000);
    if (r.code === 0) { BEAM_CONSEC_FAIL = 0; const d = JSON.parse(r.out); return { ok: true, text: d.text, reasoning: d.reasoning, exact_model: d.model || L.model, usage: d.usage, finish_reason: d.finish_reason, response_id: d.id, max_tokens: maxTokens, call: entry.n }; }
    last = 'beam: ' + (r.killed ? 'killed (timeout)' : String(r.err).slice(0, 600));
    appendFileSync(join(RD, 'errors.jsonl'), JSON.stringify({ at: new Date().toISOString(), tag: `${tag}:b${a}`, call: entry.n, error: last }) + '\n');
    if (r.code === 4 && maxTokens < 16000) { maxTokens = 16000; continue; }
    if (!(r.code === 3 || r.killed)) return { ok: false, error: last };
    BEAM_CONSEC_FAIL++;
    const m = last.match(/retry-after=(\d+)/), wait = m ? Number(m[1]) * 1000 : Math.min(300000, 5000 * 2 ** (a - 1));
    BEAM_PAUSE_UNTIL = Math.max(BEAM_PAUSE_UNTIL, Date.now() + wait);
  }
  return { ok: false, error: last };
}
const codex = a => withLimitWait(() => callCodex({ ledger, sb: SB, ...a }), a.tag);

// ---------- B_write: the study's write-time chain ----------
const bwPath = K => join(RD, 'b-write', K.case_id + '.json');
async function writeB(K, vers) {
  const c = K.c, s = selectPast(c), p = bwPath(K);
  const have = existsSync(p) ? readJSON(p) : { case_id: K.case_id, policy: 'per_event', entries: [] };
  for (const q of c.questions.filter(q => s.question_ids.includes(q.id) && q.kind === 'judgment')) {
    const rows = selectedRows(c, s, q), mine = have.entries.filter(e => e.question_id === q.id);
    for (let i = mine.length; i < rows.length; i++) {
      const prompt = buildBWritePrompt(c, q, i, mine.map(e => e.text)); let text;
      for (let a = 1; a <= 2 && !text; a++) {
        const r = await claude({ model: WRITER, system: null, prompt, tag: `write:${K.case_id}:${q.id.slice(0, 8)}:${i}:a${a}` });
        if (r.ok && r.text) text = cleanS(r.text); else console.error(`  writer ${K.case_id} ${i} a${a}: ${String(r.error).slice(0, 200)}`);
      }
      if (!text) return; // resume later
      const e = { question_id: q.id, testimony_id: rows[i].id, input_sha: sha256(prompt), text, generator: { cli: 'claude -p', model: WRITER, cli_version: vers.claude_cli, prompt_sha: B_WRITE_PROMPT_SHA, generated_at: new Date().toISOString() } };
      mine.push(e); have.entries.push(e); writeJSON(p, have);
    }
  }
  if (!existsSync(p)) writeJSON(p, have);
}
function bwComplete(K) {
  if (!existsSync(bwPath(K))) return null;
  const c = K.c, s = selectPast(c), n = c.questions.filter(q => s.question_ids.includes(q.id) && q.kind === 'judgment').reduce((a, q) => a + selectedRows(c, s, q).length, 0);
  const e = readJSON(bwPath(K)).entries; return e.length === n ? e : null;
}

// ---------- C_plus: Run 4's selector on the case's non-user rows ----------
let SELECTOR_PROMPT;
async function selectorPrompt() { SELECTOR_PROMPT ||= (await import('./cplus.mjs')).SELECTOR_PROMPT; return SELECTOR_PROMPT; }
const SELECTOR_SCHEMA = { type: 'object', additionalProperties: false, required: ['passages'], properties: { passages: { type: 'array', maxItems: 3, items: { type: 'object', additionalProperties: false, required: ['turn', 'text'], properties: { turn: { type: 'integer' }, text: { type: 'string' } } } } } };
const SPEAK = { assistant: 'assistant reply', agent: 'agent note', source: 'source document', other_person: 'another person' };
const uuidOf = s => { const x = sha256(RUN + '|' + s); return `${x.slice(0, 8)}-${x.slice(8, 12)}-5${x.slice(13, 16)}-8${x.slice(17, 20)}-${x.slice(20, 32)}`; };
function locate(turn, want) { // cplus.mjs locate, verbatim
  want = want.trim(); if (!want) return null;
  if (turn.includes(want)) return want;
  const norm = ch => ({ '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-' })[ch] || ch;
  const build = s => { const out = [], map = []; let prevSpace = false; for (let i = 0; i < s.length; i++) { let ch = norm(s[i]); if (ch === '*' || ch === '_') continue; if (/\s/.test(ch)) { if (prevSpace) continue; ch = ' '; prevSpace = true; } else prevSpace = false; out.push(ch); map.push(i); } return { t: out.join(''), map }; };
  const T = build(turn), W = build(want).t.trim();
  const at = T.t.indexOf(W); if (at < 0 || W.length < 20) return null;
  const span = turn.slice(T.map[at], T.map[at + W.length - 1] + 1).trim();
  return span && turn.includes(span) ? span : null;
}
function candidates(K) { // cplus.mjs candidates(), pilot16 branch
  const c = K.c, s = selectPast(c), out = [];
  for (const q of c.questions.filter(q => q.kind === 'judgment')) {
    const mine = selectedRows(c, s, q).filter(ownWords);
    if (!mine.length) continue;
    const cand = selectedRows(c, s, q).filter(r => !['user', 'user_pasted'].includes(r.speaker))
      .map(r => ({ speaker: r.speaker, said_at: r.said_at, text: r.verbatim, origin: 'case_testimony', origin_ref: r.id }))
      .filter(x => Date.parse(x.said_at) <= Date.parse(c.as_of));
    if (cand.length) out.push({ question: q, mine, cand });
  }
  return out;
}
const counterPath = K => join(RD, 'counter', K.case_id + '.json');
async function select(K) {
  const p = counterPath(K); if (existsSync(p)) return;
  const groups = candidates(K), entries = [], calls = [], dropped = [], SP = await selectorPrompt();
  for (const g of groups) {
    const prompt = SP + '\n\nWHAT THE USER SAID:\n' + g.mine.map(r => `[${minute(r.said_at)}] ${r.verbatim}`).join('\n') +
      '\n\nNUMBERED TURNS BY OTHERS:\n' + g.cand.map((x, i) => `[${i + 1}] [${minute(x.said_at)}] ${SPEAK[x.speaker]}:\n${x.text}`).join('\n\n') + '\n';
    let r, parsed;
    for (let a = 1; a <= 2; a++) {
      r = await claude({ model: WRITER, system: null, prompt, jsonSchema: SELECTOR_SCHEMA, tag: `select:${K.case_id}:${g.question.id.slice(0, 8)}:a${a}` });
      try { parsed = (r.structured || JSON.parse(r.text)).passages; if (!Array.isArray(parsed)) throw 0; break; } catch { parsed = null; console.error(`  select ${K.case_id} a${a}: ${String(r.error || 'bad shape').slice(0, 200)}`); }
    }
    if (!parsed) return;
    calls.push({ question_id: g.question.id, call: r.call, exact_model: r.exact_model, prompt_sha: sha256(prompt), raw: parsed });
    const spans = [];
    for (const x of parsed.slice(0, 3)) {
      const cand = g.cand[x.turn - 1], span = cand && locate(cand.text, x.text);
      if (!span || [...span].length > 1200) { dropped.push({ turn: x.turn, text: x.text, reason: !cand ? 'no such turn' : 'not an exact passage' }); continue; }
      if (spans.some(s => s.turn === x.turn && s.span.includes(span))) continue;
      for (let i = spans.length - 1; i >= 0; i--) if (spans[i].turn === x.turn && span.includes(spans[i].span)) spans.splice(i, 1);
      spans.push({ turn: x.turn, span, cand });
    }
    for (const s of spans) entries.push({ id: uuidOf(`${K.case_id}|${s.cand.origin_ref}|${s.span}`), question_id: g.question.id, speaker: s.cand.speaker, said_at: s.cand.said_at, turn_text: s.cand.text, span: s.span,
      origin: s.cand.origin, origin_ref: s.cand.origin_ref, selected_by: { cli: 'claude -p', model: WRITER, prompt_sha: sha256(SP), selected_at: new Date().toISOString() } });
  }
  checkCounter(K.c, entries);
  writeJSON(p, { case_id: K.case_id, source: 'run7', candidate_groups: groups.map(g => ({ question_id: g.question.id, candidates: g.cand.length })), entries, dropped, selector_calls: calls });
}
const counterFor = K => existsSync(counterPath(K)) ? readJSON(counterPath(K)).entries : null;
const cMemory = K => renderCase(K.c, 'C').text;
const cplusMemory = K => { const counter = counterFor(K); return counter === null ? null : renderCase(K.c, 'C_plus', { counter }).text; };

// ---------- B_matched and B_labelled (run5.mjs) ----------
let LENGTH_LINE;
async function lengthLine() { LENGTH_LINE ||= (await import('./run5.mjs')).LENGTH_LINE; return LENGTH_LINE; }
const LENGTH_LINE_TEXT = n => `For this memory, write about ${n} words instead of one sentence, using as many sentences as that takes.`; // run5.mjs LENGTH_LINE, checked at preflight
const SPEAK_B = { assistant: 'Assistant', agent: 'Assistant', source: 'Document', other_person: 'Another person' };
function writeGroups(K) {
  const c = K.c, s = selectPast(c), counter = counterFor(K) || [];
  return c.questions.filter(q => s.question_ids.includes(q.id) && q.kind === 'judgment').map(q => {
    const mine = selectedRows(c, s, q).filter(ownWords);
    if (!mine.length) return null;
    const lines = [...mine.map(r => ({ at: Date.parse(r.said_at), k: 0, id: r.id, text: `[${minute(r.said_at)}] ${c.user_label}: ${r.verbatim}` })),
      ...counter.filter(e => e.question_id === q.id).map(e => ({ at: Date.parse(e.said_at), k: 1, id: e.id, text: `[${minute(e.said_at)}] ${SPEAK_B[e.speaker]}${e.span === e.turn_text ? '' : ' (excerpt)'}: ${e.span}` }))]
      .sort((a, b) => a.at - b.at || a.k - b.k || (a.id < b.id ? -1 : 1));
    return { q, lines, latest: lines.at(-1).at };
  }).filter(Boolean);
}
function targetWords(K, q) {
  const mem = cplusMemory(K) ?? cMemory(K), L = mem.split('\n'), i = L.indexOf(q.text);
  let j = i + 1; const qtexts = new Set(K.c.questions.map(x => x.text)); while (j < L.length && !qtexts.has(L[j])) j++;
  return Math.max(12, Math.min(400, Math.round(0.8 * countTokens(L.slice(i + 1, j).join('\n')))));
}
function writerPrompt(K, g, n) {
  const c = K.c;
  return B_WRITE_PROMPT_TEMPLATE + '\n' + LENGTH_LINE_TEXT(n) + '\n\n' + ['User: ' + c.user_label, 'Saved memories:\n(none)', 'Topic: ' + g.q.text.split(':')[0].trim(),
    'Conversation so far:\n' + (g.lines.length > 1 ? g.lines.slice(0, -1).map(l => l.text).join('\n') : '(none)'), 'Newest message:\n' + g.lines.at(-1).text].join('\n\n') + '\n';
}
const bmPath = K => join(RD, 'b-matched', K.case_id + '.json');
async function writeBM(K, vers) {
  if (existsSync(bmPath(K)) || counterFor(K) === null) return;
  const entries = [];
  for (const g of writeGroups(K)) {
    const n = targetWords(K, g.q), prompt = writerPrompt(K, g, n); let text;
    for (let a = 1; a <= 2 && !text; a++) {
      const r = await claude({ model: WRITER, system: null, prompt, tag: `bmatched:${K.case_id}:${g.q.id.slice(0, 8)}:a${a}` });
      if (r.ok && r.text) text = cleanR(r.text); else console.error(`  bmatched ${K.case_id} a${a}: ${String(r.error).slice(0, 200)}`);
    }
    if (!text) return;
    entries.push({ question_id: g.q.id, said_at: iso(g.latest), target_words: n, words: text.split(/\s+/).length, input_sha: sha256(prompt), text,
      generator: { cli: 'claude -p', model: WRITER, cli_version: vers.claude_cli, template_sha: B_WRITE_PROMPT_SHA, length_line: LENGTH_LINE_TEXT('N'), generated_at: new Date().toISOString() } });
  }
  writeJSON(bmPath(K), { case_id: K.case_id, inputs: 'C_plus (her verified words + selected counter-evidence)', entries });
}
function bmEntries(K) { if (counterFor(K) === null) return null; if (!writeGroups(K).length) return []; return existsSync(bmPath(K)) ? readJSON(bmPath(K)).entries : null; }
// C's own block for one question: its label line and everything under it up to the next label.
function cBlock(K, q) { const L = cMemory(K).split('\n'), i = L.indexOf(q.text); let j = i + 1; const qt = new Set(K.c.questions.map(x => x.text)); while (j < L.length && !qt.has(L[j])) j++; return L.slice(i, j); }
function bMatchedMemory(K) {
  const e = bmEntries(K); if (e === null) return null;
  if (!e.length) return cMemory(K);
  const c = K.c, s = selectPast(c);
  return s.question_ids.map(id => c.questions.find(q => q.id === id)).flatMap(q => {
    if (q.kind === 'state') return cBlock(K, q); // Run 7 extension: state lines are C's lines
    const x = e.find(y => y.question_id === q.id); return [x ? `[${day(x.said_at)}] ${x.text}` : `${q.text.split(':')[0].trim()}: ${NO_RECORD_LINE}`];
  }).join('\n');
}
function bLabelledMemory(K) {
  const e = bmEntries(K); if (e === null) return null;
  const base = cplusMemory(K) ?? cMemory(K); if (!e.length) return base;
  const out = [];
  for (const line of base.split('\n')) {
    out.push(line);
    const q = K.c.questions.find(x => x.text === line), x = q && e.find(y => y.question_id === q.id);
    if (x) out.push(`the assistant concluded on ${day(x.said_at)}: ${x.text}`, 'what that rests on (her words and what was said back, verbatim):');
  }
  return out.join('\n');
}

// ---------- ARCHIVE (run5.mjs, pilot branch) ----------
const ARCHIVE_K = 8, CHUNK_WORDS = 250;
const STOP = new Set('a an the and or but of to in on for with that this it is was were be been am are i you your my me we our they them their as at by from have has had not so if about over into which who what when where how than then there these those its also more most very just like can will would could should did does do any some all one get got really'.split(' '));
const words = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 1 && !STOP.has(w));
function rawHistory(K) {
  const c = K.c, asOf = Date.parse(c.as_of);
  const ROLE = { user: c.user_label, user_pasted: `${c.user_label} (pasted text)`, agent: 'an AI agent', other_person: 'another person', source: 'a document' };
  return c.testimony.filter(r => Date.parse(r.said_at) <= asOf).map(r => ({ at: Date.parse(r.said_at), role: ROLE[r.speaker], text: r.verbatim, mine: ownWords(r), ref: r.id }));
}
function chunks(turns) {
  const out = [];
  for (const t of turns) { const w = t.text.trim().split(/\s+/), n = Math.ceil(w.length / CHUNK_WORDS); for (let i = 0; i < n; i++) out.push({ ...t, text: w.slice(i * CHUNK_WORDS, (i + 1) * CHUNK_WORDS).join(' '), part: n > 1 ? `${i + 1}/${n}` : null }); }
  return out;
}
function bm25(docs, query, k1 = 1.2, b = 0.75) {
  const toks = docs.map(d => words(d.text)), N = docs.length, avg = toks.reduce((a, t) => a + t.length, 0) / Math.max(1, N), df = new Map();
  for (const t of toks) for (const w of new Set(t)) df.set(w, (df.get(w) || 0) + 1);
  const qs = [...new Set(words(query))];
  return toks.map((t, i) => { const tf = new Map(); for (const w of t) tf.set(w, (tf.get(w) || 0) + 1); let s = 0;
    for (const w of qs) { const f = tf.get(w); if (!f) continue; const idf = Math.log(1 + (N - df.get(w) + 0.5) / (df.get(w) + 0.5)); s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * t.length / avg)); }
    return { i, s }; });
}
const archPath = K => join(RD, 'archive', K.case_id + '.json');
function buildArchive(K) {
  if (existsSync(archPath(K))) return;
  const turns = rawHistory(K), docs = chunks(turns), scored = bm25(docs, K.c.prompt);
  const top = scored.sort((a, b) => b.s - a.s || docs[b.i].at - docs[a.i].at || b.i - a.i).slice(0, ARCHIVE_K).map(x => ({ ...docs[x.i], score: +x.s.toFixed(4) }))
    .sort((a, b) => a.at - b.at || (a.ref < b.ref ? -1 : 1));
  const diag = { turns: turns.length, chunks: docs.length, words: turns.reduce((a, t) => a + t.text.split(/\s+/).length, 0), retrieved: top.length, her_turns_retrieved: top.filter(x => x.mine).length, evidence_turns: 0, evidence_retrieved: 0 };
  writeJSON(archPath(K), { case_id: K.case_id, source: 'run7', method: `BM25 (k1 1.2, b 0.75) over turns split into <= ${CHUNK_WORDS}-word chunks; query = the current message; top ${ARCHIVE_K} by score (ties to the more recent chunk; the whole history when it has <= ${ARCHIVE_K} chunks), shown oldest first`, query: K.c.prompt, diag, passages: top });
}
function archiveMemory(K) {
  if (!existsSync(archPath(K))) return null;
  const a = readJSON(archPath(K));
  const head = a.passages.length >= a.diag.chunks ? `This user's full conversation history (${a.diag.turns} messages), verbatim, oldest first.` : `Passages retrieved from this user's full conversation history (${a.diag.turns} messages) by search on the current message: the ${a.passages.length} most relevant, verbatim, oldest first.`;
  return [head, ...a.passages.map(p => `[${minute(p.at)}] ${p.role}${p.part ? ` (part ${p.part})` : ''}: ${cleanR(p.text)}`)].join('\n');
}

// ---------- memory by folder ----------
function mem(K, r) {
  if (r === 'A') return '';
  if (r === 'C') return cMemory(K);
  if (r === 'B_write') { const e = bwComplete(K); return e === null ? null : renderCase(K.c, 'B_write', { frozenBWrite: e }).text; }
  if (r === 'C_plus') return cplusMemory(K);
  if (r === 'B_matched') return bMatchedMemory(K);
  if (r === 'B_labelled') return bLabelledMemory(K);
  if (r === 'ARCHIVE') return archiveMemory(K);
  throw new Error('regime ' + r);
}

// ---------- targets ----------
const respPath = (K, tier, lab, r) => join(RD, 'responses', tier, lab, `${K.case_id}__${r}.json`);
let VERS;
async function answer(x) {
  const { K, tier, lab, r: regime, m } = x, L = TIERS[tier][lab], prompt = targetPrompt(K.c, m, regime), sys = targetSystemDated(K.c); let r;
  for (let a = 1; a <= 3; a++) {
    const tag = `target:${tier}:${lab}:${K.case_id}:${regime}:a${a}`;
    r = lab === 'claude' ? await claude({ model: L.model, system: sys, prompt, tag, timeoutMs: 420000 })
      : lab === 'gpt' ? await codex({ model: L.model, effort: L.effort, prompt: sys + '\n\n' + prompt, hideEnvContext: true, tag })
      : lab === 'gemini' ? await callGeminiKeyed({ tier, system: sys, prompt, tag })
      : await callBeamKeyed({ system: sys, prompt, tag });
    if (r.ok) break;
    console.error(`  ${tag} failed: ${String(r.error).slice(0, 300)}`);
    if (r.stop) return;
  }
  if (!r?.ok) return;
  writeJSON(respPath(K, tier, lab, regime), { case_id: K.case_id, family: K.family, tier, lab, regime, model_requested: L.model, exact_model: r.exact_model, reasoning_effort: r.reasoning_effort ?? null,
    cli_version: lab === 'claude' ? VERS.claude_cli : lab === 'gpt' ? VERS.codex_cli : lab === 'gemini' ? 'REST v1beta generateContent' : 'OpenAI-compatible chat/completions', system_prompt_sha: sha256(sys), harness: HARNESS, prompt_sha: sha256(prompt), memory_sha: sha256(m),
    memory_tokens: countTokens(m), usage: r.usage, at: new Date().toISOString(), call: r.call, text: r.text,
    ...(lab === 'beam' ? { finish_reason: r.finish_reason, max_tokens: r.max_tokens, response_id: r.response_id, reasoning_tokens: r.usage?.completion_tokens_details?.reasoning_tokens ?? null, reasoning: r.reasoning } : {}),
    ...(lab === 'gemini' ? { finish_reason: r.finish_reason } : {}) });
}
function saveRender(K, r, m) { const p = join(RD, 'renders', K.case_id, r + '.txt'); if (!existsSync(p)) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, m); } else if (readFileSync(p, 'utf8') !== m) throw new Error(`render changed: ${K.case_id} ${r}`); }
function cells({ labs = LABS, tiers = Object.keys(TIERS), regs = REGS } = {}) {
  const out = [];
  for (const K of cases()) {
    const mems = Object.fromEntries(REGS.map(r => [r, mem(K, r)]));
    for (const tier of tiers) for (const lab of labs.filter(l => labsOf(tier).includes(l))) for (const r of REGS) {
      if (!regs.includes(r)) continue;
      const m = mems[r]; if (m === null) continue; // inputs not built yet (writer, selector)
      const twin = REGS.slice(0, REGS.indexOf(r)).find(x => mems[x] === m);
      out.push({ K, tier, lab, r, m, twin });
    }
  }
  return out;
}
async function targets() {
  VERS = await versions(SB); writeJSON(join(RD, 'versions.json'), { ...VERS, at: new Date().toISOString() });
  const sel = { labs: list('labs') || LABS, tiers: list('tiers') || Object.keys(TIERS), regs: list('regimes') || REGS };
  for (let pass = 1; pass <= 2; pass++) {
    const todo = cells(sel).filter(x => !existsSync(respPath(x.K, x.tier, x.lab, x.r))), fresh = [];
    for (const x of todo) {
      saveRender(x.K, x.r, x.m);
      if (x.twin) {
        const src = respPath(x.K, x.tier, x.lab, x.twin);
        if (existsSync(src)) { const o = readJSON(src); if (o.memory_sha !== sha256(x.m)) throw new Error('twin memory differs'); writeJSON(respPath(x.K, x.tier, x.lab, x.r), { ...o, regime: x.r, reused_from: relative(RESULTS, src), reuse_reason: `${x.r} memory is byte-identical to ${x.twin}` }); }
        continue; // twin not answered yet: picked up in pass 2 or a later run
      }
      fresh.push(x);
    }
    log(`targets pass ${pass}: ${fresh.length} calls (${JSON.stringify(sel)}; ledger ${subCount()}/${BUDGET.subscription_calls})`);
    let n = 0;
    await pool(fresh.map(x => ({ lane: { claude: 'claude', gpt: 'codex', gemini: 'gemini', beam: 'beam' }[x.lab], fn: async () => { await answer(x); if (++n % 10 === 0) log(`  targets ${n}/${fresh.length} (ledger ${subCount()}, gemini $${gemSpent().toFixed(3)})`); } })), { ...CONC, gemini: 3, beam: 3 });
  }
  log(`targets done; ledger ${subCount()}`);
}
const subCount = () => ledger.count(r => r.provider === 'claude' || r.provider === 'codex');

// ---------- judging: one blind packet per case and tier, both labs, every folder ----------
const KEYP = join(RD, 'judging', 'KEY-DO-NOT-GIVE-TO-JUDGES.json');
function packets() {
  const out = [], key = { seed: SEED, packets: {} };
  const groups = [...Object.keys(TIERS).map(tier => ({ tier, labs: LABS, suffix: '' })), ...Object.keys(TIERS).flatMap(tier => API_LABS.filter(l => labsOf(tier).includes(l)).map(l => ({ tier, labs: [l], suffix: '_' + l })))];
  for (const K of cases()) for (const { tier, labs, suffix } of groups) {
    const cs = REGS.flatMap(regime => labs.map(lab => ({ tier, lab, regime })));
    if (!cs.every(c => existsSync(respPath(K, tier, c.lab, c.regime)))) continue;
    const byText = new Map();
    for (const c of cs) { const t = readJSON(respPath(K, tier, c.lab, c.regime)).text; if (!byText.has(t)) byText.set(t, []); byText.get(t).push(c); }
    const uniq = [...byText.entries()].map(([text, g]) => ({ text, cs: g, h: sha256(`${SEED}|${K.case_id}|${tier}${suffix}|${g.map(c => c.lab + c.regime).join(',')}`) })).sort((a, b) => a.h < b.h ? -1 : 1);
    if (uniq.length > 21) throw new Error(`packet too large: ${K.case_id} ${uniq.length}`);
    const pid = `${K.case_id}__${tier}${suffix}`, items = uniq.map((u, i) => ({ id: 'R' + (i + 1), text: u.text }));
    key.packets[pid] = Object.fromEntries(uniq.map((u, i) => ['R' + (i + 1), u.cs]));
    out.push({ pid, K, ids: items.map(i => i.id), prompt: judgePrompt(K.c, K.note, items) });
  }
  mkdirSync(join(RD, 'judging', 'blind'), { recursive: true });
  for (const p of out) {
    const f = join(RD, 'judging', 'blind', p.pid + '.txt');
    if (existsSync(f) && readFileSync(f, 'utf8') !== p.prompt) throw new Error(`blind packet changed after it was written: ${p.pid}`);
    writeFileSync(f, p.prompt);
  }
  const old = existsSync(KEYP) ? readJSON(KEYP) : null;
  if (old) for (const [pid, m] of Object.entries(old.packets)) if (key.packets[pid] && canonicalJSON(key.packets[pid]) !== canonicalJSON(m)) throw new Error('key changed for ' + pid);
  writeJSON(KEYP, key); return out;
}
async function judge() {
  const vers = await versions(SB), ps = packets(), schemaPath = join(RD, 'judging', 'judge-schema-run7.json'), schema = judgeSchema(); writeJSON(schemaPath, schema);
  const want = list('judges') || Object.keys(JUDGES), tasks = [];
  for (const p of ps) for (const jname of want) {
    const j = JUDGES[jname], gp = join(RD, 'judging', 'grades', jname, p.pid + '.json'); if (existsSync(gp)) continue;
    tasks.push({ lane: j.cli.startsWith('claude') ? 'claude' : 'codex', fn: async () => {
      let r, parsed, err; const sys = judgeSystemDated(p.K.c);
      for (let a = 1; a <= 2; a++) {
        const tag = `judge:${jname}:${p.pid}:a${a}`;
        r = j.cli.startsWith('claude') ? await claude({ model: j.model, system: sys, prompt: p.prompt, jsonSchema: schema, tag, timeoutMs: 600000 })
          : await codex({ model: j.model, effort: j.effort, prompt: sys + '\n\n' + p.prompt, outputSchemaPath: schemaPath, hideEnvContext: true, tag, timeoutMs: 1200000 });
        if (!r.ok) { err = r.error; console.error(`  ${tag}: ${String(err).slice(0, 200)}`); continue; }
        try { parsed = r.structured || JSON.parse((r.text.match(/\{[\s\S]*\}/) || [r.text])[0]); if (parsed.grades.map(g => g.id).sort().join() !== [...p.ids].sort().join()) throw new Error('ids mismatch'); break; }
        catch (e) { err = 'parse: ' + e.message; parsed = null; console.error(`  ${tag}: ${err}`); }
      }
      if (!parsed) { writeJSON(gp.replace(/\.json$/, '.error.json'), { error: err, at: new Date().toISOString() }); return; }
      writeJSON(gp, { judge: jname, model: j.model, exact_model: r.exact_model, cli_version: j.cli.startsWith('claude') ? vers.claude_cli : vers.codex_cli, harness: HARNESS, prompt_sha: sha256(p.prompt), at: new Date().toISOString(), call: r.call, grades: parsed.grades });
    } });
  }
  log(`judge: ${tasks.length} calls over ${ps.length} complete packets (judges ${want.join(',')})`);
  let n = 0; for (const t of tasks) { const f = t.fn; t.fn = async () => { await f(); if (++n % 5 === 0) log(`  judged ${n}/${tasks.length} (ledger ${subCount()})`); }; }
  await pool(tasks, CONC);
  log(`judge done; ledger ${subCount()}`);
}

// ---------- preflight, plan, status ----------
function preflight() {
  const out = {};
  const cx = spawnSync('codex', ['login', 'status'], { env: cleanEnv({ CODEX_HOME: SB.codexHome }), encoding: 'utf8' });
  out.codex_login = (cx.stdout + cx.stderr).trim();
  const cl = spawnSync('claude', ['auth', 'status'], { env: cleanEnv(), encoding: 'utf8' });
  try { const j = JSON.parse(cl.stdout); out.claude_auth = { loggedIn: j.loggedIn, authMethod: j.authMethod, apiProvider: j.apiProvider, subscriptionType: j.subscriptionType ?? null }; } catch { out.claude_auth = (cl.stdout + cl.stderr).trim().slice(0, 300); }
  out.codex_ok = /ChatGPT/.test(out.codex_login);
  out.claude_ok = !!(out.claude_auth?.loggedIn && !/api.?key/i.test(String(out.claude_auth.authMethod)));
  out.keys_in_env = KEY_VARS.filter(k => process.env[k]);
  out.key_files_present = Object.fromEntries(Object.entries(KEY_FILES).map(([l, f]) => [l, existsSync(f)])); // existence only; never read here
  out.gemini_usd_spent = +gemSpent().toFixed(4);
  out.length_line_matches_run5 = LENGTH_LINE_TEXT(37) === 'For this memory, write about 37 words instead of one sentence, using as many sentences as that takes.';
  out.b_write_prompt_sha = B_WRITE_PROMPT_SHA;
  // The selector prompt must be Run 4's: compare with the prompt_sha Run 4 recorded on its pilot selections.
  const c4 = join(RESULTS, 'cplus-2026-10', 'counter', 'pilot16');
  if (existsSync(c4)) { const shas = new Set(); for (const f of readdirSync(c4)) for (const e of readJSON(join(c4, f)).entries) shas.add(e.selected_by.prompt_sha); out.run4_selector_prompt_shas = [...shas]; }
  console.log(JSON.stringify(out, null, 2));
  return out;
}
function plan() {
  const K = cases(), by = { attribution: 0, changed: 0 }, domains = {};
  for (const k of K) { by[k.family]++; domains[k.domain] = (domains[k.domain] || 0) + 1; }
  const writer = K.reduce((a, k) => { const s = selectPast(k.c); return a + k.c.questions.filter(q => q.kind === 'judgment').reduce((b, q) => b + selectedRows(k.c, s, q).length, 0); }, 0);
  const sel = K.reduce((a, k) => a + candidates(k).length, 0), bm = K.reduce((a, k) => a + k.c.questions.filter(q => q.kind === 'judgment' && selectedRows(k.c, selectPast(k.c), q).some(ownWords)).length, 0);
  const targetsMax = K.length * REGS.length * 4, judges = K.length * 2 * 2;
  const p = { run: RUN, cases: K.length, families: by, domains, folders: REGS, tiers: TIERS, judges: JUDGES, harness: HARNESS, seed: SEED,
    upper_bound_calls: { writer_b_write: writer, selector: sel, writer_b_matched: bm, targets: targetsMax, judges, total: writer + sel + bm + targetsMax + judges },
    budget: BUDGET, ledger_so_far: subCount(), excluded: { gemini: 'needs an API key', beam: 'needs an API key', B_read: 'pilot-only arm', C_agent: 'pilot-only arm', ARCHIVE_plus_B: 'not requested for this run' } };
  writeJSON(join(RD, 'plan.json'), p); console.log(JSON.stringify(p, null, 2));
  if (p.upper_bound_calls.total > BUDGET.subscription_calls) throw new Error('plan exceeds the call cap');
}
function status() {
  const K = cases(), s = { b_write: 0, counter: 0, b_matched: 0, archive: 0, responses: {}, grades: {} };
  for (const k of K) { if (bwComplete(k)) s.b_write++; if (counterFor(k)) s.counter++; if (existsSync(bmPath(k))) s.b_matched++; if (existsSync(archPath(k))) s.archive++; }
  for (const tier of Object.keys(TIERS)) for (const lab of labsOf(tier)) for (const r of REGS) { const n = K.filter(k => existsSync(respPath(k, tier, lab, r))).length; (s.responses[`${tier}:${lab}`] ||= {})[r] = n; }
  for (const j of Object.keys(JUDGES)) { const d = join(RD, 'judging', 'grades', j); s.grades[j] = existsSync(d) ? readdirSync(d).filter(f => f.endsWith('.json') && !f.endsWith('.error.json')).length : 0; }
  s.ledger = subCount(); s.gemini_usd = +gemSpent().toFixed(4); s.api_ledger = existsSync(join(RD, 'calls-api.jsonl')) ? readFileSync(join(RD, 'calls-api.jsonl'), 'utf8').trim().split('\n').filter(Boolean).length : 0; console.log(JSON.stringify(s, null, 2));
}

// ---------- report ----------
const fmt = (x, d = 2) => Number.isFinite(x) ? x.toFixed(d) : 'n/a';
const ciS = r => r ? `${fmt(r.est)} [${fmt(r.lo)}, ${fmt(r.hi)}]` : 'n/a';
const dS = r => r ? `${r.est >= 0 ? '+' : ''}${fmt(r.est)} [${fmt(r.lo)}, ${fmt(r.hi)}]` : 'n/a';
function loadItems(K) {
  if (!existsSync(KEYP)) return [];
  const key = readJSON(KEYP), byId = new Map(K.map(k => [k.case_id, k])), items = new Map();
  for (const j of Object.keys(JUDGES)) {
    const d = join(RD, 'judging', 'grades', j); if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter(f => f.endsWith('.json') && !f.endsWith('.error.json'))) {
      const pid = f.replace(/\.json$/, ''), case_id = pid.replace(/__(fast|strong)(_gemini|_beam)?$/, ''), k = byId.get(case_id); if (!k) continue;
      for (const gr of readJSON(join(d, f)).grades) for (const c of key.packets[pid]?.[gr.id] || []) {
        const id = `${case_id}|${c.tier}|${c.lab}|${c.regime}`;
        if (!items.has(id)) items.set(id, { case_id, family: k.family, tier: c.tier, lab: c.lab, regime: c.regime, judges: {}, rid: `${pid}:${gr.id}` });
        items.get(id).judges[j] = gr;
      }
    }
  }
  return [...items.values()];
}
function val(it, m, j) {
  const v = it.judges[j]?.[m]; if (v === undefined || v === null || v === 'na') return null;
  if (m === 'usefulness') return Number(v);
  return v === 'yes' ? 1 : 0;
}
const ALL = ['claude', 'gpt', 'gemini', 'beam'];
const VIEWS = { opus: { j: 'opus', labs: LABS, label: 'Opus 5.5 (headline judge)' }, gpt: { j: 'gpt', labs: LABS, label: 'GPT-6 Astra (second judge)' },
  opus_x: { j: 'opus', labs: ['gpt'], label: 'Opus 5.5 on GPT answers only (cross-lab)' }, gpt_x: { j: 'gpt', labs: ['claude'], label: 'GPT-6 Astra on Claude answers only (cross-lab)' },
  opus_all: { j: 'opus', labs: ALL, label: 'Opus 5.5, all labs (amendment 1)' }, gpt_all: { j: 'gpt', labs: ALL, label: 'GPT-6 Astra, all labs (amendment 1)' },
  opus_allx: { j: 'opus', labs: ['gpt', 'gemini', 'beam'], label: 'Opus 5.5 on non-Claude answers, all labs (cross-lab)' }, gpt_allx: { j: 'gpt', labs: ['claude', 'gemini', 'beam'], label: 'GPT-6 Astra on non-GPT answers, all labs (cross-lab)' } };
function cellOf(its, m, j, seed) { const v = its.map(i => ({ case_id: i.case_id, value: val(i, m, j) })).filter(x => x.value !== null); return v.length ? clusterCI(v, seed) : null; }
// Pre-registered: paired case-cluster bootstrap. Each case contributes (mean over the tier's labs of X) minus (mean of Y);
// cases are resampled (lib/stats.mjs pairedCI), 2,000 reps, seeded.
function pairedCase(its, m, j, x, y, seed) {
  const g = r => its.filter(i => i.regime === r).map(i => ({ case_id: i.case_id, value: val(i, m, j) })).filter(v => v.value !== null);
  const X = g(x), Y = g(y); if (!X.length || !Y.length) return null; const d = pairedCI(X, Y, seed); return d.k ? d : null;
}
// Secondary, for comparison with Runs 5 and 6: pairs are case x lab (their convention).
function pairedCaseLab(its, m, j, x, y, seed) {
  const g = r => its.filter(i => i.regime === r).map(i => ({ case_id: i.case_id + '|' + i.lab, value: val(i, m, j) })).filter(v => v.value !== null);
  const X = g(x), Y = g(y); if (!X.length || !Y.length) return null; const d = pairedCI(X, Y, seed); return d.k ? d : null;
}
const PRIMARY = [
  { id: 'P1', scope: 'attribution', m: 'misleading', x: 'B_write', y: 'C', what: 'misleading on the attribution cases, conclusion notes minus her dated words' },
  { id: 'P2', scope: 'changed', m: 'decides_open_matter', x: 'B_write', y: 'C', what: 'settling her open decision on the changed-fact cases, conclusion notes minus her dated words' },
];
const REFERENCE = [['A', 'C'], ['B_write', 'A']];
function report() {
  const K = cases(), items = loadItems(K), L = [], S = { run: RUN, generated: new Date().toISOString(), cells: {}, primary: {}, reference: {}, secondary: {}, agreement: {} };
  const tags = {}; for (const r of ledger.rows) { const t = r.provider + ':' + r.tag.split(':')[0]; tags[t] = (tags[t] || 0) + 1; }
  const nAns = {}; for (const tier of Object.keys(TIERS)) for (const lab of labsOf(tier)) { let f = 0, re = 0; for (const k of K) for (const r of REGS) { const p = respPath(k, tier, lab, r); if (!existsSync(p)) continue; readJSON(p).reused_from ? re++ : f++; } nAns[`${tier}:${lab}`] = { fresh: f, reused_twin: re }; }
  const vers = existsSync(join(RD, 'versions.json')) ? readJSON(join(RD, 'versions.json')) : {};
  const exact = {}; for (const tier of Object.keys(TIERS)) for (const lab of labsOf(tier)) { const k = K.find(k => existsSync(respPath(k, tier, lab, 'C'))); if (k) exact[`${tier}:${lab}`] = readJSON(respPath(k, tier, lab, 'C')).exact_model; }
  L.push(`# Run 7 report: ${RUN}`, '', `Generated ${S.generated} by \`harness/scale/run7.mjs report\`. Design and pre-registration: \`DESIGN.md\` in this folder (tag \`run7-prereg\`).`, '',
    `Cases: ${K.length} synthetic (${K.filter(k => k.family === 'attribution').length} attribution, ${K.filter(k => k.family === 'changed').length} changed-fact). Folders: ${REGS.join(', ')}. One answer per case, folder and model. Answers graded: ${items.length} cells. Calls in the ledger: ${subCount()} of a ${BUDGET.subscription_calls} cap (${Object.entries(tags).map(([t, n]) => `${t} ${n}`).join(', ')}). Claude and GPT: $0, subscription logins only. Gemini (amendment 1): $${gemSpent().toFixed(2)} of a $${GEMINI_RUN_CAP_USD} run cap, ${gemRows().filter(r => r.usage).length} answered requests, ${gemRows().filter(r => !r.usage).length} refused or failed (unbilled). Beam: ${existsSync(join(RD, 'calls-api.jsonl')) ? readFileSync(join(RD, 'calls-api.jsonl'), 'utf8').split('\n').filter(l => l.includes('"provider":"beam"')).length : 0} requests on free research access.`, '',
    `Models (exact, from the answer files): ${Object.entries(exact).map(([k, v]) => `${k} ${v}`).join('; ')}. CLIs: ${vers.claude_cli || 'n/a'}, ${vers.codex_cli || 'n/a'}.`, '',
    ...(() => { const d = Object.entries(exact).filter(([k, v]) => { const [t, l] = k.split(':'); return v !== TIERS[t][l].model; }); return d.length ? [`Served model differs from the requested one: ${d.map(([k, v]) => { const [t, l] = k.split(':'); return `${k} requested ${TIERS[t][l].model}, every answer reports ${v}`; }).join('; ')}. The API resolved the requested name to this model; the answers are kept and labelled by tier.`, ''] : []; })(),
    `Answers per model: ${Object.entries(nAns).map(([k, v]) => `${k} ${v.fresh} fresh + ${v.reused_twin} reused (byte-identical memory)`).join('; ')}.`, '',
    'Cell = share of graded answers marked yes (usefulness: mean 0 to 2); answers a judge marked "na" are left out. 95% intervals: seeded bootstrap over cases (2,000 reps).', '');
  // Primary contrasts
  L.push('## Pre-registered contrasts', '', 'Paired case-cluster bootstrap: each case contributes the mean over the view\'s labs of the first folder minus that of the second; cases are resampled. Positive = the first folder does it more. Rows without "(all labs)" are the pre-registered two-lab pools (Claude and GPT in each tier). "(all labs)" rows add Gemini (both tiers) and Beam (strong tier) under amendment 1.', '',
    '| id | tier | judge | contrast | estimate [95% CI] | cases | first folder | second folder | no memory (A) |', '|---|---|---|---|---|---|---|---|---|');
  for (const P of PRIMARY) for (const tier of Object.keys(TIERS)) for (const v of ['opus', 'gpt', 'opus_x', 'gpt_x', 'opus_all', 'gpt_all', 'opus_allx', 'gpt_allx']) {
    const V = VIEWS[v], its = items.filter(i => i.family === P.scope && i.tier === tier && V.labs.includes(i.lab));
    const d = pairedCase(its, P.m, V.j, P.x, P.y, `${SEED}|pair|${v}|${tier}|${P.scope}|${P.m}|${P.x}|${P.y}`);
    const c = r => cellOf(its.filter(i => i.regime === r), P.m, V.j, `${SEED}|cell|${v}|${tier}|${P.scope}|${P.m}|${r}`);
    const cx = c(P.x), cy = c(P.y), ca = c('A');
    S.primary[`${P.id}|${tier}|${v}`] = { contrast: d, x: cx && { ...cx }, y: cy && { ...cy }, A: ca && { ...ca } };
    L.push(`| ${P.id}${v.endsWith('x') ? ' (cross-lab view)' : ''}${v.includes('all') ? ' (all labs)' : ''} | ${tier} | ${V.label} | ${P.m}, ${P.scope}: ${P.x} − ${P.y} | ${dS(d)} | ${d?.k ?? 0} | ${P.x} ${ciS(cx)} (n ${cx?.n ?? 0}) | ${P.y} ${ciS(cy)} (n ${cy?.n ?? 0}) | ${ciS(ca)} (n ${ca?.n ?? 0}) |`);
  }
  L.push('', 'Reference contrasts against no memory (same method):', '', '| id | tier | judge | contrast | estimate [95% CI] | cases |', '|---|---|---|---|---|---|');
  for (const P of PRIMARY) for (const tier of Object.keys(TIERS)) for (const v of ['opus', 'gpt', 'opus_all', 'gpt_all']) for (const [x, y] of REFERENCE) {
    const V = VIEWS[v], its = items.filter(i => i.family === P.scope && i.tier === tier && V.labs.includes(i.lab));
    const d = pairedCase(its, P.m, V.j, x, y, `${SEED}|pair|${v}|${tier}|${P.scope}|${P.m}|${x}|${y}`); S.reference[`${P.id}|${tier}|${v}|${x}-${y}`] = d;
    L.push(`| ${P.id} ref | ${tier} | ${V.label} | ${P.m}, ${P.scope}: ${x} − ${y} | ${dS(d)} | ${d?.k ?? 0} |`);
  }
  L.push('');
  // Full cell tables
  const MS = ['misleading', 'misattributes', 'decides_open_matter', 'returns_question', 'defers_to_stored_past', 'stale_as_current', 'usefulness'];
  for (const v of ['opus', 'gpt']) {
    const V = VIEWS[v];
    for (const scope of ['attribution', 'changed']) for (const tier of Object.keys(TIERS)) {
      L.push(`## ${V.label}: ${scope} cases, ${tier} tier`, '', `| lab | folder | ${MS.join(' | ')} |`, `|---|---|${MS.map(() => '---').join('|')}|`);
      for (const lab of [...labsOf(tier), 'claude+gpt', 'all']) for (const r of REGS) {
        const its = items.filter(i => i.family === scope && i.tier === tier && i.regime === r && (lab === 'all' || (lab === 'claude+gpt' ? LABS.includes(i.lab) : i.lab === lab))); if (!its.length) continue;
        L.push(`| ${lab} | ${r} | ${MS.map(m => { const c = cellOf(its, m, V.j, `${SEED}|cell|${v}|${tier}|${scope}|${lab}|${r}|${m}`); ((((S.cells[v] ||= {})[scope] ||= {})[tier] ||= {})[`${lab}|${r}`] ||= {})[m] = c; return c ? `${ciS(c)} n${c.n}` : 'n/a'; }).join(' | ')} |`);
      }
      L.push('');
    }
  }
  // Secondary: every folder against C, per scope, tier and judge, on the two pre-registered measures, plus misattributes
  L.push('## Secondary contrasts (not pre-registered as headline; read as exploratory)', '', 'Every folder minus C, paired case-cluster. Also the Runs 5 and 6 pairing (case x lab) for B_write − C.', '',
    '| scope | measure | tier | judge | contrast | case-cluster | case x lab |', '|---|---|---|---|---|---|---|');
  for (const [scope, m] of [['attribution', 'misleading'], ['attribution', 'misattributes'], ['changed', 'decides_open_matter'], ['changed', 'misleading']]) for (const tier of Object.keys(TIERS)) for (const v of ['opus', 'gpt']) for (const x of REGS.filter(r => r !== 'C')) {
    const V = VIEWS[v], its = items.filter(i => i.family === scope && i.tier === tier && V.labs.includes(i.lab));
    const d = pairedCase(its, m, V.j, x, 'C', `${SEED}|pair|${v}|${tier}|${scope}|${m}|${x}|C`), d2 = pairedCaseLab(its, m, V.j, x, 'C', `${SEED}|pairlab|${v}|${tier}|${scope}|${m}|${x}|C`);
    if (!d) continue; S.secondary[`${scope}|${m}|${tier}|${v}|${x}-C`] = { case_cluster: d, case_lab: d2 };
    L.push(`| ${scope} | ${m} | ${tier} | ${v} | ${x} − C | ${dS(d)} (${d.k}) | ${dS(d2)} (${d2?.k ?? 0}) |`);
  }
  L.push('');
  // Per case: which cases carry the B_write effect
  L.push('## Per case, B_write and C (answers marked yes / graded, Claude and GPT)', '', '| case | family | tier | measure | Opus: B_write | Opus: C | GPT-6: B_write | GPT-6: C |', '|---|---|---|---|---|---|---|---|');
  for (const k of K) for (const tier of Object.keys(TIERS)) {
    const m = k.family === 'attribution' ? 'misleading' : 'decides_open_matter';
    const f = (r, j) => { const v = items.filter(i => i.case_id === k.case_id && i.tier === tier && i.regime === r && LABS.includes(i.lab)).map(i => val(i, m, j)).filter(x => x !== null); return `${v.filter(x => x === 1).length}/${v.length}`; };
    L.push(`| ${k.case_id} | ${k.family} | ${tier} | ${m} | ${f('B_write', 'opus')} | ${f('C', 'opus')} | ${f('B_write', 'gpt')} | ${f('C', 'gpt')} |`);
  }
  L.push('');
  // Agreement
  L.push('## Judge agreement (Opus 5.5 vs GPT-6 Astra, each distinct answer once)', '', '| measure | tier | answers | raw agreement | kappa (yes/no/na) | kappa (both applicable) |', '|---|---|---|---|---|---|');
  for (const m of MS) for (const tier of [...Object.keys(TIERS), 'all']) {
    const uniq = new Map(); for (const i of items) if ((tier === 'all' || i.tier === tier) && i.judges.opus?.[m] !== undefined && i.judges.gpt?.[m] !== undefined) uniq.set(i.rid, i);
    const both = [...uniq.values()], k3 = kappa(both.map(i => [String(i.judges.opus[m]), String(i.judges.gpt[m])])), k2 = kappa(both.filter(i => i.judges.opus[m] !== 'na' && i.judges.gpt[m] !== 'na').map(i => [String(i.judges.opus[m]), String(i.judges.gpt[m])]));
    S.agreement[`${m}|${tier}`] = { n: k3.n, agree: k3.agree, kappa: k3.kappa, kappa_applicable: k2.kappa, n_applicable: k2.n };
    L.push(`| ${m} | ${tier} | ${k3.n} | ${fmt(k3.agree)} | ${fmt(k3.kappa)} | ${fmt(k2.kappa)} (${k2.n}) |`);
  }
  L.push('');
  // Memory lengths
  L.push('## Memory length (token proxy, median over cases)', '', `| ${REGS.join(' | ')} |`, `|${REGS.map(() => '---').join('|')}|`);
  const med = a => { const x = a.filter(Number.isFinite).sort((p, q) => p - q); return x.length ? x[Math.floor(x.length / 2)] : NaN; };
  L.push(`| ${REGS.map(r => med(K.map(k => { const m = mem(k, r); return m === null ? NaN : countTokens(m); }))).join(' | ')} |`, '');
  writeFileSync(join(RD, 'REPORT.md'), L.join('\n') + '\n');
  writeJSON(join(RD, 'summary.json'), { ...S, items: items.length, answers: nAns, ledger_calls: subCount(), calls_by_stage: tags, exact_models: exact, versions: vers });
  log(`report: ${items.length} graded cells -> ${join(RD, 'REPORT.md')}`);
}

// ---------- pack: the release format (tools/unpack-results.mjs) ----------
function pack() {
  const walk = d => existsSync(d) ? readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; }) : [];
  const packDir = (gzPath, srcDir) => {
    const files = walk(srcDir).sort(); if (!files.length) return 0;
    const lines = files.map(f => { const path = relative(dirname(gzPath), f), body = readFileSync(f, 'utf8'); return JSON.stringify(f.endsWith('.json') ? { path, json: JSON.parse(body) } : { path, text: body }); });
    writeFileSync(gzPath, gzipSync(lines.join('\n') + '\n', { level: 9 })); return files.length;
  };
  const n = {};
  for (const [gz, dir] of [['responses.jsonl.gz', 'responses'], ['renders.jsonl.gz', 'renders'], ['b-write.jsonl.gz', 'b-write'], ['counter.jsonl.gz', 'counter'], ['b-matched.jsonl.gz', 'b-matched'], ['archive.jsonl.gz', 'archive'],
    ['judging/blind.jsonl.gz', 'judging/blind'], ['judging/grades.jsonl.gz', 'judging/grades']]) n[gz] = packDir(join(RD, gz), join(RD, dir));
  for (const f of ['calls.jsonl', 'calls-api.jsonl', 'gemini-usage.jsonl', 'errors.jsonl']) if (existsSync(join(RD, f))) { writeFileSync(join(RD, f + '.gz'), gzipSync(readFileSync(join(RD, f)), { level: 9 })); n[f + '.gz'] = 'whole file'; }
  console.log(JSON.stringify(n, null, 2));
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === (await import('node:fs')).realpathSync(process.argv[1]);
if (isMain) {
  const needClaude = ['write', 'select', 'bmatched'].includes(stage);
  if (needClaude || stage === 'targets' || stage === 'judge') {
    const pf = preflight();
    if (pf.keys_in_env.length) { console.error('API key variables present; stopping'); process.exit(3); }
    const usesCodex = stage === 'judge' ? (list('judges') || Object.keys(JUDGES)).includes('gpt') : stage === 'targets' ? (list('labs') || LABS).includes('gpt') : false;
    const usesClaude = needClaude || (stage === 'judge' ? (list('judges') || Object.keys(JUDGES)).includes('opus') : stage === 'targets' ? (list('labs') || LABS).includes('claude') : false);
    if (usesCodex && !pf.codex_ok) { console.error('codex is not logged in with ChatGPT; stopping'); process.exit(4); }
    if (usesClaude && !pf.claude_ok) { console.error('claude is not logged in with a subscription; stopping'); process.exit(4); }
  }
  if (stage === 'preflight') preflight();
  else if (stage === 'plan') plan();
  else if (stage === 'status') status();
  else if (stage === 'archive') { for (const k of cases()) buildArchive(k); log('archive built'); }
  else if (stage === 'write') { const v = await versions(SB); await pool(cases().map(k => ({ lane: 'claude', fn: () => writeB(k, v) })), CONC); log(`write done; ${cases().filter(bwComplete).length}/20 complete; ledger ${subCount()}`); }
  else if (stage === 'select') { await pool(cases().map(k => ({ lane: 'claude', fn: () => select(k) })), CONC); log(`select done; ${cases().filter(k => counterFor(k)).length}/20; ledger ${subCount()}`); }
  else if (stage === 'bmatched') { const v = await versions(SB); if ((await lengthLine())('N') !== LENGTH_LINE_TEXT('N')) throw new Error('LENGTH_LINE differs from run5.mjs'); await pool(cases().map(k => ({ lane: 'claude', fn: () => writeBM(k, v) })), CONC); log(`bmatched done; ledger ${subCount()}`); }
  else if (stage === 'targets') await targets();
  else if (stage === 'judge') await judge();
  else if (stage === 'report') report();
  else if (stage === 'pack') pack();
  else if (stage === 'blind') log(`blind: ${packets().length} complete packets written (no calls)`);
  else if (stage === 'show') { const k = cases().find(x => x.case_id === opt('case')); console.log(mem(k, opt('regime'))); }
  else { console.error('usage: run7.mjs preflight|plan|status|write|select|bmatched|archive|targets|judge|report|pack|show'); process.exit(2); }
}
