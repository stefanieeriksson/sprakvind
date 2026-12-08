// core/boosts.js: Boosts (help in the moment, never count as learning): ITEMS, prices, and the boost row under a question.

// boosts: help in the moment, never answer for you and never count as learning. Helpers, not continues.
const ITEMS={pista:{n:'La pista',en:'the hint',p:2,m:['cards','bet','run','pet','wit','wits'],d:'Shows the memory hook for the word on screen. Going English → Spanish it never spells the answer.'},
 comodin:{n:'El comodín',en:'the wildcard',p:3,m:['bet','run','pet','wit'],d:'Crosses out one wrong option. Never the last one: that one is yours.'},
 dicc:{n:'El diccionario',en:'the dictionary',p:2,m:['cards','bet','run','pet','wit','wits'],d:'Shows the word in an example sentence. Going English → Spanish the word itself is blanked out.'},
 reloj:{n:'El reloj de arena',en:'the hourglass',p:3,m:['mkt'],d:'Gives the customer at the counter 15 more seconds of patience.'},
 cafe:{n:'El café con leche',en:'the milky coffee',p:4,m:[],d:'Keeps your streak if you skip a day. Used automatically.'}};
const LOOK={pista:{c:'#C2477A',i:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.4 1.1 2.2h5c0-.8.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>'},
 comodin:{c:'#7B5EA7',i:'<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M12 7.5l1.3 3 3.2.3-2.4 2.1.7 3.1L12 14.4 9.2 16l.7-3.1-2.4-2.1 3.2-.3z"/>'},
 dicc:{c:'#2F6DB5',i:'<path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>'},
 reloj:{c:'#E07B2A',i:'<path d="M6.5 3h11M6.5 21h11M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/><path d="M10 19h4" />'},
 cafe:{c:'#7A4E2D',i:'<path d="M5 10h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 11h1.5a2 2 0 0 1 0 4H16"/><path d="M8 3c0 2 2 2 2 4M12 3c0 2 2 2 2 4"/>'}};
const ico=(k,sz=22)=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LOOK[k].i}</svg>`;
const price=k=>Math.max(1,ITEMS[k].p-(k==='pista'&&perkOn('verb')?1:0)-(k==='comodin'&&perkOn('opron')?1:0));
const HINTK=['pista','dicc'];
let kitCtx=null;
function kitHTML(c,m,hidden){const own=Object.keys(ITEMS).filter(k=>S.inv[k]>0&&ITEMS[k].m.includes(m)&&!(k==='pista'&&c&&c.nohk&&c.hintP==null));   // no hook, no la pista
 return {own,hints:own.filter(k=>HINTK.includes(k)),html:own.length?`<div class="btns kit${hidden?' slot hid':''}">${own.map(k=>`<button class="kitem" data-i="${k}" style="background:${LOOK[k].c}" title="${ITEMS[k].n} (${ITEMS[k].en})" aria-label="${ITEMS[k].n}, ${S.inv[k]} left">${ico(k,28)}<b>${S.inv[k]}</b></button>`).join('')}</div>`:''}}
const hintHTML=(c,hints)=>c&&c.hk?`<div class="ans nudge hid" id="hintslot"><div class="hl1 hid" data-h="pista"><b>${esc(ITEMS.pista.n)}:</b> ${c.hintP!=null?c.hintP:hookText(c)}</div><div class="hl1 hid" data-h="dicc"><b>${esc(ITEMS.dicc.n)}:</b> ${c.hintD!=null?c.hintD:dictText(c)}</div></div>`:'';
function kit(c,m,heal,hidden){kitCtx={c,m,heal,hidden};const k=kitHTML(c,m,hidden);
 $('#stage').insertAdjacentHTML('beforeend',`<div class="act">${k.html}<div class="nx"></div></div>`);bindKit()}
const hintsOn=()=>{const kk=$('#stage .act .kit');return kk?[...kk.querySelectorAll('[data-i]')].map(b=>b.dataset.i).filter(k=>HINTK.includes(k)):[]};
function bindKit(){const st=$('#stage'),el=st.querySelector('.kit');if(!el||!kitCtx)return;const {c,m,heal}=kitCtx;
 el.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const k=b.dataset.i;const opts=st.querySelector('.opts');
  const fb=st.querySelector('.fb'),open=m==='cards'||m==='wits'?!(fb&&fb.dataset.done):m==='mkt'?!!(sv&&sv.open):!!(opts&&!opts.dataset.done);let used=false;
  if(k==='comodin'){if(!open)return toast('Use it before you answer');const w=[...opts.children].filter(x=>x.dataset.a!==mcA(c)&&!x.disabled);
   if(w.length<2)return toast('Only one wrong option left: that one is yours to rule out');ruleOut(w[Math.floor(Math.random()*w.length)]);used=true}
  else if(HINTK.includes(k)){if(!open)return toast('Use it before you answer');const hs=$('#hintslot');if(!hs)return;const ln=hs.querySelector(`[data-h="${k}"]`);if(!ln.classList.contains('hid'))return toast('Already open for this word');
   hs.classList.remove('hid');ln.classList.remove('hid');used=true}
  else used=heal?heal(k):false;
  if(!used)return;S.inv[k]--;b.querySelector('b').textContent=S.inv[k];b.setAttribute('aria-label',ITEMS[k].n+', '+S.inv[k]+' left');if(!S.inv[k])b.disabled=true;paint();save()}}
function refreshKit(){if(!kitCtx)return;const st=$('#stage'),{c,m}=kitCtx,old=st.querySelector('.kit');
 const hidden=old?old.classList.contains('hid'):!!(kitCtx.hidden&&st.querySelector('.opts.slot.hid'));const k=kitHTML(c,m,hidden);
 if(old){if(k.html)old.outerHTML=k.html;else old.remove()}else if(k.html){const act=st.querySelector('.act');if(act)act.insertAdjacentHTML('afterbegin',k.html)}
 if(k.hints.length&&!$('#hintslot')){const cur=st.querySelector('.fb .cur');if(cur)cur.insertAdjacentHTML('beforebegin',hintHTML(c,k.hints))}
 bindKit()}
