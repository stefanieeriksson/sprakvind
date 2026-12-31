// core/japanese.js: Japanese: kana <-> romaji, romaji under Japanese text, typing romaji that turns into kana, judging kana answers.

// ---------- Japanese: kana ↔ romaji ----------
// Romaji (Hepburn spellings: shi, chi, tsu, fu, ji) can be shown under any Japanese text: always (a setting) or for one
// question (R). Long vowels are written the way the kana spell them (ou, ee; ー doubles the vowel: koohii).
const KH = {
  あ: 'a',
  い: 'i',
  う: 'u',
  え: 'e',
  お: 'o',
  か: 'ka',
  き: 'ki',
  く: 'ku',
  け: 'ke',
  こ: 'ko',
  が: 'ga',
  ぎ: 'gi',
  ぐ: 'gu',
  げ: 'ge',
  ご: 'go',
  さ: 'sa',
  し: 'shi',
  す: 'su',
  せ: 'se',
  そ: 'so',
  ざ: 'za',
  じ: 'ji',
  ず: 'zu',
  ぜ: 'ze',
  ぞ: 'zo',
  た: 'ta',
  ち: 'chi',
  つ: 'tsu',
  て: 'te',
  と: 'to',
  だ: 'da',
  ぢ: 'ji',
  づ: 'zu',
  で: 'de',
  ど: 'do',
  な: 'na',
  に: 'ni',
  ぬ: 'nu',
  ね: 'ne',
  の: 'no',
  は: 'ha',
  ひ: 'hi',
  ふ: 'fu',
  へ: 'he',
  ほ: 'ho',
  ば: 'ba',
  び: 'bi',
  ぶ: 'bu',
  べ: 'be',
  ぼ: 'bo',
  ぱ: 'pa',
  ぴ: 'pi',
  ぷ: 'pu',
  ぺ: 'pe',
  ぽ: 'po',
  ま: 'ma',
  み: 'mi',
  む: 'mu',
  め: 'me',
  も: 'mo',
  や: 'ya',
  ゆ: 'yu',
  よ: 'yo',
  ら: 'ra',
  り: 'ri',
  る: 'ru',
  れ: 're',
  ろ: 'ro',
  わ: 'wa',
  を: 'o',
  ん: 'n',
  ぁ: 'a',
  ぃ: 'i',
  ぅ: 'u',
  ぇ: 'e',
  ぉ: 'o',
  ゔ: 'vu'
};
const KY = { ゃ: 'a', ゅ: 'u', ょ: 'o' };
const KX = {
  うぃ: 'wi',
  うぇ: 'we',
  うぉ: 'wo',
  ふぁ: 'fa',
  ふぃ: 'fi',
  ふぇ: 'fe',
  ふぉ: 'fo',
  てぃ: 'ti',
  でぃ: 'di',
  とぅ: 'tu',
  どぅ: 'du',
  しぇ: 'she',
  じぇ: 'je',
  ちぇ: 'che',
  ゔぁ: 'va',
  ゔぃ: 'vi',
  ゔぇ: 've',
  ゔぉ: 'vo'
};
const kata2hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const hira2kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const hasKana = s => /[ぁ-ゖァ-ヺー]/.test(s);
// romaji puts spaces where the kana run together: before です and the particles after a known word (ねこと → neko to)
let RV = null,
  RVP = null;
const RVX =
  'せ て め かみ くつ いえ うち なか まえ うしろ うえ した みせ ひと どこ なに だれ いつ これ それ あれ ここ そこ あそこ わたし あなた かれ かのじょ'.split(
    ' '
  );
function rvocab() {
  if (RVP === PACK && RV) return RV;
  RVP = PACK;
  RV = new Set(RVX);
  for (const c of C)
    for (const f of [c.es].concat(c.alt || [], c.f1 ? [c.f1] : []))
      String(f)
        .split(/\s*\/\s*/)
        .forEach(x => {
          if (hasKana(x) && !/\s/.test(x.trim())) RV.add(kata2hira(x.trim()));
        });
  return RV;
}
const RNO = new Set(
  'いつも もっと ちょっと きっと やっと ずっと ほんと おとうと いもうと だけど けれど まんが ながの'.split(
    ' '
  )
);
function rsplit(s) {
  const V = rvocab(),
    multi = /\s/.test(s.trim());
  return s
    .split(/(\s+|(?<=[、。！？]))/)
    .map(tok => {
      if (!tok || /^\s*$/.test(tok)) return tok;
      const m = tok.match(/^(.*?)([。、！？」）]*)$/);
      let w = m[1];
      const tail = m[2];
      let o = '';
      if (w.length > 1 && /(です|ます|でした|ました|ません)か$/.test(w)) {
        o = ' か';
        w = w.slice(0, -1);
      }
      if (w.length > 2 && w.endsWith('です')) {
        o = ' です' + o;
        w = w.slice(0, -2);
      } else if (w.length > 3 && w.endsWith('でした')) {
        o = ' でした' + o;
        w = w.slice(0, -3);
      }
      const hw = kata2hira(w);
      if (!V.has(hw) && !RNO.has(hw))
        for (const p of [
          'ので',
          'のに',
          'けど',
          'から',
          'まで',
          'より',
          'が',
          'に',
          'で',
          'と',
          'の',
          'も'
        ]) {
          if (!(w.length > p.length && w.endsWith(p))) continue;
          const pre = kata2hira(w.slice(0, -p.length));
          if (['ので', 'のに', 'けど'].includes(p) && !/[うくすつぬふむゆるぐぶぷいただ]$/.test(pre))
            continue;
          const known = V.has(pre) && (pre.length > 1 || RVX.includes(pre)),
            guess =
              multi &&
              pre.length > 1 &&
              !/[っ]$/.test(pre) &&
              (!(p === 'で' && /[んい]$/.test(pre)) || /[^ん]にん$/.test(pre)) &&
              !(p === 'と' && /[てで]$/.test(pre));
          if (known || guess) {
            o = ' ' + p + o;
            w = w.slice(0, -p.length);
          }
          break;
        }
      return (
        w.replace(/^(おんな|おとこ)の(ひと|こ)$/, '$1 の $2').replace(/^(ありがとう)(ございま)/, '$1 $2') +
        o +
        tail
      );
    })
    .join('');
}
function toRomaji(s0) {
  const t0 = String(s0).trim();
  if (t0 === 'は') return 'wa';
  if (t0 === 'へ') return 'e';
  const s = rsplit(kata2hira(String(s0)));
  let o = '',
    i = 0;
  const PUN = {
    '。': '. ',
    '、': ', ',
    '！': '! ',
    '？': '? ',
    '「': '“',
    '」': '”',
    '・': ' ',
    '　': ' ',
    '〜': '~'
  };
  while (i < s.length) {
    const c = s[i],
      n = s[i + 1];
    if (KX[c + n]) {
      o += KX[c + n];
      i += 2;
      continue;
    }
    if (n && KY[n] && KH[c]) {
      const b = KH[c];
      o += (b === 'shi' ? 'sh' : b === 'chi' ? 'ch' : b === 'ji' ? 'j' : b.slice(0, -1) + 'y') + KY[n];
      i += 2;
      continue;
    }
    if (c === 'っ') {
      let j = i + 1,
        nx = '';
      while (j < s.length && !nx) {
        const t = s[j];
        nx = KX[t + s[j + 1]] || KH[t] || '';
        j++;
      }
      o += nx.startsWith('ch') ? 't' : nx[0] && /[bcdfghjkmpqrstvwxyz]/.test(nx[0]) ? nx[0] : '';
      i++;
      continue;
    }
    if (c === 'ー') {
      const v = o.match(/[aiueo](?=[^aiueo]*$)/);
      o += v ? v[0] : '';
      i++;
      continue;
    }
    if (c === 'ん') {
      o += n && /[あいうえおやゆよ]/.test(n) ? "n'" : 'n';
      i++;
      continue;
    }
    // は, へ and を as particles: at the end of a word, before a space or a full stop
    if (c === 'は' && /(こんにち|こんばん)$/.test(s.slice(0, i))) {
      o += 'wa';
      i++;
      continue;
    }
    if ((c === 'は' || c === 'へ') && i > 0 && (!n || /[\s。、！？」]/.test(n)) && !/[\s「]/.test(s[i - 1])) {
      o += c === 'は' ? ' wa' : ' e';
      i++;
      continue;
    }
    if (c === 'を') {
      o += (i > 0 && !/\s/.test(s[i - 1]) ? ' ' : '') + 'o';
      i++;
      continue;
    }
    if (KH[c]) {
      o += KH[c];
      i++;
      continue;
    }
    o += PUN[c] != null ? PUN[c] : c;
    i++;
  }
  return o
    .replace(/ +([.,!?”])/g, '$1')
    .replace(/ +/g, ' ')
    .trim();
}
// typing: romaji becomes kana as you type (katakana when the answer is written in katakana)
const RK = (() => {
  const t = {};
  const add = (r, k) => {
    if (!t[r]) t[r] = k;
  };
  for (const [k, r] of Object.entries(KH))
    if (!'ぁぃぅぇぉ'.includes(k) && k !== 'を' && k !== 'ん') add(r, k);
  add('wo', 'を');
  add('si', 'し');
  add('ti', 'ち');
  add('tu', 'つ');
  add('hu', 'ふ');
  add('zi', 'じ');
  add('di', 'ぢ');
  add('du', 'づ');
  add('ji', 'じ');
  add('va', 'ゔぁ');
  add('vi', 'ゔぃ');
  add('vu', 'ゔ');
  add('ve', 'ゔぇ');
  add('vo', 'ゔぉ');
  for (const [base, k] of [
    ['ky', 'き'],
    ['gy', 'ぎ'],
    ['sh', 'し'],
    ['sy', 'し'],
    ['j', 'じ'],
    ['jy', 'じ'],
    ['zy', 'じ'],
    ['ch', 'ち'],
    ['ty', 'ち'],
    ['cy', 'ち'],
    ['ny', 'に'],
    ['hy', 'ひ'],
    ['by', 'び'],
    ['py', 'ぴ'],
    ['my', 'み'],
    ['ry', 'り']
  ])
    for (const [v, sm] of [
      ['a', 'ゃ'],
      ['u', 'ゅ'],
      ['o', 'ょ']
    ])
      add(base + v, k + sm);
  add('she', 'しぇ');
  add('je', 'じぇ');
  add('che', 'ちぇ');
  add('fa', 'ふぁ');
  add('fi', 'ふぃ');
  add('fe', 'ふぇ');
  add('fo', 'ふぉ');
  add('thi', 'てぃ');
  add('dhi', 'でぃ');
  add('wi', 'うぃ');
  add('we', 'うぇ');
  for (const [v, k] of [
    ['a', 'ぁ'],
    ['i', 'ぃ'],
    ['u', 'ぅ'],
    ['e', 'ぇ'],
    ['o', 'ぉ']
  ]) {
    add('x' + v, k);
    add('l' + v, k);
  }
  add('xtu', 'っ');
  add('ltu', 'っ');
  add('xya', 'ゃ');
  add('xyu', 'ゅ');
  add('xyo', 'ょ');
  return t;
})();
const RKP = (() => {
  const p = new Set();
  for (const k of Object.keys(RK)) for (let i = 1; i < k.length; i++) p.add(k.slice(0, i));
  return p;
})();
function romaToKana(buf, final, kata) {
  const tiT = kata === 'ti';
  buf = String(buf)
    .toLowerCase()
    .replace(/ō/g, 'ou')
    .replace(/ū/g, 'uu')
    .replace(/ā/g, 'aa')
    .replace(/ē/g, 'ee')
    .replace(/ī/g, 'ii');
  let o = '',
    i = 0;
  while (i < buf.length) {
    const c = buf[i];
    if (!/[a-z'\-]/.test(c)) {
      o += c;
      i++;
      continue;
    }
    if (c === '-') {
      o += 'ー';
      i++;
      continue;
    }
    if (c === "'") {
      i++;
      continue;
    }
    if (c === 'n') {
      const n = buf[i + 1];
      if (n === undefined) {
        if (final) {
          o += 'ん';
          i++;
          continue;
        }
        o += 'n';
        i++;
        break;
      }
      if (n === "'") {
        o += 'ん';
        i += 2;
        continue;
      }
      if (n === 'n') {
        const n2 = buf[i + 2];
        if (n2 !== undefined && /[aiueo]/.test(n2)) {
          o += 'ん';
          i++;
          continue;
        }
        if (n2 === undefined && !final) {
          o += 'nn';
          i += 2;
          break;
        }
        o += 'ん';
        i += 2;
        continue;
      }
      if (!/[aiueoy]/.test(n)) {
        o += 'ん';
        i++;
        continue;
      }
    }
    if (/[bcdfghjkmpqrstvwxyz]/.test(c) && buf[i + 1] === c) {
      o += 'っ';
      i++;
      continue;
    }
    if (c === 't' && buf[i + 1] === 'c' && buf[i + 2] === 'h') {
      o += 'っ';
      i++;
      continue;
    }
    if (tiT && buf.substr(i, 2) === 'ti' && buf[i + 2] !== 'e') {
      o += 'てぃ';
      i += 2;
      continue;
    }
    let hit = false;
    for (const L of [3, 2, 1]) {
      const seg = buf.substr(i, L);
      if (RK[seg]) {
        o += RK[seg];
        i += L;
        hit = true;
        break;
      }
    }
    if (hit) continue;
    const rest = buf.slice(i);
    if (!final && rest.length <= 3 && RKP.has(rest)) {
      o += rest;
      break;
    }
    o += c;
    i++;
  }
  return kata ? hira2kata(o) : o;
}
function kanaInput(inp, q) {
  const k0 = /[ァ-ヺ]/.test(q.es) && !/[ぁ-ゖ]/.test(q.es.replace(/[ァ-ヺー]/g, '')),
    kata = k0 && /ティ/.test(q.es) ? 'ti' : k0;
  inp.addEventListener('input', e => {
    if (e.isComposing) return;
    const v = inp.value,
      at = inp.selectionStart === v.length;
    const w = romaToKana(v, false, kata);
    if (w !== v) {
      inp.value = w;
      if (at) inp.setSelectionRange(w.length, w.length);
    }
  });
  inp.dataset.kata = kata === 'ti' ? 'ti' : kata ? '1' : '';
}
// judging a Japanese answer: spaces don't count; the wrong script or a long vowel spelled the other way is right with a note
const kfold = s => kata2hira(String(s)).replace(/\s+/g, '');
const kvow = s => {
  let o = '';
  for (const ch of kfold(s)) {
    if (ch === 'ー') {
      const v = toRomaji(o).match(/[aiueo](?=[^aiueo]*$)/);
      o += v ? { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' }[v[0]] : '';
      continue;
    }
    o += ch;
  }
  return o
    .replace(/(?<=[おこそとのほもよろごぞどぼぽょ])[うお]/g, 'う')
    .replace(/(?<=[えけせてねへめれげぜでべぺ])[いえ]/g, 'い');
};
function judgeKana(q, val) {
  const kata = /[ァ-ヺ]/.test(q.es) && !/[ぁ-ゖ]/.test(q.es);
  const v = romaToKana(String(val).trim().toLowerCase(), true, kata).replace(/\s+/g, ' '),
    F = forms(q),
    sq = x => String(x).replace(/\s+/g, '');
  if (!v) return { ok: false, note: '' };
  if (F.some(x => sq(x) === sq(v))) return { ok: true, note: '' };
  const other = C.find(c => c.o === q.o && c.id !== q.id && sq(c.es) === sq(v) && c.es !== q.es);
  if (other)
    return {
      ok: false,
      note: `That’s ${es1(other.es)}: ${esc(other.en)}. The answer is <b>${es1(q.es)}</b>`
    };
  if (F.some(x => kfold(x) === kfold(v)))
    return {
      ok: true,
      note: `${/[\u30a1-\u30fa]/.test(q.es) ? 'The loanword is written in katakana' : 'It’s written in hiragana'}: <b>${es1(q.es)}</b>`
    };
  if (F.some(x => kvow(x) === kvow(v)))
    return { ok: true, note: `Watch the long vowel: <b>${es1(q.es)}</b>` };
  const kpart = s =>
    kvow(s)
      .replace(/わ(?=\s|$)/g, 'は')
      .replace(/え(?=\s|$)/g, 'へ')
      .replace(/お(?=\s|$)/g, 'を');
  if (F.some(x => kpart(x) === kpart(v)))
    return { ok: true, note: `The particles are written は, を and へ: <b>${es1(q.es)}</b>` };
  if (/ティ/.test(q.es)) {
    const v2 = romaToKana(String(val).trim().toLowerCase(), true, 'ti');
    if (F.some(x => sq(x) === sq(v2) || kfold(x) === kfold(v2))) return { ok: true, note: '' };
  }
  if (F.some(x => /づ/.test(kfold(x)) && kfold(x).replace(/づ/g, 'ず') === kfold(v).replace(/づ/g, 'ず')))
    return { ok: true, note: `Type du for づ (zu gives ず): <b>${es1(q.es)}</b>` };
  const rf = s => toRomaji(kvow(s)).replace(/['\s]/g, '');
  if (F.some(x => rf(x) === rf(v)))
    return { ok: true, note: `Type n' (or nn) for ん before a vowel or y: <b>${es1(q.es)}</b>` };
  if (/[a-z]/.test(v)) return { ok: false, note: `Some letters didn’t turn into kana: <b>${esc(v)}</b>` };
  return { ok: false, note: `You wrote <b>${es1(v)}</b>` };
}
// romaji under Japanese text: added to every element marked lang="ja" (outside the language picker)
const rmjText = el => {
  let t = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: n =>
      n.parentElement.closest('.ro,kbd,.kb,[aria-hidden="true"]') && n.parentElement !== el
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT
  });
  while (w.nextNode()) t += w.currentNode.nodeValue;
  return t.replace(/[\s ]+/g, ' ').trim();
};
function rmjScan() {
  if (LANG.script !== 'kana') return;
  const L = LANG.code;
  document.querySelectorAll(`[lang="${L}"]`).forEach(el => {
    if (el.closest('#lpick,#lchip,svg,input,textarea,select,option,title,.ro')) return;
    if (el.querySelector(`[lang="${L}"]`)) return;
    const t = rmjText(el),
      old = el.querySelector(':scope > .ro');
    if (old && el.dataset.ro === t) return;
    if (old) old.remove();
    el.dataset.ro = t;
    if (!hasKana(t)) return;
    const inl = getComputedStyle(el).display === 'inline';
    el.insertAdjacentHTML(
      'beforeend',
      `<span class="ro${inl ? ' roi' : ''}" aria-hidden="true">${esc(toRomaji(t))}</span>`
    );
  });
}
{
  let q = false;
  new MutationObserver(() => {
    if (q || LANG.script !== 'kana') return;
    q = true;
    requestAnimationFrame(() => {
      q = false;
      rmjScan();
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
}
function prefSync() {
  try {
    const on = false; // level labels are gone from the game (Dec 2026)
    document.documentElement.classList.toggle('lv-off', !on);
    const b = document.getElementById('lvlb');
    if (b) b.setAttribute('aria-checked', on);
    const t = document.getElementById('ptmb');
    if (t) t.setAttribute('aria-checked', !!(S && S.petTest));
    const h = document.getElementById('thsrow'); // Word Hunt's themes: Test mode only
    if (h) h.hidden = !(S && S.petTest);
    if (typeof vrSettings === 'function') vrSettings(); // the voiced review line (core/voiced.js)
    for (const [id, k] of [
      ['apkb', 'apk'],
      ['mopb', 'mopen'],
      ['mhdb', 'mhard'],
      ['msob', 'mso'],
      ['mpkb', 'mpk'],
      ['trob', 'tdo'],
      ['trpb', 'tpp'],
      ['dvmb', 'dvo'],
      ['dvjb', 'dvj'],
      ['thsb', 'thsel']
    ]) {
      const x = document.getElementById(id);
      if (x) x.setAttribute('aria-checked', !!(S && S[k]));
    }
  } catch (e) {}
}
function rmjSync() {
  prefSync();
  try {
    const kana = LANG.script === 'kana';
    document.documentElement.classList.toggle('rmj', !!(kana && S && S.romaji === 'on'));
    const b = document.getElementById('rmjb');
    if (b) {
      const r = document.getElementById('rmjrow');
      if (r) r.hidden = !kana;
      b.setAttribute('aria-checked', S.romaji === 'on');
    }
    if (kana) rmjScan();
  } catch (e) {}
}
function keyR() {
  if (LANG.script !== 'kana' || !stageEl) return false;
  const all = document.documentElement.classList.contains('rmj'),
    c = all ? 'rqoff' : 'rq',
    on = !stageEl.classList.contains(c);
  stageEl.classList.toggle(c, on);
  document.querySelectorAll('[data-rq]').forEach(b => b.setAttribute('aria-pressed', all ? !on : on));
  return true;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rq]');
  if (b) {
    e.preventDefault();
    keyR();
  }
});
const rqBtn = () =>
  LANG.script === 'kana'
    ? `<button type="button" class="rbtn" data-rq aria-pressed="${S.romaji === 'on'}" title="Romaji for this question (R)">rōmaji<kbd class="kb" aria-hidden="true">R</kbd></button>`
    : '';
