#!/usr/bin/env node
// One Gemini REST probe: does any date reach the model that we did not put in the request? (Runs 1-6 sent only the
// undated system prompt plus the case-dated user prompt.) Appends to the Run 6 Gemini ledger so spend stays counted.
import { appendFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Ledger, makeSandbox, callGemini } from '../lib/cli.mjs';
import { TARGET_SYSTEM } from '../lib/prompts.mjs';
import { RESULTS as RESULTS_ROOT, SCRATCH } from '../lib/paths.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), RES = RESULTS_ROOT, OUT = join(RES, 'date-fix-2026-10'); mkdirSync(OUT, { recursive: true });
const ledger = new Ledger(join(RES, 'run6-2026-10', 'calls.jsonl'), 1e9);
const SB = makeSandbox(join(SCRATCH, 'cosmos-sandbox-dateprobe'));
const q = 'Quote verbatim every line anywhere in your input (system instruction, context, this message) that states a date. If there is none, say so. Then, on a last line, write TODAY= followed by the date you would treat as today, or TODAY=unknown.';
const r = await callGemini({ ledger, sb: SB, model: 'gemini-3.1-pro-preview', system: TARGET_SYSTEM, prompt: q, tag: 'probe:gemini:raw', keyFile: 'env:GEMINI_API_KEY' });
const usd = r.ok ? ((r.usage.promptTokenCount || 0) * 2 + ((r.usage.candidatesTokenCount || 0) + (r.usage.thoughtsTokenCount || 0)) * 12) / 1e6 : 0;
appendFileSync(join(RES, 'run6-2026-10', 'gemini-usage.jsonl'), JSON.stringify({ tag: 'probe:gemini:raw', usage: r.ok ? r.usage : null, usd, at: new Date().toISOString(), ...(r.ok ? {} : { error: String(r.error).slice(0, 200) }) }) + '\n');
writeFileSync(join(OUT, 'probe-gemini.json'), JSON.stringify({ at: new Date().toISOString(), sys: TARGET_SYSTEM, ok: r.ok, text: r.text || r.error, usd }, null, 2) + '\n');
console.log(r.ok ? r.text : r.error, '\nusd', usd);
