#!/usr/bin/env python3
"""Pull a Notion page's <content> block out of a Claude Code session transcript.

Large Notion fetch results are too big to copy by hand. This finds the last
fetch result in the transcript (.jsonl) that contains <marker>, which is
usually the page id, and writes its <content>...</content> to <out>.
It also prints the notion-file-block:// image refs, in page order, so each
can be downloaded with notion-get-file-content.

usage: python3 scripts/notion_get_raw.py <transcript.jsonl> <marker> <raw_out.md>
"""
import json
import re
import sys


def walk(o, marker):
    if isinstance(o, str):
        if o.startswith('{"metadata"') and marker in o:
            yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from walk(v, marker)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v, marker)


def main():
    tr, marker, out = sys.argv[1:4]
    last = None
    with open(tr) as f:
        for line in f:
            if marker in line:
                for s in walk(json.loads(line), marker):
                    last = s
    if last is None:
        sys.exit(f'no Notion fetch result containing {marker!r} in {tr}')
    text = json.loads(last)['text']
    m = re.search(r'<content>.*</content>', text, re.S)
    with open(out, 'w') as f:
        f.write(m.group(0))
    for ref in re.findall(r'<image source="([^"]+)"', m.group(0)):
        print(ref)


if __name__ == '__main__':
    main()
