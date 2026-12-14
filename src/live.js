/* ---------- Live mode. Whoever enters the operator PIN drives the presentation; everyone else follows.
   No accounts and no server of our own: messages travel through public MQTT relays over WebSocket.
   Every operator message is signed with a private key that only the PIN unlocks, and followers act only on
   messages whose signature checks out, so knowing the channel is not enough to drive anyone's screen.
   A retained snapshot lets late joiners start in the right place. If no relay is reachable (offline, or a host
   that blocks outside connections), the button stays hidden and the page simply runs on its own. ---------- */
const LIVE_KEY=@@LIVEKEY@@;
const LIVE_RELAYS=(Array.isArray(window.__relays)&&window.__relays.length&&window.__relays.every(u=>typeof u==='string'&&/^wss?:\/\//.test(u)))
  ?window.__relays:['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
var LIVE=null;
/* device clocks differ: measure this device's offset from the web server's clock (Date header) and use it to stamp
   messages and to judge their age, so a phone a minute off still accepts the operator's state */
let CLK=0;const nowC=()=>Date.now()+CLK;
async function liveClock(){if(!/^https?:$/.test(location.protocol))return;try{const t0=Date.now(),r=await fetch('version.json?c='+t0,{cache:'no-store'}),t1=Date.now(),d=Date.parse(r.headers.get('date')||'');
  if(d&&t1-t0<4000)CLK=d+500-(t0+t1)/2;}catch(e){}}
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64e=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const liveId=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join('');

/* a small MQTT 3.1.1 client over WebSocket: QoS 0 publish and subscribe, retained messages, keepalive, reconnect */
function Relay(url,filter,onMsg,onUp){
  const te=new TextEncoder(),td=new TextDecoder();
  const cat=(...a)=>{const o=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length;}return o;};
  const str=s=>{const b=te.encode(s);return cat([b.length>>8,b.length&255],b);};
  const len=n=>{const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d);}while(n>0);return o;};
  const pkt=(h,...body)=>{const b=cat(...body);return cat([h],len(b.length),b);};
  const cid='pk'+liveId(9);
  let ws=null,buf=new Uint8Array(0),ping=0,wait=1000,up=false;
  const send=b=>{try{ws&&ws.readyState===1&&ws.send(b);}catch(e){}};
  function feed(chunk){buf=cat(buf,new Uint8Array(chunk));
    while(buf.length>=2){let m=1,v=0,i=1,d;
      do{if(i>=buf.length)return;d=buf[i++];v+=(d&127)*m;m*=128;}while((d&128)&&i<5);
      if(buf.length<i+v)return;const h=buf[0],b=buf.subarray(i,i+v);buf=buf.slice(i+v);const type=h>>4;
      if(type===2){if(b[1]===0){up=true;wait=1000;send(pkt(0x82,[0,1],str(filter),[0]));onUp();}else try{ws.close();}catch(e){}}
      else if(type===3&&b.length>=2){const tl=(b[0]<<8)|b[1];let o=2+tl;if((h>>1)&3)o+=2;
        try{onMsg(td.decode(b.subarray(2,2+tl)),td.decode(b.subarray(o)),!!(h&1));}catch(e){}}}}
  function open(){try{ws=new WebSocket(url,'mqtt');}catch(e){later();return;}
    ws.binaryType='arraybuffer';buf=new Uint8Array(0);
    ws.onopen=()=>send(pkt(0x10,str('MQTT'),[4,2,0,60],str(cid)));
    ws.onmessage=e=>{if(e.data instanceof ArrayBuffer)feed(e.data);};
    ws.onclose=()=>{const was=up;up=false;clearInterval(ping);if(was)onUp();later();};
    ping=setInterval(()=>{if(up)send(new Uint8Array([0xC0,0]));},30000);}
  function later(){setTimeout(open,wait);wait=Math.min(wait*2,30000);}
  open();
  return{up:()=>up,pub(topic,payload,retain){if(!up)return;send(pkt(0x30|(retain?1:0),str(topic),te.encode(payload)));}};}

/* sending (operator only): each message is signed, then published on every connected relay */
function liveSend(sub,m,retain){const body=JSON.stringify({...m,sid:LIVE.sid,os:LIVE.since,at:nowC()}),sk=LIVE.sk;
  LIVE.q=LIVE.q.then(async()=>{try{const s=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},sk,new TextEncoder().encode(body));
    const w=JSON.stringify({b:body,s:b64e(s)});LIVE.relays.forEach(r=>r.pub(LIVE.T+'/'+sub,w,retain));}catch(e){}});}
function liveTell(m){if(!LIVE||LIVE.role!=='op'||!LIVE.on||LIVE.mute)return;m.seq=++LIVE.seq;liveSend('ev',m,false);liveSave();}
function liveSave(){if(!LIVE||LIVE.role!=='op')return;clearTimeout(LIVE.st);
  LIVE.st=setTimeout(()=>{if(LIVE.role==='op')liveSend('st',{k:'snap',seq:LIVE.seq,s:liveSnap(),away:LIVE.on?0:1},true);},1200);}
function liveSnap(){const s={};for(const k in S)if(k!=='sim'&&k!=='sel')s[k]=S[k];return{i:S.i,S:JSON.parse(JSON.stringify(s)),LS:{mode:LS.mode,t:LS.t,play:LS.play,sp:LS.sp},LV:{...LV}};}
/* a stable address for an element: from the nearest id, or from the data room it lives in */
function livePath(el){const p=[];while(el&&el!==document.body&&el!==document.documentElement){if(el.id){p.unshift('#'+CSS.escape(el.id));return p.join('>');}
  const par=el.parentElement;if(!par)break;if(par.id==='stage'){const c=[...el.classList].find(x=>x.startsWith('e-'));if(c){p.unshift('#stage>.'+c);return p.join('>');}}
  p.unshift(`${el.tagName.toLowerCase()}:nth-child(${[...par.children].indexOf(el)+1})`);el=par;}return 'body>'+p.join('>');}
function liveFind(p){try{return typeof p==='string'&&p.length<400?document.querySelector(p):null;}catch(e){return null;}}
/* clicks the operator makes that other hooks already carry (scene moves, events, appendix, lab) or that stay personal */
const LIVE_SKIP='#live,#live *,#pind,#pind *,#pinmenu,#pinmenu *,#ltoast,#full,#full *,#mot,#film,#film *,#prev,#prev *,#nextb,#nextb *,#acts,#acts *,[data-act],#lb,#lb *,#sx,[data-sheet],#zoom,#zoom *,#lmode *,#lplay,#lsp *,#lvar *,#lapply,#lreset,.labp,.labp *,canvas';

/* receiving: verify the signature, then follow the newest operator session in order */
function liveRecv(topic,txt,retained){
  if(topic===LIVE.T+'/hi'){if(LIVE.role!=='op')return;try{const h=JSON.parse(txt);if(h&&typeof h.c==='string'&&h.c.length<40&&LIVE.hi.size<600)LIVE.hi.set(h.c,Date.now());
    /* a page that just opened asks for the state: answer now rather than at the next heartbeat */
    if(h&&h.n&&LIVE.on&&Date.now()-(LIVE.ans||0)>1500){LIVE.ans=Date.now();liveTell({k:'snap',s:liveSnap()});}}catch(e){}return;}
  if(!txt||txt.length>300000)return;let w;try{w=JSON.parse(txt);}catch(e){return;}
  if(!w||typeof w.b!=='string'||typeof w.s!=='string')return;
  LIVE.vq=LIVE.vq.then(async()=>{let ok=false;try{ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},LIVE.pk,b64d(w.s),new TextEncoder().encode(w.b));}catch(e){}
    if(!ok)return;let m;try{m=JSON.parse(w.b);}catch(e){return;}liveGot(m,retained);});}
function liveGot(m,retained){if(!m||typeof m!=='object'||typeof m.seq!=='number'||typeof m.sid!=='string')return;
  const now=Date.now(),age=nowC()-(+m.at||0),os=+m.os||0;
  if(LIVE.mine.has(m.sid))return;                                    /* our own echo, now or from an earlier turn as operator */
  if(Math.abs(age)>300000)return;                                    /* stale, or replayed later */
  if(LIVE.role==='op'){                                              /* a newer operator session (PIN entered on another device): hand over */
    if(retained||m.k==='away'||os<LIVE.since||(os===LIVE.since&&m.sid<LIVE.sid))return;liveLeave(1);liveToast('Operator lain mengambil alih siaran.');}
  if(m.sid!==LIVE.fsid){if(os<LIVE.fos)return;LIVE.fsid=m.sid;LIVE.fos=os;LIVE.last=0;}   /* follow the newest session */
  if(m.seq<=LIVE.last)return;                                        /* a copy from the second relay, or already applied */
  if(retained&&(m.away||age>45000))return;                           /* late joiner: only a fresh snapshot of an operator on air */
  if(now-LIVE.heard>60000)liveHi();
  LIVE.last=m.seq;LIVE.heard=now;if(m.k!=='away')LIVE.away=m.away?1:0;liveDo(m);liveLock();liveBadge();}
function liveHi(need){LIVE.relays.forEach(r=>r.pub(LIVE.T+'/hi',JSON.stringify(need?{c:LIVE.cid,n:1}:{c:LIVE.cid}),false));}

function liveRole(r){LIVE.role=r;root.classList.toggle('operator',r==='op');liveLock();liveBadge();}
/* followers are locked only while an operator is on air; with nobody on air the page can be explored */
function liveOnAir(){return LIVE.role==='view'&&LIVE.last>0&&!LIVE.away&&Date.now()-LIVE.heard<45000;}
/* the footer hides while following, so the scene changes height: let the deck, charts and camera re-measure */
function liveLock(){const on=!!LIVE&&liveOnAir();if(on===root.classList.contains('locked'))return;root.classList.toggle('locked',on);requestAnimationFrame(()=>dispatchEvent(new Event('resize')));}
function liveUp(){return LIVE.relays.some(r=>r.up());}
function liveBadge(){const b=$('#live');if(!b||!LIVE)return;const up=liveUp();
  if(LIVE.role==='op'){const t=Date.now()-50000;let n=0;LIVE.hi.forEach((v,k)=>{if(v>t)n++;else LIVE.hi.delete(k);});
    /* operator: the same corner dot. Green and pulsing = on air, amber = paused, grey = reconnecting; tap it for the menu */
    LIVE.st_=!up?'Menyambung ulang…':`${LIVE.on?'Siaran berjalan':'Siaran dijeda'} · ${n?n+' penonton':'belum ada penonton'}`;
    b.hidden=false;b.className='lv op dot'+(!up?' wait':LIVE.on?' on':' pause');
    b.innerHTML=`<i></i><b>${LIVE.st_}</b>`;b.setAttribute('aria-expanded',!$('#pinmenu').hidden);
    b.title=`Anda operator · ${LIVE.st_}. Ketuk untuk menjeda atau menyelesaikan siaran.`;pmSync();return;}
  /* followers: only a dot at the top right. Green = following the operator, red = free (no operator on air); tap it to sign in */
  const on=liveOnAir();b.hidden=false;b.className='lv view dot'+(on?' on':'');b.removeAttribute('aria-expanded');
  b.innerHTML=`<i></i><b>${on?'Mengikuti operator':'Tanpa operator'}</b>`;
  b.title=on?'Mengikuti operator':(up?'Tanpa operator, bebas menjelajah.':'Belum tersambung ke server siaran.')+' Ketuk untuk masuk sebagai operator.';}
function liveRefresh(){[showDay,show4,tqShow,fmShow,gsShow,hwShow,showStage,showSim,showBr,showProt,showOpt,showClock,showMon,show5,show6,showAct,labUI].forEach(f=>{try{f();}catch(e){}});try{LS.sync&&LS.sync();}catch(e){}poke();wake();}
function liveLab(m){const v=m.LV||{},ch=Object.keys(LVD).some(k=>typeof v[k]==='number'&&v[k]!==LV[k]);
  Object.keys(LVD).forEach(k=>{if(typeof v[k]==='number')LV[k]=v[k];});if(ch){labCalc();$$('#lvar .var').forEach(e=>{const i=$('input',e);if(i)i.value=LV[e.dataset.k];});}
  const L=m.LS||{};if([0,1,2].includes(L.mode))LS.mode=L.mode;if([1,3].includes(L.sp))LS.sp=L.sp;if(typeof L.t==='number')LS.t=Math.max(0,Math.min(LAB.HH-1,L.t|0));
  LS.play=0;labUI();LS.sync&&LS.sync();if(L.play)labPlay(1);}
function liveApply(s){if(!s||typeof s!=='object'||typeof s.i!=='number')return;LIVE.mute=1;
  try{if(s.i!==S.i)go(s.i,1);const v=s.S||{};for(const k in v)if(k in S&&k!=='i'&&k!=='sim'&&k!=='sel')S[k]=v[k];if(S.L)S.sim=sim(S.L);sheet(S.sheet||0);liveLab(s);liveRefresh();}catch(e){}
  LIVE.mute=0;}
function liveDo(m){LIVE.mute=1;try{
  if(m.k==='go'&&typeof m.i==='number'){if(m.i!==S.i)go(m.i);}
  else if(m.k==='act'){if(m.i===S.i&&waiting())doAct();}
  else if(m.k==='undo'){if(m.i===S.i)undoAct();}
  else if(m.k==='sheet'&&typeof m.n==='number')sheet(m.n);
  else if(m.k==='lab')liveLab(m);
  else if(m.k==='snap')liveApply(m.s);
  else if(m.k==='away'){const was=!LIVE.away;LIVE.away=m.v?1:0;if(m.end&&was&&LIVE.away)liveToast('Siaran selesai.');}
  else if(m.k==='click'||m.k==='in'){let n=0;const run=()=>{const el=liveFind(m.p);if(!el){if(++n<8)setTimeout(run,150);return;}LIVE.mute=1;try{
      if(m.k==='in'){if('checked' in m)el.checked=!!m.checked;if(typeof m.v==='string')el.value=m.v;el.dispatchEvent(new Event(m.t==='change'?'change':'input',{bubbles:true}));}
      else{const r=el.getBoundingClientRect(),x=r.left+r.width*(+m.fx||.5),y=r.top+r.height*(+m.fy||.5);el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,clientX:x,clientY:y}));}}catch(e){}LIVE.mute=0;};run();}
  }catch(e){}LIVE.mute=0;}

/* the PIN unseals the operator's signing key; a wrong PIN fails the AES-GCM check */
async function liveUnlock(pin){const K=LIVE_KEY,te=new TextEncoder();
  const base=await crypto.subtle.importKey('raw',te.encode(pin),'PBKDF2',false,['deriveKey']);
  const aes=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64d(K.salt),iterations:K.it,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  const pk8=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(K.iv)},aes,b64d(K.ct));
  return crypto.subtle.importKey('pkcs8',pk8,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);}
let pinTries=0,pinWait=0;
function pinOpen(){if(LIVE.role==='op'){pinMenu();return;}
  const on=liveOnAir();$('#pint').textContent=on?'Ambil alih sebagai operator':'Masuk sebagai operator';
  $('#pins').textContent=on?'Masukkan PIN operator. Siaran akan pindah ke perangkat ini.':'Masukkan PIN operator. Penonton lain akan mengikuti tampilan Anda.';
  $('#pin1').value='';$('#pinm').textContent='';$('#pind').hidden=false;setTimeout(()=>$('#pin1').focus(),30);}
async function pinSubmit(e){e.preventDefault();const p1=$('#pin1').value.trim(),msg=$('#pinm'),btn=$('#pinf button[type=submit]');
  if(!/^\d{4,8}$/.test(p1)){msg.textContent='PIN berupa 4–8 angka.';return;}
  if(Date.now()<pinWait){msg.textContent='Terlalu banyak percobaan. Tunggu sebentar.';return;}
  msg.textContent='Memeriksa PIN…';btn.disabled=true;let sk=null;try{sk=await liveUnlock(p1);}catch(err){}btn.disabled=false;
  if(!sk){if(++pinTries>=5){pinWait=Date.now()+30000;pinTries=0;}msg.textContent='PIN salah.';return;}
  pinTries=0;$('#pind').hidden=true;LIVE.sk=sk;liveBecomeOp();}
function pinMenu(open){const m=$('#pinmenu');m.hidden=open===undefined?!m.hidden:!open;$('#pmcf').hidden=true;$('#pmmain').hidden=false;pmSync();
  const b=$('#live');if(b&&LIVE.role==='op')b.setAttribute('aria-expanded',!m.hidden);if(!m.hidden)setTimeout(()=>$('#pmon').focus(),20);}
function pmSync(){const m=$('#pinmenu');if(!m||m.hidden)return;$('#pmst').textContent=LIVE.st_||'';$('#pmon').textContent=LIVE.on?'Jeda siaran':'Lanjutkan siaran';}
/* end the broadcast for everyone: followers are released and this device goes back to being a follower */
function liveEnd(){liveLeave(0);liveToast('Siaran selesai. Penonton kini bebas menjelajah.');}
function liveToast(t){const e=$('#ltoast');e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,4200);}
function liveBecomeOp(){LIVE.sid=liveId(8);LIVE.mine.add(LIVE.sid);LIVE.seq=0;LIVE.since=nowC();LIVE.on=1;LIVE.hi.clear();liveRole('op');
  if(!LIVE.capOn){LIVE.capOn=1;
    document.addEventListener('click',e=>{if(LIVE.role!=='op'||!LIVE.on||LIVE.mute)return;const t=e.target;if(!(t instanceof Element)||t.closest(LIVE_SKIP))return;
      const lb=t.closest('label');if(lb&&lb.control&&t!==lb.control)return;
      const r=t.getBoundingClientRect();liveTell({k:'click',p:livePath(t),fx:r.width?+((e.clientX-r.left)/r.width).toFixed(4):.5,fy:r.height?+((e.clientY-r.top)/r.height).toFixed(4):.5});},true);
    ['input','change'].forEach(tp=>document.addEventListener(tp,e=>{if(LIVE.role!=='op'||!LIVE.on||LIVE.mute)return;const t=e.target;if(!(t instanceof Element)||t.closest(LIVE_SKIP)||t.type==='checkbox'||t.type==='radio')return;
      liveTell({k:'in',t:tp,p:livePath(t),v:String(t.value)});},true));
    setInterval(()=>{if(LIVE.role==='op'&&LIVE.on)liveTell({k:'snap',s:liveSnap()});},8000);}
  liveTell({k:'snap',s:liveSnap()});}
/* quiet: another operator took over, so send nothing that would disturb their broadcast */
function liveLeave(quiet){clearTimeout(LIVE.st);
  if(!quiet){liveSend('ev',{k:'away',v:1,end:1,seq:++LIVE.seq},false);const T=LIVE.T;LIVE.q=LIVE.q.then(()=>LIVE.relays.forEach(r=>r.pub(T+'/st','',true)));}
  LIVE.sk=null;LIVE.fsid='';LIVE.fos=0;LIVE.last=0;LIVE.away=0;pinMenu(false);liveRole('view');}
async function liveStart(){
  if(!window.WebSocket||!(window.crypto&&crypto.subtle)||!LIVE_KEY||!LIVE_KEY.pub||!LIVE_KEY.topic)return;
  LIVE={role:'view',on:1,seq:0,last:0,heard:0,mute:0,away:0,sid:'',fsid:'',fos:0,since:0,mine:new Set(),tick:0,sk:null,pk:null,T:LIVE_KEY.topic,relays:[],hi:new Map(),cid:liveId(8),q:Promise.resolve(),vq:Promise.resolve()};
  await Promise.race([liveClock(),new Promise(r=>setTimeout(r,1500))]);
  try{LIVE.pk=await crypto.subtle.importKey('raw',b64d(LIVE_KEY.pub),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);}catch(e){LIVE=null;return;}
  const bd=document.createElement('button');bd.id='live';bd.hidden=true;bd.type='button';const f=$('#film');f&&f.parentNode.insertBefore(bd,f);bd.onclick=pinOpen;
  const ui=document.createElement('div');ui.innerHTML=`<div id="pind" class="pind" role="dialog" aria-modal="true" aria-labelledby="pint" hidden><form id="pinf" class="pinc" autocomplete="off"><h3 id="pint"></h3><p id="pins"></p>
   <label><span>PIN</span><input id="pin1" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" autocomplete="off"></label>
   <p id="pinm" class="pinm" role="alert"></p><div class="row"><button class="btn" type="submit">Masuk</button><button class="btn alt" type="button" id="pinx">Batal</button></div></form></div>
   <div id="pinmenu" class="pinmenu" hidden><p id="pmst" class="pmst"></p><div id="pmmain" class="pmg"><button type="button" id="pmon"></button><button type="button" id="pmend" class="pmend">Selesaikan siaran</button></div>
   <div id="pmcf" class="pmg" hidden><p class="pmq">Akhiri siaran untuk semua penonton?</p><button type="button" id="pmno">Batal</button><button type="button" id="pmyes" class="pmend">Ya, selesaikan</button></div></div><div id="ltoast" class="ltoast" role="status" hidden></div>`;
  /* the PIN dialog covers the real screen; the menu and toast live in the (possibly scaled) frame beside the pill */
  const host=$('#frame')||document.body;[...ui.children].forEach(c=>(c.id==='pind'?document.body:host).appendChild(c));
  $('#pinf').onsubmit=pinSubmit;$('#pinx').onclick=()=>$('#pind').hidden=true;$('#pind').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();$('#pind').hidden=true;}});
  $('#pmon').onclick=()=>{LIVE.on=!LIVE.on;liveSend('ev',{k:'away',v:LIVE.on?0:1,seq:++LIVE.seq},false);if(LIVE.on)liveTell({k:'snap',s:liveSnap()});else liveSave();pinMenu(false);liveBadge();};
  /* "Batal" takes the place of "Selesaikan siaran" and a fast second tap is ignored, so a double tap cannot end the broadcast */
  $('#pmend').onclick=()=>{$('#pmmain').hidden=true;$('#pmcf').hidden=false;LIVE.cfAt=Date.now();$('#pmno').focus();};
  $('#pmno').onclick=()=>{$('#pmcf').hidden=true;$('#pmmain').hidden=false;$('#pmend').focus();};
  $('#pmyes').onclick=()=>{if(Date.now()-(LIVE.cfAt||0)>400)liveEnd();};
  /* the menu closes on Escape or a tap anywhere else */
  $('#pinmenu').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();pinMenu(false);$('#live').focus();}});
  document.addEventListener('pointerdown',e=>{const m=$('#pinmenu');if(m.hidden)return;const t=e.target;if(t instanceof Element&&t.closest('#pinmenu,#live'))return;pinMenu(false);},true);
  LIVE.relays=LIVE_RELAYS.map(u=>Relay(u,LIVE.T+'/+',liveRecv,()=>{liveBadge();if(LIVE.role==='op'&&LIVE.on&&liveUp())liveTell({k:'snap',s:liveSnap()});
    if(LIVE.role==='view'&&!liveOnAir())setTimeout(()=>liveHi(1),400);}));liveBadge();
  setInterval(()=>{if(LIVE.role==='view'){liveLock();++LIVE.tick;if(!liveOnAir()){if(LIVE.tick%2===0&&liveUp())liveHi(1);}else if(LIVE.tick%4===0)liveHi();}liveBadge();},5000);
  addEventListener('pagehide',()=>{if(LIVE.role==='op')liveLeave(0);});}
setTimeout(liveStart,0);
/* ---------- Self-update (the copy served from GitHub through Vercel). Each build writes version.json beside index.html and
   stamps the same id here. When a newer build is online, the page reloads itself at a quiet moment and resumes the same
   scene and step. A live operator is never reloaded mid-broadcast: a small notice offers it instead. ---------- */
const BUILD='@@BUILD@@';
(()=>{if(!/^https?:$/.test(location.protocol)||/claude/i.test(location.hostname))return;
  const KR='protokol-resume',KT='protokol-upd';let pend=0,quiet=Date.now(),off=0,tried='';try{tried=sessionStorage.getItem(KT)||'';}catch(e){}
  ['pointerdown','keydown','wheel','touchstart'].forEach(t=>addEventListener(t,()=>{quiet=Date.now();},{passive:true,capture:true}));
  /* after an update: back to the same scene and step (followers take the operator's state instead) */
  try{const r=JSON.parse(sessionStorage.getItem(KR)||'null');sessionStorage.removeItem(KR);
    if(r&&r.s&&Date.now()-r.at<120000){let n=0;const t=setInterval(()=>{if(!LIVE&&++n<20)return;clearInterval(t);
      if(LIVE&&LIVE.role==='view'&&liveOnAir())return;const L=LIVE;if(!L)LIVE={mute:0};try{liveApply(r.s);}catch(e){}if(!L)LIVE=null;},150);}}catch(e){}
  const now=v=>{try{sessionStorage.setItem(KT,v);sessionStorage.setItem(KR,JSON.stringify({at:Date.now(),s:liveSnap()}));}catch(e){}location.reload();};
  const note=v=>{if($('#updn'))return;const b=document.createElement('button');b.id='updn';b.type='button';b.className='updn';b.textContent='Versi baru tersedia · Muat ulang';b.onclick=()=>now(v);($('#frame')||document.body).appendChild(b);};
  const apply=()=>{if(!pend)return;if(LIVE&&LIVE.role==='op'){note(pend);return;}
    if(document.hidden||(LIVE&&LIVE.role==='view'&&liveOnAir())||(!film&&!S.sheet&&Date.now()-quiet>15000))now(pend);};
  const check=async()=>{if(off||pend)return;try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok){if(r.status===404)off=1;return;}
    const j=await r.json();if(j&&j.v&&j.v!==BUILD&&j.v!==tried){pend=j.v;apply();}}catch(e){}};
  setTimeout(check,8000);setInterval(check,60000);setInterval(apply,3000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)apply();else check();});addEventListener('online',check);})();
