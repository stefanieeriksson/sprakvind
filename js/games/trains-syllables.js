// games/trains-syllables.js: splits a word into the pieces it is built from (Trains' Word mode, the Casino's 4th chip, Write it).
//
// Spanish goes by its rules alone. German and Swedish have rules too, but their compounds and prefixes don't follow them
// ("Früh-stück", "sjuk-skö-ters-ka"): those words of the packs are written out in TRW_FIX (30 Dec 2026, checked against
// hyphenation patterns). A new word that comes out wrong gets a line there.
// French goes by rules, with a few words in TRW_FIX. Japanese goes by its kana. English spelling has no rules to go by, so its
// words are cut into word chunks by hand (her idea, 31 Dec 2026): all of them are in TRW_FIX, and a word of one syllable is cut
// after its first consonants ("br-ead"). A new English word without a line there is cut by a rough rule: give it a line.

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

// ---------- French ----------
// Written syllables, as they are clapped in school: a silent e at the end counts ("por-te", "ar-moi-re"). Words that keep
// a foreign spelling, and those whose parts show ("sous-sol"), stand in TRW_FIX.
function trwSylFr(word) {
  const w = word.toLowerCase(),
    fix = trwFix('fr').get(w);
  if (fix) return fix;
  const V = 'aeiouyàâæéèêëîïôœùûü',
    units = []; // {t: text, v: is it a vowel}
  for (let i = 0; i < w.length;) {
    const r = w.slice(i),
      before = w[i - 1] || '',
      // after a consonant with l or r the i is a syllable of its own ("ou-bli-er")
      own = /[bcdfgptv][lr]$/.test(w.slice(0, i));
    let m =
      r.match(/^(ch|ph|th|rh|gn|qu(?=[eiéèêao])|gu(?=[eiéèêy]))/) ||
      (/^y[aeiouéèê]/.test(r) && r.match(/^y/));
    if (m) {
      units.push({ t: m[0], v: false });
      i += m[0].length;
      continue;
    }
    m =
      r.match(
        /^((?:ai|oi|ou|ui|u)e(?=s?$)|iei(?=l)|eau|œu|œi|oeu|aoû|oui(?!r)|eui(?=l)|uei(?=l)|oi|oî|oy(?![aeiouéèê])|ai|aî|âi|ei|eî|au|eu|eû|ou|où|oû|ay(?![aeiouéèêsz])|ey$)/
      ) ||
      (before === 'g' && r.match(/^e(?:oi|ai|[aoâô])/)) ||
      (!own && r.match(/^i(?:eu|e(?!$|s$)|è|é|ai|o|a)/)) ||
      r.match(/^u[iî]/) ||
      r.match(/^(ée|ie)(?=s?$)/);
    const t = m ? m[0] : w[i];
    units.push({ t, v: V.includes(t[0]) });
    i += t.length;
  }
  const at = units.map((u, i) => (u.v ? i : -1)).filter(i => i >= 0);
  if (at.length < 2) return [w];
  const pair = i =>
      /^([bcdfgptv][lr]|ph[lr]|ch[lr]|th[lr])$/.test(units[i].t + units[i + 1].t) &&
      units[i].t !== units[i + 1].t,
    cuts = [];
  for (let k = 1; k < at.length; k++) {
    const a = at[k - 1] + 1,
      b = at[k],
      n = b - a;
    cuts.push(n < 2 ? a : pair(b - 2) ? b - 2 : b - 1);
  }
  return [0, ...cuts].map((c, k) =>
    units
      .slice(c, cuts[k])
      .map(u => u.t)
      .join('')
  );
}

// ---------- Japanese ----------
// a kana with what hangs on it: a small one (きゃ), ん, っ or ー ("がっ-こ-う"). The う of a long vowel is a piece of its own
const trwSylJa = w => w.match(/.[ゃゅょぁぃぅぇぉャュョァィゥェォ]?ー*[んンっッ]?ー*/gu) || [w];

// ---------- English ----------
function trwSylEn(word) {
  const w = word.toLowerCase(),
    syl = trwFix('en').get(w.replace(/'/g, '’')) || trwSylRule('en', w);
  if (syl.length > 1) return syl;
  const m = w.match(/^(y(?=[aeiou])|s?qu|[^aeiouy]+)(.+)$/);
  return m && !TRW_SMALL.includes(w) ? [m[1], m[2]] : [w];
}
const TRW_SMALL = ['to', 'the', 'of', 'at', 'in', 'on', 'and', 'a', 'an']; // whole wherever they come up

// ---------- German and Swedish (and English words that have no line in TRW_FIX) ----------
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
  },
  en: {
    dig: 'ch sh th ph ck qu wh',
    v: 'aeiouy',
    di: 'igh ai ay au aw ea ee ei ey ew ie oa oi oo ou ow oy ue ui',
    on: 'scr spr str spl bl br cl cr dr fl fr gl gr pl pr sc sk sl sm sn sp st sw tr tw'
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
  änd-ra äpp-le ång-est ång-ra åsk-vä-der ö-ver-allt`,
  fr: `
  foot-ball fris-bee jean skate-board tee week as-seoir poê-le puz-zle base-ball ca-noë`,
  en: `
  a-bil-i-ty a-bout a-bove a-broad ac-ci-dent ac-cord-ing ac-count a-chieve a-cross ac-tu-al-ly a-dapt ad-dress ad-mit
  ad-vance ad-van-tage af-fect af-ford af-ter af-ter-noon af-ter-wards a-gain a-gainst a-gent a-gree a-head air-port
  a-larm a-live al-ler-gy al-low al-most a-lone a-long a-loud al-read-y al-so al-though al-ways am-bu-lance a-mong
  an-cient an-gry an-kle an-noyed an-oth-er an-swer anx-i-e-ty anx-ious an-y an-y-bod-y an-y-thing an-y-way an-y-where
  a-part ap-par-ent-ly ap-ple ap-pli-ca-tion ap-point-ment ap-pre-ci-ate a-pril ar-gue ar-gu-ment arm-chair a-round
  ar-riv-al ar-rive ar-row a-shamed a-sleep as-sis-tant as-sume at-tempt at-tic at-ti-tude au-ber-gine au-gust
  aus-tri-a au-tumn a-vail-a-ble av-er-age av-o-ca-do a-void a-wake a-way awk-ward ba-by back-pack back-wards
  bad-min-ton bal-ance bal-co-ny bal-let bal-loon ba-na-na band-age bank-note bar-gain base-ball base-ment bas-ket
  bas-ket-ball bath-room bat-ter-y beau-ti-ful be-cause be-come bed-room be-fore be-have be-hind bel-gi-um be-lief
  be-lieve be-long be-low be-sides bet-ter be-tween bin-go bis-cuit bit-ter blue-ber-ry board-ing bod-y book-case
  book-mark bor-der bor-ing bor-row bowl-ing box-ing break-fast bri-gade broad-band broc-co-li bro-ken broth-er
  buck-et budg-et bur-ri-to bus-y but-ter but-ter-fly cab-in cal-cu-la-tor cal-en-dar cam-el cam-er-a cam-paign
  camp-fire can-cel can-dle car-a-mel care-ful care-ful-ly care-tak-er car-rot car-ry cash-ier ceil-ing cel-e-brate
  cen-tre cer-tain-ly chal-lenge char-i-ty chem-ist’s cher-ry chest-nut chick-en chil-li chi-na choc-o-late cin-e-ma
  cin-na-mon cit-i-zen cit-y clear-ly clev-er clin-ic co-co-nut cof-fee col-league com-fort-a-ble com-mon com-mu-ni-ty
  com-pa-ny com-pare com-pass com-plain com-plaint com-plete-ly com-pli-cat-ed com-pro-mise com-pu-ter con-clude
  con-clu-sion con-fi-dent con-stant-ly con-text con-tin-ue con-tract con-tra-dict con-tro-ver-sy con-ven-ient
  con-vince co-sy coun-cil coun-ter coun-try-side cour-age cous-in cred-it cris-py crit-i-cise croc-o-dile crois-sant
  crowd-ed cu-cum-ber cul-ture cu-ri-ous cur-ly cur-ren-cy cus-tom-er cus-toms cy-cle dan-ger-ous dart-board daugh-ter
  de-bate deb-it de-cem-ber de-cide de-ci-sion def-i-nite-ly de-gree de-lay de-li-cious de-liv-er de-liv-er-y
  de-moc-ra-cy dem-on-stra-tion den-mark de-ny de-part-ment de-par-ture de-pos-it de-scribe des-ert de-serve de-stroy
  de-tached de-vel-op de-vel-op-ment did-n’t dif-fer-ence dif-fer-ent dif-fi-cult din-ner di-no-saur di-rect dir-ty
  dis-ad-van-tage dis-a-gree dis-ap-pear dis-ap-point-ed dis-count dis-cov-er dis-cuss dis-gust-ing div-ing diz-zy
  doc-tor doc-tor’s does-n’t dol-phin dom-i-noes do-nate down-stairs draw-ing driv-ing dur-ing dust-y du-ty ear-ly
  eas-i-ly eas-y ed-u-ca-tion ef-fect ef-fi-cient eight-een ei-ther el-bow e-lect e-lec-tion e-lec-tric-i-ty
  el-e-phant e-lev-en else-where e-mail em-bar-rassed em-bas-sy e-mer-gen-cy em-i-grate em-pha-sise em-ploy-er emp-ty
  en-joy e-nough en-trance en-ve-lope en-vi-ous e-qual e-qual-i-ty es-pe-cial-ly es-sen-tial es-tate e-ven eve-ning
  e-vent e-ven-tu-al-ly ev-er ev-ery ev-ery-bod-y ev-ery-thing ev-ery-where ev-i-dence ex-act-ly ex-ag-ger-ate
  ex-am-ine ex-am-ple ex-cel-lent ex-cept ex-change ex-cit-ed ex-cuse ex-er-cise ex-pect ex-pense ex-pen-sive
  ex-pe-ri-ence ex-pert ex-plain ex-pla-na-tion ex-plore ex-tin-guish-er ex-treme-ly fail-ure fair-ly fa-mil-iar
  fa-mous fa-vour feb-ru-ar-y feel-ing fer-ry fes-ti-val fe-ver fif-teen fi-nal-ly fin-ger fin-land fish-ing fit-ting
  fiz-zy fla-min-go flat-mate flex-i-ble flow-er fold-er foot-ball for-est for-get for-give for-wards four-teen
  frag-ile free-dom fre-quent-ly fri-day friend-ly friend-ship fris-bee fry-ing fun-ny fur-nished fu-ture gar-age
  gar-den gar-lic gen-er-al gen-er-ous ger-ma-ny gin-ger gi-raffe gla-cier glass-es goal-keep-er gold-fish gov-ern
  gov-ern-ment grad-u-al-ly grand-ad grand-fa-ther grand-ma grand-moth-er grate-ful grum-py guar-an-tee guil-ty
  gui-tar hab-it hag-gle hair-cut hair-dress-er’s hall-way ham-burg-er ham-mer ham-ster hand-bag hand-ball hap-pi-ness
  hap-py har-bour hard-ly harm-ful head-ache health-y heat-ing heav-y hedge-hog hel-i-cop-ter her-self hes-i-tate
  him-self hip-po hock-ey hol-i-day hon-est hon-est-ly hope-ful-ly ho-ri-zon hos-pi-tal hos-tel ho-tel house-hold
  hous-ing how-ev-er hun-gry hur-ry hus-band i-de-a im-me-di-ate-ly im-mi-grant im-ply im-por-tant im-pres-sion
  im-pres-sive im-prove in-clude in-come in-deed in-de-pend-ent in-di-a in-fec-tion in-flu-ence in-jec-tion in-jure
  in-ju-ry in-side in-sist in-stead in-sur-ance in-te-grate in-ten-tion in-ter-com in-ter-est in-ter-rupt in-ter-view
  in-to in-vest ire-land is-land is-sue it-a-ly jack-et jan-u-ar-y ja-pan jeal-ous jig-saw jour-ney jui-cy ju-ly
  jump-er jun-gle jus-tice kan-ga-roo ke-bab ketch-up key-board kitch-en ki-wi knowl-edge ko-a-la la-bel lad-der
  la-dy-bird land-lord land-scape lan-guage late-ly lat-er lat-est laun-dry la-zy lem-on let-ter-box li-brar-y
  li-cence light-ning lis-ten lit-tle liv-ing lla-ma lo-cal lodg-er lone-ly long-er look-ing loud-ly loy-al-ty
  luck-i-ly lug-gage ma-chine mag-ic mag-net main-ly ma-jor-i-ty man-age man-go man-y mar-bles mark-er mar-ket may-be
  may-on-naise may-or mead-ow mean-ing mean-while meas-ure med-i-cine meet-ing mel-on mem-ber mem-o-ry men-tion mes-sy
  me-ter me-tre mi-nor-i-ty min-ute mir-ror mis-take mis-un-der-stand-ing mo-bile mod-ern mo-ment mon-day mon-ey
  mon-key morn-ing mo-roc-co mort-gage most-ly mo-tor-way moun-tain mouse-trap mous-tache mud-dy muf-fin mush-room
  mus-tard my-self nar-row na-tion-al near-by near-ly nec-es-sar-y nee-dle neigh-bour neigh-bour-hood nei-ther
  nerv-ous nest-ing neth-er-lands nev-er news-pa-per nine-teen no-bod-y non-sense nor-mal nor-way note-book noth-ing
  no-tice no-vem-ber now-a-days no-where num-ber o-bey ob-ject ob-vi-ous ob-vi-ous-ly oc-ca-sion-al-ly oc-to-ber
  oc-to-pus of-fer of-fice of-fic-er of-ten ol-ive on-ion on-line on-ly o-pen o-pen-ing op-er-a-tion o-pin-ion
  op-po-site or-ange or-der or-gan-ise oth-er oth-er-wise ot-ter our-selves out-side ov-en o-ver o-ver-draft
  o-ver-seas o-ver-time o’-clock pa-del pad-lock pa-el-la pain-kill-er paint-brush pan-cake pan-da pa-per pa-ren-tal
  par-ents par-lia-ment par-rot par-tic-u-lar pass-port pas-ta pa-tience pa-tient pay-slip pea-cock pen-cil pen-guin
  pen-sion peo-ple pep-per per-fect per-haps pe-ri-od per-ma-nent per-mit per-son per-spec-tive per-suade pe-ti-tion
  phar-ma-cist pho-to pic-ture pine-ap-ple piz-za pi-ña-ta plas-ter plat-form pleas-ant plumb-er plung-er po-ker
  po-lice po-lite pol-i-ti-cian pop-u-la-tion por-tu-gal pos-si-ble pos-si-bly po-ta-to prac-ti-cal pre-fer
  prej-u-dice pre-pare pre-scribe pre-scrip-tion pres-en-ta-tion prin-ci-ple print-er pri-vate prob-a-bly pro-fes-sion
  proj-ect prop-er-ly prop-er-ty pro-test pub-lic pur-ple pur-pose puz-zle py-ja-mas quar-ter ques-tion quick-ly
  qui-et qui-et-ly rab-bit ra-di-a-tor rain-bow rain-ing rare-ly rath-er read-y re-al-ise re-al-i-ty re-al-ly rea-son
  re-ceipt re-cent-ly rec-og-nise re-cov-er re-cy-cle re-cy-cling ref-er-ee ref-u-gee re-fund re-fuse reg-is-ter
  re-gret reg-u-lar-ly re-la-tion-ship re-lax re-laxed re-li-a-ble re-mark re-mem-ber re-mov-al re-pair re-port
  re-quire res-i-dent re-spect re-spon-si-bil-i-ty re-spon-si-ble res-tau-rant re-sult re-turn rhi-no riv-er rock-et
  roll-er roost-er rot-ten ruck-sack rug-by rul-er ru-mour safe-ty sal-ad sal-a-ry salt-y san-dal sand-wich sat-ur-day
  sau-sage sav-ings sched-ule scis-sors scoot-er screw-driv-er self-ish sen-si-tive sep-tem-ber se-ri-ous-ly serv-ice
  set-tle sev-en sev-en-teen sev-er-al shal-low shin-y shiv-er shop-ping shoul-der show-er shut-tle-cock sight-see-ing
  sim-i-lar sim-ply sin-gle sis-ter six-teen skate-board sleep-ing slight-ly slip-per-y slow-ly snow-ing so-ci-e-ty
  sock-et so-fa so-lu-tion some-bod-y some-thing some-times some-where soon-er span-ner spe-cial-ist spic-y spi-der
  spot-ty squir-rel stand-ing sta-pler state-ment sta-tion ster-e-o-type stick-y stom-ach stor-age straw-ber-ry
  stretch-er strip-y stub-born stu-di-o stud-y sub-let suc-ceed suc-cess sud-den-ly sug-ar sug-gest sug-ges-tion
  suit-a-ble suit-case sum-mer sun-bathe sun-day sun-glass-es sun-rise sun-set sup-port sup-pose sur-ge-ry sur-prised
  sur-vey sur-vive swal-low swe-den sweet-corn swim-suit swit-zer-land swol-len symp-tom ta-ble tab-let ta-co
  talk-a-tive tax-i teach-er tem-per-a-ture tem-po-rar-y ten-ant ten-nis ter-raced ter-ri-ble them-selves the-o-ry
  there-fore ther-mom-e-ter thirst-y thir-teen thir-ty thun-der thun-der-storm thurs-day tick-et ti-dy ti-ger
  time-ta-ble ti-ny tis-sue to-day to-geth-er toi-let to-ma-to to-mor-row to-night tool-box tooth-brush top-ic
  tor-toise tour-ist to-wards tow-el tra-di-tion traf-fic train-er trans-fer trav-el treat-ment trol-ley tro-phy
  trou-sers tues-day tum-my tur-key tur-quoise twen-ty ug-ly um-brel-la un-cle un-der un-der-ground un-der-pants
  un-der-stand un-for-tu-nate-ly un-fur-nished un-health-y u-ni-corn un-ion u-nit-ed un-less un-pack un-til up-side
  up-stairs use-ful u-su-al u-su-al-ly u-til-i-ties vac-cine val-ley val-u-a-ble val-ue veg-e-ta-bles ver-y vid-e-o
  view-ing view-point vil-lage vis-it vol-ca-no vol-ley-ball vol-un-teer vouch-er waf-fle wait-ing wal-let wan-der
  ward-robe wash-ing wa-ter wa-ter-fall wa-ter-mel-on weath-er wednes-day week-end wel-come wheel-chair wheth-er
  win-dow wind-y win-ter with-draw with-in with-out wom-an won-der wool-ly work-ing wor-ried wor-ry yel-low
  yes-ter-day your-self ze-bra ze-ro`
};
const TRW_MAP = {}; // language: {word: its syllables}, from TRW_FIX
const trwFix = code =>
  (TRW_MAP[code] =
    TRW_MAP[code] ||
    new Map(
      TRW_FIX[code]
        .trim()
        .split(/\s+/)
        .map(x => [x.replace(/-/g, ''), x.split('-')])
    ));
function trwSylRule(code, word) {
  const w = word.toLowerCase(),
    map = trwFix(code);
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
  const n = units.length;
  if (
    code === 'en' &&
    n > 2 &&
    units[n - 1].t === 'e' &&
    !units[n - 2].v &&
    !(units[n - 2].t === 'l' && !units[n - 3].v)
  )
    units[n - 1].v = false; // a silent e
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
// a word with a hyphen or an apostrophe (French, English): each part on its own, and the sign stays with the piece before it
// ("ren-dez-|vous", "l’|eau"); an English apostrophe is a letter ("don’t")
const trwJoined = (split, sign) => w =>
  w
    .split(sign)
    .filter(Boolean)
    .flatMap(x => {
      const end = /[-’']$/.test(x) ? x.slice(-1) : '',
        p = split(end ? x.slice(0, -1) : x);
      return end ? p.slice(0, -1).concat(p[p.length - 1] + end) : p;
    });
const TRW_SYL = {
  es: trwSylEs,
  de: w => trwSylRule('de', w),
  sv: w => trwSylRule('sv', w),
  fr: trwJoined(trwSylFr, /(?<=[-’'])/),
  en: trwJoined(trwSylEn, /(?<=-)/),
  ja: trwSylJa
};
const TRW_SIGNS = ['fr', 'en']; // the languages where a word can have a hyphen or an apostrophe
