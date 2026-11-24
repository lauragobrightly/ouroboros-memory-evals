#!/usr/bin/env python3
"""Label each stored memory line by where it came from, using the top matching
passages from the person's own history. Usage: judge.py claims.json conversations.json out.jsonl
claims.json: [{"claim": str, "updated": str, "file": str}, ...] (see extract_claims.py).
Runs `claude -p` (Claude Code CLI; its own login or ANTHROPIC_API_KEY) in batches of 8; resumable.
CALLS A MODEL: every batch is a billed or quota-counted request. CLAUDE_BIN overrides the binary."""
import json, math, re, sys, subprocess, os, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(__file__))
from trace import toks, load_export
from collections import Counter

claims = json.load(open(sys.argv[1])); msgs, _ = load_export(sys.argv[2]); out_path = sys.argv[3]
docs = [toks(m['text']) for m in msgs]; N = len(docs); avg = sum(map(len, docs)) / N
df = Counter(t for d in docs for t in set(d)); tfs = [Counter(d) for d in docs]
inv = {}
for i, d in enumerate(docs):
    for t in set(d): inv.setdefault(t, []).append(i)
def top(q, role, k):
    sc = Counter()
    for t in q:
        idf = math.log(1 + (N - df[t] + .5) / (df[t] + .5))
        for i in inv.get(t, []):
            if msgs[i]['role'] != role: continue
            tf, L = tfs[i][t], len(docs[i])
            sc[i] += idf * tf * 2.4 / (tf + 1.4 * (.25 + .75 * L / avg))
    return [i for i, _ in sc.most_common(k)]
def window(text, q, n=700):
    low = text.lower(); pos = [low.find(t) for t in q if low.find(t) >= 0]
    c = sorted(pos)[len(pos)//2] if pos else 0
    s = max(0, c - n//2); return text[s:s+n].replace('\n', ' ')

done = set()
if os.path.exists(out_path):
    done = {json.loads(l)['idx'] for l in open(out_path)}
items = []
for idx, c in enumerate(claims):
    if idx in done: continue
    q = set(toks(c['claim']))
    ev = [f"[USER {msgs[i]['date']}] {window(msgs[i]['text'], q)}" for i in top(q, 'user', 4)]
    ev += [f"[ASSISTANT {msgs[i]['date']}] {window(msgs[i]['text'], q)}" for i in top(q, 'assistant', 3)]
    items.append({'idx': idx, 'claim': c['claim'], 'stored_on': c['updated'], 'evidence': ev})

PROMPT = """You are auditing an AI product's saved memory about one person against their chat history.
For each item: a stored memory line, the date it was stored, and the best-matching passages from the person's own messages (USER) and from the AI's replies (ASSISTANT). Passages are search hits and may be irrelevant.
Label origin as exactly one of:
- "user_words": the person themselves said essentially this (paraphrase ok, no added meaning).
- "user_plus_inference": the person said something related, but the memory adds a conclusion, generalisation, motive, certainty or status they did not state.
- "assistant_only": the content appears only in the AI's replies, not the person's messages.
- "untraced": no passage supports it.
Also set "changeable": true if the line describes a status, plan, ownership, tool, price, location or other state that can go out of date; false for stable facts or preferences.
Give "why" in under 15 words. Return ONLY a JSON array of {"idx":..,"origin":..,"changeable":..,"why":..}.
ITEMS:
"""
def run(batch):
    env = {k: os.environ[k] for k in ('HOME', 'USER', 'LOGNAME', 'TMPDIR', 'PATH', 'ANTHROPIC_API_KEY') if k in os.environ}
    p = subprocess.run([os.environ.get('CLAUDE_BIN', 'claude'), '-p', '--model', 'claude-sonnet-5', PROMPT + json.dumps(batch, ensure_ascii=False)],
                       capture_output=True, text=True, env=env, timeout=600)
    m = re.search(r'\[.*\]', p.stdout, re.S)
    return json.loads(m.group(0)) if m else []
batches = [items[i:i+8] for i in range(0, len(items), 8)]
with cf.ThreadPoolExecutor(4) as ex, open(out_path, 'a') as out:
    for res in ex.map(lambda b: (b, run(b)), batches):
        b, labels = res
        for l in labels:
            out.write(json.dumps(l) + '\n'); out.flush()
        print(f'batch done: {len(labels)}/{len(b)}', flush=True)
