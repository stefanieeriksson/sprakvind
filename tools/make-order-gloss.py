# tools/make-order-gloss.py: writes the gloss tables in js/games/market-orders.js (between the GLOSS markers).
# The answer card shows each order translated: English for es/de/fr/sv (from en's shop items), Swedish for en
# (from sv's), matched by the item's picture (emoji). Run it after adding shop items; then node tools/check.js.
import json, glob, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def goods(c):
    L = json.load(open(f'{ROOT}/languages/{c}/language.json'))
    words = {}
    for f in glob.glob(f'{ROOT}/languages/{c}/packs/*.json'):
        g = os.path.basename(f)[:-5]
        for w in json.load(open(f))['words']:
            words[w['w']] = (g, w)
    out = {}
    for s in L['shops']:
        if s.get('cat') == 'service' or s.get('kind') not in (None, 'items') or s['id'] == 'mix':
            continue
        its = [words[w][1] for w in s['shelf'] if w in words] if 'shelf' in s else [
            w for (g, w) in words.values() if g == s['id'] and w.get('sell') and w.get('e') and not w.get('plOnly')]
        for w in its:
            out.setdefault(w['e'].replace('️', ''), w)
    return out
en = {e: [w['w'], w.get('pl', '')] for e, w in goods('en').items()}
sv = {e: [w['w'], w.get('pl', ''), w.get('g', 'c')] for e, w in goods('sv').items()}
js = ('const GLOSS_EN = ' + json.dumps(en, ensure_ascii=False, sort_keys=True) + ';\n'
      'const GLOSS_SV = ' + json.dumps(sv, ensure_ascii=False, sort_keys=True) + ';\n')
p = f'{ROOT}/js/games/market-orders.js'
s = open(p).read()
s = re.sub(r'(// GLOSS:start\n).*?(// GLOSS:end)', lambda m: m.group(1) + js + m.group(2), s, flags=re.S)
open(p, 'w').write(s)
print('gloss tables:', len(en), 'en,', len(sv), 'sv')
