// Gemini and Beam calls where the calling process never holds the key (added 2026-12-01, strong-baseline run).
// A child /bin/sh sources the key file and execs the existing one-request child (gemini-call.mjs / beam-call.mjs).
// Only the key file's PATH passes through this process; the key itself lives only in that child's environment,
// and the children already keep it out of stdout and stderr. Same request bodies as callGemini / callBeam in cli.mjs.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cleanEnv, sha256 } from './cli.mjs';

function runKeyed(keyFile, child, input, { cwd, timeoutMs }) {
  if (!existsSync(keyFile)) throw new Error('key file missing: ' + keyFile);
  return new Promise(resolve => {
    const p = spawn('/bin/sh', ['-c', 'set -a; . "$KEYFILE"; set +a; unset KEYFILE; exec "$NODE_BIN" "$CHILD"'],
      { env: cleanEnv({ KEYFILE: keyFile, NODE_BIN: process.execPath, CHILD: new URL(child, import.meta.url).pathname }), cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '', killed = false;
    const t = setTimeout(() => { killed = true; p.kill('SIGKILL'); }, timeoutMs);
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    p.on('close', code => { clearTimeout(t); resolve({ code, out, err, killed }); });
    p.stdin.end(JSON.stringify(input));
  });
}

export async function callGeminiKeyFile({ ledger, sb, model, system, prompt, tag, keyFile, timeoutMs = 600000 }) {
  const entry = ledger.reserve({ provider: 'gemini', model, tag, prompt_sha: sha256(system + '\0' + prompt) });
  const r = await runKeyed(keyFile, './gemini-call.mjs', { model, system, prompt }, { cwd: sb.empty, timeoutMs });
  if (r.code !== 0) return { ok: false, error: 'gemini: ' + (r.killed ? 'killed (timeout)' : String(r.err).slice(0, 600)), call: entry.n };
  const d = JSON.parse(r.out);
  return { ok: true, text: d.text, exact_model: d.model_version || model, usage: d.usage, finish_reason: d.finish_reason, call: entry.n };
}

export async function callBeamKeyFile({ ledger, sb, model, system, prompt, tag, keyFile, maxTokens = 8000, timeoutMs = 660000 }) {
  const entry = ledger.reserve({ provider: 'beam', model, tag, prompt_sha: sha256(system + '\0' + prompt) });
  const r = await runKeyed(keyFile, './beam-call.mjs', { model, system, prompt, max_tokens: maxTokens, timeout_ms: timeoutMs - 30000 }, { cwd: sb.empty, timeoutMs });
  if (r.code !== 0) return { ok: false, retryable: r.code === 3 || r.killed, error: 'beam: ' + (r.killed ? 'killed (timeout)' : String(r.err).slice(0, 600)), call: entry.n };
  const d = JSON.parse(r.out);
  return { ok: true, text: d.text, reasoning: d.reasoning, exact_model: d.model || model, usage: d.usage, finish_reason: d.finish_reason, response_id: d.id, call: entry.n };
}
