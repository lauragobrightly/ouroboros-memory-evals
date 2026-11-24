// Reads the pilot cases and their frozen B_read / B_write memories from the data directory.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadCase } from './render-past.mjs';
import { PILOT_CASES, FROZEN_DIRS } from './paths.mjs';

export function readCases() {
  if (!existsSync(PILOT_CASES)) return [];
  return readdirSync(PILOT_CASES).filter(f => f.endsWith('.json')).sort().map(f => loadCase(readFileSync(join(PILOT_CASES, f), 'utf8')));
}
const frozenFile = (kind, c) => { const p = join(FROZEN_DIRS[kind], c.case_id + '.json'); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : undefined; };
// Returns renderCase options: {frozenBRead, frozenBWrite}.
export function readFrozen(c) { return { frozenBRead: frozenFile('read', c), frozenBWrite: frozenFile('write', c) }; }
