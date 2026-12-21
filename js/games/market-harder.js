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
// ---------- Test mode: one kind of customer only (her design, 21 Dec 2026; setup cfg.kd) ----------
// To try out each kind of order: Single, Multi (basic orders, hand-written, voiced or generated), Chatty / Decoy easy
// (hand-written and voiced orders of that level without "hard"), Chatty / Decoy hard ("hard": 1), DNA ("lv": "dna").
// Any = the switches below, as without it. Goods shops and the mixed market. A kind the shop has no orders of is greyed
// out; one with fewer orders than the shift has customers is marked (they come again). Such a shift keeps a fixed shelf
// (kdShelf) and doesn't count toward promotion.
const MK_KINDS = [
  ['single', 'Single'],
  ['multi', 'Multi'],
  ['ce', 'Chatty easy'],
  ['de', 'Decoy easy'],
  ['ch', 'Chatty hard'],
  ['dh', 'Decoy hard'],
  ['dna', 'DNA'],
  ['any', 'Any']
];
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
  return n;
}
// Customers band: the fixed shelf stays (her rule, 22 Dec 2026). For a written kind (chatty, decoy, DNA) the shelf is set
// up once around as many of its orders as fit in 12, topped up from the shop's own pick and sorted as usual; each
// customer then gets one of the orders that fit it. Single and Multi keep the shop's own shelf.
function kdShelf(s) {
  if (!s.shelf || s.kd === 'any' || s.kd === 'single' || s.kd === 'multi') return;
  const need = new Set(),
    used = new Set();
  for (let k = 0; k < s.n * 3 && need.size < 12; k++) {
    const od = mkOrder(s.shop, k, false, used, null, null, 'kind:' + s.kd);
    if (!od) break;
    const cs = od.lines.map(l => l.c);
    if (new Set([...need, ...cs]).size <= 12) cs.forEach(c => need.add(c));
  }
  if (!need.size) return;
  const shelf = [...need];
  for (const c of s.shelf) if (shelf.length < 12 && !need.has(c)) shelf.push(c);
  s.shelf = shelfSort(s.shop, shelf);
}
// the kind a shift plays: Any outside Test mode, outside the goods shops, or for a kind the shop has none of
const mkKind = (cfg, sh) =>
  S.petTest && cfg && cfg.kd && cfg.kd !== 'any' && kdShop(sh) && kdCounts(sh, cfg)[cfg.kd] ? cfg.kd : 'any';
const kdCtl = cfg =>
  S.petTest
    ? `<span class="hl" id="h-mkt-kd">Customers</span><span class="hseg kdseg" role="group" aria-labelledby="h-mkt-kd" data-k="kd">${MK_KINDS.map(
        ([v, t]) =>
          `<button type="button" data-v="${v}" aria-pressed="${(cfg.kd || 'any') === v}">${t}</button>`
      ).join(
        ''
      )}</span><p class="hh">Test mode: only this kind of customer. Any: the switches below. Dotted: fewer orders than customers, so some come again. A shift like this doesn’t count toward promotion.</p>`
    : '';
// greys out the kinds the shop has none of, marks the ones with too few (start screen, games/market.js upd)
function kdSync(sh, cfg) {
  const mv = $('#stage .madvw');
  if (mv) mv.innerHTML = kdShop(sh) ? madView(cfg) : ''; // Adaptive Market's test view (games/market-adapt.js)
  const g = $('#stage .kdseg');
  if (!g) return;
  const on = kdShop(sh);
  g.hidden = !on;
  const lab = $('#h-mkt-kd');
  if (lab) lab.hidden = !on;
  if (!on) return;
  const c = kdCounts(sh, cfg),
    need = cfg.n || 12;
  g.querySelectorAll('button[data-v]').forEach(b => {
    const v = b.dataset.v,
      k = v === 'any' ? Infinity : c[v] || 0;
    b.disabled = !k;
    b.classList.toggle('few', k > 0 && k < need);
    b.title = !k
      ? tr(`No orders of this kind here in ${LANG.name} yet.`)
      : k < need
        ? tr(`Only ${k} here, so some come again.`)
        : '';
  });
  if (mkvNeed(sh.id)) mkvLoad(sh.id).then(() => mode === 'mkt' && !inProg && kdSync(sh, cfg)); // voiced orders count too
}
// the switches on the start screen (goods shops, the mixed market, the ticket office); Basic always comes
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
  const vo = vrSeg(cfg); // Test mode: Voiced only (core/voiced.js)
  return `<div class="hctl lvctl" hidden>${kdCtl(cfg)}<div class="madvw"></div>${vo}${seg('ch', 'Chatty')}${seg('dc', 'Decoy')}<p class="hh">Basic customers always come. Chatty: small talk and reasons. Decoy: they mention things they don’t want. One on: about 1 in 3 customers; both: about 2 in 3. Only the order counts.</p></div>`;
}
// the ticket office: is there hard content of this level in the language?
const tkLvHas = (sh, lv) =>
  !!(
    sh &&
    sh.kind === 'ticket' &&
    sh.orders.concat(sh.more || []).some(o => o && o.hard && o.hard.t && hardLv(o.hard) === lv)
  );
