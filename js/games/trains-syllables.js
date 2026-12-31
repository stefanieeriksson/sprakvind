// games/trains-syllables.js: splits a word into syllables for Trains' Word mode: Spanish, German and Swedish.
//
// Spanish goes by its rules alone. German and Swedish have rules too, but their compounds and prefixes don't follow them
// ("Früh-stück", "sjuk-skö-ters-ka"): those words of the packs are written out in TRW_FIX (30 Dec 2026, checked against
// hyphenation patterns). A new word that comes out wrong gets a line there.

// ---------- Spanish syllables ----------
function trwSylEs(word) {
  const w = word.toLowerCase(),
    vow = 'aeiouáéíóúü',
    strong = 'aeoáéó',
    units = []; // {t: text, v: is it a vowel}
  for (let i = 0; i < w.length; i++) {
    const two = w.slice(i, i + 2),
      ch = w[i];
    if (['ch', 'll', 'rr'].includes(two) || (two === 'qu' && /[eiéí]/.test(w[i + 2] || '')))
      (units.push({ t: two, v: false }), i++);
    else if (two === 'gu' && /[eiéí]/.test(w[i + 2] || '')) (units.push({ t: two, v: false }), i++);
    // y is a vowel only at the end of a word ("hoy")
    else units.push({ t: ch, v: vow.includes(ch) || (ch === 'y' && i === w.length - 1) });
  }
  // vowels that belong together: two strong ones split, and so does an accented í or ú beside a strong one
  const splits = (a, b) => {
    const sa = strong.includes(a),
      sb2 = strong.includes(b);
    return (sa && sb2) || ('íú'.includes(a) && sb2) || (sa && 'íú'.includes(b)) || a === b;
  };
  const nuclei = []; // [first unit, last unit]
  units.forEach((u, i) => {
    if (!u.v) return;
    const last = nuclei[nuclei.length - 1];
    if (last && last[1] === i - 1 && !splits(units[i - 1].t, u.t)) last[1] = i;
    else nuclei.push([i, i]);
  });
  if (nuclei.length < 2) return [w];
  const pair = i => /^([pbfcgk][rl]|[td]r)$/.test(units[i].t + units[i + 1].t),
    cuts = [];
  for (let k = 1; k < nuclei.length; k++) {
    const a = nuclei[k - 1][1] + 1,
      b = nuclei[k][0],
      n = b - a; // the consonants between two vowels
    cuts.push(n < 2 ? a : pair(b - 2) ? b - 2 : b - 1);
  }
  return [0, ...cuts].map((c, k) =>
    units
      .slice(c, cuts[k])
      .map(u => u.t)
      .join('')
  );
}

// ---------- German and Swedish ----------
// dig: letters that stay together; di: vowels that are one sound; on: what a syllable can start with after three or more
const TRW_RULE = {
  de: {
    dig: 'sch ch ck ph th qu',
    v: 'aeiouäöüyé',
    di: 'ai ei au eu äu ie oi aa ee oo ey ou',
    on: 'schl schr schw schm schn spr str spl bl br fl fr gl gr kl kr pl pr dr tr kn zw pf'
  },
  sv: {
    dig: 'sch skj stj sj tj kj ch qu',
    v: 'aeiouyåäöé',
    di: 'au eu ou',
    on: 'skr str spr spl bl br fl fr gl gr kl kr pl pr dr tr kv sv tv dv'
  }
};
const TRW_FIX = {
  de: `
  a-bend-es-sen ab-stell-raum acht-und-zwan-zig auf-ste-hen aus-stei-gen back-o-fen bahn-steig base-ball be-ei-len
  be-ein-dru-ckend be-ein-flus-sen be-grü-ßen be-schrei-ben be-schwe-ren be-spre-chung be-ste-hen be-stel-len be-stimmt
  be-zwei-feln bei-spiel bei-tre-ten bel-gi-en berg-spit-ze bi-bli-o-theks-aus-weis biss-chen blei-stift brett-spiel
  brief-um-schlag bü-ro-klam-mer dar-um dau-er-auf-trag de-mo-kra-tie de-mons-tra-ti-on di-no-sau-ri-er dort-hin ef-fi-zi-ent
  ein-fa-mi-li-en-haus ein-stei-gen ein-stel-lung ein-und-zwan-zig emp-feh-len emp-find-lich ent-span-nen ent-spannt er-in-ne-rung
  er-in-nern er-spar-nis-se ernst-haft fach-arzt fe-bru-ar fei-er-a-bend filz-stift frank-reich früh-stü-cken
  früh-stück fünf-und-zwan-zig ge-eig-net ge-gen-sprech-an-la-ge ge-gen-ü-ber ge-halts-ab-rech-nung ge-schlos-sen ge-schwol-len ge-streift
  ge-stresst ge-trennt geld-au-to-mat grund-riss hal-te-stel-le her-um ho-ckey-schlä-ger hung-rig i-ta-li-en
  imp-fung in-di-en in-te-grie-ren in-ter-es-sie-ren in-ter-net-an-schluss jeans kar-ten-spiel knusp-rig kon-to-stand
  laut-stark letzt-end-lich lounge lärm-be-schwer-de ma-gnet ma-ri-en-kä-fer ma-trosch-ka ma-yon-nai-se markt-stand
  men-schen-ver-stand miss-ver-ständ-nis mit-ar-bei-ter mit-hel-fen mö-bliert neun-und-zwan-zig on-line-shop pa-ti-ent per-spek-ti-ve
  por-te-mon-naie pro-blem pro-blem-los pull-o-ver puz-zle qua-drat-me-ter rat-haus re-stau-rant roll-stuhl
  rund-rei-se rück-er-stat-tung schach-spiel schlaf-an-zug sechs-und-zwan-zig sie-ben-und-zwan-zig skate-board son-nen-auf-gang son-nen-cre-me
  son-nen-un-ter-gang spa-ni-en sym-ptom ta-blet-te tank-stel-le trut-hahn um-ar-men um-stei-gen un-ab-hän-gig
  un-mö-bliert un-or-dent-lich un-ter-stüt-zen ur-alt ver-an-stal-tung ver-ant-wor-tung ver-ant-wort-lich ver-ei-nig-te ver-ein
  ver-spä-tung ver-stau-chung ver-ste-cken ver-ste-hen ver-sto-ßen ver-än-dern vi-de-o-spiel vier-und-zwan-zig vor-aus
  vor-hän-ge-schloss vor-stel-len vor-stel-lungs-ge-spräch vor-ur-teil vor-ü-ber-ge-hend wand-uhr war-um wert-stoff-hof wirk-lich
  wirk-lich-keit wo-chen-en-de wohl-tä-tig-keits-or-ga-ni-sa-ti-on zau-ber-stab ze-bra zi-tro-ne zie-gel-stein zu-frie-den zu-sam-men-ar-bei-ten
  zu-stim-men ü-ber-all ü-ber-stun-de`,
  sv: `
  a-ning-en ald-rig an-nan-stans an-ting-en and-ra av-slapp-nad av-und-sjuk ax-el ba-lett-sko
  bak-läng-es be-kväm be-skri-va be-slut be-spa-ring-ar be-stäl-la be-stäm-ma be-svi-ken bo-stads-kö
  bo-stads-om-rå-de boar-ding-kort borr-ma-skin bort-om brand-släc-ka-re bräd-spel bu-tiks-bi-trä-de byx-or bätt-re
  chi-li-frukt ci-tron cy-klop de-mo-kra-ti de-mon-stra-tion de-po-si-tion dess-u-tom djung-el dom-stol
  där-av där-e-mot e-mel-lan-åt e-mi-gre-ra ef-ter-åt ek-or-re er-bju-da er-bju-dan-de ex-em-pel
  fack-för-e-ning fas-tig-hets-skö-ta-re fick-lam-pa fing-er flint-skal-lig fram-åt frank-ri-ke fris-bee fö-re-dra
  fö-re-slå för-bju-da för-bätt-ra för-hopp-nings-vis för-slag för-stå för-stö-ra för-u-tom för-ut
  för-äld-ra-le-dig-het ge-men-skap ge-nom-snitt glas-ö-gon gym-pa-sko hals-ta-blett hand-väs-ka hoc-key-klub-ba hung-rig
  hutt-ra häft-ap-pa-rat häft-stift häng-lås hög-ljudd hög-ljutt in-fek-tion in-om in-si-ste-ra
  in-te-gre-ra in-ter-vju in-vand-ra-re in-ve-ste-ra ing-e-fä-ra ing-en ing-en-stans ing-et is-hoc-key
  jeans juice jäm-ställd-het kaf-fe-ma-skin kal-song-er kan-ske klätt-ra ko-stym kopp-la
  kort-spel krydd-stark krång-lig kun-skap kund-vagn kyck-ling kyl-skåp köp-cent-rum land-skap
  lyck-lig lä-ger-eld lämp-lig läng-re lö-ne-be-sked mark-nads-stånd met-spö mind-re miss-för-stånd
  mo-tion mu-stasch mun-skydd mö-ble-rad nå-gon-stans nöd-si-tu-a-tion o-för-skämd o-mö-ble-rad o-pe-ra-tion
  pa-ra-ply pen-sion peng-ar per-spek-tiv pi-stol ping-is ping-is-rack pre-sen-ta-tion pro-te-ste-ra
  på-stå re-gi-stre-ra re-pa-ra-tion re-spekt re-stau-rang rull-skrid-sko rull-stol rätt-vi-sa rätt-vis
  sam-ar-be-ta schack-spel schweiz sjuk-skö-ters-ka själv-stän-dig skate-board skrid-sko sol-glas-ö-gon sol-upp-gång
  sta-tion stör-nings-an-mä-lan sär-skilt ta-blett te-gel-sten till-gäng-lig till-räck-ligt till-stånd tju-go-tre vask-ren-sa-re
  tju-go-två tra-di-tion troll-spö tupp-lur tvätt-ma-skin tvätt-stu-ga tysk-land u-råld-rig ugg-la
  und-ra und-vi-ka upp-skat-ta ut-an ut-an-till ut-om ut-om-lands ut-sikts-plats ut-slag
  ut-veck-la ut-veck-ling va-rand-ra van-ligt-vis vand-ra vand-rar-hem vand-rings-led var-i-från verk-li-gen
  verk-lig-het vol-ley-boll väl-gö-ren-hets-or-ga-ni-sa-tion vän-skap vänt-rum värk-ta-blett väx-el våff-la äck-lig
  änd-ra äpp-le ång-est ång-ra åsk-vä-der ö-ver-allt`
};
const TRW_MAP = {}; // language: {word: its syllables}, from TRW_FIX
function trwSylRule(code, word) {
  const w = word.toLowerCase(),
    map = (TRW_MAP[code] =
      TRW_MAP[code] ||
      new Map(
        TRW_FIX[code]
          .trim()
          .split(/\s+/)
          .map(x => [x.replace(/-/g, ''), x.split('-')])
      ));
  if (map.has(w)) return map.get(w);
  const R = TRW_RULE[code],
    dig = R.dig.split(' '),
    di = R.di.split(' '),
    on = R.on.split(' '),
    units = [];
  for (let i = 0; i < w.length;) {
    const d = dig.find(x => w.startsWith(x, i)),
      p = di.find(x => w.startsWith(x, i)),
      // Swedish "-tion", "-sion" are one syllable
      io = code === 'sv' && /[ts]/.test(w[i - 1] || '') && w.startsWith('ion', i),
      t = d || p || (io ? 'io' : w[i]);
    units.push({ t, v: !d && R.v.includes(t[0]) && !(t === 'y' && !i) });
    i += t.length;
  }
  const at = units.map((u, i) => (u.v ? i : -1)).filter(i => i >= 0);
  if (at.length < 2) return [w];
  const cuts = [];
  for (let k = 1; k < at.length; k++) {
    const a = at[k - 1] + 1,
      b = at[k];
    let cut = b - a < 2 ? a : b - 1; // one consonant, or the last of several, goes with the next vowel
    if (b - a > 2)
      for (let x = Math.max(a + 1, b - 3); x < b - 1; x++)
        if (
          on.includes(
            units
              .slice(x, b)
              .map(u => u.t)
              .join('')
          )
        ) {
          cut = x;
          break;
        }
    cuts.push(cut);
  }
  return [0, ...cuts].map((c, k) =>
    units
      .slice(c, cuts[k])
      .map(u => u.t)
      .join('')
  );
}
const TRW_SYL = { es: trwSylEs, de: w => trwSylRule('de', w), sv: w => trwSylRule('sv', w) };
