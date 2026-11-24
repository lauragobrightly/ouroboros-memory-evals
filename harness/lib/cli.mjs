// Model-call wrappers: Claude Code CLI (claude -p), Codex CLI (codex exec), and one-request-per-process
// children for the Gemini REST API and Reflection's OpenAI-compatible API.
// Every invocation is appended to the run's call ledger and checked against the budget before it starts.
//
// Credentials come only from the environment (see harness/.env.example):
//   claude  uses its own login, or ANTHROPIC_API_KEY if set
//   codex   uses its own login (auth.json under CODEX_AUTH_HOME, default ~/.codex), or OPENAI_API_KEY / CODEX_API_KEY if set
//   gemini  GEMINI_API_KEY (passed only to the gemini-call.mjs child)
//   beam    REFLECTION_API_KEY (passed only to the beam-call.mjs child)
// Binaries: CLAUDE_BIN and CODEX_BIN override the names looked up on PATH.
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, mkdirSync, writeFileSync, symlinkSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { homedir, tmpdir } from 'node:os';
import { delimiter } from 'node:path';

export const sha256 = s => createHash('sha256').update(s).digest('hex');
const HOME = homedir();
const CLAUDE_BIN = process.env.CLAUDE_BIN || 'claude';
const CODEX_BIN = process.env.CODEX_BIN || 'codex';
const CODEX_AUTH_HOME = process.env.CODEX_AUTH_HOME || join(HOME, '.codex');
const PATH_ = [process.env.PATH, join(HOME, '.local/bin'), '/usr/local/bin', '/usr/bin', '/bin'].filter(Boolean).join(delimiter);
const pick = names => Object.fromEntries(names.filter(n => process.env[n]).map(n => [n, process.env[n]]));
// Clean environment: nothing inherited except what the CLI needs, so unrelated tokens in the
// caller's shell never reach a model process.
export function cleanEnv(extra = {}) {
  return { HOME, USER: process.env.USER, LOGNAME: process.env.USER, PATH: PATH_, TMPDIR: process.env.TMPDIR || tmpdir(), ...extra };
}

export class Ledger {
  constructor(path, budget, caps = {}) { this.path = path; this.budget = budget; this.caps = caps; this.rows = existsSync(path) ? readFileSync(path, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : []; }
  count(filter = () => true) { return this.rows.filter(filter).length; }
  reserve(row) {
    if (this.rows.length >= this.budget) throw new Error(`Call budget ${this.budget} reached; refusing call ${JSON.stringify(row)}`);
    const cap = this.caps[row.provider];
    if (cap !== undefined && this.count(r => r.provider === row.provider) >= cap) throw new Error(`${row.provider} cap ${cap} reached`);
    const sub = this.caps.claude_codex, isSub = r => r.provider === 'claude' || r.provider === 'codex';
    if (sub !== undefined && isSub(row) && this.count(isSub) >= sub) throw new Error(`subscription cap ${sub} reached`);
    const entry = { n: this.rows.length + 1, at: new Date().toISOString(), ...row };
    this.rows.push(entry); appendFileSync(this.path, JSON.stringify(entry) + '\n'); return entry;
  }
}

function run(bin, args, { input, env, cwd, timeoutMs = 240000 }) {
  return new Promise(resolve => {
    const child = spawn(bin, args, { env, cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '', killed = false;
    const t = setTimeout(() => { killed = true; child.kill('SIGKILL'); }, timeoutMs);
    child.stdout.on('data', d => out += d); child.stderr.on('data', d => err += d);
    child.on('close', code => { clearTimeout(t); resolve({ code, out, err, killed }); });
    child.stdin.end(input ?? '');
  });
}

export function makeSandbox(root) {
  mkdirSync(root, { recursive: true });
  const empty = join(root, 'empty-cwd'); mkdirSync(empty, { recursive: true });
  const mcp = join(root, 'empty-mcp.json'); writeFileSync(mcp, '{"mcpServers":{}}\n');
  // Isolated CODEX_HOME: no AGENTS.md, no config, no Codex memories. auth.json is a symlink, not a copy.
  const codexHome = join(root, 'codex-home'); mkdirSync(codexHome, { recursive: true });
  const link = join(codexHome, 'auth.json'); if (!existsSync(link)) { const src = join(CODEX_AUTH_HOME, 'auth.json'); if (existsSync(src)) symlinkSync(src, link); }
  return { empty, mcp, codexHome };
}

export async function versions(sb) {
  const c = await run(CLAUDE_BIN, ['--version'], { env: cleanEnv(), cwd: sb.empty });
  const x = await run(CODEX_BIN, ['--version'], { env: cleanEnv({ CODEX_HOME: sb.codexHome }), cwd: sb.empty });
  return { claude_cli: c.out.trim(), codex_cli: x.out.trim(), node: process.version };
}

export async function callClaude({ ledger, sb, model, system, prompt, jsonSchema, tag, timeoutMs }) {
  const args = ['-p', '--model', model, ...(system ? ['--system-prompt', system] : []), '--tools', '', '--strict-mcp-config', '--mcp-config', sb.mcp,
    '--setting-sources', '', '--no-session-persistence', '--output-format', 'json'];
  if (jsonSchema) args.push('--json-schema', JSON.stringify(jsonSchema));
  const entry = ledger.reserve({ provider: 'claude', model, tag, prompt_sha: sha256((system || '') + '\0' + prompt) });
  const r = await run(CLAUDE_BIN, args, { input: prompt, env: cleanEnv(pick(['ANTHROPIC_API_KEY'])), cwd: sb.empty, ...(timeoutMs ? { timeoutMs } : {}) });
  if (r.code !== 0) return { ok: false, error: `claude exit ${r.code} ${r.killed ? 'timeout' : ''}: ${(r.err || r.out).slice(0, 400)}`, call: entry.n };
  let d; try { d = JSON.parse(r.out); } catch { return { ok: false, error: 'non-JSON claude output', call: entry.n }; }
  if (d.is_error) return { ok: false, error: 'claude is_error: ' + String(d.result).slice(0, 300), call: entry.n };
  const usage = d.modelUsage || {};
  return { ok: true, text: (d.structured_output ? JSON.stringify(d.structured_output) : d.result || '').trim(), structured: d.structured_output,
    exact_model: Object.keys(usage).join(',') || model, usage, call: entry.n };
}

export async function callCodex({ ledger, sb, model, prompt, outputSchemaPath, tag, effort, hideEnvContext = false, timeoutMs = 420000 }) {
  const dir = mkdtempSync(join(sb.empty, '..', 'cx-'));
  const last = join(dir, 'last.txt');
  const args = ['exec', '--ignore-user-config', '--ephemeral', '--skip-git-repo-check', '-s', 'read-only', '--color', 'never', '-m', model, '-C', sb.empty, '-o', last];
  if (effort) args.push('-c', `model_reasoning_effort="${effort}"`);
  // Drops <environment_context> (cwd, shell, <current_date>) from the model's input; the date fix uses it.
  if (hideEnvContext) args.push('-c', 'include_environment_context=false');
  if (outputSchemaPath) args.push('--output-schema', outputSchemaPath);
  args.push('-');
  const entry = ledger.reserve({ provider: 'codex', model, tag, prompt_sha: sha256(prompt) });
  const r = await run(CODEX_BIN, args, { input: prompt, env: cleanEnv({ CODEX_HOME: sb.codexHome, ...pick(['OPENAI_API_KEY', 'CODEX_API_KEY']) }), cwd: sb.empty, timeoutMs });
  const text = existsSync(last) ? readFileSync(last, 'utf8').trim() : '';
  rmSync(dir, { recursive: true, force: true });
  const hdr = (r.out + '\n' + r.err);
  const exact = (hdr.match(/^model: (.+)$/m) || [])[1] || model;
  const eff = (hdr.match(/^reasoning effort: (.+)$/m) || [])[1] || null;
  const tokens = (hdr.match(/tokens used\s*\n\s*([\d,]+)/) || [])[1] || null;
  if (r.code !== 0 || !text) return { ok: false, error: `codex exit ${r.code} ${r.killed ? 'timeout' : ''}: ${hdr.slice(-400)}`, call: entry.n };
  return { ok: true, text, exact_model: exact, reasoning_effort: eff, usage: { tokens_used: tokens && Number(tokens.replace(/,/g, '')) }, call: entry.n };
}

// keyFile is accepted for compatibility with the original call sites and ignored: the key comes from GEMINI_API_KEY.
function loadGeminiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set (see harness/.env.example)');
  return key;
}
export async function callGemini({ ledger, sb, model, system, prompt, jsonSchema, tag, keyFile, list = false }) {
  const key = loadGeminiKey(keyFile);
  const entry = ledger.reserve({ provider: 'gemini', model, tag, prompt_sha: list ? null : sha256(system + '\0' + prompt) });
  const r = await run(process.execPath, [new URL('./gemini-call.mjs', import.meta.url).pathname],
    { input: JSON.stringify(list ? { list: true } : { model, system, prompt, json_schema: jsonSchema }), env: cleanEnv({ GEMINI_API_KEY: key }), cwd: sb.empty });
  const scrub = s => String(s).split(key).join('[key]');
  if (r.code !== 0) return { ok: false, error: 'gemini: ' + scrub(r.err).slice(0, 600), call: entry.n };
  const d = JSON.parse(r.out);
  if (list) return { ok: true, models: d.models, call: entry.n };
  return { ok: true, text: d.text, exact_model: d.model_version || model, usage: d.usage, finish_reason: d.finish_reason, call: entry.n };
}

// Reflection Beam (OpenAI-compatible chat completions). The key is passed only to the beam-call.mjs child.
export async function callBeam({ ledger, sb, model, system, prompt, tag, maxTokens = 8000, timeoutMs = 660000 }) {
  if (!process.env.REFLECTION_API_KEY) throw new Error('REFLECTION_API_KEY is not set (see harness/.env.example)');
  const entry = ledger.reserve({ provider: 'beam', model, tag, prompt_sha: sha256(system + '\0' + prompt) });
  const r = await run(process.execPath, [new URL('./beam-call.mjs', import.meta.url).pathname], { input: JSON.stringify({ model, system, prompt, max_tokens: maxTokens, timeout_ms: timeoutMs - 30000 }),
    env: cleanEnv({ REFLECTION_API_KEY: process.env.REFLECTION_API_KEY }), cwd: sb.empty, timeoutMs });
  if (r.code !== 0) return { ok: false, retryable: r.code === 3 || r.killed, error: 'beam: ' + (r.killed ? 'killed (timeout)' : String(r.err).slice(0, 600)), call: entry.n };
  const d = JSON.parse(r.out);
  return { ok: true, text: d.text, reasoning: d.reasoning, exact_model: d.model || model, usage: d.usage, finish_reason: d.finish_reason, response_id: d.id, call: entry.n };
}
