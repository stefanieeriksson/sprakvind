// ui/sidebar.js: The overview beside the game: one row per family, "All / In play".

// "All · In play": the overview can show only the packs the current activity can draw words from
let curShift=null,miniSig='';
// the status chips above the list (this visit only): Need / Shaky / Getting there / Solid, OR-ed together
const miniSt=new Set();
function wordGroups(obj,out){const walk=v=>{if(typeof v==='string'){const c=wcard(v);if(c)out.add(c.o)}else if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')Object.values(v).forEach(walk)};walk(obj);return out}
function shopGroups(sh,out){if(!sh)return out;if(sh.id==='mix'){SHOPS.filter(x=>x.id!=='mix').forEach(x=>shopGroups(x,out));return out}
 if(sh.f)out.add(sh.f);wordGroups({o:sh.orders,s:sh.shelf,c:sh.countries.map(c=>c.w),v:sh.venues},out);
 const js=JSON.stringify(sh.orders);if(/"c":"/.test(js)||/"col"/.test(js))out.add('col');if(sh.kind!=='items'||/"q":[2-9]/.test(js))out.add('num');
 if(sh.sz)wordGroups(SIZEW,out);return out}
function inPlay(){if(mode==='col'||mode==='shop')return 'off';const out=new Set();
 if(['cards','bet','run'].includes(mode)){if(curShift&&curShift.m===mode)return curShift.g;const t=pickCfg&&pickCfg.m===mode?pickCfg.cfg.t:setupOf(mode).t;if(!t||t==='*')return null;tIds(t).forEach(x=>out.add(x));return out}
 if(mode==='mkt'){const sh=(sv&&(inProg==='mkt'||stageEl.querySelector('.mkend'))&&sv.sh)||SHOPS.find(x=>x.id===setupOf('mkt').t);return shopGroups(sh,out)}
 if(mode==='wit'){const lv=setupOf('wit').t;wordGroups(((PACK.witness||{}).cases||[]).filter(c=>wlvl(c)===lv).map(c=>c.wa),out);return out}
 if(mode==='pet'){wordGroups(PACK.pet||{},out);return out}
 return null}
const miniKey=ip=>mode+'|'+(S.miniPlay||'all')+'|'+(ip==='off'?'off':ip?[...ip].sort().join(','):'all')+'|'+(pickActive()?'pick:'+pickCfg.cfg.t+(pickMany(mode)?'+m':''):'');
function syncMini(){if(miniKey(inPlay())!==miniSig)paintMini()}
// the overview beside the game: one row per family, a bar of its stages and how many are due
function paintMini(){const el=$('#mini');if(!el)return;
 const pk=pickActive(),pids=pk?tIds(pickCfg.cfg.t):[];{const ip=inPlay(),on=(S.miniPlay||'all')==='play';miniSig=miniKey(ip);
  document.querySelectorAll('.mplay button').forEach(b=>{b.setAttribute('aria-pressed',(b.dataset.mp==='play')===on);b.disabled=ip==='off';b.title=ip==='off'?'Shows every pack here':b.dataset.mp==='play'?'Only the packs this activity uses':'Every word pack'});
  document.querySelector('.mplay').classList.toggle('dis',ip==='off');
  window.__mini=!pk&&on&&ip&&ip!=='off'?ip:null}
 // on a Study Hall / Casino / Run set-up screen the list picks what to play: "One · Many" replaces "All · In play"
 {const mp=document.querySelector('.mplay'),mk=document.querySelector('.mpick');if(mp)mp.hidden=pk;if(mk){mk.hidden=!pk;mk.querySelectorAll('[data-pm]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.pm==='many')===(pk&&pickMany(mode))))}}
 el.classList.toggle('picking',pk);const cr=S.colv==='creatures',K=cr?'creatures':'garden';
 $('#minih').textContent=cr?UIX.creatures:UIX.garden;$('#minih').lang=LANG.code;$('#minis').textContent=pk?(pickMany(mode)?'Pick what to play: click as many packs as you like.':'Pick what to play: click a pack.'):cr?'Every word is a creature: egg, hatchling, youngster, fully grown.':'Every word is a plant: seed, sprout, young plant, in flower.';
 const fams=rank().filter(f=>!window.__mini||window.__mini.has(f.id)),scnt={need:0,shaky:0,getting:0,solid:0};fams.forEach(f=>scnt[status(f.id)]++);
 $('#minileg').innerHTML=['need','shaky','getting','solid'].map(l=>`<button type="button" class="mchip ${l}" data-ms="${l}" aria-pressed="${miniSt.has(l)}" title="Show only packs that are ${STN[l]}">${STN[l]} <b>${scnt[l]}</b></button>`).join('')+(miniSt.size?'<button type="button" class="mchip mall" data-ms="all">Show all</button>':'');
 $('#minileg').classList.toggle('on',miniSt.size>0);
 const shown=fams.filter(f=>!miniSt.size||miniSt.has(status(f.id)));
 el.innerHTML=(shown.length?'':'<li class="mnone">No packs match. Pick another status or show all.</li>')+shown.map(f=>{const cs=C.filter(c=>c.o===f.id),n=cs.length,cnt={need:0,shaky:0,getting:0,solid:0};cs.forEach(c=>cnt[wordLv(c)]++);const du=cs.filter(due).length,st=status(f.id);
  const sel=pk&&pids.includes(f.id);return `<li><button class="mrow${sel?' sel':''}" data-f="${f.id}"${pk?` aria-pressed="${sel}"`:''} aria-label="${esc(f.en)}: ${STN[st]}, ${cnt.solid} of ${n} ${STAGE[K].solid.toLowerCase()}, ${du} due. ${pk?'Pick it for this set':`Open in the ${cr?'creature collection':'garden'}`}"><span class="mic" style="--h:${f.hue}">${rico(f.ic)}</span><span class="mn"><b>${esc(f.en)}${lvB(f.lv)}</b><small>${n} words · ${du} due</small></span>`+
  `<span class="mbar" aria-hidden="true">${['solid','getting','shaky','need'].map(l=>cnt[l]?`<i class="${l}" style="width:${(100*cnt[l]/n).toFixed(1)}%"></i>`:'').join('')}</span><span class="mst ${st}">${STN[st]}</span></button></li>`}).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('#minileg [data-ms]');if(!b)return;const l=b.dataset.ms;if(l==='all')miniSt.clear();else if(miniSt.has(l))miniSt.delete(l);else miniSt.add(l);paintMini()});
