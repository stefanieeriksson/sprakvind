// games/market-harder.js: "Harder sentences" for the goods shops: some customers say one more thing that doesn't change the order.
//
// Her rules (Dec 2026): with the option on (Advanced options; the same setting as the ticket office's), about 4 in 10
// customers say one extra sentence: half small talk, half a decoy, a thing on the shelf
// that is NOT in the order ("I already have bananas at home"), so you must leave it out. Works on generated and
// hand-written orders alike, in every language with a list below (ja too: it needs no counters). A decoy is a shelf
// item with a plural (any item in ja); without one the customer makes small talk instead. Either one comes before or
// after the order (half and half); a decoy frame marked 1 (es "… no, gracias") only after.
const HARD_SHARE = 0.4;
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
// decoys: {x} / {X} = the thing's plural (bare); [sentence, translation]
const HARD_DECOY = {
  es: [
    ['Ya tengo {x} en casa.', 'I already have {x} at home.'],
    ['No necesito {x}.', 'I don’t need any {x}.'],
    ['{X} no, gracias.', 'No {x}, thanks.', 1]
  ],
  de: [
    ['{X} habe ich schon zu Hause.', 'I already have {x} at home.'],
    ['{X} brauche ich heute nicht.', 'I don’t need any {x} today.']
  ],
  fr: [
    ['J’ai déjà des {x} à la maison.', 'I already have {x} at home.'],
    ['Je ne veux pas de {x}.', 'I don’t want any {x}.']
  ],
  sv: [
    ['{X} har jag redan hemma.', 'I already have {x} at home.'],
    ['Jag behöver inga {x} i dag.', 'I don’t need any {x} today.']
  ],
  en: [
    ['I’ve already got {x} at home.', '{X} har jag redan hemma.'],
    ['I don’t need any {x} today.', 'Jag behöver inga {x} i dag.']
  ],
  ja: [
    ['{x}は もう いえに あります。', 'I already have {x} at home.'],
    ['{x}は いりません。', 'I don’t need {x}.']
  ]
};
const hardOn = sh => !!sh && (goodsShop(sh) || sh.id === 'mix') && hideOf('mkt', 'hard') === 'on';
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
const hardFill = (f, x, L) => {
  const s = f.replace('{X}', genCap(x)).replace('{x}', x);
  return L === 'fr' ? s.replace(/\bde ([aeiouyhéèêâîôûœ])/gi, 'd’$1') : s;
};
// one extra sentence for this customer, or null: {t, en, after}
function hardExtra(sh, lines, shelf) {
  const L = LANG.code;
  if (!hardOn(sh) || !HARD_TALK[L] || Math.random() >= HARD_SHARE) return null;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  if (Math.random() < 0.5) {
    const ds = (shelf || []).filter(c => c && !lines.some(l => l.c === c) && hardPl(c, L));
    if (ds.length) {
      const c = pick(ds),
        [f, g, end] = pick(HARD_DECOY[L]);
      return {
        t: hardFill(f, hardPl(c, L), L),
        en: hardFill(g, hardGl(c, L), 'en'),
        after: !!end || Math.random() < 0.5
      };
    }
  }
  const [t, en] = pick(HARD_TALK[L]);
  return { t, en, after: Math.random() < 0.5 };
}
// the option, shown for the goods shops and the mixed market (the ticket office has its own row, same setting)
function hardCtl() {
  return `<div class="hctl hgctl" data-hm="mkt" hidden><span class="hl" id="h-mkt-hardg">Harder sentences</span><span class="hseg" role="group" aria-labelledby="h-mkt-hardg" data-hk="hard">${[
    ['off', 'Off'],
    ['on', 'On']
  ]
    .map(
      ([v, t]) =>
        `<button type="button" data-hv="${v}" aria-pressed="${hideOf('mkt', 'hard') === v}">${t}</button>`
    )
    .join(
      ''
    )}</span><p class="hh">On: about 4 in 10 customers say one more thing: small talk, or something they don’t want. Only the order counts.</p></div>`;
}
