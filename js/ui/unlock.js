// ui/unlock.js: The "Pick a new word pack" picker and its waiting row (top of the Library and of the Garden).
//
// The rules are in core/progression.js. The picker opens by itself after an activity that earned a pick; "Later"
// closes it and the pick waits in the row. With "Enable all language packs" on, the row only says picks are waiting.

// what unlocking a pack would open in the Pet and the Witness (not which level, just that it opens something)
function unlockOpens(id) {
  const out = [];
  try {
    if (hasPet() && [2, 3, 4].some(L => petLvNeed(L).includes(id))) out.push('Pet');
  } catch (e) {}
  try {
    if (hasWit() && ['easy', 'medium', 'hard'].some(l => wLvNeed(l).includes(id))) out.push('Witness');
  } catch (e) {}
  return out;
}
// the waiting row; in the Library it is a list item
function unlockRowHTML(li) {
  const n = picksWaiting();
  if (!n) return '';
  const inner = S.apk
    ? `<div class="unlrow off"><span class="unlst" aria-hidden="true">★</span><span>${n === 1 ? 'A new word pack to pick' : n + ' new word packs to pick'}. Turn off “Enable all language packs” in Settings to pick.</span></div>`
    : `<button type="button" class="unlrow" data-unl><span class="unlst" aria-hidden="true">★</span><span><b>${n === 1 ? 'Pick a new word pack' : 'Pick ' + n + ' new word packs'}</b><small>You reached Solid.</small></span></button>`;
  return li ? `<li class="munl">${inner}</li>` : inner;
}
let unlSel = '';
// the packs in the Library's folders (core/sets.js), the ones to pick before the ones that come later
function unlGroups(can, later, card) {
  const off = new Set(later),
    hd = t => `<h4 class="unlgh">${esc(t)}</h4>`,
    all = can.concat(later),
    d = all.filter(f => f.dna);
  return (
    (d.length ? hd('DNA') + d.map(f => card(f, off.has(f))).join('') : '') +
    packFolders(all.filter(f => !f.dna))
      .map(g => hd(g.name) + g.fs.map(f => card(f, off.has(f))).join(''))
      .join('')
  );
}
function unlockHTML() {
  const n = picksWaiting(),
    can = pickable(),
    later = FAM.filter(f => !packOwn(f.id) && !can.includes(f));
  const card = (f, off) => {
    const ops = off ? [] : unlockOpens(f.id),
      cnt = C.filter(c => c.o === f.id).length;
    return `<button type="button" class="unlc${unlSel === f.id ? ' sel' : ''}" data-unp="${f.id}"${off ? ' disabled' : ''} aria-pressed="${unlSel === f.id}"><span class="mic" style="--h:${f.hue}">${rico(f.ic)}</span><span class="unln"><b>${esc(f.en)}</b><small><span lang="${LANG.code}">${esc(f.es)}</span> · ${pl(cnt, 'word')}</small>${off ? `<small class="unlo">After ${esc(fam(PREQ[f.id]).en)}</small>` : ops.length ? `<small class="unlo">Opens more of: ${ops.join(' · ')}</small>` : ''}</span></button>`;
  };
  return `<h3 id="unlh">Pick a new word pack</h3><p>You reached Solid, so you can unlock one more pack${n > 1 ? ` (${n} picks waiting)` : ''}. It joins Smart mix, Surprise, the Library and the Garden.</p>
 <div class="unlg" role="group" aria-labelledby="unlh">${unlGroups(can, later, card)}</div>
 <div class="btns"><button type="button" id="unllater">Later</button><button type="button" class="pri" id="unlgo"${unlSel ? '' : ' disabled'}>${unlSel ? 'Unlock ' + esc(fam(unlSel).en) : 'Pick a pack'}</button></div>`;
}
function unlockOffer() {
  if (S.apk || !picksWaiting()) return;
  if (document.querySelector('dialog[open]:not(#unl)')) return; // never over another question
  let d = $('#unl');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'unl';
    d.className = 'dlg unl';
    d.setAttribute('aria-labelledby', 'unlh');
    document.body.appendChild(d);
    d.addEventListener('click', e => {
      const p = e.target.closest('[data-unp]');
      if (p && !p.disabled) {
        unlSel = p.dataset.unp;
        d.innerHTML = unlockHTML();
        const g = $('#unlgo');
        if (g) g.focus();
        return;
      }
      if (e.target.closest('#unllater')) return d.close();
      if (e.target.closest('#unlgo') && unlSel) {
        const id = unlSel;
        unlSel = '';
        if (unlockPack(id, 'pick')) {
          save();
          toast('Unlocked: ' + fam(id).en);
        }
        unlockRefresh();
        if (picksWaiting()) d.innerHTML = unlockHTML();
        else d.close();
      }
    });
  }
  unlSel = '';
  d.innerHTML = unlockHTML();
  if (d.showModal) {
    if (!d.open) d.showModal();
  } else d.setAttribute('open', '');
}
// after an unlock: the header, the Library, and a start screen or the Garden showing behind
function unlockRefresh() {
  paint();
  if (inProg) return;
  if (mode === 'col') colStart();
  else if (stageEl.querySelector('#sgo') && !stageEl.querySelector('.endb')) start();
}
