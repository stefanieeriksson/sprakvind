#!/usr/bin/env python3
"""Smoke test for Palabritas: plays every game in every language in a headless browser.

Run it before every publish:
    python3 tests/smoke.py            # full run, all languages (a few minutes)
    python3 tests/smoke.py --quick    # Spanish only, a short round of each game
    python3 tests/smoke.py --update-ids   # after ADDING words: re-snapshot card ids

What it checks
- the language checker (tools/check.js) passes for every language;
- the load-order check (tests/load_order.js) passes, if acorn is installed;
- no page errors and no console errors (blocked web fonts are ignored);
- every card id in tests/card_ids/<lang>.txt still exists in the same order
  (saved progress depends on them; new ids may only be appended);
- Study Hall, The Casino, Run, every El Mercado shop and service (correct orders
  served from the language data), Pocket pet, The witness (all three levels),
  the garden filters, buying in the kiosk, the settings drawer and switching
  language all work;
- the game box keeps its height while a question is answered (Casino, Run).

It serves the folder over a local web server (the page loads its own files), with
stand-in voices for all five languages, and a test-only hook `window.__ev` to read
the game's state.
"""
import argparse, json, os, re, shutil, socket, subprocess, sys, tempfile, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = json.load(open(os.path.join(ROOT, 'languages', 'index.json')))  # every built-in language
SHOP_IDS = None  # read from the page

FAKE_VOICES = r"""
(() => {
  const vs = [['es-ES','Monica'],['de-DE','Anna'],['fr-FR','Thomas'],['sv-SE','Alva'],['ja-JP','Kyoko'],['en-US','Samantha']]
    .map(([lang,name]) => ({lang, name, voiceURI: name, localService: true, default: false}));
  const ss = {getVoices: () => vs, speak: u => { window.__said = (window.__said||[]).concat(u.text); setTimeout(() => u.onend && u.onend(), 5); },
              cancel(){}, pause(){}, resume(){}, speaking: false, pending: false,
              addEventListener(){}, removeEventListener(){}, onvoiceschanged: null};
  Object.defineProperty(window, 'speechSynthesis', {value: ss, configurable: true});
  window.SpeechSynthesisUtterance = function(t){ this.text = t; this.lang = ''; this.voice = null; this.rate = 1; };
})();
"""
# global-scope eval: reaches the game's top-level names (split version)
HOOK_GLOBAL = "window.__ev = s => (0, eval)(s);"
# single-file version: the game runs inside one { } block, so the hook goes inside it
HOOK_BLOCK = "\nwindow.__ev=s=>eval(s);\n}\n</script>"


def prepare(src_dir):
    """Copy the site to a temp folder; add the test hook for a single-file page."""
    tmp = tempfile.mkdtemp(prefix='palsmoke-')
    for name in ['index.html', 'js', 'css', 'languages']:
        p = os.path.join(src_dir, name)
        if os.path.isdir(p):
            shutil.copytree(p, os.path.join(tmp, name))
        elif os.path.isfile(p):
            shutil.copy(p, tmp)
    idx = os.path.join(tmp, 'index.html')
    html = open(idx, encoding='utf-8').read()
    split = os.path.isdir(os.path.join(tmp, 'js'))
    if not split:
        i = html.rindex('\n}\n</script>')
        html = html[:i] + HOOK_BLOCK + html[i + len('\n}\n</script>'):]
        open(idx, 'w', encoding='utf-8').write(html)
    return tmp, split


def serve(folder):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    httpd = ThreadingHTTPServer(('127.0.0.1', port), partial(Quiet, directory=folder))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f'http://127.0.0.1:{port}/index.html'


class Run:
    def __init__(self, page):
        self.pg = page
        self.errors = []
        self.fails = []
        self.notes = []

    def ev(self, js):
        return self.pg.evaluate('s => window.__ev(s)', js)

    def check(self, ok, msg):
        if not ok:
            self.fails.append(msg)
        return ok

    def key(self, k, wait=60):
        self.pg.keyboard.press(k)
        self.pg.wait_for_timeout(wait)

    def state(self):
        return self.ev("""(()=>{const st=document.querySelector('#stage');const d=document.querySelector('dialog[open]');return {
          prog:!!inProg, mode, tiles:!!st.querySelector('.opts.tiles:not(.done)'), done:!!st.querySelector('.opts.tiles.done'),
          bet:!!st.querySelector('.bchips:not([data-bet])'), ty:!!st.querySelector('#ty'), sgo:!!st.querySelector('#sgo'),
          dlg:d?d.id:'', h:st.offsetHeight}})()""")

    def tab(self, m):
        self.pg.click(f'#tabs [data-m="{m}"]')
        self.pg.evaluate('document.activeElement && document.activeElement.blur()')
        self.pg.wait_for_timeout(150)
        st = self.state()
        if st['dlg'] == 'leave':
            self.pg.click('#lvgo'); self.pg.wait_for_timeout(150)

    def close_dialogs(self):
        st = self.state()
        if st['dlg'] == 'chpick':
            self.pg.click('#chpick [data-ch]'); self.pg.wait_for_timeout(100)
        elif st['dlg']:
            self.pg.keyboard.press('Escape'); self.pg.wait_for_timeout(100)

    def play(self, mode, steps=80, typed='x'):
        """Drive a set with the game's own keys until it ends."""
        started = False
        for _ in range(steps):
            self.close_dialogs()
            st = self.state()
            if st['prog']:
                started = True
            elif started:
                return True
            if st['sgo']:
                self.key('Enter', 200); continue
            if st['ty']:
                self.pg.fill('#ty', typed); self.pg.press('#ty', 'Enter'); self.pg.wait_for_timeout(80); continue
            if st['bet']:
                self.key('1'); continue
            if st['tiles']:
                h0 = st['h']
                self.key('1')
                if mode in ('bet', 'run'):
                    h1 = self.state()['h']
                    self.check(h1 == h0, f'{mode}: game box changed height while answering ({h0} -> {h1})')
                continue
            if mode == 'cards':
                # flip, then "I knew it"
                self.key(' ', 120)
                if not self.ev("kbtns('.act .nx .na > button').length"):
                    self.pg.wait_for_timeout(500)
                self.key('2', 100)
                continue
            self.key('Enter', 120)
        return started and not self.state()['prog']


def lang_suite(r, code, quick):
    pg = r.pg
    r.ev(f"setLang('{code}')"); pg.wait_for_timeout(300)
    r.check(r.ev('LANG.code') == code, f'{code}: language did not switch')
    r.ev('S.chips=Math.max(S.chips,600)')
    # Study Hall
    r.tab('cards'); r.check(r.play('cards'), f'{code}: Study Hall set did not finish')
    # The Casino (bet + answer + payout slip)
    r.tab('bet'); r.check(r.play('bet'), f'{code}: Casino round did not finish')
    r.check(r.ev("!!document.querySelector('#stage .slip, #stage [class*=slip]')"), f'{code}: no payout slip after the Casino round')
    # Run
    r.tab('run'); r.check(r.play('run', steps=120), f'{code}: Run did not finish')
    # El Mercado: every shop and service, serving correct orders from the data
    r.tab('mkt')
    res = r.ev("""(()=>{const out={};const ids=SHOPS.map(s=>s.id);
      for(const id of ids){const sh=SHOPS.find(x=>x.id===id);let served=0,ok=0;
        try{
          if(sh.kind==='items'){const n=Math.min(3,shopOrders(id).length);mktGo({t:id,n});
            for(let i=0;i<n;i++){sv.tray=sv.lines.map(l=>({c:l.c,q:l.q,col:l.col,size:l.size}));const b=sv.right;mkServe(false);served++;if(sv.right>b)ok++;sv.i++;if(sv.i<sv.n)mktNext()}}
          else{const n=Math.min(3,sh.orders.length);mktGo({t:id,n:n+1});
            for(let i=0;i<n;i++){const o=sv.fo;if(!o)break;for(const k of sv.fkeys)sv.form[k]=o.f[k];const b=sv.right;formServe(false);served++;if(sv.right>b)ok++;sv.i++;if(sv.i<sv.n)mktNext()}}
        }catch(e){out[id]='ERR '+e.message;continue}
        mktStop();inProg=null;out[id]=ok+'/'+served}
      return out})()""")
    print(f'  {code} market:', ' '.join(f'{k}={v}' for k, v in res.items()))
    for sid, v in res.items():
        r.check(isinstance(v, str) and not v.startswith('ERR') and v.split('/')[0] == v.split('/')[1] and v != '0/0',
                f'{code}: market shop {sid}: {v}')
    # one shift through the real UI (set-up screen, Start, serve by Enter)
    r.tab('mkt'); r.play('mkt', steps=25)
    r.ev('mktStop();inProg=null'); r.tab('cards')
    # Pocket pet (created once, shared across languages)
    if r.ev('hasPet()'):
        r.tab('pet')
        if r.ev("!!document.querySelector('#stage .pkind')"):
            pg.click('#stage .pkind'); pg.fill('#pname', 'Fini'); pg.wait_for_timeout(100)
        r.check(r.play('pet', steps=60), f'{code}: pet visit did not finish')
    # The witness, all three levels
    if r.ev('hasWit()'):
        for lv in (['easy'] if quick else ['easy', 'medium', 'hard']):
            r.tab('wit')
            pg.click(f'#stage .wmode[data-v="{lv}"]'); pg.wait_for_timeout(80)
            pg.click('#stage [aria-labelledby=wz] button[data-v="3"]'); pg.wait_for_timeout(80)
            r.check(r.play('wit', steps=30), f'{code}: witness ({lv}) did not finish')
    if quick:
        return
    # Garden filters
    r.tab('col')
    for sel in ['[data-gf]', '[data-gfd]', '.gfall']:
        if r.ev(f"!!document.querySelector('#stage {sel}')"):
            pg.click(f'#stage {sel}'); pg.wait_for_timeout(80)
    # Kiosk: buy the cheapest boost
    r.tab('shop')
    before = r.ev('S.chips')
    btn = pg.query_selector('#stage [data-buy]:not([disabled])')
    if r.check(btn is not None, f'{code}: no buy button in the kiosk'):
        btn.click(); pg.wait_for_timeout(100)
        r.check(r.ev('S.chips') < before, f'{code}: buying in the kiosk did not cost chips')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--quick', action='store_true')
    ap.add_argument('--update-ids', action='store_true')
    ap.add_argument('--dir', default=ROOT, help='site folder to test (default: the repo)')
    ap.add_argument('--chrome', default='')
    a = ap.parse_args()
    t0 = time.time()
    fails = []

    # 1. the language checker
    chk = subprocess.run(['node', os.path.join(ROOT, 'tools', 'check.js'), a.dir], capture_output=True, text=True)
    print(chk.stdout.strip())
    if chk.returncode != 0 or 'ok' not in chk.stdout or re.search(r'^\w+ \[', chk.stdout, re.M):
        fails.append('tools/check.js reported problems:\n' + chk.stdout + chk.stderr)
    lo = subprocess.run(['node', os.path.join(ROOT, 'tests', 'load_order.js'), a.dir], capture_output=True, text=True)
    print(lo.stdout.strip())
    if lo.returncode != 0:
        fails.append('tests/load_order.js reported problems:\n' + lo.stdout + lo.stderr)

    from playwright.sync_api import sync_playwright
    tmp, split = prepare(a.dir)
    httpd, url = serve(tmp)
    try:
        with sync_playwright() as p:
            kw = {'args': ['--no-sandbox']}
            if a.chrome:
                kw['executable_path'] = a.chrome
            b = p.chromium.launch(**kw)
            ctx = b.new_context(viewport={'width': 1366, 'height': 900}, reduced_motion='reduce')
            ctx.add_init_script(FAKE_VOICES)
            if split:
                ctx.add_init_script(HOOK_GLOBAL)
            # web fonts can't load in a sandbox: fail them at once, the same way every run
            ctx.route(re.compile(r'https://fonts\.(googleapis|gstatic)\.com/.*'), lambda route: route.abort())
            pg = ctx.new_page()
            r = Run(pg)
            def on_console(m):
                if m.type != 'error':
                    return
                loc = (m.location or {}).get('url', '') or ''
                txt = m.text or ''
                if 'fonts.g' in loc or 'fonts.g' in txt:
                    return
                if txt.startswith('Failed to load resource') and '127.0.0.1' not in loc:
                    return
                r.errors.append('console: ' + txt + (' @ ' + loc if loc else ''))
            pg.on('console', on_console)
            pg.on('pageerror', lambda e: r.errors.append('pageerror: ' + str(e)))
            pg.goto(url)
            pg.wait_for_function('window.__ev && document.querySelector("#tabs [data-m]")', timeout=20000)
            pg.wait_for_timeout(300)

            # 2. card ids per language
            ids_dir = os.path.join(ROOT, 'tests', 'card_ids')
            os.makedirs(ids_dir, exist_ok=True)
            for code in LANGS:
                ids = r.ev(f"(setLang('{code}'),C.map(c=>c.id))")
                path = os.path.join(ids_dir, f'{code}.txt')
                if a.update_ids or not os.path.exists(path):
                    if os.path.exists(path):
                        old = open(path).read().split()
                        if ids[:len(old)] != old:
                            fails.append(f'{code}: refusing to update card ids: existing ids changed')
                            continue
                    open(path, 'w').write('\n'.join(ids) + '\n')
                    print(f'{code}: {len(ids)} card ids saved')
                else:
                    old = open(path).read().split()
                    if ids[:len(old)] != old:
                        bad = next(i for i, (x, y) in enumerate(zip(ids, old)) if x != y) if len(ids) >= len(old) else len(ids)
                        fails.append(f'{code}: card ids changed or missing from position {bad} (saved progress would break)')
                    elif len(ids) > len(old):
                        r.notes.append(f'{code}: {len(ids) - len(old)} new card ids (run --update-ids to record them)')

            # 3. settings drawer
            pg.click('#gear'); pg.wait_for_timeout(150)
            r.check(r.ev("document.querySelector('#setp').open"), 'settings drawer did not open')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
            r.check(not r.ev("document.querySelector('#setp').open"), 'settings drawer did not close with Esc')
            # switching language through the drawer
            pg.click('#gear'); pg.wait_for_timeout(150)
            pg.click('#lpick [data-l="de"]'); pg.wait_for_timeout(300)
            r.check(r.ev('LANG.code') == 'de', 'switching language in the settings drawer did not work')
            if r.ev("document.querySelector('#setp').open"):
                pg.keyboard.press('Escape'); pg.wait_for_timeout(100)

            # 4. every game in every language
            for code in (['es'] if a.quick else LANGS):
                lang_suite(r, code, a.quick)
                print(f'{code}: played ({time.time() - t0:.0f}s)')
            r.ev("setLang('es')")
            fails += r.fails
            fails += r.errors
            for n in r.notes:
                print('note:', n)
            b.close()
    finally:
        httpd.shutdown()
        shutil.rmtree(tmp, ignore_errors=True)

    dt = time.time() - t0
    if fails:
        print(f'\nFAILED ({len(fails)}) in {dt:.0f}s:')
        for f in fails[:60]:
            print(' -', f)
        sys.exit(1)
    print(f'\nAll good in {dt:.0f}s.')


if __name__ == '__main__':
    main()
