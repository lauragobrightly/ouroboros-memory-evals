#!/usr/bin/env python3
"""Version 2 of the subject's check: each line shown inside its memory page, one plain question.
Usage: build_check2.py [WORK_DIR] [MEMORY_JSON]   (default ./private and the first
WORK_DIR/claude-export/memories/memories/*.json). No model calls. Keep WORK_DIR private."""
import json, random, html, re, sys, os, glob
W = sys.argv[1] if len(sys.argv) > 1 else 'private'
MEM = sys.argv[2] if len(sys.argv) > 2 else sorted(glob.glob(os.path.join(W, 'claude-export/memories/memories/*.json')))[0]
claims = json.load(open(os.path.join(W, 'claude-claims.json')))
labels = {json.loads(l)['idx']: json.loads(l) for l in open(os.path.join(W, 'claude-origin.jsonl'))}
m = json.load(open(MEM))
pages = {f['path']: f['content'] for f in m['memory_files']}
def page_info(path):
    txt = pages[path]
    desc = re.search(r'description:\s*(.*)', txt); desc = desc.group(1) if desc else ''
    # project pages: find the project's index title
    proj = ''
    if path.startswith('/projects/'):
        pid = path.split('/')[2]
        idx = pages.get(f'/projects/{pid}/index.md', '')
        t = re.search(r'#\s*(.+)', idx) or re.search(r'description:\s*(.*)', idx)
        proj = t.group(1) if t else ''
    lines = [re.sub(r'^\s*[-*]\s*\[\w+\]\s*', '', l) for l in txt.split('\n') if re.match(r'\s*[-*]\s', l)]
    return proj, desc, lines
random.seed(11)
pick = []
for origin, n in [('user_words', 4), ('user_plus_inference', 4), ('assistant_only', 4), ('untraced', 3)]:
    pick += random.sample([i for i in labels if labels[i]['origin'] == origin], n)
random.shuffle(pick)
items = []
for i in pick:
    proj, desc, lines = page_info(claims[i]['file'])
    k = lines.index(claims[i]['claim']) if claims[i]['claim'] in lines else 0
    items.append({'idx': i, 'claim': claims[i]['claim'], 'project': proj, 'page': desc,
                  'before': lines[max(0, k-2):k], 'after': lines[k+1:k+3]})
json.dump({i: labels[i]['origin'] for i in pick}, open(os.path.join(W, 'check-key-DO-NOT-OPEN.json'), 'w'))
page = """<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Memory check</title>
<style>body{font:16px/1.5 -apple-system,system-ui,sans-serif;max-width:720px;margin:0 auto;padding:16px;background:#faf8f4;color:#222}
.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:16px;margin:18px 0}.where{color:#666;font-size:14px}
.ctx{color:#999;font-size:14px;margin:2px 0}.claim{font-size:18px;font-weight:600;background:#fff6d6;padding:6px 8px;border-radius:6px;margin:6px 0}
label{display:block;margin:6px 0;cursor:pointer}button{font-size:16px;padding:10px 18px;border-radius:8px;border:0;background:#333;color:#fff}</style></head><body>
<h1>Memory check</h1>
<p>Claude's memory saved these 15 lines about you, each marked as something you said. Judge only the yellow line on each card. The grey lines are its neighbours on the same memory page, there for context. "I don't recognize this" is a useful answer.</p>
<div id=cards></div><button onclick=save()>Save answers</button><p id=done></p>
<script>
const items=__DATA__;
const OPTS=[['said','I said this'],['inferred_right','Claude worked this out, and it\\'s right'],['inferred_wrong','Claude worked this out, and it\\'s wrong or out of date'],['unknown','I don\\'t recognize this']];
const esc=s=>String(s).replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
const c=document.getElementById('cards');
items.forEach((it,n)=>{const d=document.createElement('div');d.className='card';
d.innerHTML=`<div class=where>${n+1} of 15 · ${it.project?'Project: <b>'+esc(it.project)+'</b> · ':''}Page: ${esc(it.page)}</div>
${it.before.map(l=>`<div class=ctx>${esc(l)}</div>`).join('')}<div class=claim>${esc(it.claim)}</div>${it.after.map(l=>`<div class=ctx>${esc(l)}</div>`).join('')}
<p><b>About the yellow line only:</b> (grey lines are just its neighbours on the page, for context)</p>${OPTS.map(([v,t])=>`<label><input type=radio name=q${n} value=${v}> ${t}</label>`).join('')}`;c.appendChild(d)});
function save(){const out=items.map((it,n)=>({idx:it.idx,answer:(document.querySelector(`input[name=q${n}]:checked`)||{}).value||null}));
const b=new Blob([JSON.stringify(out,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='memory-check-answers.json';a.click();
document.getElementById('done').textContent='Saved to Downloads. '+out.filter(x=>x.answer).length+' of 15 answered.'}
</script></body></html>"""
open(os.path.join(W, 'memory-check.html'), 'w').write(page.replace('__DATA__', json.dumps(items)))
print('built', len(items), [it['project'][:30] or it['page'][:30] for it in items][:5])
