#!/usr/bin/env python3
"""Turn a Claude memory export into the claims list judge.py and the check pages read.

Usage: extract_claims.py <memories.json> [claims.json]
  memories.json: the memory file from a Claude data export ({"memory_files": [{"path", "content"}, ...]})
  claims.json:   [{"claim", "updated", "file", "tag"}, ...], one entry per bullet line, in page order

RECONSTRUCTED for the public release: the study's own extraction step was not kept as a script. This
follows the parsing build_check2.py uses (a bullet line, with any leading "[tag]" removed, is one claim);
"updated" comes from an `updated:` or `last_updated:` front-matter field when the page has one.
No network, no model calls.
"""
import json, re, sys

def main():
    src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'claude-claims.json'
    files = json.load(open(src))['memory_files']
    claims = []
    for f in files:
        txt = f['content']
        upd = re.search(r'^(?:last_)?updated:\s*(.+)$', txt, re.M)
        for line in txt.split('\n'):
            if not re.match(r'\s*[-*]\s', line): continue
            tag = re.match(r'^\s*[-*]\s*\[(\w+)\]', line)
            claims.append({'claim': re.sub(r'^\s*[-*]\s*\[\w+\]\s*', '', line), 'updated': upd.group(1).strip() if upd else '',
                           'file': f['path'], 'tag': tag.group(1) if tag else None})
    json.dump(claims, open(out, 'w'), ensure_ascii=False, indent=1)
    tags = {}
    for c in claims: tags[c['tag']] = tags.get(c['tag'], 0) + 1
    print(f'{len(claims)} lines from {len(files)} pages -> {out}; tags {tags}')

if __name__ == '__main__':
    main()
