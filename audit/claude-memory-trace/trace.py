#!/usr/bin/env python3
"""Trace each saved AI memory back to the chat history it came from.

Usage: trace.py <memories.txt> <export.zip or conversations.json> [out.jsonl]
  memories.txt: one memory per line (blank lines and '#' lines ignored)
  export: a ChatGPT or Claude data export (zip or its conversations.json)

For each memory it ranks every message in the history by BM25, then reports the
best user-authored match and the best assistant-authored match with their
dates. The output is evidence for a human to label (user words / AI conclusion /
changed since / untraced); it does not decide the label. Runs locally only.
"""
import json, math, re, sys, zipfile, datetime
from collections import Counter

STOP = set("the a an and or of to in on for with is are was were be been it its this that as at by from i you my me we our your they he she her his them about not but have has had do does did so if than then there their what which who will would can could".split())

def toks(s):
    return [w for w in re.findall(r"[a-z0-9$][a-z0-9'$.,-]*[a-z0-9]|[a-z0-9]", s.lower()) if w not in STOP]

def load_export(path):
    if path.endswith('.zip'):
        z = zipfile.ZipFile(path)
        names = z.namelist()
        conv = next(n for n in names if n.endswith('conversations.json'))
        data = json.loads(z.read(conv))
        extra = {n: z.read(n) for n in names if 'memor' in n.lower()}
    else:
        data = json.load(open(path)); extra = {}
    msgs = []
    for c in data:
        title = c.get('title') or c.get('name') or ''
        if 'mapping' in c:  # ChatGPT
            for node in c['mapping'].values():
                m = node.get('message')
                if not m: continue
                role = m.get('author', {}).get('role')
                if role not in ('user', 'assistant'): continue
                parts = m.get('content', {}).get('parts') or []
                text = ' '.join(p for p in parts if isinstance(p, str)).strip()
                if not text: continue
                ts = m.get('create_time') or c.get('create_time')
                date = datetime.datetime.fromtimestamp(ts).date().isoformat() if ts else ''
                msgs.append({'role': role, 'text': text, 'date': date, 'conv': title})
        elif 'chat_messages' in c:  # Claude
            for m in c['chat_messages']:
                role = 'user' if m.get('sender') == 'human' else 'assistant'
                text = (m.get('text') or '').strip()
                if not text:
                    text = ' '.join(b.get('text', '') for b in m.get('content', []) if isinstance(b, dict)).strip()
                if not text: continue
                msgs.append({'role': role, 'text': text, 'date': (m.get('created_at') or '')[:10], 'conv': title})
    return msgs, extra

def main():
    mem_path, exp_path = sys.argv[1], sys.argv[2]
    out_path = sys.argv[3] if len(sys.argv) > 3 else 'trace.jsonl'
    memories = [l.strip() for l in open(mem_path) if l.strip() and not l.startswith('#')]
    msgs, extra = load_export(exp_path)
    if extra: print('export also contains memory files:', ', '.join(extra))
    docs = [toks(m['text']) for m in msgs]
    N = len(docs); avg = sum(map(len, docs)) / max(N, 1)
    df = Counter(t for d in docs for t in set(d))
    tfs = [Counter(d) for d in docs]
    def score(q, i, k1=1.4, b=0.75):
        tf, L, s = tfs[i], len(docs[i]), 0.0
        for t in q:
            if t in tf:
                idf = math.log(1 + (N - df[t] + .5) / (df[t] + .5))
                s += idf * tf[t] * (k1 + 1) / (tf[t] + k1 * (1 - b + b * L / avg))
        return s
    with open(out_path, 'w') as out:
        for mem in memories:
            q = set(toks(mem))
            ranked = sorted(((score(q, i), i) for i in range(N)), reverse=True)
            best = {}
            for s, i in ranked:
                r = msgs[i]['role']
                if r not in best and s > 0:
                    cover = len(q & set(docs[i])) / max(len(q), 1)
                    best[r] = {'score': round(s, 2), 'coverage': round(cover, 2), 'date': msgs[i]['date'],
                               'conv': msgs[i]['conv'][:80], 'excerpt': msgs[i]['text'][:400]}
                if len(best) == 2: break
            out.write(json.dumps({'memory': mem, 'user_match': best.get('user'), 'assistant_match': best.get('assistant')}) + '\n')
    print(f'{len(memories)} memories traced against {N} messages -> {out_path}')

if __name__ == '__main__':
    main()
