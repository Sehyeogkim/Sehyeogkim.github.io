#!/usr/bin/env python3
"""Search Wikimedia Commons for reusable images and print license/author/URL.

usage: commons_search.py "query" [-n 10] [--cat "Category:Name"] [--dl DIR]
Only free licenses (CC0, CC BY, CC BY-SA, PD) are printed unless --all.
"""
import argparse, json, re, sys, time, urllib.parse, urllib.request, os

API = 'https://commons.wikimedia.org/w/api.php'
UA = 'blog-image-finder/1.0 (personal study blog; contact via github sehyeogkim)'
FREE = re.compile(r'^(cc0|cc[- ]by(-sa)?([- ][\d.]+)?|public domain|pd)', re.I)


def api(**p):
    p.update(format='json', formatversion=2)
    url = API + '?' + urllib.parse.urlencode(p)
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            return json.load(urllib.request.urlopen(req, timeout=30))
        except Exception as e:  # rate limit / transient -> back off
            time.sleep(2 * (attempt + 1))
    sys.exit(f'request failed: {url}')


def strip(html):
    return re.sub(r'<[^>]+>', '', html or '').strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('query', nargs='?', default='')
    ap.add_argument('-n', type=int, default=10)
    ap.add_argument('--cat', help='list a category instead of searching')
    ap.add_argument('--all', action='store_true', help='include non-free licenses')
    ap.add_argument('--dl', help='download hits into this directory (1600px thumbs)')
    a = ap.parse_args()

    if a.cat:
        gen = dict(generator='categorymembers', gcmtitle=a.cat, gcmtype='file', gcmlimit=a.n)
    else:
        gen = dict(generator='search', gsrsearch=a.query + ' filetype:bitmap', gsrnamespace=6, gsrlimit=a.n)
    r = api(action='query', prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=1600, **gen)
    pages = sorted(r.get('query', {}).get('pages', []), key=lambda p: p.get('index', 0))
    for p in pages:
        ii = (p.get('imageinfo') or [{}])[0]
        md = ii.get('extmetadata', {})
        lic = strip(md.get('LicenseShortName', {}).get('value'))
        if not a.all and not FREE.match(lic):
            continue
        out = {
            'title': p['title'],
            'size': f"{ii.get('width')}x{ii.get('height')}",
            'license': lic,
            'author': strip(md.get('Artist', {}).get('value'))[:80],
            'desc': strip(md.get('ImageDescription', {}).get('value'))[:160],
            'page': ii.get('descriptionurl'),
            'file': ii.get('thumburl') or ii.get('url'),
        }
        print(json.dumps(out, ensure_ascii=False))
        if a.dl:
            os.makedirs(a.dl, exist_ok=True)
            name = re.sub(r'[^\w.-]+', '_', p['title'][5:])
            req = urllib.request.Request(out['file'], headers={'User-Agent': UA})
            open(os.path.join(a.dl, name), 'wb').write(urllib.request.urlopen(req, timeout=60).read())
        time.sleep(0.3)


if __name__ == '__main__':
    main()
