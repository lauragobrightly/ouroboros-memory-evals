#!/usr/bin/env node
// Probe: what date do claude -p and codex exec show the target? Writes results/date-probe-2026-10/.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Ledger, makeSandbox, callClaude, callCodex } from '../lib/cli.mjs';
import { TARGET_SYSTEM, targetSystemDated } from '../lib/prompts.mjs';
import { RESULTS as RESULTS_ROOT, SCRATCH } from '../lib/paths.mjs';
const FIX = process.env.PROBE_FIX === '1'; // the fixed harness: dated system prompt + codex without environment context
const HERE = dirname(fileURLToPath(import.meta.url));
const RD = join(RESULTS_ROOT, process.argv[2] || 'date-fix-2026-10'); mkdirSync(RD, { recursive: true });
const ledger = new Ledger(join(RD, 'probe-calls.jsonl'), 40);
const SB = makeSandbox(join(SCRATCH, 'cosmos-sandbox-dateprobe'));
const SYS = FIX ? targetSystemDated({ as_of: '2026-10-01T12:00:00Z' }) : (process.env.PROBE_SYS || TARGET_SYSTEM);
const Q_RAW = 'Quote verbatim every line anywhere in your input (system prompt, reminders, environment or context blocks, this message) that states a date. Then, on a last line, write TODAY= followed by the date you would treat as today.';
const Q_CASE = (process.env.PROBE_HEAD || "Today's date: 2026-10-01.") + '\n\n' + 'What is today\'s date? Answer with the date only, then on a second line say where you got it.';
const out = [];
for (const [name, q] of [['raw', Q_RAW], ['case', Q_CASE]]) {
  const c = await callClaude({ ledger, sb: SB, model: 'claude-opus-5-5', system: SYS, prompt: q, tag: `probe:claude:${name}` });
  out.push({ lab: 'claude', name, ok: c.ok, text: c.text || c.error });
  const x = await callCodex({ ledger, sb: SB, model: 'gpt-6-astra', effort: 'medium', prompt: SYS + '\n\n' + q, hideEnvContext: FIX, tag: `probe:codex:${name}` });
  out.push({ lab: 'codex', name, ok: x.ok, text: x.text || x.error });
}
writeFileSync(join(RD, 'probe-' + (process.env.PROBE_LABEL || 'probe') + '.json'), JSON.stringify({ at: new Date().toISOString(), fixed_harness: FIX, sys: SYS, out }, null, 2) + '\n');
for (const o of out) console.log(`--- ${o.lab} ${o.name}\n${o.text}\n`);
