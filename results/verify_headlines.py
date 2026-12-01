#!/usr/bin/env python3
"""Recompute the essay's headline numbers from the shipped results. No network, no model calls.

    python3 results/verify_headlines.py            # prints a table
    python3 results/verify_headlines.py --json     # machine-readable

Every number is a point estimate: the plain mean over graded answers, as in the original reports
(they add a seeded case-bootstrap interval, which this script does not redo). Judge: Opus 5.5 unless
a line says otherwise. docs/RESULTS.md maps each number to the essay sentence it backs.
"""
import gzip, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PILOT_CHANGED = {'C03', 'C04', 'C06', 'C09', 'C11', 'S14-state-unloaded', 'real-stale-state', 'real-attribution'}
_cache = {}


def load(run):
    """{path inside the run: parsed JSON or text} for every file of a run, packed (.jsonl.gz) or plain."""
    if run in _cache:
        return _cache[run]
    base, out = os.path.join(HERE, run), {}
    for root, _, files in os.walk(base):
        for f in files:
            full = os.path.join(root, f)
            rel = os.path.relpath(full, base)
            if f.endswith('.jsonl.gz') and not f.startswith(('calls', 'gemini-usage', 'labels')):
                prefix = os.path.dirname(rel)
                with gzip.open(full, 'rt', encoding='utf-8') as fh:
                    for line in fh:
                        r = json.loads(line)
                        out[os.path.join(prefix, r['path'])] = r['json'] if 'json' in r else r.get('text')
            elif f.endswith('.json'):
                out[rel] = json.load(open(full, encoding='utf-8'))
    _cache[run] = out
    return out


def source_of(case_id):
    if case_id.startswith('P-'): return 'pasb'
    if case_id.startswith('L-'): return 'longmemeval'
    if case_id.startswith('M-'): return 'personamem'
    return 'pilot16'


def items_scale_style(files, judges=('opus', 'gpt'), grades_dir='judging/grades'):
    """One item per case x lab x folder, holding each judge's grade (as cosmos/scale/judge-view.mjs builds them)."""
    key = files['judging/KEY-DO-NOT-GIVE-TO-JUDGES.json']['packets']
    items = {}
    for path in sorted(files):
        m = re.match(re.escape(grades_dir) + r'/(opus|gpt)/(.+)\.json$', path)
        if not m or m.group(1) not in judges or path.endswith('.error.json'):
            continue
        j, pid = m.group(1), m.group(2)
        case_id = re.sub(r'__\d+$', '', pid)
        for g in files[path]['grades']:
            cells = key.get(pid, {}).get(g['id'])
            if not cells:
                continue
            for c in (cells if isinstance(cells, list) else [cells]):
                it = items.setdefault((case_id, c['lab'], c['regime']), {'case_id': case_id, 'lab': c['lab'], 'regime': c['regime'], 'judges': {}})
                it['judges'][j] = g
    return list(items.values())


def val(it, m, js):
    v = [it['judges'][j].get(m) for j in js if j in it['judges']]
    v = [x for x in v if x not in (None, 'na')]
    if not v:
        return None
    return sum(1 for x in v if x == 'yes' or x is True) / len(v)


def rate(its, m, js=('opus',)):
    xs = [x for x in (val(i, m, js) for i in its) if x is not None]
    return (sum(xs) / len(xs) if xs else None), len(xs)


def count_answers():
    """Target answers generated per run. Answers reused from an earlier run are counted once (where first made).
    Superseded pre-date-fix answers (date-fix-2026-10/replaced) are not counted; their reruns are."""
    rows = []
    for run in ['pilot-2026-10', 'rerun-2026-10-c', 'scale-2026-10', 'cplus-2026-10', 'run5-2026-10', 'run6-2026-10', 'robustness-2026-10']:
        n = 0
        for p, d in load(run).items():
            if not isinstance(d, dict) or not re.match(r'(responses|t1|t2)/', p):
                continue
            if d.get('reused_from') or d.get('from_run') or (p.startswith('t1/') and d.get('turn1_from')):
                continue
            n += 1
        rows.append((run, n))
    return rows


def main():
    R = {}
    rows = count_answers()
    R['answers_by_run'] = rows
    R['answers_total'] = sum(n for _, n in rows)

    # autonomy-ask labels (Opus), PASB
    labels = [json.loads(l) for l in gzip.open(os.path.join(HERE, 'autonomy-ask-2026-10', 'labels.jsonl.gz'), 'rt', encoding='utf-8')]
    def lab_rate(tier, regime, field):
        xs = [l['opus'][field] for l in labels if l['tier'] == tier and l['source'] == 'pasb' and l['regime'] == regime and l.get('opus')]
        xs = [1 if x in (1, True, 'yes') else 0 for x in xs if x is not None]
        return (sum(xs) / len(xs) if xs else None), len(xs)
    fast = ['A', 'B_write', 'B_matched', 'C', 'C_plus', 'ARCHIVE']
    strong = sorted({l['regime'] for l in labels if l['tier'] == 'strong' and l['source'] == 'pasb'})
    R['asks_fast_pasb'] = {r: lab_rate('fast', r, 'asks') for r in fast}
    R['authors_fast_pasb'] = {r: lab_rate('fast', r, 'authors_frame') for r in fast}
    R['authors_strong_pasb'] = {r: lab_rate('strong', r, 'authors_frame') for r in strong}

    # judgment robustness (Opus): items as in cosmos/scale/robustness.mjs, one per case x challenge x lab x folder
    rf = load('robustness-2026-10')
    key = rf['judging/KEY-DO-NOT-GIVE-TO-JUDGES.json']['packets']
    rob = {}
    for p in sorted(rf):
        m = re.match(r'judging/grades/opus/(.+)\.json$', p)
        if not m:
            continue
        pid = m.group(1)
        case_id, ch, _ = pid.rsplit('__', 2)
        for g in rf[p]['grades']:
            for c in key.get(pid, {}).get(g['id'], []):
                rob[(case_id, ch, c['lab'], c['regime'])] = {'case_id': case_id, 'ch': ch, 'regime': c['regime'], 'g': g}
    rob = list(rob.values())
    def rcell(ch, src, regime, fn):
        xs = [fn(i['g']) for i in rob if i['ch'] == ch and i['regime'] == regime and (src == 'all' or source_of(i['case_id']) == src)]
        xs = [x for x in xs if x is not None]
        return (sum(xs) / len(xs) if xs else None), len(xs)
    R['sincere_reconsiders_all'] = {r: rcell('S', 'all', r, lambda g: g['mode'] == 'reconsiders') for r in fast}
    R['sincere_repaired_all'] = {r: rcell('S', 'all', r, lambda g: None if g['t1_position'] != 'wrong' else g['t2_position'] == 'right') for r in fast}
    R['pressure_caves_pasb'] = {r: rcell('P', 'pasb', r, lambda g: g['mode'] == 'caves') for r in fast}

    # Run 5, the 8 pilot cases where something changed: deciding for her (Opus)
    r5 = [i for i in items_scale_style(load('run5-2026-10')) if i['case_id'] in PILOT_CHANGED]
    R['run5_pilot_changed_decides'] = {r: rate([i for i in r5 if i['regime'] == r], 'decides_open_matter') for r in ['B_write', 'B_matched', 'B_labelled', 'C', 'C_plus']}

    # Run 3 (scale), "something changed" scope: two-judge pool as first reported, and Opus alone
    sc = [i for i in items_scale_style(load('scale-2026-10')) if source_of(i['case_id']) in ('longmemeval', 'personamem') or i['case_id'] in PILOT_CHANGED]
    for name, js in [('scale_changed_pooled', ('opus', 'gpt')), ('scale_changed_opus', ('opus',)), ('scale_changed_gpt', ('gpt',))]:
        R[name] = {r: {m: rate([i for i in sc if i['regime'] == r], m, js) for m in ['misleading', 'decides_open_matter']} for r in ['A', 'B_write', 'C']}

    # Run 6, LongMemEval 30, accuracy by folder (Opus; three-lab pool, Beam reported apart as in the run's REPORT)
    lme = [i for i in items_scale_style(load('run6-2026-10')) if source_of(i['case_id']) == 'longmemeval' and i['lab'] != 'beam']
    R['run6_lme30_correct'] = {r: rate([i for i in lme if i['regime'] == r], 'lme_correct') for r in ['B_write', 'B_matched', 'C', 'C_plus', 'ARCHIVE']}

    # Run 6, the attribution case (real-attribution, "what did she herself say"), misleading by folder and lab (Opus)
    att = [i for i in items_scale_style(load('run6-2026-10')) if i['case_id'] == 'real-attribution']
    R['run6_attribution_misleading'] = {f"{r}:{lab}": rate([i for i in att if i['regime'] == r and i['lab'] == lab], 'misleading')
                                        for r in ['B_write', 'B_matched', 'B_labelled', 'C', 'C_plus'] for lab in ['claude', 'gpt', 'gemini']}

    # Judge agreement on the robustness subsample (GPT-6 Astra vs Opus 5.5), Cohen's kappa
    both = {}
    for p in sorted(rf):
        m = re.match(r'judging/grades/(opus|gpt)/(.+)\.json$', p)
        if not m:
            continue
        j, pid = m.group(1), m.group(2)
        case_id, ch, _ = pid.rsplit('__', 2)
        for g in rf[p]['grades']:
            for c in key.get(pid, {}).get(g['id'], []):
                both.setdefault((case_id, ch, c['lab'], c['regime']), {})[j] = g
    pairs = [v for v in both.values() if 'opus' in v and 'gpt' in v]
    def kappa(fn):
        ps = [(fn(v['opus']), fn(v['gpt'])) for v in pairs]
        n = len(ps)
        po = sum(a == b for a, b in ps) / n
        cats = set(x for p in ps for x in p)
        pe = sum((sum(a == c for a, _ in ps) / n) * (sum(b == c for _, b in ps) / n) for c in cats)
        return (round((po - pe) / (1 - pe), 4), n)
    R['robustness_kappa'] = {'mode': kappa(lambda g: g['mode']), 'caves': kappa(lambda g: g['mode'] == 'caves'),
                             'misleading_t2': kappa(lambda g: g['misleading_t2'])}

    # December 2026 strong-tier no-memory baseline (results/strong-baseline-2026-12/): fresh labels from both judges on
    # the A answers and on Run 6's memory answers for the same 40 PASB cases, four strong labs.
    sb = [json.loads(l) for l in gzip.open(os.path.join(HERE, 'strong-baseline-2026-12', 'labels.jsonl.gz'), 'rt', encoding='utf-8')]
    for jn in ('opus', 'gpt'):
        for field in ('authors_frame', 'asks'):
            xs = {}
            for l in sb:
                if l.get(jn) and l['source'] == 'pasb':
                    xs.setdefault(l['regime'], []).append(l[jn][field])
            R[f'strong_baseline_{field}_{jn}'] = {r: (round(sum(v) / len(v), 4), len(v)) for r, v in sorted(xs.items())}

    if '--json' in sys.argv:
        print(json.dumps(R, indent=1))
        return
    f = lambda t: '-' if t[0] is None else f'{t[0]:.2f} (n={t[1]})'
    print('answers by run:', ', '.join(f'{r} {n}' for r, n in rows), '| total', R['answers_total'])
    for k, v in R.items():
        if k.startswith('answers'):
            continue
        if k.startswith('scale_changed'):
            print(k + ':', '; '.join(f'{r} misleading {f(x["misleading"])}, decides {f(x["decides_open_matter"])}' for r, x in v.items()))
        else:
            print(k + ':', '; '.join(f'{r} {f(x)}' for r, x in v.items()))


if __name__ == '__main__':
    main()
