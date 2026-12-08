// games/kiosk.js: El kiosco: the boosts price list and the pet corner (wardrobe items for sale).

// El kiosco: the corner kiosk's price list. One row per boost: what it does, how many you have, the price, Buy.
const GAMEN={cards:'Study Hall',bet:'Casino',run:'Run',get mkt(){return UIX.market},pet:'Pocket pet',wit:'Witness',wits:'Witness'};
const useIn=it=>!it.m.length?tr('Protects your streak'):uniq(it.m.map(m=>tr(GAMEN[m]))).join(', ');
const PICO=(k,c)=>({hat:`<path d="M4 23h24" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><rect x="9" y="9" width="14" height="13" rx="2.5" fill="${c}"/><rect x="9" y="17" width="14" height="3" fill="#f4c430"/>`,
 cap:`<path d="M6 21q0-12 10-12t10 12z" fill="${c}"/><path d="M16 20h13q1 3-3 3H16z" fill="${c}"/><circle cx="16" cy="9" r="1.6" fill="#fff"/>`,
 beanie:`<path d="M6 22q0-14 10-14t10 14z" fill="${c}"/><rect x="5" y="20" width="22" height="5" rx="2" fill="${c}" stroke="rgba(0,0,0,.2)"/><circle cx="16" cy="7" r="3.6" fill="#fff"/>`,
 crown:`<path d="M5 24V11l6 6 5-9 5 9 6-6v13z" fill="${c}" stroke="#b8861b" stroke-width="1.2"/><circle cx="16" cy="19" r="2" fill="#d7322e"/>`,
 bow:`<path d="M16 16 5 9v14zM16 16l11-7v14z" fill="${c}" stroke="#c4577f"/><circle cx="16" cy="16" r="3" fill="#c4577f"/>`,
 scarf:`<path d="M6 10q10 5 20 0v6q-10 5-20 0z" fill="${c}"/><rect x="18" y="14" width="6" height="13" rx="2" fill="${c}"/>`,
 bandana:`<path d="M5 9h22L16 25z" fill="${c}"/><circle cx="13" cy="13" r="1.4" fill="#fff"/><circle cx="19" cy="12" r="1.4" fill="#fff"/><circle cx="16" cy="18" r="1.4" fill="#fff"/>`,
 tie:`<path d="M13 4h6l-1 4 3 13-5 6-5-6 3-13z" fill="${c}"/>`,
 glasses:`<circle cx="10" cy="16" r="5.5" fill="none" stroke="${c}" stroke-width="2.2"/><circle cx="22" cy="16" r="5.5" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M15.5 16h1" stroke="${c}" stroke-width="2.2"/>`,
 sunglasses:`<rect x="4" y="12" width="11" height="8" rx="3.5" fill="${c}"/><rect x="17" y="12" width="11" height="8" rx="3.5" fill="${c}"/><path d="M15 14h2" stroke="${c}" stroke-width="2"/>`,
 socks:`<path d="M10 4h8v13l6 4q2 3-1 5l-9-4q-4-2-4-6z" fill="${c}"/><path d="M10 8h8" stroke="#fff" stroke-width="1.6"/>`})[k];
const PSLOTD={head:'For the head.',neck:'For round the neck.',eyes:'For over the eyes.',feet:'For the feet.'};
function petCornerHTML(){if(!hasPet())return '';const W=wardrobe();
 const rows=Object.entries(PITEMS).map(([k,it])=>{const has=!!W[k],can=S.chips>=it.p;
  return `<li class="srow${has?' owned':''}"><span class="sic pico"><svg viewBox="0 0 32 32" aria-hidden="true">${PICO(k,PITC[k])}</svg></span><span class="snm"><b lang="${LANG.code}">${esc(pitemName(k))}</b><small>${esc(pitemMean(k))} · for your pet</small></span><span class="sds">${PSLOTD[it.slot]} Just for looks.</span>`+
  `<span class="shv${has?' has':''}" aria-label="You have ${has?1:0}"><b>${has?1:0}</b></span><span class="spr" aria-label="${pl(it.p,'chip')}"><i aria-hidden="true"></i>${it.p}</span>`+
  `<span class="sbt">${has?'<button disabled>Owned</button>':`<button data-pbuy="${k}" ${can?'':'disabled'} aria-label="Buy ${esc(pitemName(k))} for ${pl(it.p,'chip')}${can?'':`, you need ${it.p-S.chips} more`}">${can?'Buy':'Need '+(it.p-S.chips)+' more'}</button>`}</span></li>`}).join('');
 return `<div class="pcorner"><h4>Pet corner <small>for ${esc(petName())} · just for looks · dress your pet on its set-up screen · every item is named in ${esc(LANG.name)}</small></h4>${S.petTest?'<p class="ptest">Test mode is on: every item is free to try on the pet’s set-up screen.</p>':''}<ul class="slist">${rows}</ul><p class="muted" style="margin:8px 2px 0;font-size:13px">Room colours: on ${esc(petName())}’s set-up screen, under “Decorate the room”, 40–300 chips a colour.</p></div>`}
function shopStart(){const st=$('#stage');look('kiosk');
 const rows=Object.entries(ITEMS).map(([k,it])=>{const n=S.inv[k]||0,p=price(k),can=S.chips>=p;
  return `<li class="srow"><span class="sic" style="background:${LOOK[k].c}">${ico(k,24)}</span><span class="snm"><b lang="${LANG.code}">${esc(it.n)}</b><small>${it.en} · ${useIn(it)}</small></span><span class="sds">${it.d}</span>`+
  `<span class="shv${n?' has':''}" aria-label="You have ${n}"><b>${n}</b></span><span class="spr" aria-label="${pl(p,'chip')}"><i aria-hidden="true"></i>${p}</span>`+
  `<span class="sbt"><button data-buy="${k}" ${can?'':'disabled'} aria-label="Buy ${it.n} for ${pl(p,'chip')}${can?'':`, you need ${p-S.chips} more`}">${can?'Buy':'Need '+(p-S.chips)+' more'}</button></span></li>`}).join('');
 st.innerHTML=(parked?`<div class="parked">${inProg?`Your ${PAUSED[parked.m]} is paused.`:'Your replay list is waiting.'} <button id="back">Back to it</button></div>`:'')+
  `<div class="kiosk"><div class="awning" aria-hidden="true"></div><div class="sheet"><div class="shd"><div><h3 lang="${LANG.code}">${esc(UIX.kiosk)}</h3><p class="sform"><span lang="${LANG.code}">${esc(UIX.priceList)}</span> · price list · everything in chips</p></div>`+
  `<div class="wallet"><i class="mini" aria-hidden="true"></i><b>${S.chips}</b><span>${S.chips===1?'chip':'chips'} to spend</span></div></div>`+
  `<p class="lede">Little helpers for a tricky word. They show you something; you still have to know it. Their names are ${esc(LANG.name)} too.</p>`+
  `<div class="shead" aria-hidden="true"><span></span><span>Boost</span><span class="c-ds">What it does</span><span class="c-n">You have</span><span class="c-n">Price</span><span></span></div>`+
  `<ul class="slist">${rows}</ul>`+petCornerHTML()+
  `<div class="sfoot"><p>Earn chips in The Casino (up to ${CAP} a day), in runs (+1 per 50 points), on visits to your pet, in the witness’s cases and from tips at ${esc(UIX.market)}.</p><p class="ssig" lang="${LANG.code}">${esc(UIX.bye)}</p></div></div></div>`;
 st.onclick=null;if(parked)$('#back').onclick=()=>switchTo(parked.m);
 st.querySelectorAll('[data-pbuy]').forEach(b=>b.onclick=()=>{const k=b.dataset.pbuy,it=PITEMS[k];if(S.chips<it.p||wardrobe()[k])return;S.chips-=it.p;wardrobe()[k]=1;const p=petState();if(p.kind&&!p.wear[it.slot])p.wear[it.slot]=k;beep(true);toast('Added to '+petName()+'’s wardrobe: '+pitemName(k));paint();save();shopStart();const nb=$(`[data-pbuy]`);if(nb&&!nb.disabled)nb.focus()});
 st.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy,it=ITEMS[k],p=price(k);if(S.chips<p)return;S.chips-=p;S.inv[k]=(S.inv[k]||0)+1;beep(true);toast(it.n+' added to your pocket');paint();save();shopStart();const nb=$(`[data-buy="${k}"]`);if(nb&&!nb.disabled)nb.focus()})}
