// ui/settings.js: The settings drawer (gear): language picker, loading and downloading language files, switches.

// ---------- language picker, language files from outside ----------
const PK='palabritas-pack:';let udb=null,uid=null;
function loadLocalPacks(){try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PK)){const p=JSON.parse(localStorage.getItem(k));if(!checkPack(p).length)CUSTOM[k.slice(PK.length)]=p}}}catch(e){}}
async function storePack(key,p){try{localStorage.setItem(PK+key,JSON.stringify(p))}catch(e){}
 if(udb&&uid)try{await udb.collection('data/users/'+uid).doc('pack-'+key).set({pack:JSON.stringify(p),saved:new Date().toISOString()})}catch(e){}}
async function fetchPacks(){if(!udb||!uid)return;for(const key of Object.keys(S.customs||{}))if(!CUSTOM[key])try{const sn=await udb.collection('data/users/'+uid).doc('pack-'+key).get();const d=sn&&(sn.data?sn.data():sn);
  if(d&&d.pack){const p=JSON.parse(d.pack);if(!checkPack(p).length){CUSTOM[key]=p;try{localStorage.setItem(PK+key,d.pack)}catch(e){}}}}catch(e){}}
function lbox(k){const o=k===S.lang?S.b:((S.L||{})[k]||{}).b;return o&&typeof o==='object'?Object.values(o):[]}
function lwords(k){const p=packOf(k);let n=0;for(const ws of Object.values((p&&p.words)||{}))n+=(ws||[]).length;return n}
function lprog(k){const b=lbox(k),n=lwords(k),sol=b.filter(x=>x&&x.b>=3).length;return b.length?`${sol} of ${n} words solid`:`${n} words · not started`}
function lpct(k){const n=lwords(k);return n?Math.round(100*lbox(k).filter(x=>x&&x.b>=3).length/n):0}
function langUI(){const cur=S.lang;
 $('#lpick').innerHTML=langKeys().map(k=>{const p=packOf(k),pr=lprog(k);return `<button type="button" class="xlc" data-l="${esc(k)}" aria-pressed="${k===cur}"><span class="xlcc">${esc(p.meta.code.toUpperCase())}</span><span class="xlcn"><b lang="${esc(p.meta.code)}">${esc(p.meta.native||p.meta.name)}</b><small>${esc(p.meta.name)}${BUILTIN[k]?'':' · file'} · ${esc(pr)}</small></span><span class="xlbar" aria-hidden="true"><i style="width:${lpct(k)}%"></i></span></button>`}).join('');
 $('#lchip').innerHTML=`<b>${esc(LANG.code.toUpperCase())}</b>${esc(LANG.native||LANG.name)}`;$('#lchip').setAttribute('aria-label',`Language: ${LANG.name}. Open settings to change language`);
 $('#foot').textContent=(LANG.about||`Language file: ${LANG.name}.`)+' His own lists, notes and old tests would replace them.';
 document.documentElement.dataset.lang=LANG.code}
function applyLang(){buildLang(packOf(S.lang)||BUILTIN.es);curQ=null;kitCtx=null;try{pickVoice()}catch(e){}langUI();rmjSync()}
function setLang(k){if(k===S.lang||!packOf(k))return;
 const go=()=>{mktStop();inProg=null;parked=null;stash();unstash(k);applyLang();tabs();paint();start();save();toast(`Now practising ${LANG.name}`)};
 if(inProg)askLeave(inProg,go,()=>{});else go()}
$('#lpick').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)setLang(b.dataset.l)});
// ---------- settings drawer (gear, top left): a modal dialog, so focus stays inside; Esc or a click outside closes it ----------
let setOpener=null;
function openSettings(sec,opener){const d=$('#setp');setOpener=opener||$('#gear');langUI();voicesPanel();voiceNote();
 if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}$('#gear').setAttribute('aria-expanded','true');
 const t=sec?document.getElementById(sec):null;if(t){t.scrollIntoView({block:'start'});const f=t.querySelector('[aria-pressed="true"],[aria-checked],button');if(f)f.focus()}else $('#setx').focus()}
function closeSettings(){const d=$('#setp');if(d.open)d.close()}
$('#setp').addEventListener('close',()=>{$('#gear').setAttribute('aria-expanded','false');const o=setOpener;setOpener=null;if(o&&document.contains(o))o.focus()});
$('#setp').addEventListener('click',e=>{if(e.target===e.currentTarget)closeSettings()});
$('#setx').onclick=closeSettings;
$('#gear').onclick=()=>openSettings(null,$('#gear'));
$('#lchip').onclick=()=>openSettings('sec-lang',$('#lchip'));
$('#lload').onclick=()=>$('#lfin').click();
$('#lfin').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const er=$('#lerr');er.innerHTML='';
 if(f.size>3e6){er.textContent='That file is too big for a language file (over 3 MB).';return}
 const rd=new FileReader();rd.onload=()=>{let p=null;try{p=JSON.parse(rd.result)}catch(x){er.innerHTML='<b>That file isn’t valid JSON.</b> A language file is a .json file like the one “Download this language file” gives you.';return}
  const E=checkPack(p);if(E.length){er.innerHTML=`<b>That language file can’t be used yet:</b><ul>${E.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;return}
  const key='x-'+p.meta.code;CUSTOM[key]=p;S.customs=S.customs||{};S.customs[key]={name:String(p.meta.native||p.meta.name)};storePack(key,p);save();
  if(S.lang===key){buildLang(p);langUI();tabs();paint();if(!inProg)start();toast(`${p.meta.name} file updated`)}else{langUI();setLang(key)}};
 rd.onerror=()=>{er.textContent='The file could not be read.'};rd.readAsText(f)};
// downloads go through the viewer's own save prompt; outside the viewer (no claude) a plain file link is used
let dlns;(async()=>{try{dlns=window.claude&&claude.use?await claude.use('downloads'):null}catch(e){dlns=null}if(window.claude&&!dlns)$('#lsave').hidden=true})();
$('#lsave').onclick=async()=>{const txt=JSON.stringify(PACK,null,1),name=`palabritas-${String(LANG.code).replace(/[^A-Za-z0-9-]/g,'')}.json`;
 if(dlns){try{await dlns.save({filename:name,data:txt});toast('Saved '+name)}catch(e){const c=e&&e.code;if(c==='declined')return;toast(c==='rate_limited'?'A save is already waiting: try again in a moment':'This view can’t save files');if(c==='unavailable'||c==='host_unavailable'||c==='not_granted')$('#lsave').hidden=true}return}
 if(window.claude)return toast('This view can’t save files');
 try{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Downloading '+name)}
 catch(e){toast('This view can’t save files')}};
