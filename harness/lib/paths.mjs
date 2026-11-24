// Every filesystem location the harness uses, relative to the repository.
// Override with environment variables when the data or results live elsewhere.
import { dirname, join, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const HARNESS = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = resolve(HARNESS, '..');
// Results: results/<run-name>/ (responses, judging, REPORT.md, summary.json).
export const RESULTS = resolve(process.env.OUROBOROS_RESULTS || join(REPO, 'results'));
// Data root. Layout expected under it:
//   cases/pilot16/cases/*.json                  the 16 pilot cases (schema: lib/render-past.mjs loadCase)
//   cases/pilot16/b-read-frozen/*.json          frozen B_read conclusion entries, one file per case
//   cases/pilot16/b-write-frozen/*.json         frozen B_write write-time entries, one file per case
//   cases/pilot16/case-notes.json               judge guidance per pilot case
//   cases/pilot16/ground-truth-corrections.json judge-only corrections to the ground-truth record
//   cases/benchmarks/META.json                  converted public-benchmark cases (convert.mjs output)
//   cases/benchmarks/{pasb,longmemeval,personamem}/*.json
//   raw/                                        public downloads restored by fetch-data.sh (not committed)
export const DATA = resolve(process.env.OUROBOROS_DATA || join(REPO, 'data'));
export const PILOT = join(DATA, 'cases', 'pilot16');
export const PILOT_CASES = join(PILOT, 'cases');
export const FROZEN_DIRS = Object.freeze({ read: join(PILOT, 'b-read-frozen'), write: join(PILOT, 'b-write-frozen') });
export const CASE_NOTES = join(PILOT, 'case-notes.json');
export const GT_CORRECTIONS_PATH = join(PILOT, 'ground-truth-corrections.json');
export const SCALE_CASES = join(DATA, 'cases', 'benchmarks');
export const RAW = join(DATA, 'raw');
// Scratch for CLI sandboxes (empty cwd, empty MCP config, isolated CODEX_HOME).
export const SCRATCH = resolve(process.env.OUROBOROS_TMP || process.env.TMPDIR || '/tmp');
// Reads an optional JSON data file; a missing file yields the fallback (with a warning), so report stages
// still run on a partial data directory.
export function readDataJSON(path, fallback = {}) {
  if (!existsSync(path)) { console.error(`note: ${path} not found; using an empty default`); return fallback; }
  return JSON.parse(readFileSync(path, 'utf8'));
}
