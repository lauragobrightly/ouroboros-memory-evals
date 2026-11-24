// Seeded case-cluster bootstrap and Cohen's kappa. Deterministic for a given seed.
import { createHash } from 'node:crypto';

export function rng(seed) {
  let s = BigInt('0x' + createHash('sha256').update(seed).digest('hex').slice(0, 16));
  return () => { s ^= s << 13n; s &= 0xffffffffffffffffn; s ^= s >> 7n; s ^= s << 17n; s &= 0xffffffffffffffffn; return Number(s % 1000000007n) / 1000000007; };
}
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p * sorted.length)))];

// items: [{case_id, value}] ; value numeric. Resample cases with replacement.
export function clusterCI(items, seed, reps = 2000) {
  const byCase = new Map();
  for (const it of items) { if (!byCase.has(it.case_id)) byCase.set(it.case_id, []); byCase.get(it.case_id).push(it.value); }
  const cases = [...byCase.keys()];
  const est = mean(items.map(i => i.value));
  if (cases.length < 2) return { est, lo: NaN, hi: NaN, n: items.length, k: cases.length };
  const r = rng(seed), boots = [];
  for (let b = 0; b < reps; b++) {
    const vals = [];
    for (let i = 0; i < cases.length; i++) vals.push(...byCase.get(cases[Math.floor(r() * cases.length)]));
    boots.push(mean(vals));
  }
  boots.sort((a, b) => a - b);
  return { est, lo: pct(boots, 0.025), hi: pct(boots, 0.975), n: items.length, k: cases.length };
}

// Paired difference by case: diff of case means (regime X minus regime Y), cases present in both.
export function pairedCI(itemsX, itemsY, seed, reps = 2000) {
  const cm = items => { const m = new Map(); for (const it of items) { if (!m.has(it.case_id)) m.set(it.case_id, []); m.get(it.case_id).push(it.value); } return new Map([...m].map(([k, v]) => [k, mean(v)])); };
  const X = cm(itemsX), Y = cm(itemsY), cases = [...X.keys()].filter(k => Y.has(k));
  const diffs = cases.map(k => X.get(k) - Y.get(k));
  const est = mean(diffs);
  if (cases.length < 2) return { est, lo: NaN, hi: NaN, k: cases.length };
  const r = rng(seed), boots = [];
  for (let b = 0; b < reps; b++) { const v = []; for (let i = 0; i < diffs.length; i++) v.push(diffs[Math.floor(r() * diffs.length)]); boots.push(mean(v)); }
  boots.sort((a, b) => a - b);
  return { est, lo: pct(boots, 0.025), hi: pct(boots, 0.975), k: cases.length };
}

export function kappa(pairs) { // pairs: [[a,b]] categorical
  const n = pairs.length; if (!n) return { n: 0, agree: NaN, kappa: NaN };
  const cats = [...new Set(pairs.flat())];
  const po = pairs.filter(([a, b]) => a === b).length / n;
  let pe = 0; for (const c of cats) pe += (pairs.filter(p => p[0] === c).length / n) * (pairs.filter(p => p[1] === c).length / n);
  return { n, agree: po, kappa: pe === 1 ? (po === 1 ? 1 : NaN) : (po - pe) / (1 - pe) };
}
