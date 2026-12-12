/* ---------- Live mode. The signed-in editor (normally the owner) is the operator; everyone else follows.
   Operator actions travel as room events, in order; a db snapshot lets late joiners start in the right place.
   Without the platform (a plain copy of the file), the page stays fully interactive. ---------- */
var LIVE=null;
function liveTell(m){if(!LIVE||LIVE.role!=='op'||!LIVE.on||LIVE.mute)return;m.seq=++LIVE.seq;try{LIVE.room&&LIVE.room.emit('ev',m);}catch(e){}liveSave();}
function liveSave(){if(!LIVE||!LIVE.db)return;clearTimeout(LIVE.st);LIVE.st=setTimeout(()=>{try{LIVE.db.doc('live/state').set(liveSnap());}catch(e){}},1200);}
function liveSnap(){const s={};for(const k in S)if(k!=='sim'&&k!=='sel')s[k]=S[k];return{seq:LIVE.seq,i:S.i,S:JSON.parse(JSON.stringify(s)),LS:{mode:LS.mode,t:LS.t,play:LS.play,sp:LS.sp},LV:{...LV},at:Date.now()};}
/* a stable address for an element: from the nearest id, or from the data room it lives in */
function livePath(el){const p=[];while(el&&el!==document.body&&el!==document.documentElement){if(el.id){p.unshift('#'+CSS.escape(el.id));return p.join('>');}
  const par=el.parentElement;if(!par)break;if(par.id==='stage'){const c=[...el.classList].find(x=>x.startsWith('e-'));if(c){p.unshift('#stage>.'+c);return p.join('>');}}
  p.unshift(`${el.tagName.toLowerCase()}:nth-child(${[...par.children].indexOf(el)+1})`);el=par;}return 'body>'+p.join('>');}
function liveFind(p){try{return typeof p==='string'&&p.length<400?document.querySelector(p):null;}catch(e){return null;}}
/* clicks the operator makes that other hooks already carry (scene moves, events, appendix, lab) or that stay personal */
const LIVE_SKIP='#live,#live *,#pind,#pind *,#pinmenu,#pinmenu *,#ltoast,#theme,#theme *,#full,#full *,#mot,#film,#film *,#nb,#nb *,#note,#note *,#prev,#prev *,#nextb,#nextb *,#acts,#acts *,[data-act],#lb,#lb *,#sx,[data-sheet],#zoom,#zoom *,#lmode *,#lplay,#lsp *,#lvar *,#lapply,#lreset,.labp,.labp *,canvas';
function liveRole(r){LIVE.role=r;root.classList.toggle('operator',r==='op');liveLock();liveBadge();}
/* followers are locked only while an operator is on air; with nobody on air the page can be explored */
function liveOnAir(){return LIVE.role==='view'&&LIVE.last>0&&!LIVE.away&&Date.now()-LIVE.heard<45000;}
function liveLock(){root.classList.toggle('locked',!!LIVE&&liveOnAir());}
function liveBadge(){const b=$('#live');if(!b)return;b.hidden=false;const n=LIVE.peers;
  if(LIVE.role==='op'){b.className='lv op'+(LIVE.on?' on':'');b.innerHTML=`<i></i><b>${LIVE.on?'Siaran':'Siaran dijeda'}</b><span>${n?n+' penonton':'belum ada penonton'}</span>`;b.title='Anda operator. Ketuk untuk menjeda atau keluar.';}
  else{const on=liveOnAir();b.className='lv view'+(on?' on':'');b.innerHTML=on?'<i></i><b>Mengikuti operator</b>':'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><b>Masuk operator</b>';b.title=on?'Tampilan ini mengikuti operator.':'Masukkan PIN untuk menjadi operator.';}}
function liveRefresh(){[showDay,show4,showStage,showSim,showBr,showProt,showOpt,showClock,showMon,show5,show6,showAct,labUI].forEach(f=>{try{f();}catch(e){}});try{LS.sync&&LS.sync();}catch(e){}poke();wake();}
function liveLab(m){const v=m.LV||{},ch=Object.keys(LVD).some(k=>typeof v[k]==='number'&&v[k]!==LV[k]);
  Object.keys(LVD).forEach(k=>{if(typeof v[k]==='number')LV[k]=v[k];});if(ch){labCalc();$$('#lvar .var').forEach(e=>{const i=$('input',e);if(i)i.value=LV[e.dataset.k];});}
  const L=m.LS||{};if([0,1,2].includes(L.mode))LS.mode=L.mode;if([1,3].includes(L.sp))LS.sp=L.sp;if(typeof L.t==='number')LS.t=Math.max(0,Math.min(LAB.HH-1,L.t|0));
  LS.play=0;labUI();LS.sync&&LS.sync();if(L.play)labPlay(1);}
function liveApply(s){if(!s||typeof s!=='object'||typeof s.i!=='number')return;LIVE.mute=1;
  try{if(s.i!==S.i)go(s.i,1);const v=s.S||{};for(const k in v)if(k in S&&k!=='i'&&k!=='sim'&&k!=='sel')S[k]=v[k];if(S.L)S.sim=sim(S.L);sheet(S.sheet||0);liveLab(s);liveRefresh();}catch(e){}
  LIVE.last=Math.max(LIVE.last,s.seq||0);LIVE.mute=0;liveBadge();}
function liveDo(m){if(!m||typeof m!=='object')return;LIVE.mute=1;try{
  if(m.k==='go'&&typeof m.i==='number'){if(m.i!==S.i)go(m.i);}
  else if(m.k==='act'){if(m.i===S.i&&waiting())doAct();}
  else if(m.k==='sheet'&&typeof m.n==='number')sheet(m.n);
  else if(m.k==='lab')liveLab(m);
  else if(m.k==='snap')liveApply(m.s);
  else if(m.k==='away'){LIVE.away=m.v?1:0;}
  else if(m.k==='click'||m.k==='in'){let n=0;const run=()=>{const el=liveFind(m.p);if(!el){if(++n<8)setTimeout(run,150);return;}LIVE.mute=1;try{
      if(m.k==='in'){if('checked' in m)el.checked=!!m.checked;if(typeof m.v==='string')el.value=m.v;el.dispatchEvent(new Event(m.t==='change'?'change':'input',{bubbles:true}));}
      else{const r=el.getBoundingClientRect(),x=r.left+r.width*(+m.fx||.5),y=r.top+r.height*(+m.fy||.5);el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,clientX:x,clientY:y}));}}catch(e){}LIVE.mute=0;};run();}
  }catch(e){}LIVE.mute=0;liveBadge();}
const pinHash=async(pin,salt)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:150000,hash:'SHA-256'},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');};
/* the operator PIN, as a salted PBKDF2 hash (the PIN itself is not in this file); a PIN saved on the page's own store takes precedence */
const PIN0={salt:'1432727c11e3cd9030538bf9',hash:'fd0c0dadfbff3d35cfad1517c89ff4e0cecd37dfc7c90c4ed389c67dc781e4a8'};
let pinTries=0,pinWait=0;
function pinDialog(){const d=$('#pind');if(!d)return;const st=$('#pins'),f=$('#pinf'),p1=$('#pin1'),p2=$('#pin2'),msg=$('#pinm');
  const setup=LIVE.pinMode==='setup';$('#pint').textContent=setup?'Buat PIN operator':'Masuk sebagai operator';
  st.textContent=setup?'Belum ada PIN. Buat 4–6 angka; PIN ini disimpan teracak, bukan sebagai angka.':'Masukkan PIN operator. Penonton lain akan mengikuti tampilan Anda.';
  $('#pin2w').hidden=!setup;p1.value=p2.value='';msg.textContent='';d.hidden=false;setTimeout(()=>p1.focus(),30);}
async function pinOpen(){if(LIVE.role==='op'){pinMenu();return;}
  if(!LIVE.canOp){liveToast(LIVE.user?'Akun ini hanya bisa menonton. Operator harus pemilik atau editor halaman ini.':'Masuk ke akun Claude terlebih dahulu untuk menjadi operator.');return;}
  let doc=null;try{const g=await LIVE.db.doc('ops/pin').get();doc=g&&g.exists?g.data():null;}catch(e){}doc=doc||PIN0;
  if(!doc&&!LIVE.canEdit){liveToast('PIN operator belum dibuat oleh pemilik halaman.');return;}
  LIVE.pin=doc;LIVE.pinMode=doc?'enter':'setup';pinDialog();}
async function pinSubmit(e){e.preventDefault();const p1=$('#pin1').value.trim(),p2=$('#pin2').value.trim(),msg=$('#pinm');
  if(!/^\d{4,6}$/.test(p1)){msg.textContent='PIN berupa 4–6 angka.';return;}
  if(LIVE.pinMode==='setup'){if(p1!==p2){msg.textContent='Kedua PIN tidak sama.';return;}
    const salt=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');
    try{await LIVE.db.doc('ops/pin').set({salt,hash:await pinHash(p1,salt),at:Date.now()});}catch(err){msg.textContent='PIN gagal disimpan. Coba lagi.';return;}
    liveToast('PIN operator dibuat.');}
  else{if(Date.now()<pinWait){msg.textContent='Terlalu banyak percobaan. Tunggu sebentar.';return;}
    const ok=LIVE.pin&&await pinHash(p1,String(LIVE.pin.salt||''))===LIVE.pin.hash;
    if(!ok){pinTries++;if(pinTries>=5){pinWait=Date.now()+30000;pinTries=0;}msg.textContent='PIN salah.';return;}}
  $('#pind').hidden=true;try{sessionStorage.setItem('protokol-op','1');}catch(e){}liveBecomeOp();}
function pinMenu(){const m=$('#pinmenu');m.hidden=!m.hidden;$('#pmon').textContent=LIVE.on?'Jeda siaran':'Lanjutkan siaran';}
function liveToast(t){const e=$('#ltoast');e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,4200);}
function liveBecomeOp(){const room=LIVE.room;liveRole('op');LIVE.on=1;try{room.presence({role:'op'});}catch(e){}
  if(!LIVE.capOn){LIVE.capOn=1;
    document.addEventListener('click',e=>{if(LIVE.role!=='op'||!LIVE.on||LIVE.mute)return;const t=e.target;if(!(t instanceof Element)||t.closest(LIVE_SKIP))return;
      const lb=t.closest('label');if(lb&&lb.control&&t!==lb.control)return;
      const r=t.getBoundingClientRect();liveTell({k:'click',p:livePath(t),fx:r.width?+((e.clientX-r.left)/r.width).toFixed(4):.5,fy:r.height?+((e.clientY-r.top)/r.height).toFixed(4):.5});},true);
    ['input','change'].forEach(tp=>document.addEventListener(tp,e=>{if(LIVE.role!=='op'||!LIVE.on||LIVE.mute)return;const t=e.target;if(!(t instanceof Element)||t.closest(LIVE_SKIP)||t.type==='checkbox'||t.type==='radio')return;
      liveTell({k:'in',t:tp,p:livePath(t),v:String(t.value)});},true));
    setInterval(()=>{if(LIVE.role==='op'&&LIVE.on)liveTell({k:'snap',s:liveSnap()});},15000);}
  LIVE.seq=Math.max(LIVE.seq,LIVE.last);liveTell({k:'snap',s:liveSnap()});}
function liveLeave(){try{LIVE.room&&LIVE.room.emit('ev',{seq:++LIVE.seq,k:'away',v:1});}catch(e){}try{sessionStorage.removeItem('protokol-op');LIVE.room&&LIVE.room.presence({role:'view'});}catch(e){}
  LIVE.last=LIVE.seq;LIVE.away=1;liveRole('view');$('#pinmenu').hidden=true;}
async function liveStart(){
  if(!window.claude||typeof window.claude.use!=='function')return;
  LIVE={role:'view',on:1,seq:0,last:0,heard:0,peers:0,room:null,db:null,mute:0,away:0,canOp:false,canEdit:false,user:null};
  const bd=document.createElement('button');bd.id='live';bd.hidden=true;bd.type='button';const f=$('#film');f&&f.parentNode.insertBefore(bd,f);bd.onclick=pinOpen;
  const ui=document.createElement('div');ui.innerHTML=`<div id="pind" class="pind" role="dialog" aria-modal="true" aria-labelledby="pint" hidden><form id="pinf" class="pinc" autocomplete="off"><h3 id="pint"></h3><p id="pins"></p>
   <label><span>PIN</span><input id="pin1" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off"></label><label id="pin2w"><span>Ulangi PIN</span><input id="pin2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off"></label>
   <p id="pinm" class="pinm" role="alert"></p><div class="row"><button class="btn" type="submit">Masuk</button><button class="btn alt" type="button" id="pinx">Batal</button></div></form></div>
   <div id="pinmenu" class="pinmenu" hidden><button type="button" id="pmon"></button><button type="button" id="pmout">Keluar dari operator</button></div><div id="ltoast" class="ltoast" role="status" hidden></div>`;
  [...ui.children].forEach(c=>document.body.appendChild(c));
  $('#pinf').onsubmit=pinSubmit;$('#pinx').onclick=()=>$('#pind').hidden=true;$('#pind').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();$('#pind').hidden=true;}});
  $('#pmon').onclick=()=>{LIVE.on=!LIVE.on;try{LIVE.room&&LIVE.room.emit('ev',{seq:++LIVE.seq,k:'away',v:LIVE.on?0:1});}catch(e){}if(LIVE.on)liveTell({k:'snap',s:liveSnap()});$('#pinmenu').hidden=true;liveBadge();};
  $('#pmout').onclick=liveLeave;
  let user=null,room=null,db=null;try{[user,room,db]=await Promise.all(['user','room','db'].map(n=>window.claude.use(n).catch(()=>null)));}catch(e){}
  LIVE.room=room;LIVE.db=db;LIVE.user=user;
  try{LIVE.canEdit=!!(user&&await user.canEdit());LIVE.canOp=!!(room&&db&&LIVE.canEdit);}catch(e){}
  if(!room&&!db){bd.remove();return;}
  liveRole('view');try{room&&room.presence({role:'view'});room&&room.onPeers(ps=>{LIVE.peers=(Array.isArray(ps)?ps:Object.values(ps||{})).filter(p=>!p.you&&!((p.state||p.presence||{}).role==='op')).length;liveBadge();});}catch(e){}
  try{room&&room.on('ev',m=>{if(LIVE.role==='op'||!m||typeof m!=='object'||typeof m.seq!=='number')return;if(m.seq<=LIVE.last&&m.k!=='snap')return;LIVE.last=Math.max(LIVE.last,m.seq);LIVE.heard=Date.now();if(m.k!=='away')LIVE.away=0;liveDo(m);liveLock();liveBadge();});}catch(e){}
  setInterval(()=>{if(LIVE.role==='view'){liveLock();liveBadge();}},5000);
  /* late joiners: the operator's last snapshot, if it is recent */
  if(db){try{const d=db.doc('live/state'),g=await d.get();const s=g&&g.exists?g.data():null;if(s&&Date.now()-(+s.at||0)<45000){LIVE.heard=+s.at;liveApply(s);}
    d.onSnapshot(sn=>{if(LIVE.role==='op'||!sn||!sn.exists)return;const s=sn.data();if(s&&s.seq>LIVE.last+2&&Date.now()-(+s.at||0)<45000){LIVE.heard=Date.now();liveApply(s);}});}catch(e){}}
  /* a reload keeps an operator who already entered the PIN in this tab */
  try{if(LIVE.canOp&&sessionStorage.getItem('protokol-op')==='1')liveBecomeOp();}catch(e){}
  liveLock();liveBadge();}
setTimeout(liveStart,0);
