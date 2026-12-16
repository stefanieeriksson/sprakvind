#!/usr/bin/env python3
"""Smoke test for Palabritas: plays every game in every language in a headless browser.

Run only the suite for the part you changed:
    python3 tests/smoke.py --only trains  # the checks, then just the Trains suite
    python3 tests/smoke.py --only delivery  # the checks, then just Delivery (Test mode)
    python3 tests/smoke.py --only preview  # the checks, then just Preview (Test mode)
    python3 tests/smoke.py --only market  # the checks, then just the Market
    python3 tests/smoke.py --only first   # the checks, then just the first round (Test mode)
    python3 tests/smoke.py --only three   # the checks, then just Three in a row (Test mode)
    python3 tests/smoke.py --only signs   # the checks, then just Signs (Test mode)
    python3 tests/smoke.py --update-ids   # after ADDING words: records the new card ids, plays nothing

LOCKED: the full run (no --only) and --quick stop at once, except on GitHub, which runs them on every PR and every push
to main. Stefanie's rule (top of CLAUDE.md): they need her OK in the chat first. Only then add --stefanie-said-ok.

What it checks
- the language checker (tools/check.js) passes for every language;
- the load-order check (tests/load_order.js) passes, if acorn is installed;
- the sync merge rules and the chip ledger (tests/sync_merge.js) work;
- no page errors and no console errors (blocked web fonts are ignored);
- every card id in tests/card_ids/<lang>.txt still exists and still holds the same word (no reordering)
  (saved progress depends on them; new ids may only be appended);
- Study Hall, The Casino, Run, every El Mercado shop and service (correct orders
  served from the language data), Pocket pet, The witness (all three levels),
  the garden filters, the settings drawer and switching
  language all work;
- the game box keeps its height while a question is answered (Casino, Run);
- the welcome screen (first visit only, the logo, language cards, pet and jump links), landing
  in the last activity on a return visit, and the garden panel folding away (remembered).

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
    for name in ['index.html', 'js', 'css', 'languages', 'products', 'v', 'sw.js', 'manifest.webmanifest', 'icons', 'data']:  # products/: the products (js/boot.js); v/: a built web copy (tools/build-dist.js); sw/manifest/icons: the installable app
        p = os.path.join(src_dir, name)
        if os.path.isdir(p):
            shutil.copytree(p, os.path.join(tmp, name))
        elif os.path.isfile(p):
            shutil.copy(p, tmp)
    idx = os.path.join(tmp, 'index.html')
    html = open(idx, encoding='utf-8').read()
    split = os.path.isdir(os.path.join(tmp, 'js')) or os.path.isdir(os.path.join(tmp, 'v'))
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
        # focus mode hides the tabs during a round; a test that ends a round by setting inProg=null re-syncs it first
        self.ev("typeof focusSync==='function'&&focusSync()")
        if m == 'mkt':  # Market promotions lock shops: the tests play every shop ("Open all markets")
            self.ev("S.mopen=true")
        # language pack progression locks packs: the tests play every pack ("Enable all language packs");
        # progression_suite tests the locks themselves
        self.ev("S.apk=true")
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
            if mode == 'mkt' and self.ev("!!document.querySelector('#serve:disabled')"):
                # Serve stays greyed out until something is picked (Dec 2026): put one thing on the counter / pick an option
                self.ev("(document.querySelector('#stage .mki:not(.empty)')||document.querySelector('#stage .bkopts button')||document.querySelector('#stage .fxb')||{click(){}}).click()")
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
          if(sh.kind==='items'){const n=sh.resto?3:Math.min(3,shopOrders(id).length);mktGo({t:id,n});
            for(let i=0;i<n;i++){sv.tray=sv.lines.map(l=>({c:l.c,q:l.q,col:l.col,size:l.size}));if(sv.rs){const m=sv.rs.o.mods;m.no.forEach(k=>sv.rs.no.add(k));m.ex.forEach(k=>sv.rs.ex.add(k));m.sd.forEach(k=>sv.rs.sdp.add(k))}if(sv.fx){sv.fx.room=sv.fx.o.room;sv.fx.thing=sv.fx.o.thing;if(sv.fx.wh)sv.fx.when=sv.fx.wh.k}const b=sv.right;mkServe(false);served++;if(sv.right>b)ok++;sv.i++;if(sv.i<sv.n)mktNext()}}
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
    # an extra-small shift (4 customers) through the real UI, in a shop with shelves and in a service, to the end screen
    for sid in ('fruta', 'reservas'):
        if not r.ev(f"SHOPS.some(s=>s.id==='{sid}')"):
            continue
        r.tab('mkt'); pg.click(f'#stage .shopc[data-v="{sid}"]'); pg.click('#stage .mseg button[data-v="4"]'); pg.wait_for_timeout(80)
        done = r.play('mkt', steps=60)
        r.check(done and r.ev("!!document.querySelector('#stage .mkend') && sv.n===4 && setupOf('mkt').n===4"), f'{code}: a 4-customer shift at {sid} did not reach its end screen')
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
    # Pet: buy a piece of clothing in Dress up (the kiosk is gone)
    if r.ev("hasPet() && !!petState().kind"):
        # a newborn (days 1-3, in its basket) can't dress up yet: make it a week old
        r.ev("petState().days=Math.max(petState().days||0,7);S.chips=Math.max(S.chips,500);S.petTest=false;paint()")
        r.tab('pet')
        before = r.ev('S.chips')
        k = r.ev("(()=>{const b=document.querySelector('#stage .pdsw .lk');if(!b)return '';const k=b.dataset.pi;b.click();return k})()")
        if r.check(bool(k), f'{code}: no locked item in Dress up'):
            r.check(r.ev('S.chips') < before and r.ev(f"!!wardrobe()['{k}'] && Object.values(petState().wear).includes('{k}')"),
                    f'{code}: buying {k} in Dress up did not work')

def picker_suite(r):
    """The side panel as a pack picker on the set-up screens of Study Hall, The Casino and Run."""
    pg = r.pg
    r.ev("setLang('es')"); pg.wait_for_timeout(200)
    for m in ('cards', 'bet', 'run'):
        r.tab(m)
        if not r.check(r.ev("pickActive()"), f'picker ({m}): side panel is not a picker on the set-up screen'):
            continue
        r.check(r.ev("document.querySelector('.mplay').hidden&&!document.querySelector('.mpick').hidden"),
                f'picker ({m}): All/In play should hide and One/Many show')
        ids = r.ev("[...document.querySelectorAll('#mini .mrow[data-f]')].map(b=>b.dataset.f)")
        if not r.check(len(ids) >= 3, f'picker ({m}): fewer than 3 packs in the side panel'):
            continue
        row = lambda f: pg.click(f'#mini .mrow[data-f="{f}"]')
        pg.click('.mpick [data-pm="one"]'); pg.wait_for_timeout(80)
        row(ids[0]); pg.wait_for_timeout(80); row(ids[1]); pg.wait_for_timeout(80)
        st = r.ev("""({t:pickCfg.cfg.t,on:[...document.querySelectorAll('#mini .mrow[aria-pressed=true]')].map(b=>b.dataset.f),
            grid:[...document.querySelectorAll('#stage [data-k=t]:not(.gparts) button[aria-pressed=true]:not(.psel)')].map(b=>b.dataset.v),many:!!document.querySelector('#stage .setup.many')})""")
        r.check(st['t'] == ids[1] and st['on'] == [ids[1]] and not st['many'], f'picker ({m}): One mode did not keep just the last pack: {st}')
        if m == 'cards':
            r.check(st['grid'] == [ids[1]], f'picker ({m}): main topic grid not in sync: {st["grid"]}')
        pg.click('.mpick [data-pm="many"]'); pg.wait_for_timeout(80)
        row(ids[0]); pg.wait_for_timeout(80); row(ids[2]); pg.wait_for_timeout(80)
        st = r.ev("""({t:pickCfg.cfg.t,on:[...document.querySelectorAll('#mini .mrow[aria-pressed=true]')].map(b=>b.dataset.f).sort(),
            many:!!document.querySelector('#stage .setup.many'),lab:tName(pickCfg.cfg.t),txt:document.querySelector('#stage').textContent,mem:!!(S.pickMany&&S.pickMany[mode])})""")
        want = sorted([ids[1], ids[0], ids[2]])
        r.check(sorted(st['t'].split('+')) == want and st['on'] == want and st['many'] and st['mem'],
                f'picker ({m}): Many mode did not add packs: {st["t"]} / {st["on"]}')
        # (the start bars no longer repeat the pack names, so only the label itself is checked)
        r.check(st['lab'] == '3 packs', f'picker ({m}): label should read "3 packs", got {st["lab"]!r}')
        # a set made from three packs plays through
        r.check(r.play(m, steps=140), f'picker ({m}): a set with 3 packs did not finish')
        r.tab(m)
        r.check(r.ev("pickActive()&&pickMany(mode)"), f'picker ({m}): Many was not remembered for this mode')
        pg.click('.mpick [data-pm="one"]'); pg.wait_for_timeout(80)
        r.check('+' not in r.ev("pickCfg.cfg.t"), f'picker ({m}): back to One should keep a single pack')
    # during a round the panel is the ordinary garden list again
    r.tab('cards'); r.key('Enter', 250)
    r.check(r.ev("!pickActive()&&!document.querySelector('#mini .mlist.picking')"), 'picker: still picking during a round')
    r.ev('inProg=null'); r.tab('bet'); r.tab('cards')


def progression_suite(r, pg):
    """Language pack progression (core/progression.js): starter packs, a pick after a first Solid, promotions, the override."""
    r.ev("setLang('es')"); pg.wait_for_timeout(300)
    r.ev("S.apk=false;S.pg={};paint()")
    r.tab('col'); r.ev("S.apk=false;unlockRefresh()"); pg.wait_for_timeout(150)
    start = ['cafe', 'num', 'col', 'adj', 'adv', 'gente', 'ani', 'ciudad', 'fruta', 'verb', 'pron']
    # pack splits (core/moves.js): a save from before the split keeps its progress per word, once
    mv = r.ev("""(()=>{const m=(PACK.moves||[])[0]; if(!m) return 'none';
      const old=Object.keys(m.ids)[0], nu=m.ids[old], keep={b:S.b,pg:S.pg,mv:S.mv,setup:S.setup};
      S.b={[old]:{b:4,d:1,t:1}}; S.pg={v:1,un:{ani:1},sol:{},pk:0}; S.mv={}; S.setup={cards:{t:'ani',n:12}};
      packMoves(); const ok=!!S.b[nu] && !S.b[old] && S.pg.un.wild===1 && S.setup.cards.t==='ani+wild' && S.mv[String(m.v)];
      packMoves(); const once=!!S.b[nu];
      Object.assign(S,keep); return ok && once ? 'ok' : JSON.stringify([S.b,S.pg])})()""")
    r.check(mv in ('ok', 'none'), f'pack moves: old progress should follow its words once, got {mv}')
    got = r.ev("openFAM().map(f=>f.id)")
    r.check(sorted(got) == sorted(start) or set(start) <= set(got), f'progression: a fresh language should open the starter packs, got {got}')
    r.check(r.ev("document.querySelectorAll('#stage .bed').length") == len(got), 'progression: the Garden should show only unlocked packs')
    r.check(r.ev("wLvNeed('medium').length>0 && wLvNeed('easy').length===0"), 'progression: Witness Medium should need packs, Easy none')
    r.check(r.ev("!pickable().some(f=>f.id==='verb3') && pickable().some(f=>f.id==='verb2')"), 'progression: Verbs 3 needs Verbs 2 first')
    # a first Solid earns one pick; the picker opens; picking unlocks the pack
    r.ev("C.filter(c=>c.o==='num').forEach(c=>S.b[c.id]={b:4,d:Date.now()+9e8,t:1});progCheck()")
    pg.wait_for_timeout(700)
    r.check(r.ev("!!(document.getElementById('unl')||{}).open"), 'progression: the picker did not open after a first Solid')
    pg.click('#unl [data-unp="ropa"]'); pg.click('#unlgo'); pg.wait_for_timeout(200)
    r.check(r.ev("!!pg().un.ropa && pg().pk===0"), 'progression: picking Clothes did not unlock it')
    r.ev("progCheck()"); pg.wait_for_timeout(600)
    r.check(not r.ev("!!(document.getElementById('unl')||{}).open"), 'progression: the same Solid earned a second pick')
    r.ev("promoPacks('farmacia')")
    r.check(r.ev("!!pg().un.body"), 'progression: a promotion to the pharmacy should unlock Body & health')
    # Market: with Open all markets on, a perfect shift doesn't count toward promotion; with it off, it does
    r.check(r.ev("(()=>{const m=S.mopen,p=mkP(),was=JSON.stringify(p.done);S.mopen=true;mkAfterShift({n:7,right:7,shop:'zz'});const on=!p.done.zz;S.mopen=false;mkAfterShift({n:7,right:7,shop:'zz'});const off=!!(p.done.zz&&p.done.zz[7]);p.done=JSON.parse(was);S.mopen=m;return on&&off})()"), 'market: a shift counted while Open all markets was on (or not when off)')
    r.ev("S.apk=true;paint()")
    r.check(r.ev("openFAM().length===FAM.length"), 'progression: Enable all language packs should open every pack')


def testmode_suite(r, pg):
    """Games behind Test mode (Settings): their tabs show only with it on; each plays a round."""
    r.ev("setLang('es')"); pg.wait_for_timeout(300)
    r.ev("S.petTest=false;tabs()")
    r.check(not r.ev("!!document.querySelector('#tabs [data-m=\"drop\"]')"), 'test mode: the Letter drop tab shows with Test mode off')
    r.ev("S.petTest=true;S.tg=['drop','dlv','pvw','sgn','thr'];tabs()")
    r.tab('trn')
    pg.click('#sgo'); pg.wait_for_timeout(300)
    for _ in range(3):
        r.ev("sb.cur.toks.forEach((t,j)=>{const b=[...document.querySelectorAll('#sntbank [data-tk]:not([disabled])')].find(x=>sb.cur.toks[+x.dataset.tk]===t);b.click()})")
        r.key('Enter', 120)
        r.check(r.ev("!!document.querySelector('#sntres .res.good')"), 'sentences: the right order was not accepted')
        r.key('Enter', 150)
    r.check(r.ev("sb.right")==3, f'sentences: expected 3 right, got {r.ev("sb.right")}')
    # Endless: three wrong orders end the game; the scene has a time of day
    r.ev("trnGo({t:'m',n:-1})")
    r.check(r.ev("sb.endless && sb.lives===3 && stageEl.dataset.tod==='dawn'"), 'trains endless: did not start at sunrise with 3 lives')
    for _ in range(3):
        r.ev("const cu=sb.cur;cu.picked=cu.toks.map((t,j)=>j).reverse();if(cu.toks.join()===cu.toks.slice().reverse().join())cu.picked.push(cu.picked.shift());sntCheck()")
        pg.click('#nx'); pg.wait_for_timeout(100)
    r.check(r.ev("inProg===null && !!document.querySelector('.sntend')"), 'trains endless: three wrong orders did not end the game')
    # Letter drop: the word list loads and 10 letters drop
    r.ev("inProg=null")
    r.tab('drop')
    pg.click('#sgo'); pg.wait_for_timeout(1200)
    for _ in range(60):  # a word or a bomb keeps the grid busy for a moment: wait for it
        if r.ev("ld.i>=10 || inProg!=='drop'"): break
        r.ev("(()=>{if(ld.busy)return;const cs=[...document.querySelectorAll('.ldcol:not([disabled])')];if(cs.length)cs[Math.floor(Math.random()*cs.length)].click()})()")
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(1500)
    r.check(r.ev("ld && ld.i>=8 && ld.score>=8 && LDW.set.size>1000"), f'letter drop: letters did not drop or score, got {r.ev("ld&&[ld.i,ld.score]")}')
    delivery_suite(r, pg)
    preview_suite(r, pg)
    first_round_suite(r, pg)
    signs_suite(r, pg)
    three_suite(r, pg)
    dna_suite(r, pg)
    r.ev("S.petTest=false;tabs();start()")


def dna_suite(r, pg):
    """The DNA packs (docs/dna.md): open from the start, and a set can be one or more groups inside a pack."""
    for c in ('sv', 'es'):
        r.ev(f"inProg=null;S.apk=0;setLang('{c}').then(()=>0)")
        r.check(r.ev("FAM.filter(f=>f.dna).length===4 && FAM.filter(f=>f.dna).every(f=>packOpen(f.id))"), f'dna {c}: the four packs should be open')
        r.ev("setPickMany(false);switchTo('cards');setup('cards');panelPick('');miniOpen.dptm=true;paintMini()")
        r.ev('document.querySelector(`#mini [data-f="dptm:often"]`).click()')
        r.check(r.ev("newSet('cards',setupOf('cards')).q.every(c=>c.grp==='often')"), f'dna {c}: one group picked, but other words came too')
        r.ev('document.querySelector(`#gparts [data-v="dptm:when"]`).click()')
        r.check(r.ev("setupOf('bet').t") == 'dptm:often+dptm:when', f'dna {c}: a second group should join the first')
        r.ev("document.querySelector('#gparts [data-v=dptm]').click()")
        r.check(r.ev("setupOf('bet').t") == 'dptm', f'dna {c}: “All of it” should pick the whole pack')
        r.ev("panelPick('');S.apk=true")


def three_suite(r, pg):
    """Three in a row (games/three.js, Test mode): off until switched on; every slice starts, a swap without a match is refused,
    one with a match scores, and a game of moves ends."""
    r.ev("inProg=null;S.petTest=true;S.tg=[];setLang('sv').then(()=>0)")
    r.ev("tabs()")
    r.check(not r.ev("!!document.querySelector('#tabs [data-m=\"thr\"]')"), 'three: in the header before it was switched on')
    r.ev("S.tg=['drop','dlv','pvw','sgn','thr'];tabs()")
    for c in ('sv', 'es'):
        r.ev(f"setLang('{c}').then(()=>0)")
        r.tab('thr')
        pg.wait_for_function("window.__ev('thWords().length')", timeout=10000)
        for v in ('pair', 'kind', 'function', 'aspect', 'dna'):
            r.ev("inProg=null;setup('thr')")
            r.ev(f"document.querySelector('[data-k=v] [data-v={v}]').click()")
            pg.click('#sgo'); pg.wait_for_timeout(500)
            r.check(r.ev("document.querySelectorAll('.tht').length===56 && !thRuns(tr3.b).length && thMoves(tr3.b).length>0"), f'three {c} {v}: the board is not right')
        r.ev("(()=>{const ok=new Set(thMoves(tr3.b).map(String));for(let i=0;i<55;i++)if(i%8<7&&!ok.has(i+','+(i+1)))return thTry(tr3,i,i+1)})()")
        r.check(r.ev("tr3.moves===0 && tr3.pts===0"), f'three {c}: a swap without a match was allowed')
        r.ev("thFlip(tr3,0);thFlip(tr3,9)")
        r.check(r.ev("document.querySelectorAll('.tht.flip').length===1 && tr3.flip===tr3.b[9].id"), f'three {c}: more than one block is turned over')
        r.ev("tr3.goal=1;thTry(tr3,...thMoves(tr3.b)[0])")
        pg.wait_for_function("window.__ev('!!document.querySelector(\".thend\")')", timeout=30000)
        r.check(r.ev("tr3.moves===1 && tr3.pts>=30 && inProg===null"), f'three {c}: the game did not end after its last move')


def signs_suite(r, pg):
    """Signs (games/signs.js, Test mode): a round of each kind in each language that has it, nothing recorded."""
    r.ev("inProg=null;S.petTest=true;S.tg=['drop','dlv','pvw','sgn','thr'];setLang('fr').then(()=>0)")
    r.check(not r.ev("!!document.querySelector('#tabs [data-m=\"sgn\"]')"), 'signs: the tab shows for a language without signs')
    for c in ('es', 'de', 'sv'):
        r.ev(f"setLang('{c}').then(()=>0)")
        r.tab('sgn')
        pg.wait_for_function("window.__ev('document.querySelectorAll(\".sgw\").length')", timeout=10000)
        was = r.ev("JSON.stringify([S.b,S.chips])")
        for v in ('words', 'questions', 'door'):
            r.ev(f"document.querySelector('.sgk[data-v={v}]').click();document.querySelector('.sgfs [data-v=\"7\"]').click()")
            pg.click('#sgo'); pg.wait_for_timeout(150)
            for i in range(7):
                if v == 'door':
                    r.ev("sg.cur.in.forEach(g=>document.querySelector(`.sgguest[data-g=${g}]`).click())")
                    pg.click('#sgopen')
                else:
                    n = r.ev("document.querySelectorAll('.sgp').length")
                    r.check(n == 4, f'signs {c} {v}: {n} signs, not 4')
                    r.ev("document.querySelector(`.sgp[data-id=${sg.cur.id}]`).click()")
                r.check(r.ev("sg.right") == i + 1, f'signs {c} {v}: the right answer was not accepted')
                r.key('Enter', 40)
            r.check(r.ev("inProg===null && !!document.querySelector('.sgend')"), f'signs {c} {v}: no end screen after 7')
            pg.click('#endx'); pg.wait_for_timeout(80)
        r.check(r.ev("JSON.stringify([S.b,S.chips])") == was, f'signs {c}: word progress or chips changed')


def first_round_suite(r, pg):
    """The first round (games/first-round.js, Test mode): the button, 7 questions, the score card, nothing recorded."""
    r.ev("S.petTest=false;setLang('sv').then(()=>0)")
    r.ev("openWelcome(false)")
    r.check(not r.ev("!!document.querySelector('#welfr')"), 'first round: the button shows with Test mode off')
    r.ev("S.petTest=true;S.tg=['drop','dlv','pvw','sgn','thr'];welRender()")
    r.check(r.ev("!!document.querySelector('#welfr')"), 'first round: no button for Swedish in Test mode')
    r.ev("setLang('ja').then(()=>welRender())")
    r.check(not r.ev("!!document.querySelector('#welfr')"), 'first round: the button shows for a language without questions')
    for c in ('de', 'es', 'fr', 'en'):
        r.ev(f"setLang('{c}').then(()=>welRender())")
        r.check(r.ev("!!document.querySelector('#welfr')"), f'first round: no button for {c}')
    pg.wait_for_timeout(100)
    r.check('Första rundan' in r.ev("document.querySelector('#welfr').textContent"), 'first round: the button is not in Swedish in the English course')
    r.ev("setLang('sv').then(()=>welRender())")
    words = "JSON.stringify([S.b,S.streak,S.last])"
    r.ev("S.chips<20&&earn(20)")
    r.ev("localStorage.removeItem(FR_KEY);frSeenAll=null")
    was = r.ev(words)
    pg.click('#welfr')
    pg.wait_for_function("window.__ev('!!document.querySelector(\".frq\")')", timeout=10000)
    for size in ((1366, 900), (390, 844)):
        pg.set_viewport_size({'width': size[0], 'height': size[1]})
        if size[0] == 390: pg.click('#same')
        pg.wait_for_timeout(200)
        for i in range(7):
            r.close_dialogs()
            r.check(r.ev("inProg==='bet' && bs.i") == i, f'first round: not at question {i + 1}')
            r.check(r.ev("!!document.querySelector('.opts.slot.hid') && !!document.querySelector('.frask')"), 'first round: the answers show before the bet')
            r.key('1', 80)
            step = r.ev("bs.log.length?frStep(bs.log[bs.log.length-1]):0")
            n = r.ev("document.querySelectorAll('.opts .tile').length")
            r.check(n == (4 if step in (1, 2) else 6), f'first round: {n} answers at step {step}')
            r.check(r.ev("[...document.querySelectorAll('.opts .tile')].every(b=>{const t=b.querySelector('.tx');return t.scrollHeight<=b.clientHeight&&t.scrollWidth<=t.clientWidth+1})"),
                    f'first round: an answer does not fit its tile at {size[0]} px')
            r.check(r.ev("(()=>{scrollTo(60,scrollY);const x=scrollX;scrollTo(0,scrollY);return x===0})()"), f'first round: sideways scroll at {size[0]} px')
            if n == 6:
                cols = r.ev("new Set([...document.querySelectorAll('.opts .tile')].map(b=>b.offsetLeft)).size")
                r.check(cols == (1 if size[0] == 390 else 2), f'first round: {cols} answer columns at {size[0]} px')
            r.key(str(n), 80)  # the last answer's own key (5 and 6 are new)
            r.check(r.ev("bs.log.length") == i + 1 and r.ev("!!document.querySelector('.fb[data-done]')"), 'first round: the key did not answer')
            r.check(not r.ev("!!document.querySelector('#rlb')"), 'first round: there is a replay list button')
            r.close_dialogs()
            r.key('Enter', 120)
        r.close_dialogs()
        r.check(r.ev("inProg===null && document.querySelectorAll('.frt tbody tr').length===7 && document.querySelectorAll('.frcats .on').length===1"),
                f'first round: no score card after 7 questions at {size[0]} px')
        r.check(r.ev("(()=>{scrollTo(60,scrollY);const x=scrollX;scrollTo(0,scrollY);return x===0})()"), f'first round: the score card scrolls sideways at {size[0]} px')
    pg.set_viewport_size({'width': 1366, 'height': 900})
    r.check(r.ev("Object.keys(JSON.parse(localStorage.getItem('sprakvind-first-round')).sv).length") == 14, 'first round: a question came back in the second round')
    r.check(r.ev(words) == was, 'first round: something was recorded on words or the streak')
    pg.click('#endx'); pg.wait_for_timeout(100)
    r.check(r.ev("mode==='bet' && !!document.querySelector('#sgo')"), 'first round: Exit did not go to the Casino start screen')
    # the normal Casino is the same afterwards: four tiles, its own keys and replay list
    pg.click('#stage [data-k="n"] button'); pg.click('#sgo')
    pg.wait_for_function("window.__ev('!!document.querySelector(\".bchips\")')", timeout=10000)
    r.close_dialogs(); r.key('1', 80); r.key('1', 80)
    r.check(r.ev("document.querySelectorAll('.opts.tiles:not(.six) .tile').length===4 && !!document.querySelector('#rlb')"), 'casino: changed after a first round')
    # the English course is for Swedish speakers: every text of the score card is Swedish, in every category
    r.ev("inProg=null;setLang('en').then(()=>0)")
    left = r.ev("""FR_CATS.flatMap(c=>[c.n,c.d,c.mkt,c.cas]).concat(FR_STEPS,Object.values(FR_READ),['Step','Picked','Reading','Time','Score card',
      'What the game would set','Casino and Arcade','Small words to train','None: every answer was right.','Play as a new player','First round · English'])
      .filter(t=>tr(t)===t)""")
    r.check(not left, f'first round: not in Swedish in the English course: {left}')
    r.ev("inProg=null;S.petTest=false;setLang('es').then(()=>{tabs();start()})")


def preview_suite(r, pg):
    """Preview (Test mode; games/preview.js): every order and shelf item shows, marks last, the export has only the marked."""
    r.ev("setLang('es')"); pg.wait_for_timeout(300)
    r.ev("inProg=null;S.petTest=true;S.tg=['drop','dlv','pvw','sgn','thr'];sessionStorage.removeItem(PVKEY);tabs()")
    r.tab('pvw')
    # every language, every market: all the file's orders are listed, every word has a picture
    bad = r.ev("""(async()=>{const bad=[];for(const L of pvLangs()){await ensureLang(L);for(const s of pvShops(packOf(L))){
      const rs=pvData(L,s.id).groups.flatMap(g=>g.rows),have=new Set(rs.flatMap(x=>x.ents.map(e=>e.t)));
      for(const o of (s.orders||[]).concat(s.more||[]))for(const t of [o.t,o.hard&&o.hard.t])if(t&&!have.has(t))bad.push(L+' '+s.id+': '+t);
      if(!rs.length)bad.push(L+' '+s.id+': empty');for(const x of rs)if(!x.pic)bad.push(L+' '+s.id+': no picture: '+x.w)}}return bad.slice(0,5)})()""")
    r.check(bad == [], f'preview: missing {bad}')
    # New pictures: every redrawn picture has its three versions, and the game draws the new one
    pg.click('[data-shop="*pics"]'); pg.wait_for_selector('.pvpic')
    n = r.ev("[pvPicRows('es').length,document.querySelectorAll('.pvpic figure svg').length,pvPicRows('es').filter(x=>x.pics.some(p=>!p[1])||new Set(x.pics.map(p=>p[1])).size<3).length]")
    r.check(n[0] > 0 and n[1] == 3 * n[0] and n[2] == 0, f'preview: new pictures {n}')
    pg.click('[data-shop="cafe"]')
    # the same things as on the game's own shelves
    diff = r.ev("SHOPS.filter(s=>goodsShop(s)||s.id==='farmacia').filter(s=>shopItems(s.id).map(c=>c.es).sort().join()!==pvData('es',s.id).groups[0].rows.map(x=>x.w).sort().join()).map(s=>s.id)")
    r.check(diff == [], f'preview: not the same items as the shelf in {diff}')
    # mark a word (Redo) and, by its note, a sentence; filter it out, look at another language: both are exported
    row = pg.locator('.pvw:not(.pvtpl)').nth(0)
    row.locator('.pvb').click()
    row.locator('.pvr .pvck').nth(1).click()
    row.locator('.pvs .pvnote').nth(0).fill('too stiff')
    pg.click('[data-tg="basic"]'); pg.click('[data-tg="notes"]')
    pg.select_option('#pvlang', 'de'); pg.wait_for_timeout(300)
    r.check(r.ev("S.lang") == 'es', 'preview: picking a language there changed the language being played')
    r.ev("window.__dl=dlFile;dlFile=(n,t)=>{window.__out=[n,t]}")
    pg.click('#pvexp')
    out = json.loads(r.ev("(dlFile=window.__dl,window.__out[1])"))
    got = [(i['kind'], i['change'], i['redo'], i.get('note')) for i in out['items']]
    r.check(out['format'] == 'sprakvind-review/1' and got == [('sentence', True, False, 'too stiff'), ('word', False, True, None)], f'preview: the export is wrong: {got}')
    r.ev("sessionStorage.removeItem(PVKEY);PV.m={};PV.basic=PV.notes=true;PV.lang='es'")


def delivery_suite(r, pg):
    """Delivery (Test mode; games/delivery*.js): the maps, a shift per job, unlocks, and orders in every language."""
    r.ev("setLang('es')"); pg.wait_for_timeout(300)
    r.ev("S.petTest=true;S.tg=['drop','dlv','pvw','sgn','thr'];tabs()")
    # the maps: every place can reach every other by road, and no two buildings overlap
    r.check(r.ev("""(()=>{let bad=0;for(const m of DLV_MAPS){dvGraph(m);for(const a of m.places)for(const c of m.places){const w=dvWay(m,a.stop,c.stop);if(a!==c&&(!w.length||dvK(...w[0])!==a.stop))bad++}}return bad})()""") == 0, 'delivery: a place on a map cannot be reached by road')
    r.check(r.ev("""(()=>{const o=[];for(const m of DLV_MAPS){const ps=m.places.filter(p=>!p.a);for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],c=ps[j];if(a.x<c.x+c.w+2&&c.x<a.x+a.w+2&&a.y<c.y+c.h+2&&c.y<a.y+a.h+2)o.push(m.id+':'+a.id+'/'+c.id)}}return o.join(', ')})()""") == '', 'delivery: two buildings overlap on a map')
    # a shift of 4, all right; the car drives; the perfect shift is recorded
    r.ev("inProg=null;S.dlv={};S.dvo=false;S.dvj=false;S.setup.dlv={t:'pueblo',n:4,j:'food'}")
    r.tab('dlv')
    pg.click('#sgo'); pg.wait_for_timeout(300)
    for _ in range(4):
        r.ev("(()=>{const o=dv.cur.o;dvTap(o.r);o.dishes.forEach(d=>{for(let i=0;i<d.q;i++)document.querySelector(`.dvdish[data-w=\"${d.w}\"]`).click()});dvTap(o.h)})()")
        pg.click('#dvdrive')
        for _ in range(60):
            if r.ev("dv.phase==='res'"): break
            pg.wait_for_timeout(100)
        pg.click('#dvdrive'); pg.wait_for_timeout(100)
    r.check(r.ev("!!document.querySelector('.dvend') && S.dlv.done['food:pueblo'] && S.dlv.done['food:pueblo'][4]===1"), f'delivery: a perfect shift of 4 was not recorded, got {r.ev("JSON.stringify(S.dlv)")}')
    r.check(r.ev("!dvOpen('food','ciudad') && !dvJobOpen('courier')"), 'delivery: the second map or the courier opened after one shift')
    # with Unlock all maps on (Settings → Delivery), a perfect shift doesn't count
    r.ev("S.dvo=true;inProg=null;dlvGo({t:'ciudad',n:7,j:'food'});dv.right=7;dvEnd();S.dvo=false")
    r.check(r.ev("!S.dlv.done['food:ciudad'] && /didn’t count/.test(document.querySelector('#stage').textContent)"), 'delivery: a shift counted while Unlock all maps was on')
    # every map done in Food opens the courier, with every map open; a courier order picks up at a shop
    r.ev("DLV_MAPS.forEach(m=>S.dlv.done['food:'+m.id]={4:1,7:1,12:1,20:1})")
    r.check(r.ev("dvJobOpen('courier') && dvOpen('courier','ciudad')"), 'delivery: Food done on every map did not open the courier everywhere')
    r.check(r.ev("(()=>{const o=dvJob('courier').order(dvMap('ciudad'),null);return o.r.startsWith('s-')&&o.t.length>20})()"), 'delivery: a courier order did not come from a shop')
    # Taxi (after the courier): a right answer on 6 generated orders; the passengers are in the group
    r.ev("DLV_MAPS.forEach(m=>S.dlv.done['courier:'+m.id]={4:1,7:1,12:1,20:1})")
    r.check(r.ev("dvJobOpen('taxi')"), 'delivery: the courier done on every map did not open the taxi')
    r.ev("inProg=null;dlvGo({t:'ciudad',n:4,j:'taxi'})")
    r.check(r.ev("(()=>{let ok=0;for(let i=0;i<6;i++){const o=dvtOrder(dvMap(i%2?'pueblo':'ciudad'),null);if(o.group.length===5&&o.who.every(id=>o.group.some(x=>x.id===id))&&o.group.filter(x=>o.who.some(id=>dvtSame(x,o.group.find(y=>y.id===id)))).length===o.who.length&&/[.?]$/.test(o.t))ok++}return ok})()") == 6, 'delivery taxi: an order was malformed or a look-alike matched a passenger')
    r.ev("(()=>{const c=dv.cur,o=c.o;c.from=o.from;c.stops=o.stops.slice();c.who=o.who.slice();dv.job.upd(dv)})()")
    pg.click('#dvdrive')
    for _ in range(60):
        if r.ev("dv.phase==='res'"): break
        pg.wait_for_timeout(100)
    r.check(r.ev("dv.right===1"), 'delivery taxi: the right answer was not accepted')
    # School bus (after the taxi): the right stop and every child at the right school, on every map
    r.ev("DLV_MAPS.forEach(m=>S.dlv.done['taxi:'+m.id]={4:1,7:1,12:1,20:1})")
    r.check(r.ev("dvJobOpen('bus') && !dvJobOpen('amb')"), 'delivery: the taxi done on every map did not open the school bus (only)')
    r.check(r.ev("DLV_MAPS.every(m=>m.places.filter(p=>p.k==='sch').length===3&&m.places.filter(p=>p.k==='stop').length===2)"), 'delivery: a map lacks its 3 schools or 2 bus stops')
    r.ev("inProg=null;dlvGo({t:'lago',n:4,j:'bus'})")
    r.ev("(()=>{const c=dv.cur,o=c.o;c.from=o.from;c.as=Object.assign({},o.as);dv.job.upd(dv)})()")
    pg.click('#dvdrive')
    for _ in range(60):
        if r.ev("dv.phase==='res'"): break
        pg.wait_for_timeout(100)
    r.check(r.ev("dv.right===1"), 'delivery school bus: the right answer was not accepted')
    # Ambulance (after the school bus): the right place, patient and body part; the ambulance ends at the hospital
    r.ev("DLV_MAPS.forEach(m=>S.dlv.done['bus:'+m.id]={4:1,7:1,12:1,20:1})")
    r.check(r.ev("dvJobOpen('amb')"), 'delivery: the school bus done on every map did not open the ambulance')
    r.ev("inProg=null;dlvGo({t:'pueblo',n:4,j:'amb'})")
    r.ev("(()=>{const c=dv.cur,o=c.o;c.from=o.from;c.who=o.who.slice();c.part=o.part;dv.job.upd(dv)})()")
    pg.click('#dvdrive')
    for _ in range(60):
        if r.ev("dv.phase==='res'"): break
        pg.wait_for_timeout(100)
    r.check(r.ev("dv.right===1 && dv.car===dvMap('pueblo').places.find(p=>p.id==='hosp').stop"), 'delivery ambulance: the right answer was not accepted or it did not end at the hospital')
    # every language: the maps and jobs it offers make orders with no gaps (Japanese has none yet); leave the shift
    # first, or changing language asks "Leave this shift?"
    r.ev("inProg=null;start()")
    for code in LANGS:
        r.ev(f"setLang('{code}')"); pg.wait_for_timeout(800)
        res = r.ev("""(()=>{if(!dvL())return {none:1};const bad=[];let n=0;for(const j of dvJobs())for(const m of dvMaps())for(let i=0;i<4;i++){const o=j.order(m,null);n++;if(/undefined|\\{|\\}/.test(o.t+o.en))bad.push(j.id+'@'+m.id+': '+o.t+' || '+o.en)}return {n,bad:bad.slice(0,2)}})()""")
        if res.get('none'):
            r.check(code == 'ja', f'delivery {code}: no Delivery material')
        else:
            r.check(res['n'] > 0 and not res['bad'], f'delivery {code}: orders with gaps: {res}')
    r.ev("setLang('es')"); pg.wait_for_timeout(300)


def trains_suite(r, pg):
    """Trains: Question mode, How tricky? extra words and the level unlocks (games/trains-tricky.js)."""
    play = ("sb.cur.toks.forEach(t=>{const b=[...document.querySelectorAll('#sntbank [data-tk]:not([disabled])')]"
            ".find(x=>sb.cur.all[+x.dataset.tk]===t);b.click()})")
    for code in ['es', 'de', 'sv']:
        r.ev(f"setLang('{code}')"); pg.wait_for_timeout(400)
        # no Library pick (an earlier suite may leave packs picked that have no questions)
        r.ev("S.tdo=false;S.tpp=false;S.trp={};inProg=null;S.setup.trn={t:'m',n:4,md:'q',d:'x'};S.setup.cards=Object.assign({},S.setup.cards,{t:''})")
        r.tab('trn'); pg.wait_for_timeout(200)
        r.check(r.ev("[...document.querySelectorAll('.trlv button')].filter(b=>b.disabled).length") == 3, f'{code} trains: Medium, Hard and Expert should start locked')
        r.check(r.ev("document.querySelector('.trlv [aria-pressed=\"true\"]').dataset.v") == 'e', f'{code} trains: a locked saved level should fall back to Easy')
        # Question mode, Expert (open all): the question shows, extras come along, the right answer is accepted
        r.ev("S.tdo=true;trnGo({t:'m',n:4,md:'q',d:'x'})"); pg.wait_for_timeout(150)
        r.check(r.ev("inProg==='trn' && sb.qm && sb.i===0"), f'{code} trains: the Question game did not start')
        for _ in range(4):
            r.check(r.ev("sb.qm && !!sb.cur.c.q && document.querySelector('.sntask').textContent===sb.cur.c.q[0]"), f'{code} trains: the question is not shown')
            n = r.ev("sb.cur.all.length-sb.cur.toks.length")
            r.check(3 <= n <= 7, f'{code} trains: Expert gave {n} extra words')
            r.ev(play); r.key('Enter', 120)
            r.check(r.ev("!!document.querySelector('#sntres .res.good')"), f'{code} trains: the right answer was not accepted with extras')
            r.key('Enter', 150)
        r.check(r.ev("sb.right") == 4 and r.ev("!!document.querySelector('.sntend')"), f'{code} trains: the question game did not end with 4 right')
        # the extra words never repeat a word of the answer, and stay within the counts
        bad = r.ev("""(()=>{const bad=[];for(const d of ['m','h','x'])for(const qm of [false,true])for(const c of C.filter(c=>c.q).slice(0,120)){
            const toks=sntToks(c.x[0]).map(t=>t.replace(/\s*[.!?]+$/,'').replace(/^[¿¡]/,'').toLowerCase()),ex=trExtras(toks,d,qm,c);
            if(d==='x'?ex.length<3||ex.length>7:ex.length>Math.ceil(toks.length/2))bad.push([d,c.x[0],ex]);
            if(ex.some(e=>toks.includes(e.toLowerCase())))bad.push(['repeats',c.x[0],ex]);}return bad.slice(0,4)})()""")
        r.check(not bad, f'{code} trains: extra words out of range or repeating the answer: {bad}')
        # unlocks: one perfect game of 4, 7, 12, 20 at the top level opens the next; Open all doesn't count
        r.ev("S.tdo=false;S.trp={}")
        for n in [4, 7, 12]:
            r.ev(f"trAfter({{right:{n},n:{n},cfg:{{d:'e'}},pk:[]}})")
        r.check(r.ev("trTop([])") == 0, f'{code} trains: Medium opened before all four sizes')
        r.ev("trAfter({right:19,n:20,cfg:{d:'e'},pk:[]})")
        r.check(r.ev("trTop([])") == 0, f'{code} trains: an imperfect game counted')
        r.ev("trAfter({right:20,n:20,cfg:{d:'e'},pk:[]})")
        r.check(r.ev("trTop([])") == 1, f'{code} trains: four perfect sizes did not open Medium')
        r.ev("S.tdo=true;[4,7,12,20].forEach(n=>trAfter({right:n,n,cfg:{d:'m'},pk:[]}));S.tdo=false")
        r.check(r.ev("trTop([])") == 1, f'{code} trains: games with Open all difficulties on counted')
        r.ev("[4,7,12,20].forEach(n=>trAfter({right:n,n,cfg:{d:'e'},pk:[]}))")
        r.check(r.ev("trTop([])") == 1, f'{code} trains: perfect Easy games counted toward Hard')
        # per word pack: picked packs get their own ticks; with no pick the overall levels apply
        r.ev("S.tpp=true;[4,7,12,20].forEach(n=>trAfter({right:n,n,cfg:{d:'e'},pk:['ani','col']}))")
        r.check(r.ev("[trTop(['ani']),trTop(['ani','num']),trTop([])]") == [1, 0, 1], f'{code} trains: per-pack levels wrong: {r.ev("[trTop(['ani']),trTop(['ani','num']),trTop([])]")}')
        r.ev("S.tpp=false;S.trp={};inProg=null")
    r.ev("setLang('fr')"); pg.wait_for_timeout(400)
    r.tab('trn'); pg.wait_for_timeout(200)
    r.check(not r.ev("document.querySelector('.trmd [data-v=\"q\"]').disabled"), 'fr trains: Question mode should be open (starter packs have questions)')
    # French puts a space before ! ? : (bug report 13 Dec 2026): punctuation is never a carriage of its own (it was an empty one)
    bad = r.ev("C.filter(c=>c.x&&c.x[0]).map(c=>c.x[0]).filter(t=>sntToks(t).some(w=>!/[\\p{L}\\p{N}]/u.test(w))||sntTiles(t).some(w=>!/[\\p{L}\\p{N}]/u.test(w))).slice(0,4)")
    r.check(not bad, f'fr trains: carriages with no word: {bad}')
    r.check(r.ev("sntTiles('Le perroquet parle !').join('|')") == 'Le|perroquet|parle', 'fr trains: "parle !" should be one carriage')
    r.ev("S.tdo=true;S.setup.cards=Object.assign({},S.setup.cards,{t:''});trnGo({t:'m',n:4,md:'tr',d:'e'})"); pg.wait_for_timeout(150)
    for _ in range(4):
        r.ev(play); r.key('Enter', 120)
        r.check(r.ev("!!document.querySelector('#sntres .res.good')"), f'fr trains: the right order was not accepted: {r.ev("sb.cur.c.x[0]")}')
        r.key('Enter', 150)
    r.ev("S.tdo=false;inProg=null")
    r.ev("setLang('ja')"); pg.wait_for_timeout(400)
    r.ev("S.tdo=true;S.setup.cards=Object.assign({},S.setup.cards,{t:''});trnGo({t:'m',n:4,md:'q',d:'x'})"); pg.wait_for_timeout(150)
    r.check(r.ev("inProg==='trn' && sb.qm && sb.cur.all.length>sb.cur.toks.length"), 'ja trains: a Question game with extras did not start')
    r.ev(play); r.key('Enter', 120)
    r.check(r.ev("!!document.querySelector('#sntres .res.good')"), 'ja trains: the right answer was not accepted')
    r.ev("S.tdo=false;inProg=null")
    r.ev("setLang('es')")


def pet_levels(r, code, full):
    """Pocket pet "How tricky?": which levels are open on which day, and how many verbs each level uses."""
    pg = r.pg
    r.ev(f"setLang('{code}')"); pg.wait_for_timeout(200)
    if not r.ev('hasPet()'):
        return
    r.tab('pet')
    if r.ev("!!document.querySelector('#stage .pkind')"):
        pg.click('#stage .pkind'); pg.fill('#pname', 'Fini'); pg.wait_for_timeout(100)
        r.play('pet', steps=60); r.tab('pet')
    days0 = r.ev('S.pet.days||0')
    sizes = r.ev('[1,2,3,4].map(L=>petPool(L).length)')
    if full:
        r.check(sizes == [9, 18, 27, 40], f'{code}: pet verbs per level should be 9/18/27/40, got {sizes}')
    for days, want in ((0, [1, 2]), (4, [1, 2, 3]), (7, [1, 2, 3, 4])):
        r.ev(f'S.pet.days={days};save()'); r.tab('cards'); r.tab('pet')
        got = r.ev("[...document.querySelectorAll('#stage .plvseg button')].filter(b=>!b.disabled).map(b=>+b.dataset.v)")
        exp = want if full else [1]
        r.check(got == exp, f'{code}: pet levels open on day {days} should be {exp}, got {got}')
        locked = r.ev("[...document.querySelectorAll('#stage .plvseg button:disabled')].map(b=>b.textContent)")
        if full and days == 0:
            r.check(all('day 4' in t or 'day 7' in t for t in locked) and len(locked) == 2, f'{code}: locked pet levels should say which day: {locked}')
        if not full:
            r.check(all('coming soon' in t.lower() for t in locked), f'{code}: missing pet levels should say coming soon: {locked}')
    if full:
        pg.click('#stage .plvseg button[data-v="4"]'); pg.wait_for_timeout(80)
        r.check(r.ev("document.querySelectorAll('#stage .pmet li').length") == 5, f'{code}: level 4 should show the Wishes meter')
        pg.click('#stage [aria-labelledby] button[data-v="5"]') if r.ev("!!document.querySelector('#stage [data-k=n] button[data-v=\"5\"]')") else None
        r.key('Enter', 250)
        seen = set()
        for _ in range(40):
            st = r.ev("pv&&inProg?{lv:pv.lv,need:pv.need,opts:[...document.querySelectorAll('#stage .opts.tiles:not(.done) button')].length}:null")
            if not st:
                break
            r.check(st['lv'] == 4, f'{code}: pet visit should run at level 4, got {st["lv"]}')
            seen.add(st['need'])
            r.close_dialogs()
            if r.state()['tiles']:
                r.key('1')
            else:
                r.key('Enter', 100)
        r.check(r.play('pet', steps=60) or not r.ev('!!inProg'), f'{code}: level-4 pet visit did not finish')
        r.ev("S.setup.pet=Object.assign({},S.setup.pet,{t:'1'});save()")
    r.ev(f'S.pet.days={days0};save()'); r.tab('cards')


def ticket_suite(r, code, full):
    """El Mercado's ticket office with "More options" and "Harder sentences" in all four combinations."""
    pg = r.pg
    r.ev(f"setLang('{code}')"); pg.wait_for_timeout(200)
    r.tab('mkt')
    sid = r.ev("(SHOPS.find(s=>s.kind==='ticket')||{}).id||''")
    if not sid:
        return
    pg.click(f'#stage .shopc[data-v="{sid}"]'); pg.wait_for_timeout(80)
    ui = r.ev("""(()=>{const t=document.querySelector('#stage .tkctl');return t?{shown:!t.hidden,off:[...t.querySelectorAll('button')].filter(b=>b.disabled).length}:null})()""")
    if r.check(ui is not None and ui['shown'], f'{code}: ticket office options are not shown'):
        r.check(ui['off'] == (0 if full else 2), f'{code}: ticket office toggles should be {"enabled" if full else "disabled"}: {ui}')
    for more in ('off', 'on'):
        for hard in ('off', 'on'):
            res = r.ev(f"""(()=>{{S.hide=S.hide||{{}};S.hide.mkt=Object.assign({{}},S.hide.mkt,{{more:'{more}'}});
              const sh=SHOPS.find(s=>s.kind==='ticket');const n=14;mktGo({{t:sh.id,n,ch:'{hard}',dc:'off'}});let ok=0,served=0,xs=0,meals=0,hd=0,rows=0,keys=0;
              for(let i=0;i<n;i++){{const o=sv.fo;if(!o)break;
                if(sv.fkeys.includes('x'))keys++;if(document.querySelector('#stage .bkopts[data-f=x][data-multi]')&&document.querySelector('#stage .bkopts[data-f=meal]'))rows++;
                if((o.f.x||[]).length)xs++;if(o.f.meal)meals++;if(o.hard&&sv.txt===o.hard.t)hd++;
                for(const k of sv.fkeys){{if(k==='x')sv.form.x=(o.f.x||[]).slice();else if(o.f[k]!==undefined)sv.form[k]=String(o.f[k])}}
                const b=sv.right;formServe(false);served++;if(sv.right>b)ok++;sv.i++;if(sv.i<sv.n)mktNext()}}
              mktStop();inProg=null;
              let wrong=0,tried=0;if('{more}'==='on'&&{str(full).lower()}){{mktGo({{t:sh.id,n:6}});
                for(let i=0;i<6;i++){{const o=sv.fo;for(const k of sv.fkeys)if(k!=='x'&&o.f[k]!==undefined)sv.form[k]=String(o.f[k]);
                  sv.form.x=(o.f.x||[]).length?(o.f.x||[]).slice(1):['bike'];const b=sv.right;formServe(false);tried++;if(sv.right===b)wrong++;sv.i++;if(sv.i<sv.n)mktNext()}}
                mktStop();inProg=null}}
              return {{ok,served,xs,meals,hd,rows,keys,wrong,tried}}}})()""")
            tag = f'{code} ticket office more={more} hard={hard}'
            print(f'  {tag}:', res)
            r.check(res['served'] > 0 and res['ok'] == res['served'], f'{tag}: correct forms were not accepted: {res}')
            on = more == 'on' and full
            r.check(res['keys'] == (res['served'] if on else 0) and res['rows'] == (res['served'] if on else 0),
                    f'{tag}: extras and meal rows should {"" if on else "not "}be on the form: {res}')
            r.check(res['wrong'] == res['tried'], f'{tag}: a wrong set of extras was accepted: {res}')
            r.check((0 < res['hd'] < res['served']) if (hard == 'on' and full) else res['hd'] == 0, f'{tag}: chatty travellers (about 1 in 3) {"not " if hard == "on" else ""}seen: {res}')
            if not on:
                r.check(res['xs'] == 0 and res['meals'] == 0, f'{tag}: orders with extras showed up without More options: {res}')
    r.ev("S.hide.mkt=Object.assign({},S.hide.mkt,{more:'off',hard:'off'});save()")
    # one real shift through the UI with both options on
    if full:
        r.ev("S.hide.mkt=Object.assign({},S.hide.mkt,{more:'on'})")
        r.tab('cards'); r.tab('mkt'); pg.click(f'#stage .shopc[data-v="{sid}"]'); pg.wait_for_timeout(80)
        r.play('mkt', steps=25)
        r.ev("mktStop();inProg=null;S.hide.mkt=Object.assign({},S.hide.mkt,{more:'off',hard:'off'});save()")
    r.tab('cards')


def levels_suite(r, code):
    # Market customer levels (games/market-harder.js): Basic only = no extra sentences; Chatty / Decoy add some
    r.ev(f"setLang('{code}')"); r.pg.wait_for_timeout(400)
    for ch, dc in (('off', 'off'), ('on', 'off'), ('off', 'on'), ('on', 'on')):
        res = r.ev(f"""(()=>{{let extra=0,lvd=0,n=0,dec=0;for(let k=0;k<3;k++){{mktGo({{t:'cafe',n:20,ch:'{ch}',dc:'{dc}'}});
          for(let i=0;i<20;i++){{const t=sv.txt||'',o=sv.od&&sv.od.o;n++;if(o&&o.lv)lvd++;
            if(o&&t!==o.t)extra++;sv.i++;if(sv.i<sv.n)mktNext()}}mktStop();inProg=null}}return {{n,extra,lvd}}}})()""")
        tag = f'{code} market levels chatty={ch} decoy={dc}'
        print(f'  {tag}:', res)
        if ch == 'off' and dc == 'off':
            r.check(res['extra'] == 0 and res['lvd'] == 0, f'{tag}: Basic-only customers said more than the order: {res}')
        else:
            r.check(0 < res['extra'] + res['lvd'] < res['n'], f'{tag}: no Chatty/Decoy customers, or only those: {res}')


def counter_suite(r, code):
    """The Market's counter: lit tiles with a number, none after 6, the answer row by row; written orders that vary."""
    r.ev(f"setLang('{code}')"); r.pg.wait_for_timeout(400)
    res = r.ev("""(()=>{mktGo({t:'ropa',n:4});const tile=document.querySelector('#stage .mki[data-id]'),seq=[];
      for(let i=0;i<7;i++){tile.click();seq.push(tile.dataset.n||'-')}const none=sv.tray.length===0&&tile.getAttribute('aria-pressed')==='false';
      const g=sv.shelf.filter(c=>c.col&&c.col.length>1).slice(0,2),o=sv.shelf.filter(c=>!g.includes(c)),L=(c,q,col)=>({c,q,col,size:null,alts:[]});
      sv.lines=[L(g[0],2,g[0].col[0]),L(g[1],3,g[1].col[0]),L(o[0],1,null)];
      sv.tray=[{c:g[0],q:2,col:g[0].col[0],size:null},{c:g[1],q:3,col:g[1].col[1],size:null},{c:o[1],q:1,col:null,size:null}];
      const ks=mkGrade(sv).map(x=>x.k).join(' ');mkServe(false);
      const rows=[...document.querySelectorAll('#tray li')].map(x=>x.className.replace('ta ta-','')).join(' ');mktStop();inProg=null;
      return {seq:seq.join(''),none,ks,rows,right:sv.right}})()""")
    want = 'ok part extra miss'
    r.check(res == {'seq': '123456-', 'none': True, 'ks': want, 'rows': want, 'right': 0}, f'{code} market counter: {res}')
    # written orders: the new text, colours and numbers always belong together, and only change where they may
    v = r.ev("""(()=>{let n=0,col=0,num=0;const bad=[];for(const sh of SHOPS.filter(goodsShop))for(const o of sh.orders){
      const lines=(o.items||[]).map(i=>({c:itemOf(i.w),q:+i.q||1,col:i.col||null,size:i.size||null,alts:[]}));if(!lines.every(l=>l.c))continue;
      for(let k=0;k<4;k++){const x=mkVary({o,lines});n++;if(x.o===o){if(x.lines.some((l,i)=>l.q!==lines[i].q||l.col!==lines[i].col))bad.push(o.t);continue}
        x.lines.forEach((l,i)=>{const a=lines[i];if(l.col!==a.col)col++;if(l.q!==a.q)num++;
          if((a.col===null)!==(l.col===null)||(l.col&&!l.c.col.includes(l.col))||(a.q===1)!==(l.q===1)||l.q>6)bad.push(x.o.t);
          if((l.col!==a.col||l.q!==a.q)&&!varyNPs(varyLang(),l,l.q,l.col).some(p=>varyAt(varyLang(),x.o.t,p)||x.o.t.toLowerCase().includes(p.toLowerCase())))bad.push(x.o.t)})}}
      const k={...SHOPS.find(goodsShop).orders[0],keep:1},kept=mkVary({o:k,lines:[]}).o===k;return {n,col,num,kept,bad:bad.slice(0,3)}})()""")
    print(f'  {code} written orders that vary:', v)
    r.check(v['bad'] == [] and v['kept'] and v['col'] > 0 and (v['num'] > 0) == (code != 'ja'), f'{code} market written orders: {v}')


def welcome_suite(r, pg):
    """The welcome screen, the last activity on return, and the garden panel folding away."""
    W = "document.querySelector('#welc')"
    def reload():
        pg.wait_for_timeout(900)  # saving waits 600 ms
        pg.reload()
        pg.wait_for_function('window.__ev && document.querySelector("#tabs [data-m]")', timeout=20000)
        pg.wait_for_timeout(300)
    r.check(r.ev(W + '.open'), 'welcome: not shown on a first visit')
    r.check(r.ev("document.querySelectorAll('#welc [data-wl]').length") == len(LANGS), 'welcome: not one card per language')
    r.check(not r.ev("document.querySelector('#welc .welhow').open"), 'welcome: "How it works" should start folded')
    r.check(r.ev(W + '.contains(document.activeElement)'), 'welcome: focus is not inside the welcome screen')
    pg.click('#welc [data-wl="fr"]'); pg.wait_for_timeout(250)
    r.check(r.ev('LANG.code') == 'fr', 'welcome: picking French did not switch the language')
    r.check(r.ev(W + '.open') and r.ev("document.querySelector('#welc [data-wl=\"fr\"]').getAttribute('aria-pressed')") == 'true',
            'welcome: should stay open with French marked after picking it')
    pg.click('#welc [data-wl="es"]'); pg.wait_for_timeout(250)
    pg.click('#welc .welhow summary'); pg.wait_for_timeout(100)
    r.check(r.ev("document.querySelector('#welc .welhow').open"), 'welcome: "How it works" did not unfold')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    r.check(not r.ev(W + '.open'), 'welcome: Esc did not close it')
    r.check(r.ev('S.wel') == 1, 'welcome: closing it was not remembered')
    pg.click('#wlogo'); pg.wait_for_timeout(150)
    r.check(r.ev(W + '.open'), 'welcome: the Språkvind logo did not open it')
    pg.click('#welc #welx'); pg.wait_for_timeout(150)
    r.check(not r.ev(W + '.open'), 'welcome: the close button did not close it')
    pg.click('#wlogo'); pg.wait_for_timeout(150)
    pg.click('#welpet'); pg.wait_for_timeout(250)
    r.check(not r.ev(W + '.open') and r.ev('mode') == 'pet', 'welcome: the pet button did not open the pocket pet')
    for m in ['cards', 'bet', 'mkt']:
        pg.click('#wlogo'); pg.wait_for_timeout(150)
        pg.click(f'#welc .welj[data-wm="{m}"]'); pg.wait_for_timeout(250)
        r.check(not r.ev(W + '.open') and r.ev('mode') == m, f'welcome: "jump straight in" did not open {m}')
    # the garden panel folds away and back, and remembers it
    pg.click('#ovtog'); pg.wait_for_timeout(150)
    r.check(r.ev("document.documentElement.classList.contains('ovc')") and r.ev("document.querySelector('#ovtog').getAttribute('aria-expanded')") == 'false',
            'panel: the handle did not fold the garden panel')
    r.check(r.ev("document.querySelector('#stage').offsetWidth>document.querySelector('.ovw').offsetWidth*8"), 'panel: the game did not use the freed width')
    r.check(r.ev("document.querySelector('.ovw').offsetWidth") <= 56, f'panel: the folded strip is {r.ev("document.querySelector(\'.ovw\').offsetWidth")}px wide, not slim')
    r.check(r.ev("document.querySelector('#ovtog').dataset.tip") == 'Show library', 'panel: the folded strip should say "Show library"')
    reload()
    r.check(not r.ev(W + '.open'), 'welcome: shown again on a return visit')
    r.check(r.ev('mode') == 'mkt', f'return visit: landed in {r.ev("mode")}, not in the last activity (mkt)')
    r.check(r.ev("document.documentElement.classList.contains('ovc')"), 'panel: folding was not remembered after a reload')
    pg.click('#ovtog'); pg.wait_for_timeout(150)
    r.check(not r.ev("document.documentElement.classList.contains('ovc')"), 'panel: the handle did not unfold the garden panel')
    for m in ['pet', 'wit', 'col', 'run']:
        r.tab(m); reload()
        r.check(r.ev('mode') == m, f'return visit: landed in {r.ev("mode")}, not in the last activity ({m})')
    # a save from before the welcome screen counts as seen
    pg.evaluate("localStorage.setItem('palabritas', JSON.stringify({b:{},L:{es:{}},lang:'es',chips:10,streak:0}))")
    pg.reload()
    pg.wait_for_function('window.__ev && document.querySelector("#tabs [data-m]")', timeout=20000)
    pg.wait_for_timeout(300)
    r.check(not r.ev(W + '.open') and r.ev('S.wel') == 1, 'welcome: shown to someone with older saved progress')
    r.check(r.ev('mode') == 'cards', 'older save: should start in the Study Hall')


def header_suite(r, pg):
    """The header stays on one row at laptop widths: icon-only tabs with a quick tooltip when labels don't fit."""
    top = "document.getElementById('top')"
    for w, want in [(1100, 'hi'), (1280, 'hi'), (1366, 'hi'), (1440, 'hi'), (1536, 'hi'), (1920, '')]:
        pg.set_viewport_size({'width': w, 'height': 900}); pg.wait_for_timeout(200)
        cls, h, sw, cw = r.ev(f"[{top}.className,{top}.offsetHeight,{top}.querySelector('.hrow').scrollWidth,{top}.querySelector('.hrow').clientWidth]")
        r.check('h2r' not in cls and h < 100, f'header at {w}px: not one row ({cls}, {h}px high)')
        r.check(sw <= cw + 1, f'header at {w}px: the row overflows ({sw} > {cw})')
        r.check((want in cls.split()) if want else ('hi' not in cls.split()), f'header at {w}px: expected "{want or "labels"}", got "{cls}"')
        gear, last = r.ev("[document.getElementById('gear').getBoundingClientRect().left,document.querySelector('#tabs button:last-child').getBoundingClientRect().right]")
        r.check(last <= gear, f'header at {w}px: the last tab runs into the settings button')
    # the tooltip: name + one line, only while the labels are hidden
    pg.set_viewport_size({'width': 1280, 'height': 900}); pg.wait_for_timeout(200)
    pg.hover('#tabs [data-m="bet"]'); pg.wait_for_timeout(400)
    tip = r.ev("(t=>t&&!t.hidden&&t.classList.contains('on')?t.textContent:'')(document.getElementById('tip'))")
    r.check(tip.startswith('Casino') and len(tip) > 20, f'header tooltip at 1280px: got "{tip}"')
    pg.mouse.move(600, 700); pg.wait_for_timeout(200)
    r.check(r.ev("document.getElementById('tip').hidden"), 'header tooltip: did not hide when the mouse left')
    for k in r.ev("MODES().map(m=>m[0])"):
        r.check(len(r.ev(f"document.querySelector('#tabs [data-m=\"{k}\"]').dataset.tipd")) > 15, f'header tooltip: no one-line description for {k}')
    pg.set_viewport_size({'width': 1920, 'height': 900}); pg.wait_for_timeout(200)
    pg.hover('#tabs [data-m="bet"]'); pg.wait_for_timeout(400)
    r.check(r.ev("document.getElementById('tip').hidden"), 'header tooltip: shown although the labels are visible')
    pg.mouse.move(600, 700)
    pg.set_viewport_size({'width': 1000, 'height': 900}); pg.wait_for_timeout(200)
    r.check('h2r' in r.ev(f"{top}.className"), 'header at 1000px: should fall back to two rows')
    pg.set_viewport_size({'width': 1366, 'height': 900}); pg.wait_for_timeout(200)


def events_suite(r, pg):
    """The analytics events (js/core/analytics.js) pushed to the GTM dataLayer on the web copy: rounds started,
    completed, left and abandoned, set-up views, language, settings, kiosk, charity, errors."""
    r.ev("window.__p0=location.pathname;ANALYTICS_HOSTS.push(location.hostname);window.dataLayer=[]")
    evs = lambda name: r.ev(f"(window.dataLayer||[]).filter(e=>e&&e.event==='{name}')")
    last = lambda name: (evs(name) or [None])[-1]
    try:
        # every push carries every key (unused ones undefined), so GTM never reuses an old value
        r.ev("track('x_test',{game:'run'})")
        e = r.ev("(()=>{const e=dataLayer.filter(x=>x.event==='x_test').pop();return Object.keys(e).length>=TRACK_KEYS.length+1&&e.language==='es'&&e.game==='run'})()")
        r.check(e, 'events: a push does not carry every key')
        # Study Hall: set-up view, start, completion
        r.ev("S.setup.cards=Object.assign({},S.setup.cards,{n:7})")
        r.tab('cards')
        sv_ = last('game_setup_view')
        r.check(sv_ and sv_.get('game') == 'study_hall', f'events: no game_setup_view for Study Hall: {sv_}')
        r.check(r.play('cards'), 'events: Study Hall round did not finish')
        st, dn = last('game_start'), last('game_completed')
        r.check(st and st.get('game') == 'study_hall' and st.get('word_packs') and st.get('question_count') and st.get('game_parameters'),
                f'events: game_start params: {st}')
        r.check(last('word_pack_selected') and last('word_pack_selected').get('word_packs') == st.get('word_packs'), 'events: no word_pack_selected')
        r.check(dn and dn.get('game') == 'study_hall' and dn.get('questions_answered', 0) > 0 and 'percent_correct' in dn
                and 'chips_earned_own' in dn and 'chips_earned_charity' in dn and 'replay_added' in dn and 'duration_seconds' in dn
                and dn.get('difficulty') is None, f'events: game_completed params: {dn}')
        r.check(len(evs('game_completed')) == 1, 'events: game_completed sent more than once')
        # the witness: difficulty, then left through the Språkvind button (focus mode)
        r.tab('wit')
        if r.ev("hasWit()"):
            r.ev("document.querySelector('#stage [data-k=\"t\"] [data-v=\"medium\"]')?.click()")
            r.pg.wait_for_timeout(100)
            pg.click('#sgo'); pg.wait_for_timeout(300)
            st = last('game_start')
            r.check(st and st.get('game') == 'witness' and st.get('difficulty') == 'medium', f'events: witness game_start: {st}')
            r.ev("focusLeave()"); pg.wait_for_timeout(150)
            pg.click('#lvgo'); pg.wait_for_timeout(200)
            ex = last('game_exited')
            r.check(ex and ex.get('game') == 'witness' and ex.get('exit_reason') == 'leave' and ex.get('difficulty') == 'medium',
                    f'events: game_exited (leave): {ex}')
        # the Market: shop as the sub-game; left by switching activity
        r.tab('mkt')
        pg.click('#sgo'); pg.wait_for_timeout(300)
        st = last('game_start')
        r.check(st and st.get('game') == 'market' and st.get('sub_game') and 'shop=' in (st.get('game_parameters') or ''), f'events: market game_start: {st}')
        r.ev("switchTo('cards')"); pg.wait_for_timeout(150)
        pg.click('#lvgo'); pg.wait_for_timeout(200)
        ex = last('game_exited')
        r.check(ex and ex.get('game') == 'market' and ex.get('exit_reason') == 'activity', f'events: game_exited (activity): {ex}')
        r.ev("typeof mktStop==='function'&&mktStop()")
        # the first round (Test mode): the Casino, with first_round as the sub-game
        r.ev("setLang('sv').then(()=>{S.petTest=true;S.tg=['drop','dlv','pvw','sgn','thr'];return frOpen()})"); pg.wait_for_timeout(200)
        st = last('game_start')
        r.check(st and st.get('game') == 'casino' and st.get('sub_game') == 'first_round' and st.get('question_count') == 7 and not st.get('word_packs'),
                f'events: first round game_start: {st}')
        r.ev("focusLeave()"); pg.wait_for_timeout(150)
        r.check('chips' in r.ev("document.querySelector('#lvp').textContent"), 'first round: the leave question has the wrong text')
        pg.click('#lvgo'); pg.wait_for_timeout(200)
        ex = last('game_exited')
        r.check(ex and ex.get('game') == 'casino' and ex.get('sub_game') == 'first_round', f'events: first round game_exited: {ex}')
        r.ev("S.petTest=false;setLang('es').then(()=>0)")
        # Run: abandoned once on pagehide, then left by switching language
        r.tab('run')
        pg.click('#sgo'); pg.wait_for_timeout(400)
        r.ev("dispatchEvent(new Event('pagehide'));dispatchEvent(new Event('pagehide'))")
        ab = evs('game_abandoned')
        r.check(len(ab) == 1 and ab[0].get('game') == 'run' and ab[0].get('transport_type') == 'beacon', f'events: game_abandoned: {ab}')
        r.ev("(setLang('de'),0)"); pg.wait_for_timeout(150)  # not awaited: it waits for the leave question
        if r.ev("document.querySelector('#leave')&&document.querySelector('#leave').open"):
            pg.click('#lvgo')
        try:
            pg.wait_for_function("LANG.code==='de'", timeout=10000)
        except Exception:
            pass
        ex = last('game_exited')
        r.check(ex and ex.get('game') == 'run' and ex.get('exit_reason') == 'language', f'events: game_exited (language): {ex}')
        ls = last('language_selected')
        r.check(ls and ls.get('language') == 'de' and ls.get('from_language') == 'es', f'events: language_selected: {ls}')
        r.ev("setLang('es')")
        # settings opened and changed
        pg.click('#gear'); pg.wait_for_timeout(150)
        r.check(last('settings_opened') is not None, 'events: no settings_opened')
        pg.click('#khb'); pg.wait_for_timeout(100)
        sc = last('settings_changed')
        r.check(sc and sc.get('setting') == 'keyboard_hints' and sc.get('setting_value') in ('on', 'off'), f'events: settings_changed: {sc}')
        pg.click('#khb'); pg.wait_for_timeout(100)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        # the Casino's daily cap
        r.ev("(()=>{const c=cas();window.__cas0=JSON.stringify(c);c.won=CAP-1;c.ch=null;window.__ch0=S.chips;casPay(true,3,1)})()")
        cr = last('charity_mode_reached')
        r.check(cr and cr.get('game') == 'casino', f'events: charity_mode_reached: {cr}')
        r.ev("Object.assign(cas(),JSON.parse(window.__cas0));S.chips=window.__ch0")
        # errors: message without addresses, file name, at most 5 a page
        r.ev("for(let i=0;i<7;i++)setTimeout(()=>{throw new Error('SMOKETEST boom https://example.com/x?y=1')})")
        pg.wait_for_timeout(200)
        je = evs('js_error')
        r.check(len(je) == 5 and 'https' not in je[0].get('message', '') and 'SMOKETEST' in je[0].get('message', '') and 'line' in je[0],
                f'events: js_error: {len(je)} {je[:1]}')
        r.errors[:] = [x for x in r.errors if 'SMOKETEST' not in x]
    finally:
        r.ev("ANALYTICS_HOSTS.pop();window.dataLayer=[];history.replaceState(null,'',window.__p0);document.title='Språkvind'")
        r.ev("typeof focusSync==='function'&&focusSync()")


def analytics_suite(r, pg):
    """Off the web copy nothing is sent; on it, each activity opened counts as one page view."""
    r.check(not r.ev("location.search.includes('view=')") and not r.ev("(window.dataLayer||[]).some(e=>e&&e.event==='virtual_page_view')"),
            'analytics: page views were sent although this is not the web copy')
    r.ev("track('x',{}),pageView('test','Test')")   # must do nothing, and not throw
    r.check(not r.ev("document.title.includes('Test')"), 'analytics: pageView changed the title off the web copy')
    # pretend to be the web copy
    r.ev("window.__p0=location.pathname;ANALYTICS_HOSTS.push(location.hostname);lastView=null")
    r.tab('bet')
    r.check(r.ev("document.title") == 'Språkvind – Casino' and r.ev("location.pathname") == '/casino',
            f'analytics: casino page view: title "{r.ev("document.title")}", address "{r.ev("location.pathname")}"')
    n = lambda: r.ev("(window.dataLayer||[]).filter(e=>e&&e.event==='virtual_page_view').length")
    k = n()
    last = r.ev("(window.dataLayer||[]).filter(e=>e&&e.event==='virtual_page_view').pop()")
    r.check(last and last.get('view') == 'casino' and last.get('page_path', '') == '/casino', f'analytics: dataLayer event: {last}')
    r.tab('bet')
    r.check(n() == k, 'analytics: the same view counted twice in a row')
    r.tab('run')
    r.check(n() == k + 1 and r.ev("location.pathname") == '/run', 'analytics: moving to Run was not a page view')
    pg.click('#wlogo'); pg.wait_for_timeout(150)
    r.check(r.ev("location.pathname") == '/welcome', 'analytics: the welcome screen was not a page view')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    r.check(r.ev("location.pathname") == '/run', 'analytics: closing the welcome screen did not go back to the Run view')
    # back to normal: not the web copy, plain address
    r.ev("ANALYTICS_HOSTS.pop();lastView=null;history.replaceState(null,'',window.__p0);document.title='Språkvind'")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--quick', action='store_true')
    ap.add_argument('--update-ids', action='store_true')
    ap.add_argument('--accept-word-changes', action='store_true', help='with --update-ids: accept deliberate typo fixes in existing words')
    ap.add_argument('--dir', default=ROOT, help='site folder to test (default: the repo)')
    ap.add_argument('--chrome', default='')
    ap.add_argument('--only', default='', choices=['trains', 'market', 'delivery', 'preview', 'first', 'signs', 'three', 'dna'], help='run just one suite after the checks')
    ap.add_argument('--stefanie-said-ok', action='store_true', help='unlocks the full run and --quick: only after her OK in the chat')
    a = ap.parse_args()
    if a.update_ids and not a.only:
        a.only = 'ids'  # record the card ids, play nothing
    if not a.only and not a.stefanie_said_ok and os.environ.get('GITHUB_ACTIONS') != 'true':
        sys.exit('STOP: test only what is necessary. Bigger tests need OK from Stefanie first (--stefanie-said-ok).')
    t0 = time.time()
    fails = []

    # 1. the language checker (on the sources; a built web copy, dist/ with v/, is checked through its sources)
    src = ROOT if os.path.isdir(os.path.join(a.dir, 'v')) else a.dir
    chk = subprocess.run(['node', os.path.join(ROOT, 'tools', 'check.js'), src], capture_output=True, text=True)
    print(chk.stdout.strip())
    if chk.returncode != 0 or 'ok' not in chk.stdout or re.search(r'^\w+ \[', chk.stdout, re.M):
        fails.append('tools/check.js reported problems:\n' + chk.stdout + chk.stderr)
    lo = subprocess.run(['node', os.path.join(ROOT, 'tests', 'load_order.js'), src], capture_output=True, text=True)
    print(lo.stdout.strip())
    if lo.returncode != 0:
        fails.append('tests/load_order.js reported problems:\n' + lo.stdout + lo.stderr)
    sm = subprocess.run(['node', os.path.join(ROOT, 'tests', 'sync_merge.js')], capture_output=True, text=True)
    print(sm.stdout.strip())
    if sm.returncode != 0:
        fails.append('tests/sync_merge.js reported problems:\n' + sm.stdout + sm.stderr)

    fr = subprocess.run(['node', os.path.join(ROOT, 'tests', 'first_round.js')], capture_output=True, text=True)
    print(fr.stdout.strip())
    if fr.returncode != 0:
        fails.append('tests/first_round.js reported problems:\n' + fr.stdout + fr.stderr)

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
            # 1a. start-up fetches only the active language; the others are stubs until picked (js/boot.js)
            loaded = r.ev("Object.keys(BUILTIN).filter(k=>!BUILTIN[k].stub)")
            r.check(loaded == ['es'], f'start-up: expected only es to be loaded, got {loaded}')
            r.check(r.ev("Object.values(BUILTIN).every(p=>p.meta&&p.meta.code)"), 'start-up: a language has no meta')

            # 1b. the welcome screen, the last activity, the garden panel
            welcome_suite(r, pg); print(f'welcome: done ({time.time() - t0:.0f}s)')
            header_suite(r, pg); print(f'header: done ({time.time() - t0:.0f}s)')
            analytics_suite(r, pg); print(f'analytics: done ({time.time() - t0:.0f}s)')
            events_suite(r, pg); print(f'events: done ({time.time() - t0:.0f}s)')

            # 2. card ids per language
            ids_dir = os.path.join(ROOT, 'tests', 'card_ids')
            os.makedirs(ids_dir, exist_ok=True)
            for code in LANGS:
                pairs = r.ev(f"setLang('{code}').then(()=>C.map(c=>[c.id,c.es]))")
                ids = [i for i, _ in pairs]
                word = dict(pairs)
                path = os.path.join(ids_dir, f'{code}.txt')
                # ids are group id + index, so words appended to ANY group add new ids without touching old ones.
                # The snapshot is append-only and records "id<TAB>word": every id must still exist AND still be the
                # same word (catches words reordered inside a group). --update-ids adds new ones at the end.
                old = []
                if os.path.exists(path):
                    for line in open(path, encoding='utf-8').read().splitlines():
                        if line.strip():
                            i, _, w = line.partition('\t')
                            old.append((i, w))
                have = set(ids)
                old_ids = [i for i, _ in old]
                gone = [i for i in old_ids if i not in have]
                moved = [(i, w, word[i]) for i, w in old if i in have and w and word[i] != w]
                new = [i for i in ids if i not in set(old_ids)]
                if gone:
                    fails.append(f'{code}: card ids missing: {", ".join(gone[:5])}{" …" if len(gone) > 5 else ""} (saved progress would break)')
                if moved and not a.accept_word_changes:
                    fails.append(f'{code}: {len(moved)} card(s) now hold a different word, e.g. {moved[0][0]}: "{moved[0][1]}" → "{moved[0][2]}". '
                                 'Words must not be reordered (saved progress follows the position). If this is a deliberate typo fix, '
                                 're-run with --update-ids --accept-word-changes.')
                if (gone or (moved and not a.accept_word_changes)) and a.update_ids:
                    fails.append(f'{code}: refusing to update card ids')
                elif a.update_ids or not old or any(not w for _, w in old):
                    rows = [(i, word[i] if i in have else w) for i, w in old] + [(i, word[i]) for i in new]
                    open(path, 'w', encoding='utf-8').write('\n'.join(f'{i}\t{w}' for i, w in rows) + '\n')
                    print(f'{code}: {len(rows)} card ids saved ({len(new)} new)')
                elif new:
                    r.notes.append(f'{code}: {len(new)} new card ids (run --update-ids to record them)')

            # 3. settings drawer
            pg.click('#gear'); pg.wait_for_timeout(150)
            r.check(r.ev("document.querySelector('#setp').open"), 'settings drawer did not open')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
            r.check(not r.ev("document.querySelector('#setp').open"), 'settings drawer did not close with Esc')
            # switching language through the drawer
            pg.click('#gear'); pg.wait_for_timeout(150)
            pg.click('#lpick [data-l="de"]')
            try:
                pg.wait_for_function("LANG.code==='de'", timeout=10000)
            except Exception:
                pass
            r.check(r.ev('LANG.code') == 'de', 'switching language in the settings drawer did not work')
            if r.ev("document.querySelector('#setp').open"):
                pg.keyboard.press('Escape'); pg.wait_for_timeout(100)

            if a.only == 'market':
                for code in ('es', 'sv', 'ja'): levels_suite(r, code)
                for code in LANGS: counter_suite(r, code)
                for code in ('es', 'fr'): ticket_suite(r, code, code == 'es')
            if a.only == 'trains':
                trains_suite(r, pg); print(f'trains: done ({time.time() - t0:.0f}s)')
            if a.only == 'delivery':
                delivery_suite(r, pg); print(f'delivery: done ({time.time() - t0:.0f}s)')
            if a.only == 'preview':
                preview_suite(r, pg); print(f'preview: done ({time.time() - t0:.0f}s)')
            if a.only == 'first':
                first_round_suite(r, pg); print(f'first round: done ({time.time() - t0:.0f}s)')
            if a.only == 'dna':
                dna_suite(r, pg); print(f'dna: done ({time.time() - t0:.0f}s)')
            if a.only == 'three':
                three_suite(r, pg); print(f'three: done ({time.time() - t0:.0f}s)')
            if a.only == 'signs':
                signs_suite(r, pg); print(f'signs: done ({time.time() - t0:.0f}s)')
            # 4. every game in every language
            for code in ([] if a.only else ['es'] if a.quick else LANGS):
                lang_suite(r, code, a.quick)
                print(f'{code}: played ({time.time() - t0:.0f}s)')
            # 5. this update: pack picker, pet difficulty, ticket office options
            if not a.only: picker_suite(r); print(f'picker: done ({time.time() - t0:.0f}s)')
            if not a.only: progression_suite(r, pg); print(f'progression: done ({time.time() - t0:.0f}s)')
            if not a.only: testmode_suite(r, pg); print(f'test mode games: done ({time.time() - t0:.0f}s)')
            if not a.only: trains_suite(r, pg); print(f'trains: done ({time.time() - t0:.0f}s)')
            for code in ([] if a.only else ['es', 'fr'] if a.quick else LANGS):
                pet_levels(r, code, True)  # every language has all four pet levels
            for code in ([] if a.only else ['es', 'de', 'fr']):
                ticket_suite(r, code, code in ('es', 'de'))
            print(f'pet levels and ticket office: done ({time.time() - t0:.0f}s)')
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
