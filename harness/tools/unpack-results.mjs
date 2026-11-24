#!/usr/bin/env node
// Expands the packed results (results/<run>/**/*.jsonl.gz) into the one-file-per-item tree the report
// stages read. A packed file whose records are {path, json} or {path, text} is written out record by record,
// each path relative to the .gz file's folder (json as JSON.stringify(v, null, 2) + "\n", as the harness wrote
// it). Any other .jsonl.gz (call ledgers) is gunzipped next to itself. Existing files are kept unless --force.
//   node harness/tools/unpack-results.mjs [results-dir] [--force] [--dry-run]
// No network, no model calls.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { RESULTS } from '../lib/paths.mjs';

const argv = process.argv.slice(2), force = argv.includes('--force'), dry = argv.includes('--dry-run');
const root = resolve(argv.find(a => !a.startsWith('--')) || RESULTS);
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
let wrote = 0, kept = 0, packs = 0;
for (const gz of walk(root).filter(p => p.endsWith('.jsonl.gz')).sort()) {
  const lines = gunzipSync(readFileSync(gz)).toString('utf8').split('\n').filter(Boolean);
  const first = lines.length ? JSON.parse(lines[0]) : null;
  const packed = first && typeof first.path === 'string' && ('json' in first || 'text' in first);
  packs++;
  const out = packed ? lines.map(l => JSON.parse(l)).map(r => ({ p: resolve(dirname(gz), r.path), body: 'json' in r ? JSON.stringify(r.json, null, 2) + '\n' : r.text }))
    : [{ p: gz.slice(0, -3), body: lines.join('\n') + '\n' }];
  for (const { p, body } of out) {
    if (!p.startsWith(root + sep)) throw new Error(`${relative(root, gz)}: path escapes the results folder: ${p}`);
    if (existsSync(p) && !force) { kept++; continue; }
    if (!dry) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, body); }
    wrote++;
  }
}
console.log(`${packs} packed files; ${dry ? 'would write' : 'wrote'} ${wrote}, kept ${kept} existing (${root})`);
