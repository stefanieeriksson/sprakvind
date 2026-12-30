// games/market-harder.js: customer levels for the goods shops, the mixed market and the ticket office: Basic, Chatty, Decoy.
//
// Her rules (13 Dec 2026): Basic customers always come (generated orders and hand-written ones with nothing extra; some
// compound, several items). On the Market start screen, per language (setup cfg.ch / cfg.dc), she can add Chatty
// (small talk, reasons, stories) and/or Decoy (they mention things they DON'T want: "I'm allergic to …", "I already have
// … at home", sometimes a number). One switch on: 35% of customers come from that level; both: 65%, half each.
// A hand-written order says its level in the language file ("lv": "chatty" | "decoy"; none = basic); the ticket
// office's hard versions too ("hard": {"lv": …}; none = chatty). A Chatty or Decoy customer says a hand-written order of
// that level (half the time, or always without a generator) or a Basic order plus one generated extra sentence below:
// small talk, or a decoy (a shelf item with a plural, any item in ja, that is NOT in the order; without one, small talk).
// The extra comes before or after the order (half and half); a decoy frame marked 1 (es "… no, gracias") only after.
// small talk: [sentence, translation] (the translation is English, Swedish for en)
const HARD_TALK = {
  es: [
    ['Es para el cumpleaños de mi hija.', 'It’s for my daughter’s birthday.'],
    ['¡Qué frío hace hoy!', 'It’s so cold today!'],
    ['No tengo mucho tiempo.', 'I haven’t got much time.'],
    ['¡Qué tienda tan bonita!', 'What a nice shop!'],
    ['Esta noche vienen unos amigos a cenar.', 'Some friends are coming for dinner tonight.'],
    ['Vengo aquí todas las semanas.', 'I come here every week.'],
    ['Es un regalo para mi abuela.', 'It’s a present for my grandma.'],
    ['Hoy hace un día precioso.', 'The weather is lovely today.']
  ],
  de: [
    ['Es ist für den Geburtstag meiner Tochter.', 'It’s for my daughter’s birthday.'],
    ['Heute ist es so kalt!', 'It’s so cold today!'],
    ['Ich habe nicht viel Zeit.', 'I haven’t got much time.'],
    ['Was für ein schöner Laden!', 'What a nice shop!'],
    ['Heute Abend kommen Freunde zum Essen.', 'Some friends are coming for dinner tonight.'],
    ['Ich komme jede Woche hierher.', 'I come here every week.'],
    ['Es ist ein Geschenk für meine Oma.', 'It’s a present for my grandma.'],
    ['Heute ist so schönes Wetter.', 'The weather is lovely today.']
  ],
  fr: [
    ['C’est pour l’anniversaire de ma fille.', 'It’s for my daughter’s birthday.'],
    ['Qu’est-ce qu’il fait froid aujourd’hui !', 'It’s so cold today!'],
    ['Je n’ai pas beaucoup de temps.', 'I haven’t got much time.'],
    ['Quel joli magasin !', 'What a nice shop!'],
    ['Des amis viennent dîner ce soir.', 'Some friends are coming for dinner tonight.'],
    ['Je viens ici toutes les semaines.', 'I come here every week.'],
    ['C’est un cadeau pour ma grand-mère.', 'It’s a present for my grandma.'],
    ['Il fait très beau aujourd’hui.', 'The weather is lovely today.']
  ],
  sv: [
    ['Det är till min dotters födelsedag.', 'It’s for my daughter’s birthday.'],
    ['Vad kallt det är i dag!', 'It’s so cold today!'],
    ['Jag har inte så mycket tid.', 'I haven’t got much time.'],
    ['Vilken fin affär!', 'What a nice shop!'],
    ['Några vänner kommer på middag i kväll.', 'Some friends are coming for dinner tonight.'],
    ['Jag kommer hit varje vecka.', 'I come here every week.'],
    ['Det är en present till min mormor.', 'It’s a present for my grandma.'],
    ['Vilket fint väder det är i dag!', 'The weather is lovely today.']
  ],
  en: [
    ['It’s for my daughter’s birthday.', 'Det är till min dotters födelsedag.'],
    ['It’s so cold today!', 'Vad kallt det är i dag!'],
    ['I haven’t got much time.', 'Jag har inte så mycket tid.'],
    ['What a nice shop!', 'Vilken fin affär!'],
    ['Some friends are coming for dinner tonight.', 'Några vänner kommer på middag i kväll.'],
    ['I come here every week.', 'Jag kommer hit varje vecka.'],
    ['It’s a present for my grandma.', 'Det är en present till min mormor.'],
    ['The weather is lovely today.', 'Vilket fint väder det är i dag!']
  ],
  ja: [
    ['むすめの たんじょうびの ためです。', 'It’s for my daughter’s birthday.'],
    ['きょうは とても さむいですね！', 'It’s so cold today!'],
    ['あまり じかんが ありません。', 'I haven’t got much time.'],
    ['すてきな おみせですね！', 'What a nice shop!'],
    ['こんばん ともだちが ばんごはんを たべに きます。', 'Some friends are coming for dinner tonight.'],
    ['まいしゅう ここに きます。', 'I come here every week.'],
    ['おばあちゃんへの プレゼントです。', 'It’s a present for my grandma.'],
    ['きょうは いい てんきですね。', 'The weather is lovely today.']
  ]
};
// decoys: {x} / {X} = the thing's plural (bare), {A} = its plural article (es los/las); [sentence, translation]
const HARD_DECOY = {
  es: [
    ['Ya tengo {x} en casa.', 'I already have {x} at home.'],
    ['No necesito {x}.', 'I don’t need any {x}.'],
    ['{X} no, gracias.', 'No {x}, thanks.', 1],
    ['Soy alérgico a {A} {x}.', 'I’m allergic to {x}.'],
    ['A mis hijos no les gustan {A} {x}.', 'My children don’t like {x}.'],
    ['Mi marido compró {x} ayer.', 'My husband bought {x} yesterday.'],
    ['{X} no, mejor otro día.', 'No {x}, maybe another day.', 1]
  ],
  de: [
    ['{X} habe ich schon zu Hause.', 'I already have {x} at home.'],
    ['{X} brauche ich heute nicht.', 'I don’t need any {x} today.'],
    ['Gegen {x} bin ich allergisch.', 'I’m allergic to {x}.'],
    ['Meine Kinder mögen keine {x}.', 'My children don’t like {x}.'],
    ['Mein Mann hat gestern {x} gekauft.', 'My husband bought {x} yesterday.'],
    ['Keine {x}, bitte.', 'No {x}, please.', 1]
  ],
  fr: [
    ['J’ai déjà des {x} à la maison.', 'I already have {x} at home.'],
    ['Je ne veux pas de {x}.', 'I don’t want any {x}.'],
    ['Je suis allergique aux {x}.', 'I’m allergic to {x}.'],
    ['Mes enfants n’aiment pas les {x}.', 'My children don’t like {x}.'],
    ['Mon mari a acheté des {x} hier.', 'My husband bought {x} yesterday.'],
    ['Pas de {x}, merci.', 'No {x}, thanks.', 1]
  ],
  sv: [
    ['{X} har jag redan hemma.', 'I already have {x} at home.'],
    ['Jag behöver inga {x} i dag.', 'I don’t need any {x} today.'],
    ['Jag är allergisk mot {x}.', 'I’m allergic to {x}.'],
    ['Mina barn tycker inte om {x}.', 'My children don’t like {x}.'],
    ['Min man köpte {x} i går.', 'My husband bought {x} yesterday.'],
    ['Inga {x}, tack.', 'No {x}, thanks.', 1]
  ],
  en: [
    ['I’ve already got {x} at home.', '{X} har jag redan hemma.'],
    ['I don’t need any {x} today.', 'Jag behöver inga {x} i dag.'],
    ['I’m allergic to {x}.', 'Jag är allergisk mot {x}.'],
    ['My kids don’t like {x}.', 'Mina barn tycker inte om {x}.'],
    ['My husband bought {x} yesterday.', 'Min man köpte {x} i går.'],
    ['No {x}, thanks.', 'Inga {x}, tack.', 1]
  ],
  ja: [
    ['{x}は もう いえに あります。', 'I already have {x} at home.'],
    ['{x}は いりません。', 'I don’t need {x}.'],
    ['{x}の アレルギーが あります。', 'I’m allergic to {x}.'],
    ['こどもは {x}が すきじゃ ありません。', 'My children don’t like {x}.'],
    ['きのう おっとが {x}を かいました。', 'My husband bought {x} yesterday.'],
    ['{x}は けっこうです。', 'No {x}, thanks.', 1]
  ]
};
// the decoy's plural in the target language, or null
function hardPl(c, L) {
  if (L === 'ja') return c.es;
  const N = genNoun(c, L);
  return N && N.pl ? N.pl : null;
}
// ... and in the translation (English; Swedish for en), from the gloss tables when they match the card
function hardGl(c, L) {
  const e = (c.e || '').replace('️', '');
  if (L === 'en') {
    const t = GLOSS_SV[e];
    return t && t[0] === c.en && t[1] ? t[1] : String(c.en || '').replace(/^(en|ett) /, '');
  }
  const t = GLOSS_EN[e],
    own = genBare(c.en),
    tb = t ? genBare(t[0].replace(/^(a|an) /, '')) : '';
  return t && t[1] && (tb === own || tb.includes(own) || own.includes(tb)) ? t[1] : own;
}
const hardFill = (f, x, L, A) => {
  const s = f
    .replace('{X}', genCap(x))
    .replace('{x}', x)
    .replace('{A}', A || '');
  return L === 'fr' ? s.replace(/\bde ([aeiouyhéèêâîôûœ])/gi, 'd’$1') : s;
};
// the shops with customer levels, and an order's level
const lvShop = sh => !!typeOf(sh).levels;
// 'dna': the small word decides what to serve (docs/gemini-tasks.md, "New orders"); so far only with Voiced only
const ordLv = o => (o && ['chatty', 'decoy', 'dna'].includes(o.lv) ? o.lv : 'basic');
const hardLv = h => (h && h.lv === 'decoy' ? 'decoy' : 'chatty'); // a ticket's hard version: chatty unless marked
// this customer's level
function lvPick(cfg) {
  const ch = !!cfg && cfg.ch === 'on',
    dc = !!cfg && cfg.dc === 'on';
  if (Math.random() >= (ch && dc ? 0.65 : ch || dc ? 0.35 : 0)) return 'basic';
  return ch && dc ? (Math.random() < 0.5 ? 'chatty' : 'decoy') : ch ? 'chatty' : 'decoy';
}
// one generated extra sentence for a Basic order said by a Chatty or Decoy customer: {t, en, after}, or null
function lvExtra(lv, lines, shelf) {
  const L = LANG.code;
  if (lv === 'basic' || !HARD_TALK[L]) return null;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  if (lv === 'decoy') {
    const ds = (shelf || []).filter(c => c && !lines.some(l => l.c === c) && hardPl(c, L));
    if (ds.length) {
      const c = pick(ds),
        [f, g, end] = pick(HARD_DECOY[L]),
        N = L === 'es' ? genNoun(c, L) : null;
      return {
        t: hardFill(f, hardPl(c, L), L, N ? (N.g === 'f' ? 'las' : 'los') : ''),
        en: hardFill(g, hardGl(c, L), 'en'),
        after: !!end || Math.random() < 0.5
      };
    }
  }
  const [t, en] = pick(HARD_TALK[L]);
  return { t, en, after: Math.random() < 0.5 };
}
// ---------- the kinds of order, for the Order type (games/market-adapt.js) ----------
// Single, Multi (basic orders, hand-written, voiced or generated), Chatty / Decoy easy (orders of that level without
// "hard"), Chatty / Decoy hard ("hard": 1), DNA ("lv": "dna"). Goods shops and the mixed market.
const ordKind = o => {
  const lv = ordLv(o);
  if (lv === 'dna') return 'dna';
  if (lv === 'chatty') return o.hard ? 'ch' : 'ce';
  if (lv === 'decoy') return o.hard ? 'dh' : 'de';
  return (o.items || []).length > 1 ? 'multi' : 'single';
};
const kdShop = sh => !!sh && (goodsShop(sh) || sh.id === 'mix');
// how many orders of each kind the shop has ({kind: n}; Infinity where the generator makes them)
function kdCounts(sh, cfg) {
  const own = sh.id === 'mix' ? SHOPS.filter(s => s.f) : [sh],
    n = {};
  for (const s of own)
    for (const o of (s.orders || []).concat(vrPick(mkVoiced(s.id), vrMode(cfg))))
      if (o && o.t && (o.items || []).length && o.items.every(it => itemOf(it.w)))
        n[ordKind(o)] = (n[ordKind(o)] || 0) + 1;
  if (typeOf(sh).generated && genLang()) n.single = n.multi = Infinity;
  if (mkdList().length) n.dna = (n.dna || 0) + mkdList().length; // generic DNA orders fit every goods shop (games/market-dna.js)
  return n;
}
// the Order type bar (her design, 22 Dec 2026): Adaptive, or Single / Combos / Chatty / Complex picked together
const otCtl = cfg =>
  `<div class="otctl"><span class="hl" id="h-mkt-ot">Order type</span><span class="hseg otseg" role="group" aria-labelledby="h-mkt-ot">${[
    ['adaptive', 'Adaptive']
  ]
    .concat(OT.map(o => [o[0], o[1]]))
    .map(([v, t]) => `<button type="button" data-ot="${v}" aria-pressed="false">${t}</button>`)
    .join('')}</span><p class="hh otnote"></p></div>`;
// the bar's state: what is picked, what the shop has none of (greyed out) or too few of (dotted); clicks change cfg.ot
function otSync(sh, cfg) {
  const mv = $('#stage .madvw');
  if (mv) mv.innerHTML = kdShop(sh) ? madView(cfg, sh.id) : ''; // the test view (Test mode, games/market-adapt.js)
  const box = $('#stage .otctl'),
    tk = $('#stage .lvtk');
  if (tk) tk.hidden = kdShop(sh); // the ticket office keeps its Chatty / Decoy switches
  if (!box) return;
  box.hidden = !kdShop(sh);
  if (box.hidden) return;
  const c = kdCounts(sh, cfg),
    need = cfg.n || 12,
    ts = otList(cfg);
  box.querySelectorAll('[data-ot]').forEach(b => {
    const v = b.dataset.ot,
      t = OT.find(o => o[0] === v),
      k = t ? t[2].reduce((a, x) => a + (c[x] || 0), 0) : Infinity;
    b.setAttribute('aria-pressed', String(v === 'adaptive' ? !ts.length : ts.includes(v)));
    b.disabled = !k;
    b.classList.toggle('few', k > 0 && k < need);
    b.title = !k
      ? tr(`No orders of this kind here in ${LANG.name} yet.`)
      : k < need
        ? tr(`Only ${k} here, so some come again.`)
        : '';
  });
  box.querySelector('.otnote').textContent = tr(
    ts.length
      ? 'The customers are split about equally between the types you pick.'
      : 'The orders adjust to how you play.'
  );
  box.querySelector('.otseg').onclick = e => {
    const b = e.target.closest('[data-ot]');
    if (!b || b.disabled) return;
    const v = b.dataset.ot;
    let nx = v === 'adaptive' ? [] : ts.includes(v) ? ts.filter(x => x !== v) : ts.concat(v);
    nx = OT.map(o => o[0]).filter(id => nx.includes(id));
    cfg.ot = nx.length ? nx.join('+') : 'adaptive';
    otSync(sh, cfg);
  };
  if (mkvNeed(sh.id)) mkvLoad(sh.id).then(() => mode === 'mkt' && !inProg && otSync(sh, cfg)); // voiced orders count too
}
// the customer settings on the start screen: the Order type (goods shops, the mixed market) and, for the ticket office
// only, its Chatty / Decoy switches for the hard tickets
function lvCtl(cfg) {
  const seg = (k, lab) =>
    `<span class="hl" id="h-mkt-${k}">${lab}</span><span class="hseg" role="group" aria-labelledby="h-mkt-${k}" data-k="${k}">${[
      ['off', 'Off'],
      ['on', 'On']
    ]
      .map(
        ([v, t]) =>
          `<button type="button" data-v="${v}" aria-pressed="${(cfg[k] === 'on' ? 'on' : 'off') === v}">${t}</button>`
      )
      .join('')}</span>`;
  return `<div class="hctl lvctl" hidden>${otCtl(cfg)}<div class="madvw"></div><div class="lvtk">${seg('ch', 'Chatty')}${seg('dc', 'Decoy')}<p class="hh">Basic customers always come. Chatty: small talk and reasons. Decoy: they mention things they don’t want. One on: about 1 in 3 customers; both: about 2 in 3. Only the order counts.</p></div></div>`;
}
// the ticket office: is there hard content of this level in the language?
const tkLvHas = (sh, lv) =>
  !!(
    sh &&
    sh.kind === 'ticket' &&
    sh.orders.concat(sh.more || []).some(o => o && o.hard && o.hard.t && hardLv(o.hard) === lv)
  );
