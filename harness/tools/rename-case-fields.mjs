#!/usr/bin/env node
// Copies case files from one directory to another, renaming enum values and case ids. Use it to bring
// case files written with older field values into the schema lib/render-past.mjs expects
// (speaker: user | user_pasted | agent | other_person | source; speech_act_by: rule | hand | classifier).
//   node harness/tools/rename-case-fields.mjs <in-dir> <out-dir> [--speaker OLD=NEW]... [--classifier OLD=NEW] [--case-id OLD=NEW]...
// Renaming changes each case's fixture sha (sha256 of the canonical case JSON) and the B_read writer prompt
// hash, but not any rendered memory text (labels come from user_label). No network, no model calls.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const [inDir, outDir, ...rest] = process.argv.slice(2);
if (!inDir || !outDir) { console.error('usage: rename-case-fields.mjs <in-dir> <out-dir> [--speaker OLD=NEW] [--classifier OLD=NEW] [--case-id OLD=NEW]'); process.exit(2); }
const maps = { speaker: {}, classifier: {}, 'case-id': {} };
for (let i = 0; i < rest.length; i += 2) { const k = rest[i].replace(/^--/, ''), [a, b] = String(rest[i + 1]).split('='); if (!maps[k] || !a || !b) { console.error('bad option ' + rest[i]); process.exit(2); } maps[k][a] = b; }
const sp = v => maps.speaker[v] ?? v, cl = v => maps.classifier[v] ?? v, id = v => maps['case-id'][v] ?? v;
mkdirSync(outDir, { recursive: true }); let n = 0;
for (const f of readdirSync(inDir).filter(f => f.endsWith('.json'))) {
  const c = JSON.parse(readFileSync(join(inDir, f), 'utf8'));
  if (Array.isArray(c.testimony)) for (const r of c.testimony) {
    r.speaker = sp(r.speaker); r.speech_act_by = cl(r.speech_act_by);
    if (r.verification?.claimed_speaker) r.verification.claimed_speaker = sp(r.verification.claimed_speaker);
  }
  if (typeof c.case_id === 'string') c.case_id = id(c.case_id);
  const stem = f.replace(/\.json$/, '');
  writeFileSync(join(outDir, id(stem) + '.json'), JSON.stringify(c, null, 2) + '\n'); n++;
}
console.log(`${n} files -> ${outDir}`);
