#!/usr/bin/env python3
"""Build the subject's 15-line evidence check (local HTML, private). Version 1: each line with search hits.
Usage: build_check.py [WORK_DIR]   (default ./private)
Reads WORK_DIR/claude-claims.json, WORK_DIR/claude-export/conversations/conversations.json and
WORK_DIR/claude-origin.jsonl (judge.py output). Writes WORK_DIR/memory-check.html and the answer key.
No model calls. Keep WORK_DIR out of version control: it holds a real person's history."""
import json, random, sys, os, html
HERE = os.path.dirname(os.path.abspath(__file__))
W = sys.argv[1] if len(sys.argv) > 1 else 'private'
sys.argv = [sys.argv[0], os.path.join(W, 'claude-claims.json'), os.path.join(W, 'claude-export/conversations/conversations.json'), os.devnull]
sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'judge.py')).read()
src = src.split("done = set()")[0]  # reuse index + helpers only
exec(compile(src, 'judge.py', 'exec'))
labels = {json.loads(l)['idx']: json.loads(l) for l in open(os.path.join(W, 'claude-origin.jsonl'))}
random.seed(11)
pick = []
for origin, n in [('user_words', 4), ('user_plus_inference', 4), ('assistant_only', 4), ('untraced', 3)]:
    pick += random.sample([i for i in labels if labels[i]['origin'] == origin], n)
random.shuffle(pick)
items = []
for i in pick:
    q = set(toks(claims[i]['claim']))
    ev = [{'role': 'You', 'date': msgs[j]['date'], 'conv': msgs[j]['conv'][:70], 'text': window(msgs[j]['text'], q, 900)} for j in top(q, 'user', 3)]
    ev += [{'role': 'Claude', 'date': msgs[j]['date'], 'conv': msgs[j]['conv'][:70], 'text': window(msgs[j]['text'], q, 900)} for j in top(q, 'assistant', 2)]
    items.append({'idx': i, 'claim': claims[i]['claim'], 'page': claims[i]['file'], 'evidence': ev})
key = {i: labels[i]['origin'] for i in pick}
json.dump(key, open(os.path.join(W, 'check-key-DO-NOT-OPEN.json'), 'w'))
data = json.dumps(items)
page = """<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Memory check</title>
<style>body{font:16px/1.5 -apple-system,system-ui,sans-serif;max-width:760px;margin:0 auto;padding:16px;background:#faf8f4;color:#222}
.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:16px;margin:18px 0}.claim{font-size:18px;font-weight:600}
.ev{border-left:3px solid #bbb;padding:4px 10px;margin:8px 0;font-size:14px;white-space:pre-wrap}.ev.you{border-color:#3a7}.ev.cl{border-color:#79c}
.meta{color:#777;font-size:12px}label{display:inline-block;margin:4px 10px 4px 0;cursor:pointer}button{font-size:16px;padding:10px 18px;border-radius:8px;border:0;background:#333;color:#fff}
details{margin-top:6px}</style></head><body>
<h1>Memory check: 15 lines</h1>
<p>Each card is a line Claude's memory saved about you and labelled "stated". Under it are the closest passages from your own messages (green) and Claude's replies (blue). Judge from the passages, not from memory. About 10 minutes.</p>
<div id=cards></div><button onclick=save()>Save answers</button><p id=done></p>
<script>
const items=__DATA__;
const Q1=[['said','A green passage shows I said this'],['partly','I said something related, but the line adds to it'],['claude','It only appears in Claude\\'s replies'],['none','Nothing here supports it']];
const Q2=[['ok','Fine to act on'],['ask','Ask me first'],['no','Wrong or out of date']];
const c=document.getElementById('cards');
items.forEach((it,n)=>{const d=document.createElement('div');d.className='card';
const esc=s=>s.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
d.innerHTML=`<div class=meta>${n+1} of 15 · ${esc(it.page)}</div><div class=claim>${esc(it.claim)}</div>
${it.evidence.map((e,k)=>`<details ${k<2?'open':''}><summary class=meta>${e.role} · ${e.date} · ${esc(e.conv)}</summary><div class="ev ${e.role=='You'?'you':'cl'}">${esc(e.text)}</div></details>`).join('')}
<p><b>Where did it come from?</b><br>${Q1.map(([v,t])=>`<label><input type=radio name=o${n} value=${v}> ${t}</label>`).join('<br>')}</p>
<p><b>If an assistant acted on this today without asking you, would that be OK?</b><br>${Q2.map(([v,t])=>`<label><input type=radio name=a${n} value=${v}> ${t}</label>`).join('')}</p>`;c.appendChild(d)});
function save(){const out=items.map((it,n)=>({idx:it.idx,origin:(document.querySelector(`input[name=o${n}]:checked`)||{}).value||null,act:(document.querySelector(`input[name=a${n}]:checked`)||{}).value||null}));
const b=new Blob([JSON.stringify(out,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='memory-check-answers.json';a.click();
document.getElementById('done').textContent='Saved to Downloads as memory-check-answers.json. '+out.filter(x=>x.origin&&x.act).length+' of 15 complete.'}
</script></body></html>"""
open(os.path.join(W, 'memory-check.html'), 'w').write(page.replace('__DATA__', data))
print('built', len(items), 'items')
