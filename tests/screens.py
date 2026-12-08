#!/usr/bin/env python3
"""Screenshots of every game, light and dark, with a fixed random seed and a fixed clock,
so two versions of the page can be compared pixel by pixel.

    python3 tests/screens.py --dir <site folder> --out /tmp/shots-a
    python3 tests/screens.py --dir <other folder> --out /tmp/shots-b
    python3 tests/screens.py --compare /tmp/shots-a /tmp/shots-b
    (take two or three runs of each and pass them comma-separated: /tmp/a1,/tmp/a2 /tmp/b1,/tmp/b2)

Use it after a change that should not change how anything looks (a refactor).
"""
import argparse, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import smoke

DETERMINISM = r"""
(() => {
  let a = 1234567;
  Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const T = new Date(2026, 11, 7, 20, 0, 0).getTime(), R = Date;
  function D(...x) { return x.length ? new R(...x) : new R(T); }
  D.now = () => T; D.parse = R.parse; D.UTC = R.UTC; D.prototype = R.prototype;
  window.Date = D;
  try { localStorage.clear(); } catch (e) {}
})();
"""

SCENES = [
    ('cards-setup', [('tab', 'cards')]),
    ('cards-play', [('tab', 'cards'), ('key', 'Enter')]),
    ('casino-setup', [('tab', 'bet')]),
    ('casino-play', [('tab', 'bet'), ('key', 'Enter'), ('key', '1')]),
    ('run-setup', [('tab', 'run')]),
    ('run-play', [('tab', 'run'), ('key', 'Enter')]),
    ('market-setup', [('tab', 'mkt')]),
    ('market-play', [('tab', 'mkt'), ('key', 'Enter')]),
    ('pet-setup', [('tab', 'pet')]),
    ('witness-setup', [('tab', 'wit')]),
    ('witness-play', [('tab', 'wit'), ('key', 'Enter')]),
    ('garden', [('tab', 'col')]),
    ('kiosk', [('tab', 'shop')]),
    ('settings', [('tab', 'cards'), ('click', '#gear')]),
]


def shoot(site, out):
    from playwright.sync_api import sync_playwright
    os.makedirs(out, exist_ok=True)
    tmp, split = smoke.prepare(site)
    httpd, url = smoke.serve(tmp)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=['--no-sandbox'])
            for scheme in ('light', 'dark'):
                for name, steps in SCENES:
                    ctx = b.new_context(viewport={'width': 1366, 'height': 900}, reduced_motion='reduce', color_scheme=scheme)
                    ctx.add_init_script(DETERMINISM)
                    ctx.add_init_script(smoke.FAKE_VOICES)
                    if split:
                        ctx.add_init_script(smoke.HOOK_GLOBAL)
                    ctx.route(re.compile(r'https://fonts\.(googleapis|gstatic)\.com/.*'), lambda route: route.abort())
                    pg = ctx.new_page()
                    pg.goto(url)
                    pg.wait_for_function('window.__ev && document.querySelector("#tabs [data-m]")', timeout=20000)
                    pg.wait_for_timeout(400)
                    # the welcome screen opens on a first visit (storage is cleared): close it
                    pg.evaluate("() => { const d = document.querySelector('dialog#welc[open]'); if (d) { window.__ev('S.wel=1;save()'); d.close(); } }")
                    pg.wait_for_timeout(150)
                    for kind, arg in steps:
                        if kind == 'tab':
                            pg.click(f'#tabs [data-m="{arg}"]')
                            pg.evaluate('document.activeElement && document.activeElement.blur()')
                        elif kind == 'key':
                            pg.keyboard.press(arg)
                        elif kind == 'click':
                            pg.click(arg)
                        pg.wait_for_timeout(250)
                    pg.wait_for_timeout(900)
                    pg.screenshot(path=os.path.join(out, f'{scheme}-{name}.png'), full_page=True)
                    ctx.close()
            b.close()
    finally:
        httpd.shutdown()


def compare(a, b):
    """a and b: one folder each, or several comma-separated folders (repeat runs of the same version).
    A screen passes when some shot of version a is pixel-identical to some shot of version b: a few
    screens differ slightly from run to run (timers, the order things finish loading), even unchanged."""
    from PIL import Image, ImageChops
    A, B = a.split(','), b.split(',')
    bad = 0
    for f in sorted(os.listdir(A[0])):
        boxes = []
        for da in A:
            for db in B:
                pa, pb = os.path.join(da, f), os.path.join(db, f)
                if not (os.path.exists(pa) and os.path.exists(pb)):
                    continue
                ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
                boxes.append(None if ia.size == ib.size and not ImageChops.difference(ia, ib).getbbox() else (ia.size, ib.size))
        if None in boxes:
            print(f'{f}: identical')
        else:
            print(f'{f}: differs in every pair'); bad += 1
    print('differences:', bad)
    return bad


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default=smoke.ROOT)
    ap.add_argument('--out')
    ap.add_argument('--compare', nargs=2)
    a = ap.parse_args()
    if a.compare:
        sys.exit(1 if compare(*a.compare) else 0)
    shoot(a.dir, a.out)
