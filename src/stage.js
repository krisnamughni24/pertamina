var pk=0;function poke(){if(!pk)pk=requestAnimationFrame(()=>{pk=0;if(typeof envSync==='function')envSync();});}
/* ---------------- Stage: every topic gets its own environment; the island is kept for the field ---------------- */
const ENV=['map','map','data','data','map','data','talk','photo','line','time','map','sim','loop','panel','card','card','kpi','city','qa','plan','sign','map','map','kt','line','hmw','cycle','risk','fomo'];
const ANCH={2:'truck',3:'spbu',5:'spbu',6:'warga',7:'spbu',8:'spbu',9:'hq',11:'spbu',12:'spbu',13:'hq',14:'hq',15:'hq',16:'spbu',17:'spbu',18:'hq',19:'hq',20:'pemda',21:'spbu',23:'hq',24:'spbu',25:'hq',26:'hq',27:'spbu',28:'spbu'};
const stg=$('#stage'),pring=$('#pring'),VW=$$('.view'),EV={};let envOn='map',pz=0,pg=0,pRaf=0,pT=0,pO=[0,0],envAt=-1;
const el_=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const vb=i=>{const v=VW[i],p=v.parentElement;return[v.offsetParent===p?v.offsetLeft:v.offsetLeft-p.offsetLeft,v.offsetTop,v.offsetWidth,v.offsetHeight];};
const sg_=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);

/* A loop that runs only while the environment on screen asks for it */
let ticking=0,tLast=0;const tickers=new Set();
function tickOn(f){tickers.add(f);if(!ticking){ticking=1;tLast=performance.now();requestAnimationFrame(tick);}}
function tick(t){const dt=Math.max(0,Math.min(.05,(t-tLast)/1000));tLast=t;tickers.forEach(f=>{if(!f(dt,t/1000))tickers.delete(f);});if(tickers.size&&!document.hidden)requestAnimationFrame(tick);else ticking=0;}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tickers.size&&!ticking){ticking=1;tLast=performance.now();requestAnimationFrame(tick);}});

/* Portal between the field and the other rooms: a circle that opens from the place being talked about */
const eIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function pApply(){const W=stg.clientWidth,H=stg.clientHeight,[x,y]=pO,R=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+6,r=eIO(pz)*R,soft=MO!=='full';
  stg.style.visibility=pz>0?'visible':'hidden';if(pz<=0&&pg<=0)$$('#stage>.env.on').forEach(e=>e.classList.remove('on'));stg.style.opacity=soft?pz:1;
  stg.style.clipPath=soft||pz>=1?'none':`circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
  const on=!soft&&pz>0&&pz<1;pring.style.opacity=on?Math.min(1,Math.sin(Math.PI*pz)*1.8):0;if(on){pring.style.width=pring.style.height=2*r+'px';pring.style.transform=`translate(${(x-r).toFixed(1)}px,${(y-r).toFixed(1)}px)`;}
  api.pause?.(pz>=1);}
function pTo(v){pg=v;if(MO==='off'){pz=v;pApply();return;}if(!pRaf){pT=performance.now();pRaf=requestAnimationFrame(pStep);}}
function pStep(t){pRaf=0;/* a frame stamp can precede pT when the page is busy: never step backwards */const dt=Math.max(0,Math.min(.25,(t-pT)/1000)),sp=pg>pz?1/1.05:1/.85;pT=t;pz=pg>pz?Math.min(pg,pz+dt*sp):Math.max(pg,pz-dt*sp);pApply();if(pz!==pg)pRaf=requestAnimationFrame(pStep);}
function origin(i){const b=vb(i),c=[b[0]+b[2]/2,b[1]+b[3]/2],p=api.project?.(ANCH[i]);if(!p)return c;return[clip(p[0],b[0]+20,b[0]+b[2]-20)||c[0],clip(p[1],b[1]+20,b[1]+b[3]-20)||c[1]];}

function envSync(){
  const i=S.i,n=ENV[i];
  if(n!==envOn){const was=envOn;envOn=n;root.dataset.env=n==='map'?'map':'room';
    if(n!=='map'&&!EV[n]){EV[n]=ROOM[n]();EV[n].el.dataset.env=n;stg.append(EV[n].el);}
    if(n!=='map')$$('#stage>.env').forEach(e=>e.classList.toggle('on',e.dataset.env===n));
    if(n==='map'){const b=vb(i);pO=[b[0]+b[2]/2,b[1]+b[3]/2];pTo(0);}else if(was==='map'){pO=origin(i);pTo(1);}}
  if(n==='map'){envAt=i;return;}
  const e=EV[n],b=vb(i);Object.assign(e.el.style,{left:b[0]+'px',top:b[1]+'px',width:b[2]+'px',height:b[3]+'px'});
  if(!e.el.classList.contains('on'))$$('#stage>.env').forEach(x=>x.classList.toggle('on',x===e.el));
  e.el.classList.toggle('inv',$$('.s')[i].classList.contains('inv'));e.el.classList.toggle('sm',b[2]<560||b[3]<380);
  if(envAt!==i){const same=ENV[envAt]===n;envAt=i;if(!same){e.el.classList.remove('fresh');void e.el.offsetWidth;e.el.classList.add('fresh');}e.enter?.(i,same);}
  e.sync(i);}
addEventListener('resize',poke);

/* ---------- Room: the daily data of October, one chart that grows with the story ---------- */
const MODE={2:{w:[1.7,.7],dom:1.6},3:{w:[.55,1.7],dom:1.6},5:{w:[.8,1.6],dom:1.6},11:{w:[.5,1.7],dom:0}};
function chartRoom(sim){
  const el=el_('div','env e-data'),cols=n=>Array.from({length:22},(_,k)=>`<div class="c" style="--k:${k}">${n}</div>`).join('');
  el.innerHTML=`<header class="dh"><small class="kick">${sim?'Simulasi, bertolak dari data ATG':'Data harian seluruh SPBU Bali, Oktober 2026'}</small><p class="rd"></p></header>
  <div class="plot">
   <div class="pn in"><span class="pl">Kiriman sampai ke SPBU, % hari normal</span><div class="pa"><i class="th t1" style="--v:${.7/1.6}"><b>70%</b></i><div class="cols">${cols('<i class="cb"></i>')}</div><div class="ann"></div></div></div>
   <div class="pn st"><span class="pl">Sisa stok, dalam hari penjualan normal</span><div class="pa"><i class="th t1"><b>Waspada 0,90</b></i><i class="th t2"><b>Krisis 0,70</b></i><i class="th t3"><b>Darurat 0,33</b></i><div class="cols">${cols('<i class="tk"><i class="lq"></i></i><i class="gh"></i>')}</div><div class="ann"></div></div></div>
   <div class="rib"><span>${sim?'Tahap menurut indikator stok':'Tahap, andai protokol sudah berlaku'}</span><div class="cols">${cols('<i></i>')}</div></div>
   <div class="xa cols">${cols('<span></span>')}</div>
  </div>`;
  const P=$('.plot',el),pin=$('.pn.in',el),pst=$('.pn.st',el),bars=$$('.pn.in .cb',el),tks=$$('.pn.st .c',el),lqs=$$('.lq',el),ghs=$$('.gh',el),rib=$$('.rib .c i',el),xs=$$('.xa span',el),rd=$('.rd',el),aIn=$('.pn.in .ann',el),aSt=$('.pn.st .ann',el);
  let hov=0,key='';
  P.addEventListener('pointermove',e=>{const r=$('.pn.st .cols',el).getBoundingClientRect(),d=clip(Math.ceil((e.clientX-r.left)/r.width*22),1,22);if(d!==hov){hov=d;key='';poke();}});
  P.addEventListener('pointerleave',()=>{hov=0;key='';poke();});
  const an=(d,v,dom,t,cls='')=>`<div class="an ${cls}${d>13?' l':''}" style="--x:${((d-.5)/22*100).toFixed(2)}%;--y:${(Math.min(v/dom,1)*100).toFixed(1)}%"><i></i><p>${t}</p></div>`;
  const br=(a,b,v,dom,t)=>`<div class="br" style="--x:${((a-1)/22*100).toFixed(2)}%;--w:${((b-a+1)/22*100).toFixed(2)}%;--y:${(v/dom*100).toFixed(1)}%"><p>${t}</p></div>`;
  return{el,sync(i){
    const m=MODE[i]||MODE[2],A=sim?S.sim:{S:STOCK,I:IN,O:OUT},show=sim?22:S.day,same_=sim?same():1;
    const mx=sim?Math.max(2,...A.S.map(v=>v/NOUT))*1.08:m.dom,lv=sim?lv5(A.S,A.I):lv5(STOCK),d=hov&&hov<=show?hov:Math.min(sim?S.day:show,22);
    const k=[i,show,d,mx.toFixed(2),hov,S.done,JSON.stringify(S.L),isDark()].join();if(k===key)return;key=k;
    pin.style.flexGrow=m.w[0];pst.style.flexGrow=m.w[1];
    $$('.th',pst).forEach((t,q)=>t.style.setProperty('--v',[.9,.7,.33][q]/mx));
    for(let q=0;q<22;q++){const on=q<show,iv=A.I[q]/NIN,sv=A.S[q]/NOUT;
      bars[q].style.setProperty('--h',on?Math.min(iv/1.6,1):0);bars[q].classList.toggle('lo',iv<.7);bars[q].parentElement.classList.toggle('sel',q+1===d);
      tks[q].classList.toggle('fut',!on);tks[q].classList.toggle('sel',q+1===d);lqs[q].style.setProperty('--h',on?Math.min(sv/mx,1):0);lqs[q].dataset.l=lv[q];
      ghs[q].style.setProperty('--y',Math.min(STOCK[q]/NOUT/mx,1));ghs[q].hidden=!sim||same_;
      const g=sim?lv[q]:stageDay(q+1);rib[q].dataset.l=on?g:'';xs[q].textContent=[1,4,11,17,22].includes(q+1)||q+1===d?q+1:'';xs[q].classList.toggle('sel',q+1===d);}
    const o=pct(A.O[d-1],NOUT)-100;
    rd.innerHTML=`<b>${d} Okt</b><span>Kiriman <b>${pct(A.I[d-1],NIN)}%</b></span><span>Stok <b>${de(A.S[d-1]/NOUT)}</b> hari</span><span>Penjualan <b>${sg_(o)}%</b></span>${sim&&!same_?'<em>ilustrasi</em>':''}`;
    let a='',b='';const dn=S.done;
    if(i===2&&dn)a=an(4,IN[3]/NIN,1.6,'<b>4 Okt: 59%</b> Dua dari enam truk tidak lewat','dn');
    if(i===3&&S.day>=10)b=br(5,10,1.05,1.6,'Tujuh hari di sekitar 0,90. Tidak pernah dua hari berturut-turut aman.');
    if(i===5){const D=S.day;if(D>=4)a=an(4,IN[3]/NIN,1.6,'<b>4 Okt: 59%</b> tanda pertama','dn');if(D>=10)b=br(5,10,1.05,1.6,'Seminggu di sekitar 0,90 hari');
      if(D>=11){a+=an(11,IN[10]/NIN,1.6,'<b>11 Okt: 49%</b> kapal terlambat','dn');b+=an(11,STOCK[10]/NOUT,1.6,'<b>0,53 hari</b> di bawah ambang Krisis','dn hot');}}
    if(i===11&&same_)b=an(17,STOCK[16]/NOUT,mx,'Pembatasan nyata berlaku 17 Okt');
    aIn.innerHTML=a;aSt.innerHTML=b;}};}

/* ---------- Room: the phones of the neighbourhood on 12 October ---------- */
const MSG=[['Bu Made','SPBU dekat pasar kemarin kosong sampai malam.'],['Komang','Di bypass antre sampai jalan raya, belum gerak.'],['Pak Wayan','Katanya kapalnya belum sandar. Minggu ini bakal susah.'],['Diteruskan berkali-kali','BBM HABIS SAMPAI MINGGU DEPAN. ISI PENUH SEKARANG!!','fw'],['Ayu','Isi penuh aja dulu, jaga-jaga.'],['Bu Made','Besok antar anak sekolah gimana ya…']];
function talkRoom(){
  const el=el_('div','env e-talk');
  el.innerHTML=`<div class="phone"><div class="pt"><i></i><div><b>Grup warga</b><small>ilustrasi percakapan</small></div></div><div class="msgs"><p class="sys">Sabtu, 12 Oktober</p><div class="m"><b>Pak Ketut</b><p>Pagi semua. Ada yang tahu SPBU mana yang buka?</p><small>06.58</small></div></div><div class="typ"><i></i><i></i><i></i></div></div>
  <div class="facts"><div class="fc ok"><small>Fakta 12 Okt</small><b>100%</b><span>BBM masuk 2.992 KL, setara hari normal</span></div><div class="fc wn"><small>Di jalan</small><b>0,58 hari</b><span>sisa stok; sejumlah SPBU sempat kosong</span></div><div class="fc bd"><small>Pesan resmi</small><b>Belum ada</b><span>kabar lebih cepat daripada data</span></div></div>
  <p class="cap2">Percakapan rekaan untuk ilustrasi, bukan kutipan.</p>`;
  const box=$('.msgs',el),typ=$('.typ',el);let n=0,tm_=0;
  const add=()=>{const m=MSG[n++];if(!m)return;const d=el_('div','m'+(m[2]?' '+m[2]:''),`<b>${m[0]}</b><p>${m[1]}</p><small>07.${String(10+n*3).padStart(2,'0')}</small>`);box.append(d);box.scrollTop=box.scrollHeight;};
  return{el,enter(){clearInterval(tm_);tm_=0;n=0;$$('.m',box).slice(1).forEach(e=>e.remove());el.classList.remove('go');},
    sync(){const go=S.done;el.classList.toggle('go',!!go);typ.hidden=!go||n>=MSG.length;
      if(go&&!n){if(calm.matches)while(n<MSG.length)add();else{add();tm_=setInterval(()=>{add();typ.hidden=n>=MSG.length;if(n>=MSG.length)clearInterval(tm_);},1150);}}}};}

/* ---------- Room: the street, a real photograph with what it cost people ---------- */
function photoRoom(){
  const el=el_('div','env e-photo'),sp=OUT.slice(10,16).map(v=>v/NOUT);
  el.innerHTML=`<figure><img alt="Antrean mobil dan sepeda motor memanjang di jalan menuju SPBU di Klungkung, Bali" src="data:image/webp;base64,@@PHOTO@@"><figcaption>Antrean BBM di Klungkung, Bali · Foto: Annidafattiya, CC BY-SA 4.0</figcaption></figure>
  <div class="ov"><div class="tile big"><small class="d"></small><b class="pv"></b><span>penjualan dibanding hari normal</span><svg viewBox="0 0 120 40" preserveAspectRatio="none"><path class="ln"/><path class="ar"/></svg></div>
  <div class="tile"><div class="jer"><i></i></div><div><b class="lt">15 liter</b><span>per pengisian, menjadi 30 sampai 40 liter</span></div></div>
  <div class="tile"><b>4–8 jam</b><span>antrean, 1 sampai 3 km</span></div>
  <div class="who"><p>Orang tua terlambat mengantar anak ke sekolah.</p><p>Pengemudi ojek online kehilangan penghasilan.</p></div></div>`;
  const pv=$('.pv',el),dd=$('.d',el),ln=$('.ln',el),ar=$('.ar',el),lt=$('.lt',el);
  return{el,sync(){const go=S.done,d=go?S.day:13,k=d-11;el.classList.toggle('go',!!go);
    pv.textContent=sg_(pct(OUT[d-1],NOUT)-100)+'%';dd.textContent=d+' Oktober';
    const pts=sp.slice(0,k+1).map((v,q)=>[q*24,38-(v-.6)/.8*34]);ln.setAttribute('d','M'+pts.map(p=>p.map(x=>x.toFixed(1)).join(',')).join('L'));ar.setAttribute('d',pts.length?'M'+pts.map(p=>p.join(',')).join('L')+`L${pts.at(-1)[0]},40L0,40Z`:'');
    lt.textContent=go?(d>=16?'40 liter':d>=14?'30 liter':'20 liter'):'15 liter';el.style.setProperty('--lt',go?(d>=16?1:d>=14?.72:.45):.3);}};}

/* ---------- Room: the loop that keeps itself going ---------- */
function loopRoom(){
  const el=el_('div','env e-loop');let fs=0,paths,pt,dots,L,Lt,lp,td,gl,gm,gt,gmt,ctr,lab,vd2;const ns='http://www.w3.org/2000/svg';
  const cx=360,cy=215,rx=228,ry=150,draw=F=>{fs=F;const P=a=>[cx+rx*Math.cos(a*Math.PI/180),cy+ry*Math.sin(a*Math.PI/180)],f=p=>p.map(v=>v.toFixed(1)).join(',');
  const N=[['Antrean, SPBU kosong',-90],['Khawatir',0],['Isi penuh',90],['Stok SPBU',180]];
  const E=N.map((n,k)=>{const a=n[1]+22,b=N[(k+1)%4][1]+(k===3?360:0)-22;return{d:`M${f(P(a))}A${rx},${ry} 0 0 1 ${f(P(b))}`,m:P((a+b)/2),s:['+','+','−','−'][k]};});
  el.innerHTML=`<svg viewBox="0 0 720 440" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
   <defs><marker id="ahl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mkl" d="M0 0L10 5L0 10z"/></marker><marker id="aht" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path class="mkt" d="M0 0L10 5L0 10z"/></marker></defs>
   ${E.map((e,k)=>`<path class="ed" id="ed${k}" d="${e.d}" marker-end="url(#ahl)"/><text class="pol" x="${(e.m[0]+(e.m[0]-cx)*.12).toFixed(0)}" y="${(e.m[1]+(e.m[1]-cy)*.14+6).toFixed(0)}">${e.s}</text>`).join('')}
   <path class="ed tr" id="edt" d="M132,402 L132,246" marker-end="url(#aht)"/><g class="trk"><rect x="57" y="402" width="150" height="34" rx="9"/><text x="132" y="425">Kiriman truk</text></g>
   <g class="ctr"><path class="cr" d="M${cx+34},${cy} A34,34 0 1 1 ${cx},${cy-34}" marker-end="url(#ahl)"/><text class="R" x="${cx}" y="${cy+12}">R</text><text class="lab" x="${cx}" y="${cy+66}">Lingkaran antrean</text></g>
   ${N.map((n,k)=>{const p=P(n[1]),w=n[0].length*F*.56+34,h=F*2.5;return`<g class="nd n${k}" style="font-size:${F}px"><rect x="${(p[0]-w/2).toFixed(0)}" y="${(p[1]-h/2).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="${(h/2).toFixed(0)}"/><text x="${p[0].toFixed(0)}" y="${(p[1]+F*.38).toFixed(0)}">${n[0]}</text></g>`;}).join('')}
   <g class="gauge"><rect class="gb" x="20" y="92" width="34" height="96" rx="7"/><rect class="gl" x="23" width="28" rx="5"/><path class="gm" d="M14,0H60"/><text class="gt" x="37" y="80"></text><text class="gmt" x="64" y="0"></text></g>
   <g class="iv i0"><path d="M${f(P(-45))}m-16,-16l32,32"/><rect x="500" y="22" width="200" height="38" rx="10"/><text x="600" y="47">Pesan resmi satu pintu</text></g>
   <g class="iv i1"><path d="M${f(P(45))}m-16,16l32,-32"/><rect x="490" y="392" width="226" height="38" rx="10"/><text x="603" y="417">Kuota QR, pembatasan Pemda</text></g>
   <g class="wq"><rect x="476" y="-4" width="244" height="36" rx="14"/><text class="w2" x="490" y="19">“BBM habis, isi penuh sekarang!”</text></g>
   <g class="fl"><rect x="520" y="380" width="194" height="54" rx="14"/><text class="f1" x="617" y="403">15 → 40 liter</text><text class="f2" x="617" y="423">per pengisian · penjualan +35%</text></g>
   <g class="dots"></g></svg>
   <blockquote class="q">“Seperti menyiram air di pasir.”<small>Retail, Nov 2026</small></blockquote><p class="vd2"></p>`;
  paths=[0,1,2,3].map(k=>$('#ed'+k,el));pt=$('#edt',el);dots=$('.dots',el);L=paths.map(p=>p.getTotalLength());Lt=pt.getTotalLength();
  const mk=(n,c)=>Array.from({length:n},()=>{const d=document.createElementNS(ns,'circle');d.setAttribute('r',c?5.5:4.5);d.setAttribute('class',c||'');dots.append(d);return d;});
  lp=mk(16);td=mk(5,'tdot');gl=$('.gl',el);gm=$('.gm',el);gt=$('.gt',el);gmt=$('.gmt',el);ctr=$('.ctr .cr',el);lab=$('.lab',el);vd2=$('.vd2',el);};
  let ph=0,pt_=0,sp=1,tf=0,rot=0,run_=0;
  const loopTick=(dt)=>{if(envOn!=='loop')return run_=0;ph=(ph+dt*.09*sp)%1;pt_=(pt_+dt*.35)%1;rot=(rot+dt*sp*70)%360;
    lp.forEach((d,j)=>{const k=j%4,s=((ph*4+Math.floor(j/4)/4)%1),p=paths[k].getPointAtLength(s*L[k]);d.setAttribute('cx',p.x);d.setAttribute('cy',p.y);});
    td.forEach((d,j)=>{const s=(pt_+j/5)%1,p=pt.getPointAtLength(s*Lt);d.setAttribute('cx',p.x);d.setAttribute('cy',p.y);d.style.opacity=tf;});
    ctr.setAttribute('transform',`rotate(${rot.toFixed(1)} ${cx} ${cy})`);return 1;};
  draw(17);
  return{el,sync(i){const F=el.classList.contains('sm')?27:17;if(F!==fs)draw(F);const c=i===12?S.opt:-1,cut=c===2,go=i===8&&S.done;
    sp=cut?.18:i===8?(go?1.25:.9):1.3;tf=c===1||c===2||go?1:0;
    el.classList.toggle('cut',cut);el.classList.toggle('b',c===1);el.classList.toggle('s8',i===8);el.classList.toggle('go',!!go);
    lab.textContent=cut?'Lingkaran terputus':'Lingkaran antrean';
    vd2.innerHTML=i===12?['<b>A.</b> Lingkaran terus berputar: 13 hari, antrean 4 sampai 8 jam.','<b>B.</b> Truk ditambah, lingkarannya tetap berputar. Stok belum pulih.','<b>C.</b> Pesan resmi dan kuota memotong dua sambungan. Usulan sampai ke Pemda 12 Okt.'][c]:'';
    const v=STOCK[Math.min(S.day,16)-1],sc=88/4200,y=188-v*sc,ym=188-STOCK[9]*sc;gl.setAttribute('y',y.toFixed(1));gl.setAttribute('height',(v*sc).toFixed(1));gm.setAttribute('transform',`translate(0,${ym.toFixed(1)})`);gmt.setAttribute('y',(ym+5).toFixed(1));gt.textContent=nf(Math.round(v))+' KL';
    if(!run_&&!calm.matches){run_=1;tickOn(loopTick);}else if(calm.matches)loopTick(0);}};}

/* ---------- Room: the queue that more trucks do not clear (scene 8). It opens on the October chart as it was left,
   cuts away everything outside the panic buying and stretches 13–16 Oct across the frame: just the bars and the line.
   The simulation adds trucks on top: as on the real 12–16 Oct (3,809 KL extra, the stock rose only 427 KL, 11%), most
   of it is bought straight away, so the stock barely moves and the queue stays. ---------- */
const TQ=[0,2000,4000,8000],XTRA=IN.slice(11,16).reduce((a,b)=>a+b,0)-5*NIN,KEPT=(STOCK[15]-STOCK[10])/XTRA;
/* ---------- Room: two timelines of the same October ---------- */
function timeRoom(){
  const el=el_('div','env e-time'),x=d=>((d-1)/21*100).toFixed(2)+'%';
  const T1=[[4,'Tanda pertama','BBM masuk 59%','y','b c'],[11,'Krisis','stok 0,53 hari','o','b c'],[17,'Keputusan','pembatasan berlaku','g','b c']],T2=[[4,'Waspada','BBM masuk 59%','y','b c'],[11,'Krisis','stok 0,53 hari','o','a r'],[12,'Usulan ke Pemda','≤ 24 jam setelah Krisis','g','b c'],[13,'Darurat','antrean meluas','d','a l'],[19,'Normal','turun bertahap','n','b c']];
  const tr=(t,cls,lab,extra='')=>`<div class="tr ${cls}"><small>${lab}</small><div class="ln"><i class="ax"></i>${extra}${t.map((e,q)=>`<div class="te ${e[3]} ${e[4]}" style="--x:${x(e[0])};--q:${q}"><i></i><p class="lb"><b>${e[0]} Okt · ${e[1]}</b><span>${e[2]}</span></p></div>`).join('')}</div></div>`;
  const hold=`<div class="hold" style="--a:${x(4)};--b:${x(11)}" title="Waspada ditahan 4–10 Okt, stok 0,85–1,05 hari"><span>Waspada ditahan</span></div>`;
  el.innerHTML=`${tr(T1,'t1','Oktober 2026, yang terjadi')}<div class="gap"><div class="bk" style="--a:${x(4)};--b:${x(11)}"><b>7 hari</b> tanda ada, belum dibaca</div><div class="bk r" style="--a:${x(11)};--b:${x(17)}"><b>6 hari</b> krisis tanpa keputusan</div></div>${tr(T2,'t2','Dengan protokol, data yang sama',hold)}<div class="gap g2"><div class="bk g" style="--a:${x(12)};--b:${x(17)}"><b>5 hari</b> lebih cepat ke Pemda</div></div>
  <div class="days">${Array.from({length:22},(_,k)=>`<span style="left:${x(k+1)}">${[1,4,11,12,17,19,22].includes(k+1)?k+1:''}</span>`).join('')}</div><p class="hint">Data sama. Tekan “Ulang dengan protokol”.</p>`;
  return{el,sync(i){const go=i===9&&!!S.done;el.classList.toggle('go',go);}};}

/* ---------- Room: the control panel of seven indicators ---------- */
const LAP=['lapor harian','lapor ≤ 30 mnt','lapor ≤ 30 mnt','lapor ≤ 60 mnt'],GRUL=['1 sinyal → Waspada','Sendiri → Krisis',''],GRS=['Permintaan','Pasokan','Dampak'],INS=['Volume/transaksi','Frekuensi beli','Laporan + AI publik','Beban layanan','Stok SPBU','Waktu tunggu','SPBU kosong'];
const gcol=g=>`<section class="gc" data-g="${g}"><header><i class="lamp"></i><div><b>${'ABC'[g]} · ${GRS[g]}</b>${GRUL[g]?`<small>${GRUL[g]}</small>`:''}</div></header>${IND.map((n,q)=>GI[q]!==g?'':`<button class="ti" data-q="${q}"><span class="no">${q+1}</span><span class="nm">${INS[q]}</span><span class="lv"><i></i><i></i><i></i><i></i></span><span class="th3">${[1,2,3].map(L=>`<i data-l="${L}">${esc(n[1+L].split(' · ')[0])}</i>`).join('')}</span></button>`).join('')}</section>`;
function panelRoom(){
  const el=el_('div','env e-panel');
  el.innerHTML=`<div class="grp"><div class="ld le"><p class="lh"><b>Leading</b></p><div class="gcs">${gcol(0)}${gcol(1)}</div></div><div class="ld la"><p class="lh"><b>Lagging</b></p><div class="gcs">${gcol(2)}</div></div></div>
  <aside class="tower"><small>Status SPBU</small><b class="tn"></b><p class="tl"></p><button class="next24 btn alt">Maju 24 jam</button></aside><p class="why"></p>`;
  $$('.ti',el).forEach(b=>b.onclick=()=>{const q=+b.dataset.q;bump(q,(S.lv[q]+1)%4);});
  return{el,sync(){const l=S.lv,g=groups(l);
    $$('.ti',el).forEach(b=>{const q=+b.dataset.q,v=l[q];b.dataset.l=v;$$('.lv i',b).forEach((e,k)=>e.classList.toggle('on',k<=v));$$('.th3 i',b).forEach(e=>e.classList.toggle('on',+e.dataset.l===v));b.setAttribute('aria-label',`${IND[q][0]}: ${v?ST[v]:'di bawah ambang'}`);});
    $$('.gc',el).forEach((s,k)=>s.dataset.l=g[k]);
    const t=$('.tower',el);t.dataset.l=S.stage;$('.tn',t).textContent=ST[S.stage];$('.tl',t).innerHTML=`<b>${LEAD[S.stage]}</b> · ${LAP[S.stage]}`;$('.why',el).textContent=S.why||'';}};}

/* ---------- Room: the action cards of deck slide 7, one status at a time (scene 14) ---------- */
// each line: [deadline, action, who, minutes after the status is declared (0 = preparation or trigger)]
const CK=[[['Harian','Pesan BBM rutin','Pengawas',0],['Siapkan','Personel 24 jam','Pengawas',0],['Siapkan','SPBU penyangga','SBM',0],['Siapkan','Kesepakatan Pemda','SAM',0]],
 [['≤ 30 mnt','Cek laporan + AI; nyatakan status','SBM',30],['≤ 2 jam','Percepat kapal atau RAE','SBM, S&D',120],['≤ 6 jam','Cek SPBU 24 jam dan penyangga','SBM',360],['≤ 12 jam','Pesan resmi; info Pemda','SAM',720]],
 [['≤ 2 jam','Alokasi ulang ke SPBU rawan','SAM, S&D',120],['≤ 6 jam','SPBU rawan buka 24 jam','SAM',360],['≤ 6 jam','Kuota QR per kendaraan','Retail',360],['≤ 24 jam','Usulan pembatasan ke Pemda','SAM, EGM',1440]],
 [['≤ 6 jam','Kiriman darurat terminal lain','EGM, S&D',360],['Pemicu','24 jam > 2 hari → tambah operator','Pertamina',0],['≤ 12 jam','Satu juru bicara','EGM',720],['Harian','Pembatasan sesuai Pemda','Pemda',1440]]];
const KC=[{t:'Normal',ld:'Pengawas SPBU',lp:'Harian',pm:'Persiapan',when:'Masa normal',full:24,ico:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'},
 {t:'Waspada',ld:'SBM',lp:'≤ 30 mnt',pm:'1 sinyal',when:'4 Okt',full:12,ico:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'},
 {t:'Krisis',ld:'SAM',lp:'≤ 30 mnt',pm:'Ind. 4/5 · 2 kelompok',when:'11 Okt',full:24,ico:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'},
 {t:'Darurat',ld:'EGM',lp:'≤ 60 mnt',pm:'Ind. 4/5',when:'13 Okt',full:24,ico:'<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M12 8v5M12 16v.5"/>'}];
function cardRoom(){
  const el=el_('div','env e-card');let at=-1;
  el.innerHTML=`<article class="kc"></article><div class="xtra"></div>`;
  const kc=$('.kc',el),xt=$('.xtra',el);let fg=null,ct=null;
  return{el,enter(){const k=S.ks||0;at=k;const c=KC[k],R=CK[k];el.dataset.l=k;
    kc.innerHTML=`<header><svg viewBox="0 0 24 24">${c.ico}</svg><div class="kt2"><b>${c.t}</b><small>${c.when}</small></div><span class="hck"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100"/></svg><b class="ct"></b></span></header><dl><div><dt>Pemicu</dt><dd>${c.pm}</dd></div><div><dt>Pemimpin</dt><dd><b>${c.ld}</b></dd></div><div><dt>Lapor</dt><dd>${c.lp}</dd></div></dl><ol>${R.map((r,q)=>`<li data-k="${q}"><i class="ck"></i><span class="pl">${r[0]}</span><span class="tx">${esc(r[1])}</span><span class="by">${r[2]}</span></li>`).join('')}</ol><footer><b>Pesan:</b> kuota = pengaturan, bukan kelangkaan.</footer>`;
    fg=$('.fg',kc);ct=$('.ct',kc);$$('li',kc).forEach(li=>li.onclick=()=>{halt();S.step=+li.dataset.k;showClock();});
    xt.innerHTML=k===2?`<div class="papan"><b>Informasi stok resmi</b><p><span>Pertalite</span><i class="y">Tersedia</i></p><p><span>Pertamax</span><i class="y">Tersedia</i></p><p><span>Kuota</span><i>… liter per kendaraan</i></p><small>Diperbarui tiap 6 jam</small></div><div class="surat"><small>Kepada Pemerintah Provinsi Bali</small><b>Usulan pembatasan pembelian BBM</b><small>12 Oktober 2026 · SAM, EGM</small></div>`:'';},
    sync(){if(at!==(S.ks||0))this.enter();const k=at,R=CK[k],s=Math.min(S.step,R.length-1),m=R[s][3],c=KC[k];
      $$('li',kc).forEach((li,q)=>{li.classList.toggle('done',q<=s);li.classList.toggle('cur',q===s);});
      fg.style.strokeDasharray=`${m?Math.min(100,m/(c.full*60)*100).toFixed(1):(k===0?100:0)} 100`;ct.textContent=m?(m<60?`${m} menit`:`${m/60} jam`):R[s][0];
      el.classList.toggle('pap',k===2&&s>=2);el.classList.toggle('sur',k===2&&s>=3);}};}

/* ---------- Room: before and after, four numbers ---------- */
/* ---------- Room: the price of the queue, actual vs protocol (group simulation) ---------- */
// Figures are the group's model results as reported in the deck; none are computed here.
const SG={a:{k:'Aktual',h:39,hv:'3,9 juta',cv:'Rp47–82 miliar'},b:{k:'Dengan protokol',h:20,hv:'2,0 juta',cv:'Rp24–43 miliar',sv:'hemat Rp23–40 miliar'},
  s1:{k:'Kepekaan · lonjakan −25%',h:25,hv:'2,5 juta',cv:'Rp30–53 miliar',sv:'jam tunggu −36%'},s2:{k:'Kepekaan · pesanan +10%'}};
const SM=[{t:'Tunggu, hari puncak',a:'2,0 jam',b:'1,5 jam',r:.75,d:'−24%'},{t:'Hari krisis',a:'6 hari',b:'3 hari',r:.5,d:'−3 hari',c:'0 hari',cr:0},{t:'Hari-SPBU kosong',a:'349',b:'229',r:229/349,d:'−34%'}];
function kpiRoom(){
  const el=el_('div','env e-kpi');S.sv=S.sv||0;
  el.innerHTML=`<header><small class="kk">Model kelompok · Bali</small><b class="kh"></b></header>
  <div class="hero"><div class="hrs"><div class="tiles" aria-hidden="true">${Array.from({length:39},(_,k)=>`<i style="--k:${k}"></i>`).join('')}</div><p><b class="hv"></b><span>jam antre</span></p></div>
   <div class="cost"><small>Biaya sosial</small><b class="cv"></b><em class="save"></em></div><p class="na"><span>Tidak dihitung pada uji ini</span></p></div>
  ${SM.map((m,q)=>`<div class="kr" style="--q:${q}"><p class="kl">${m.t}${m.n?` <small>${m.n}</small>`:''}</p><div class="kb"><i class="kbar"></i></div><p class="kv"><b class="va">${m.a}</b><b class="vb">${m.b}</b><em>${m.d}</em></p></div>`).join('')}
  <div class="sens"><small>Uji kepekaan</small><button data-s="1">Lonjakan −25%</button><button data-s="2">Pesanan +10%</button></div>`;
  $$('.sens button',el).forEach(b=>b.onclick=()=>{const v=+b.dataset.s;S.sv=S.sv===v?0:v;S.prot=1;showProt();});
  const tiles=$$('.tiles i',el),rows=$$('.kr',el);
  return{el,sync(){const p=!!S.prot,v=p?S.sv||0:0,g=p?SG[v?'s'+v:'b']:SG.a,live=g.h!=null;
    el.classList.toggle('p',p);el.classList.toggle('s2',v===2);$('.kh',el).textContent=g.k;
    tiles.forEach((t,k)=>t.classList.toggle('off',k>=(live?g.h:20)));$('.hero',el).classList.toggle('dim',!live);
    $('.hv',el).textContent=live?g.hv:'';$('.cv',el).textContent=live?g.cv:'';$('.save',el).textContent=live&&g.sv||'';
    rows.forEach((r,q)=>{const m=SM[q],on=v===0||(v===2&&m.c!=null);r.classList.toggle('dim',!on);
      r.style.setProperty('--t',!p?1:v===2&&m.c!=null?m.cr:m.r);$('.vb',r).textContent=!on?'tidak dihitung':v===2&&m.c!=null?m.c:m.b;$('em',r).textContent=!p||!on?'':v===2&&m.c!=null?'tidak ada hari krisis':m.d;});
    $$('.sens button',el).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===v));}};}

/* ---------- Room: a city of forty stations and one message ---------- */
const CEN=[[75,115,125,118,105,90,75],[75,90,78,66,60,58,58]],RAD=[[60,170,220,230,200,160,120],[60,110,90,70,60,50,40]];
function cityRoom(){
  const el=el_('div','env e-city'),pos=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let k=0;k<40;k++){const c=k%8,w=Math.floor(k/8);pos.push([60+c*72+(r()-.5)*34,48+w*72+(r()-.5)*30]);}pos[19]=[300,195];
  el.innerHTML=`<svg viewBox="0 0 600 390" aria-hidden="true"><g class="grid">${[0,1,2,3,4,5].map(q=>`<path d="M0 ${12+q*72}H600"/>`).join('')}${[0,1,2,3,4,5,6,7,8].map(q=>`<path d="M${24+q*72} 0V390"/>`).join('')}</g>
   <circle class="rp v" cx="300" cy="195"/><circle class="rp o" cx="420" cy="120"/>${pos.map((p,k)=>`<circle class="st${k===19?' cen':''}" cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}"/>`).join('')}
   <g class="ph"><rect x="282" y="150" width="36" height="22" rx="6"/><text x="300" y="166">!</text></g><g class="pr"><rect x="398" y="98" width="44" height="22" rx="6"/><text x="420" y="114">Resmi</text></g></svg>
   <div class="cl"><small class="hv"></small><b class="lv2"></b><span>beban layanan SPBU pusat kota</span><p class="sc"></p></div>
   <p class="lg"><i class="a"></i>di bawah 70%<i class="b"></i>70–85%<i class="c"></i>85–100%<i class="d"></i>di atas 100%</p>`;
  const st=$$('.st',el),rv=$('.rp.v',el),ro=$('.rp.o',el);
  return{el,sync(){const m=S.mode,h=S.h,c=CEN[m][h],R=RAD[m][h];
    st.forEach((e,k)=>{const d=Math.hypot(pos[k][0]-300,pos[k][1]-195),v=55+(c-55)*Math.exp(-d/R);e.setAttribute('r',(k===19?11:5.5)+Math.max(0,v-60)/9);e.dataset.l=v>100?3:v>=85?2:v>=70?1:0;});
    rv.setAttribute('r',[40,230,330,360,360,360,360][h]);rv.style.opacity=[.9,.6,.35,.2,.08,0,0][h];
    ro.setAttribute('r',m?[0,170,320,380,380,380,380][h]:0);ro.style.opacity=m?[0,.85,.55,.3,.12,0,0][h]:0;el.classList.toggle('m',!!m);
    $('.hv',el).textContent=h?'H+'+h:'H0, malam hari';$('.lv2',el).textContent=c+'%';$('.lv2',el).dataset.l=c>100?3:c>=85?2:c>=70?1:0;
    $('.sc',el).innerHTML=m?`<i style="background:var(--s${FST[h]})"></i>Tahap ${ST[FST[h]]}`:'<i></i>Belum ada tahap';}};}

/* ---------- Room: six honest questions ---------- */
function qaRoom(){
  const el=el_('div','env e-qa'),src=$$('.s')[18].querySelectorAll('.cap details');let op=-1;
  el.innerHTML=`<div class="qg">${[...src].map((d,k)=>`<article class="qc" data-k="${k}"><button class="qq" aria-expanded="false"><span class="qn">${k+1}</span><b>${esc(d.querySelector('summary').textContent)}</b></button><div class="qans">${[...d.children].filter(c=>c.tagName!=='SUMMARY').map(c=>c.outerHTML).join('')}</div></article>`).join('')}</div>`;
  src.forEach(d=>d.hidden=true);
  const qs=()=>{$$('.qc',el).forEach((c,q)=>{c.classList.toggle('on',q===op);$('.qq',c).setAttribute('aria-expanded',q===op);});el.classList.toggle('open',op>=0);};
  $$('.qq',el).forEach(b=>b.onclick=()=>{const k=+b.parentElement.dataset.k;op=op===k?-1:k;qs();});
  return{el,enter(){op=-1;qs();},sync(){}};}

/* ---------- Room: the plan on a calendar ---------- */
const MN=['Des','Jan','Feb','Mar','Apr','Mei','Jun'],DUR=[1,1,2,1,2];
function planRoom(){
  const el=el_('div','env e-plan');let st=0;
  el.innerHTML=`<div class="gh2"><div class="mh"><span></span>${MN.map((m,k)=>`<b>${m}${k===0?' 2026<em>disetujui</em>':k===1?' 2027':''}</b>`).join('')}</div><div class="band" style="--a:${(3+5/31)/7};--b:${(3+15/31)/7}"><span>Nyepi + Idulfitri<br>6–15 Mar</span></div>${MON.map((m,k)=>`<button class="prow" data-mon="${k}"><span><b>${m[0]}</b>${m[1]}</span><i class="pbar"></i></button>`).join('')}</div>
  <div class="pfoot"><div class="sw"><button data-st="0">Mulai Januari</button><button data-st="1">Mundur sebulan</button></div><p class="pres"></p></div>`;
  $$('.prow',el).forEach(b=>b.onclick=()=>{S.mon=+b.dataset.mon;showMon();});
  $$('[data-st]',el).forEach(b=>b.onclick=()=>{st=+b.dataset.st;poke();});
  return{el,enter(){st=0;},sync(){let a=1+st;$$('.prow',el).forEach((b,k)=>{const bar=$('.pbar',b),w=k===4?7-a:DUR[k];bar.style.setProperty('--a',a/7);bar.style.setProperty('--w',Math.max(0,Math.min(w,7-a))/7);a+=DUR[k];b.classList.toggle('on',k===S.mon);b.classList.toggle('ut',k===2);});
    press('[data-st]',b=>+b.dataset.st===st);const ok=st===0;el.classList.toggle('miss',!ok);$('.pres',el).innerHTML=ok?'<b>Tercakup.</b> Uji coba bayangan berjalan Maret sampai April, melewati libur sepuluh hari.':'<b>Terlewat.</b> Uji coba baru mulai April. Libur panjang Maret lewat tanpa diuji.';}};}

/* ---------- Room: the decision sheet ---------- */
function signRoom(){
  const el=el_('div','env e-sign'),lb=$$('#dec label');
  el.innerHTML=`<article class="doc"><header><small>Lembar persetujuan</small><b>Protokol v1</b></header><ol>${lb.map((l,k)=>`<li data-k="${k}" role="switch" tabindex="0" aria-checked="false"><span class="no">${k+1}</span><span class="tx">${esc([...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim())}</span><span class="pf"><svg viewBox="0 0 90 34"><path pathLength="200" d="M4 24c8-14 14-18 16-12s-4 14 2 12 10-16 16-14-2 14 4 12 12-10 18-8 8 6 14 2"/></svg><em>Setuju</em></span></li>`).join('')}</ol><footer><p class="pr2" aria-live="polite"></p><div class="lit">Jalur keputusan menyala.</div></footer></article>`;
  $$('li',el).forEach(li=>{li.onclick=()=>$('#k'+(+li.dataset.k+1)).click();li.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();li.click();}};});
  return{el,sync(){const n=S.ok.filter(Boolean).length;$$('li',el).forEach((li,k)=>{li.classList.toggle('on',!!S.ok[k]);li.setAttribute('aria-checked',!!S.ok[k]);});el.classList.toggle('all',n===4);$('.pr2',el).textContent=n?`${n}/4 disetujui`:'Ketuk untuk setuju';}};}

/* ---------- Room: Kepner-Tregoe as four flip cards. Front: what did NOT happen (the easy guess). Back: what did.
   One big phrase per face so the room reads at a glance while the speaker talks. ---------- */
const KTI={what:'<path d="M12 3c3.5 4.2 6 7.6 6 10.6A6 6 0 0 1 6 13.6C6 10.6 8.5 7.2 12 3z"/>',
 where:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
 when:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 how:'<path d="M6 3h12M6 21h12M7.5 3c0 5 9 5 9 9s-9 4-9 9M16.5 3c0 5-9 5-9 9s9 4 9 9"/>'};
const KT=[['what','Apa','Pasokan BBM kurang','pasokan masuk hingga 154%','Warga tetap mengantre','stok SPBU tipis 4–11 Okt',24],
 ['where','Di mana','Lonjakan musiman','','Gangguan tak terduga','petugas SPBU belum berpedoman',4],
 ['when','Kapan','Setelah 17 Oktober','','13–17 Oktober','puncak krisis 14–15 Okt',8],
 ['how','Sejauh apa','SPBU siap melayani','','13 hari','warga menunggu 4–8 jam',16]];
/* each card flips on its own; the reveal button flips the rest in sequence. Flipping all four counts as the reveal */
const ktOn=q=>!!(S.kt&&S.kt[q]);
function ktFlip(q){const k=(S.kt||[0,0,0,0]).slice();k[q]=k[q]?0:1;S.kt=k;S.ktSeq=null;S.done=k.every(Boolean)?1:0;showAct();counts();poke();wake();}
/* Next (or the reveal button) opens only the cards still closed, one after another */
function ktRest(){const k=(S.kt||[0,0,0,0]).slice(),o=[];k.forEach((v,q)=>{if(!v){o.push(q);k[q]=1;}});S.ktSeq=o;S.kt=k;poke();}
const FLIP='<svg class="ktr" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>';
function ktRoom(){
  const el=el_('div','env e-kt');
  el.innerHTML=`<ul class="ktg" aria-label="Kepner-Tregoe: dugaan dan kenyataan">${KT.map((r,q)=>`<li class="ktc" style="--q:${q}" data-q="${q}" role="button" tabindex="0" aria-pressed="false" aria-label="${r[1]}: balik kartu"><div class="ktin">
    <div class="ktf"><span class="kth"><svg viewBox="0 0 24 24" aria-hidden="true">${KTI[r[0]]}</svg>${r[1]}</span>${FLIP}<small>Dugaan</small><strong>${esc(r[2])}</strong>${r[3]?`<em>${esc(r[3])}</em>`:''}</div>
    <div class="ktb"><span class="kth"><svg viewBox="0 0 24 24" aria-hidden="true">${KTI[r[0]]}</svg>${r[1]}</span>${FLIP}<small>Kenyataan <s>${esc(r[2])}</s></small><strong>${esc(r[4])}</strong><em>${esc(r[5])}</em><button class="go2" data-step="${r[6]}" aria-label="Lihat buktinya: ${esc(r[4])}">›</button></div>
   </div></li>`).join('')}</ul>
  <p class="ktq"><b>Kalau bukan karena BBM habis,</b> lalu apa?</p>`;
  $$('.ktc',el).forEach(c=>{c.onclick=e=>{if(e.target.closest('.go2'))return;ktFlip(+c.dataset.q);};c.onkeydown=e=>{if(e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();ktFlip(+c.dataset.q);}};});
  return{el,sync(){const all=[0,1,2,3].every(ktOn),sq=Array.isArray(S.ktSeq)?S.ktSeq:[];el.style.setProperty('--qd',(Math.max(0,sq.length-1)*.3+.75).toFixed(2)+'s');el.classList.toggle('all',all);
    $$('.ktc',el).forEach((c,q)=>{const on=ktOn(q),n=sq.indexOf(q);$('.ktin',c).style.setProperty('--d',(n>0?n*.3:0)+'s');c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);$('.ktf',c).setAttribute('aria-hidden',on);const b=$('.ktb',c);b.setAttribute('aria-hidden',!on);$('.go2',b).tabIndex=on?0:-1;});}};}

/* draws a line in from its start, using its measured length (no pathLength, which some engines ignore) */
function drawIn(p){if(!p||calm.matches)return;let n=0;try{n=p.getTotalLength();}catch(e){}if(!n)return;p.style.transition='none';p.style.strokeDasharray=n+' '+n;p.style.strokeDashoffset=n;p.getBoundingClientRect();
  p.style.transition='stroke-dashoffset 1.6s cubic-bezier(.4,0,.2,1) .25s';p.style.strokeDashoffset='0';clearTimeout(p._dt);p._dt=setTimeout(()=>{p.style.transition=p.style.strokeDasharray=p.style.strokeDashoffset='';},2000);}
/* ---------- Room: October in one chart (scene 24). The chart never changes scale; six steps only add or fade layers:
   0 the stock line alone; 1 the panic-buying days; 2 the 17 Oct restriction point; 3 sales in and out appear, the stock
   line steps back, the panic band goes; 4 the 59% and 49% deliveries and the seven Waspada days without action;
   5 the seven days after them, the decision week: the root cause, not the panic. Kept bare: the speaker tells the rest. ---------- */
function lineRoom(){
  /* One chart for two scenes. Data Oktober (24) shows the whole month in six steps; Antrean (8) keeps the
     very same chart, drops the annotations, then zooms on the panic-buying days 13–16 and lets the
     presenter add trucks. Nothing is swapped between the scenes, so the hand-off is seamless. */
  const el=el_('div','env e-line');
  el.innerHTML=`<svg class="sv1" role="img" aria-label="Stok, sales in dan sales out SPBU Bali 1–22 Oktober"></svg>`;
  const s1=$('.sv1',el),Z0=13,Z1=16,RV=[14,14,16,22,22,22];let hov=0,sz='',hl='',gs_=-1,geo=null,drw=1,qm=-1,kq=-1,dom=[1,22],yM=6000,za=0,zr=0,rv=22,rva=0;
  try{new ResizeObserver(()=>{sz='';poke();}).observe(s1);}catch(e){}
  const day=e=>{if(!geo)return 0;const r=s1.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*geo.W,[a,b]=dom,cw=geo.pw/(b-a+1);return clip(Math.round(a+(x-geo.L)/cw-.5),Math.ceil(a-.01),Math.floor(Math.min(b,qm>0?22:rv)+.01));};
  s1.addEventListener('pointermove',e=>{if(e.clientY-s1.getBoundingClientRect().top>(geo?geo.P*s1.getBoundingClientRect().height/geo.H:0)){if(hov){hov=0;poke();}return;}const d=day(e);if(d!==hov){hov=d;poke();}});
  s1.addEventListener('pointerleave',()=>{hov=0;poke();});
  const f1=v=>v.toFixed(1);
  function build(){
    const W=s1.clientWidth,H=s1.clientHeight,sm=W<430;s1.setAttribute('viewBox',`0 0 ${W} ${H}`);
    /* the plot keeps a calm proportion, centred in the room */
    const L=sm?38:50,R=sm?10:18,ph=Math.min(H-(sm?76:100),(W-L-R)*.58),T=Math.max(sm?30:40,(H-ph-40)/2),P=T+ph,pw=W-L-R,cw=pw/22,X=d=>L+(d-.5)*cw,xL=d=>L+(d-1)*cw,Y=v=>T+ph*(1-v/6000),bw=Math.max(2.5,cw*.36);
    geo={W,H,L,R,T,ph,P,pw,sm,cx:L+pw/2};
    /* annotations belong to the whole-month view only, so they are placed once for it */
    const band=(d0,d1,cls,t1,t2)=>`<g class="bnd ${cls}" data-a="${d0}" data-b="${d1}"><rect x="${f1(xL(d0))}" y="${T}" width="${f1(cw*(d1-d0+1))}" height="${f1(ph)}"/><text class="b1" x="${f1((xL(d0)+xL(d1+1))/2)}" y="${T+15}">${t1}</text>${t2?`<text class="b2" x="${f1((xL(d0)+xL(d1+1))/2)}" y="${T+29}">${t2}</text>`:''}</g>`;
    const grid=[0,2000,4000,6000].map(v=>`<g class="gg" data-v="${v}"><line class="gl" x1="${L}" x2="${W-R}"/><text class="yl" x="${L-6}">${v?(v/1000)+'.000':'0'}</text></g>`).join('');
    const xl=Array.from({length:22},(_,k)=>`<text class="xl" data-d="${k+1}" y="${f1(P+16)}">${k+1}</text>`).join('');
    const bars=IN.map((v,k)=>`<g class="dy" data-d="${k+1}" style="--k:${k}"><rect class="bi${k===3||k===10?' lo':''}" rx="1.5"/><rect class="bo" rx="1.5"/>${k+1>=Z0&&k+1<=Z1?'<rect class="xi" rx="1.5"/><rect class="xo" rx="1.5"/>':''}</g>`).join('');
    const dots=STOCK.map((v,k)=>`<circle class="dt" data-d="${k+1}" r="${sm?3.2:4.2}"/>`).join('');
    const x17=X(17),y17=Y(STOCK[16]);
    const pt=`<g class="p17"><circle class="pr" cx="${f1(x17)}" cy="${f1(y17)}" r="11"/><text class="pt1" x="${f1(sm?x17-12:x17+12)}" y="${f1(y17+(sm?24:30))}" text-anchor="${sm?'end':'start'}">17 Okt · pembatasan</text></g>`;
    /* indicator 5 of the protocol: deliveries under 70% of normal mean Waspada; the two red bars fall under it */
    const yt=Y(.7*NIN),thr=`<g class="thg"><line class="thr" x1="${L}" x2="${W-R}" y1="${f1(yt)}" y2="${f1(yt)}"/><text class="thx" x="${W-R-4}" y="${f1(yt+15)}">${sm?'Waspada: BBM in < 70%':'Waspada: BBM in < 70% normal'}</text></g>`;
    const hi=`<g class="hi"><text class="call" x="${f1(X(4)-bw-3)}" y="${f1(Y(IN[3])-6)}">59%</text><text class="call" x="${f1(X(11)-bw-3)}" y="${f1(Y(IN[10])-6)}">49%</text></g>`;
    s1.innerHTML=`<defs><clipPath id="lclip"><rect x="${L}" y="0" width="${f1(pw)}" height="${f1(H)}"/></clipPath><clipPath id="lclipl"><rect x="${L}" y="0" width="${f1(pw)}" height="${f1(H)}"/></clipPath></defs><g class="pl">${grid}<text class="yl u" x="${L-6}" y="${T-10}">KL/hari</text>${xl}
      ${band(13,16,'y pb','Panic buying',sm?'':'penjualan s.d. +35%')}${band(4,10,'y wa','7 hari Waspada',sm?'tanpa tindakan':'tanpa tindakan')}${band(11,17,'r mk','Minggu keputusan',sm?'akar masalah':'akar masalah, bukan panic buying')}
      <g clip-path="url(#lclip)"><g class="bars">${bars}</g></g>${thr}${hi}<g clip-path="url(#lclipl)"><path class="ln"/><path class="ls"/><g class="dts">${dots}</g></g>${pt}<text class="lst"></text>
      <g class="lg"><path class="lgs" d="M${L} ${T-17}h16"/><circle class="lgd" cx="${L+8}" cy="${T-17}" r="3"/><text x="${L+21}" y="${T-13}">stok SPBU</text>
       <g class="lgb"><rect class="lgi" x="${L+(sm?84:94)}" y="${T-22}" width="10" height="10" rx="2"/><text x="${L+(sm?98:108)}" y="${T-13}">sales in</text><rect class="lgo" x="${L+(sm?146:164)}" y="${T-22}" width="10" height="10" rx="2"/><text x="${L+(sm?160:178)}" y="${T-13}">sales out</text></g>
       <g class="lgq"><rect class="lgx" x="${L+(sm?212:240)}" y="${T-22}" width="10" height="10" rx="2"/><text x="${L+(sm?226:254)}" y="${T-13}">tambahan truk</text></g></g>
      <text class="xt" x="${f1(L+pw/2)}" y="${f1(P+36)}">Tanggal (Oktober 2026)</text><line class="l-cur" y1="${T}" y2="${f1(P)}"/><text class="rd" x="${W-R}" y="${T-10}"></text></g>`;
    lay();}
  /* place the data for the visible day range [a,b], the y scale and the simulated extra trucks */
  function lay(){if(!geo)return;const{L,T,ph,pw,sm}=geo,[a,b]=dom,cw=pw/(b-a+1),X=d=>L+(d-a+.5)*cw,Y=v=>T+ph*(1-v/yM),bw=Math.max(2.5,Math.min(cw*.36,60)),bh=v=>Math.max(0,Y(0)-Y(v)),
      q=qm>0?(S.tq||0):0,x=TQ[q],per=x/(Z1-Z0+1),kept=per*KEPT,every=cw<18?[1,4,8,11,13,17,22]:null;
    $$('.gg',s1).forEach(g=>{const y=Y(+g.dataset.v);g.firstChild.setAttribute('y1',f1(y));g.firstChild.setAttribute('y2',f1(y));g.lastChild.setAttribute('y',f1(y+4));});
    $$('.xl',s1).forEach(t=>{const d=+t.dataset.d;t.setAttribute('x',f1(X(d)));t.style.opacity=d<a-.01||d>b+.01||every&&!every.includes(d)?0:1;});
    $$('.dy',s1).forEach(g=>{const d=+g.dataset.d,i=d-1,cx=X(d),r=g.children;
      r[0].setAttribute('x',f1(cx-bw-.6));r[0].setAttribute('width',f1(bw));r[0].setAttribute('y',f1(Y(IN[i])));r[0].setAttribute('height',f1(bh(IN[i])));
      r[1].setAttribute('x',f1(cx+.6));r[1].setAttribute('width',f1(bw));r[1].setAttribute('y',f1(Y(OUT[i])));r[1].setAttribute('height',f1(bh(OUT[i])));
      if(r[2]){const a2=per-kept;r[2].setAttribute('x',f1(cx-bw-.6));r[2].setAttribute('width',f1(bw));r[2].setAttribute('y',f1(Y(IN[i]+per)));r[2].setAttribute('height',f1(Math.max(0,Y(IN[i])-Y(IN[i]+per))));
        r[3].setAttribute('x',f1(cx+.6));r[3].setAttribute('width',f1(bw));r[3].setAttribute('y',f1(Y(OUT[i]+a2)));r[3].setAttribute('height',f1(Math.max(0,Y(OUT[i])-Y(OUT[i]+a2))));}});
    $$('.dt',s1).forEach(c=>{const d=+c.dataset.d;c.setAttribute('cx',f1(X(d)));c.setAttribute('cy',f1(Y(STOCK[d-1])));});
    $('.ln',s1).setAttribute('d','M'+STOCK.map((v,k)=>`${f1(X(k+1))},${f1(Y(v))}`).join('L'));
    const sim=STOCK.map((v,k)=>v+kept*Math.max(0,Math.min(Z1-Z0+1,k+1-(Z0-1))));$('.ls',s1).setAttribute('d','M'+sim.map((v,k)=>`${f1(X(k+1))},${f1(Y(v))}`).join('L'));
    const t=$('.lst',s1);t.setAttribute('x',f1(X(Z1)-(sm?4:10)));t.setAttribute('y',f1(Y(sim[Z1-1])-14));t.textContent=x&&zr>=1?`stok +${nf(Math.round(kept*(Z1-Z0+1)))} KL`:'';
    /* annotations follow the visible day range (the x axis grows with the story) */
    const xE=d=>L+(d-a)*cw;$$('.bnd',s1).forEach(g=>{const x0=xE(+g.dataset.a),x1=xE(+g.dataset.b+1),r=g.querySelector('rect');r.setAttribute('x',f1(x0));r.setAttribute('width',f1(x1-x0));g.querySelectorAll('text').forEach(t=>t.setAttribute('x',f1((x0+x1)/2)));});
    const p=$('.p17',s1);if(p){const x=X(17),y=Y(STOCK[16]);p.firstElementChild.setAttribute('cx',f1(x));p.firstElementChild.setAttribute('cy',f1(y));p.lastElementChild.setAttribute('x',f1(sm?x-12:x+12));p.lastElementChild.setAttribute('y',f1(y+(sm?24:30)));}
    $$('.hi .call',s1).forEach((t,k)=>{const d=k?11:4;t.setAttribute('x',f1(X(d)-bw-3));t.setAttribute('y',f1(Y(IN[d-1])-6));});
    el.dataset.tq=q;el._X=X;clipW();}
  /* the plot clip shows the days revealed so far (Data Oktober tells the month in order) */
  function clipW(){const r=s1.querySelector('#lclip rect'),rl=s1.querySelector('#lclipl rect');if(!r||!geo)return;const{pw}=geo,[a,b]=dom,cw=pw/(b-a+1),w=v=>(qm>0?pw:Math.max(0,Math.min(pw,v))).toFixed(1);
    /* bars show the whole last day; the stock line stops at that day's point */
    r.setAttribute('width',w((rv-a+1)*cw));rl.setAttribute('width',w((rv-a+.5)*cw+6));}
  function revealTo(r,now){cancelAnimationFrame(rva);rva=0;if(qm>0){rv=r;return;}   /* Antrean keeps its own zoom */
    if(now||calm.matches||!geo){rv=r;dom=[1,r];lay();return;}const r0=rv,t0=performance.now(),D=Math.min(1300,Math.abs(r-r0)*140+300);
    const f=t=>{const u=Math.max(0,Math.min(1,(t-t0)/D)),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;rv=r0+(r-r0)*e;dom=[1,rv];lay();if(u<1)rva=requestAnimationFrame(f);else rva=0;};rva=requestAnimationFrame(f);}
  /* the legend sits centred over the plot, whatever it currently lists */
  function lgc(){const lg=$('.lg',s1);if(!lg||!geo)return;try{const k=[...lg.children],show=[k[0],k[1],k[2]];if((S.gs||0)>=1||qm>0)show.push(k[3]);if(qm>0&&zr>=1)show.push(k[4]);
    const bs=show.map(e=>e.getBBox()),x0=Math.min(...bs.map(q=>q.x)),x1=Math.max(...bs.map(q=>q.x+q.width));lg.style.transform=`translateX(${(geo.cx-(x0+x1)/2).toFixed(1)}px)`;}catch(e){}}
  /* zoom: the month narrows to the panic-buying days and the scale opens to 7.000 KL for the extra trucks */
  function zoomTo(z,delay){cancelAnimationFrame(za);za=0;const d0=dom.slice(),y0=yM,d1=z?[Z0,Z1]:[1,22],y1=z?7000:6000;
    const done=()=>{za=0;zr=z;el.classList.toggle('zd',!!z);if(!z)el.classList.remove('ozm');lay();lgc();};
    if(calm.matches||!geo){dom=d1;yM=y1;done();return;}
    zr=.5;el.classList.remove('zd');lgc();const t0=performance.now(),D=z?1300:1000;
    const f=now=>{const u=Math.max(0,Math.min(1,(now-t0-delay)/D)),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;dom=[d0[0]+(d1[0]-d0[0])*e,d0[1]+(d1[1]-d0[1])*e];yM=y0+(y1-y0)*e;lay();if(u<1)za=requestAnimationFrame(f);else done();};za=requestAnimationFrame(f);}
  /* scene 8 on, scene 24 off; a cold entry starts from the whole month so the cut is always visible */
  function mode(m,cont){if(m===qm)return;const was=qm;qm=m;el.dataset.qm=m;
    if(m){el.classList.add('ozm');if(!cont||was<0){dom=[1,22];yM=6000;lay();}zoomTo(1,cont?700:450);}
    else if(cont&&was>0){zoomTo(0,0);}
    else{cancelAnimationFrame(za);za=0;dom=[1,22];yM=6000;zr=0;el.classList.remove('ozm','zd');lay();}
    lgc();}
  return{el,enter(i,same){hov=0;if(!same){drw=1;gs_=-1;qm=-1;}},sync(i){
    const cw0=s1.clientWidth,ch0=s1.clientHeight;if(!cw0||!ch0)return;   /* not laid out yet: the observer calls back once it is */
    const k=cw0+','+ch0;if(k!==sz){sz=k;build();hl='';gs_=-1;lgc();}
    if(drw){drw=0;if(i!==8)drawIn($('.ln',s1));}
    mode(i===8?1:0,qm>=0);
    const g=S.gs||0;if(g!==gs_){revealTo(RV[g],gs_<0);gs_=g;el.dataset.gs=g;hl='';lgc();}
    const q=qm>0?(S.tq||0):0;if(q!==kq){kq=q;lay();}
    const h=[hov,g,qm].join('|');if(h===hl)return;hl=h;
    el.classList.toggle('hl',!!hov);$$('[data-d]',el).forEach(e=>e.classList.toggle('sel',+e.dataset.d===hov));
    const cur=$('.l-cur',s1);if(hov&&el._X){cur.setAttribute('x1',el._X(hov));cur.setAttribute('x2',el._X(hov));cur.style.opacity=1;}else cur.style.opacity=0;
    $('.rd',s1).textContent=hov?`${hov} Okt · stok ${nf(STOCK[hov-1])} KL`+(g>=1||qm>0?` · masuk ${nf(IN[hov-1])} · terjual ${nf(OUT[hov-1])}`:''):'';}};}

/* ---------- Room: How Might We, from what Bali showed to what answers it (deck slide 4) ---------- */
/* Scene 25: two gaps on the October timeline become the two How Might We questions (deck slide 4).
   Gap 1 evidence is the ATG data (59% delivery on 4 Okt, seven days without a status); gap 2 evidence is
   the SBM Retail Bali interview (Full Data deck slide 4). Answers come from the Bali test (deck slide 5). */
const HG=[{d:[4,10],c:'y',k:'Celah 1',t:'Tanda ada, tidak terealisasi optimal',ev:['Kiriman 59%','7 hari tanpa status'],q:'Bagaimana membaca tanda dini sebagai pemicu tindakan?',a:'7 indikator · 4 status',s:'Waspada menyala 4 Okt',st:13,ic:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.5"/>'},
 {d:[11,17],c:'r',k:'Celah 2',t:'Lonjakan datang, SPBU belum siap',ev:['Buka 24 jam mendadak','Belum ada kesepakatan Pemda'],q:'Bagaimana menyiapkan tenaga, pasokan, dan koordinasi sebelum lonjakan?',a:'Kartu aksi bertenggat',s:'Usulan ke Pemda 12 Okt',st:14,ic:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'}];
function hmwRoom(){
  const el=el_('div','env e-hmw'),pos=d=>2+(d-1)/21*96,dw=96/21,pc=v=>v.toFixed(2)+'%';let hw=-1;
  el.innerHTML=`<div class="hgq">${HG.map((g,k)=>`<button class="hgc" data-hm="${k}" data-g="${k}" style="--q:${k}"><b>HMW ${k+1}</b><span>${esc(g.q)}</span></button>`).join('')}</div>
   <div class="hgt">${HG.map((g,k)=>`<div class="hgg ${g.c}" data-g="${k}" style="left:${pc(pos(g.d[0])-dw/2)};width:${pc((g.d[1]-g.d[0]+1)*dw)};--q:${k}"><span class="hgh"><b class="hgk">${g.k}</b><span class="hgs">${esc(g.t)}</span></span><span class="hge">${g.ev.map(e=>`<i>${esc(e)}</i>`).join('')}</span></div>`).join('')}
    <div class="hga">${Array.from({length:22},(_,k)=>`<i class="hgtk${[1,4,11,17,22].includes(k+1)?' b':''}" style="left:${pc((k)/21*100)}"></i>`).join('')}${[[4,'y'],[11,'r'],[17,'g']].map(([d,c])=>`<i class="hgd ${c}" style="left:${pc((d-1)/21*100)}"></i>`).join('')}</div>
    <div class="hgx">${[1,4,11,17,22].map(d=>`<span style="left:${pc(pos(d))}">${d}</span>`).join('')}</div><p class="hgl">Oktober 2026 · seluruh SPBU Bali</p></div>
   <div class="hgr">${HG.map((g,k)=>`<button class="hgans" data-step="${g.st}" data-g="${k}" style="--q:${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${g.ic}</svg><span><b>${g.a}</b><small>${g.s}</small></span><em>›</em></button>`).join('')}</div>`;
  $$('.hgc',el).forEach(b=>b.onclick=()=>{const k=+b.dataset.hm;S.hm=S.hm===k?-1:k;poke();});
  return{el,enter(){hw=-1;},sync(){el.classList.toggle('tight',el.clientHeight<430);const g=S.hw||0;if(g!==hw){hw=g;el.dataset.hw=g;}
    el.dataset.hm=S.hm>=0?S.hm:'';$$('[data-g]',el).forEach(e=>e.classList.toggle('on',S.hm>=0&&+e.dataset.g===S.hm));$$('.hgc',el).forEach((b,q)=>b.setAttribute('aria-pressed',S.hm===q));}};}

/* ---------- Room: six steps, steps 2 to 6 repeated every day (deck slide 5) ---------- */
const CS6=[['Data masuk','ATG · QR/EDC · laporan · AI publik',0],['Baca 7 indikator','Banding dengan 3 ambang',13],['SBM verifikasi','Cek lapangan ≤ 30 menit',0],['Tetapkan status','Per SPBU · wilayah bila ≥ 5% Krisis',0],['Jalankan kartu aksi','Tindakan bertenggat',14],['Komunikasi dan turun','Satu pintu · turun per 24 jam aman',0]];
const CEV=[['4 Okt','Waspada','BBM masuk 59%',1,[0,1,2,3],'Kiriman 59% < 70%'],
 ['4–10 Okt','Ditahan','Stok 0,85–1,05 hari',1,[1,5],'Stok belum aman'],
 ['11 Okt','Krisis','Stok 0,53 hari',2,[1,3,4],'Stok < 0,70 hari · SAM'],
 ['12 Okt','Pemda','≤ 24 jam setelah Krisis',2,[4,5],'Usulan pembatasan ≤ 24 jam'],
 ['13 Okt','Darurat','Antrean meluas',3,[1,3,4],'Antrean meluas · EGM'],
 ['19 Okt','Normal','Turun bertahap',0,[5],'Turun 1 tahap per 24 jam aman']];
function cycleRoom(){
  const el=el_('div','env e-cycle'),cx=362,cy=214,r=150,ang=[180,252,324,36,108],P=a=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)],f=p=>p.map(v=>v.toFixed(1)).join(',');
  const arc=(a,b)=>{const p=P(a+15),q=P(b-15);return`M${f(p)}A${r},${r} 0 0 1 ${f(q)}`;};
  el.innerHTML=`<svg class="ring" viewBox="-58 36 626 360" role="img" aria-label="Enam langkah protokol; langkah 2 sampai 6 berputar setiap hari">
   <defs><marker id="cyh" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>
   <path id="cyp" class="c-rp" d="M${cx-r},${cy}A${r},${r} 0 1 1 ${cx+r},${cy}A${r},${r} 0 1 1 ${cx-r},${cy}"/>
   ${ang.map((a,k)=>`<path class="ra${k===4?' back':''}" d="${arc(a,k===4?ang[0]+360:ang[k+1])}" marker-end="url(#cyh)"/>`).join('')}
      <path class="c-in" d="M112,${cy} L${cx-r-80},${cy}" marker-end="url(#cyh)"/>
   <g class="hub"><circle cx="${cx}" cy="${cy}" r="70"/><text class="h1" x="${cx}" y="${cy-20}"></text><text class="h2" x="${cx}" y="${cy+8}"></text><text class="h3" x="${cx}" y="${cy+30}"></text></g>
   <circle class="tok" r="9"/>
   ${[[30,cy]].concat(ang.map(P)).map((p,k)=>`<g class="c-nd" data-cs="${k}" role="button" tabindex="0" aria-label="Langkah ${k+1}: ${CS6[k][0]}" style="--q:${k}"><rect x="${(p[0]-78).toFixed(0)}" y="${(p[1]-28).toFixed(0)}" width="156" height="56" rx="28"/><text class="c-n" x="${(p[0]-54).toFixed(0)}" y="${(p[1]+10).toFixed(0)}">${k+1}</text>${CS6[k][0].split(' ').reduce((l,w)=>{const t=l[l.length-1];if(t&&(t+' '+w).length<=11)l[l.length-1]=t+' '+w;else l.push(w);return l;},[]).map((t,q,a)=>`<text class="c-t" x="${(p[0]-34).toFixed(0)}" y="${(p[1]+(q-(a.length-1)/2)*17+5).toFixed(0)}">${t}</text>`).join('')}</g>`).join('')}
  </svg>
  <aside class="cd"><small class="kick"></small><b class="ct2"></b><p class="cx2"></p><div class="cl2"></div></aside>
  <div class="evs">${CEV.map((e,k)=>`<button data-ce="${k}" style="--sc:var(--s${e[3]})"><i></i><b>${e[0]}</b><span>${e[1]}</span></button>`).join('')}</div>`;
  const tok=$('.tok',el),rp=$('#cyp',el),RL=2*Math.PI*r;let u=0,lap=0,last=-2,run_=0;
  $$('.c-nd',el).forEach(g=>{const k=+g.dataset.cs,go=()=>{S.cy=S.cy===k?-1:k;poke();};g.addEventListener('click',go);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});});
  $$('.evs button',el).forEach(b=>b.onclick=()=>{halt();S.ce=+b.dataset.ce;S.cy=-1;poke();});
  /* the token makes one quick lap from step 2 to step 6 for each event, then drifts round slowly */
  const spin=dt=>{if(envOn!=='cycle')return run_=0;if(S.ce!==last){last=S.ce;if(S.ce>=0){u=0;lap=1;}}
    u+=dt*(lap?.42:.07);if(u>=1){u%=1;lap=0;}const pt=rp.getPointAtLength(u*RL);tok.setAttribute('cx',pt.x.toFixed(1));tok.setAttribute('cy',pt.y.toFixed(1));tok.style.opacity=S.ce<0?.55:1;return 1;};
  return{el,enter(){last=-2;u=0;lap=0;},sync(){
    const e=S.ce>=0?CEV[S.ce]:null,h=$('.hub',el);el.dataset.l=e?e[3]:'';el.classList.toggle('run',!!e);
    $('.h1',h).textContent=e?e[0]:'Setiap hari';$('.h2',h).textContent=e?ST[e[3]]:'naik cepat';$('.h3',h).textContent=e?(e[1]===ST[e[3]]?'status':e[1].replace(ST[e[3]]+' ','')):'turun pelan';
    $$('.c-nd',el).forEach(g=>{const k=+g.dataset.cs;g.classList.toggle('hot',!!e&&e[4].includes(k));g.classList.toggle('sel',S.cy===k);g.setAttribute('aria-pressed',S.cy===k);});
    $$('.evs button',el).forEach((b,k)=>{b.classList.toggle('on',k===S.ce);b.classList.toggle('past',S.ce>=0&&k<S.ce);});
    const s=S.cy>=0?CS6[S.cy]:null;$('.kick',el).textContent=s?`Langkah ${S.cy+1}`:e?'Bali, Okt 2026':'';
    $('.ct2',el).textContent=s?s[0]:e?`${e[0]} · ${e[1]}`:'Ketuk langkah atau tanggal';
    $('.cx2',el).textContent=s?s[1]:e?e[5]:'';
    $('.cl2',el).innerHTML=s&&s[2]?`<button class="btn alt" data-step="${s[2]}">${s[2]===13?'Indikator':'Kartu aksi'} ›</button>`:!s&&S.ce>=5?'<button class="btn alt" data-cyre>Putar lagi</button>':'';
    const rb=$('[data-cyre]',el);if(rb)rb.onclick=()=>runCycle(0);
    if(!run_&&!calm.matches){run_=1;tickOn(spin);}else if(calm.matches)spin(0);}};}

/* ---------- Room: opportunity loss (scene 27). One bill, every number with its meaning: the hours people lost in queues
   and the fuel burnt while waiting (deck slide 17, 12–17 Oct), what the crisis cost Pertamina, and what the protocol costs.
   "Terapkan protokol" shrinks the bill to the simulated case: 2.0 instead of 3.9 million queue hours (−48%). ---------- */
const OLI={clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',fuel:'<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M5 10h10M15 8l3 2v8a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
 truck:'<path d="M2 16V6h11v10M13 9h4l3 3.5V16h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',tank:'<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
 mega:'<path d="M3 10v4h3l7 4V6L6 10H3zM17 9a4 4 0 0 1 0 6M19.5 6.5a7.5 7.5 0 0 1 0 11"/>',shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${OLI[k]}</svg>`;
/* before: deck figures; after: the simulated 2.0 million hours at the same rates (deck: Rp24–43 billion) */
const OLA={lo:47,hi:82,h:'3,9 juta jam',l:'1,1 juta liter',ht:'= Rp36–72 miliar waktu yang hilang',lt:'= Rp11 miliar ikut terbakar',bb:10.9,t0:36.3,t1:72.2},
 OLB={lo:24,hi:43,h:'2,0 juta jam',l:'0,6 juta liter',ht:'turun 48% dengan protokol',lt:'turun 48% dengan protokol',bb:5.6,t0:18.6,t1:37};
/* FOMO city (illustrative, deck slide 12): 40 stations, a viral "BBM akan habis", depot stock fine.
   Service load at the city-centre stations, H0..H+6; without the protocol it peaks at 125%, with it at 90%. */
const FM={a:[75,115,125,118,105,90,75],b:[75,90,78,66,60,58,58]};
function fomoRoom(){
  const el=el_('div','env e-fm'),W=640,H=360,L=46,R=92,T=18,B=40,X=i=>L+18+i*(W-L-R-36)/6,Y=v=>T+(140-v)/100*(H-T-B),
    pts=a=>a.map((v,i)=>`${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' '),dots=(a,c)=>a.map((v,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" class="${c}"/>`).join('');
  el.innerHTML=`<p class="kick">Beban layanan SPBU pusat kota (%) · ilustrasi</p>
   <div class="fmc"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Beban layanan SPBU pusat kota, H0 sampai H+6: tanpa protokol puncak 125%, dengan protokol puncak 90%">
    ${[40,60,80,100,120,140].map(v=>`<line class="fgl" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="fax" x="${L-8}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')}
    ${FM.a.map((_,i)=>`<text class="fax" x="${X(i)}" y="${H-14}" text-anchor="middle">H${i?'+'+i:'0'}</text>`).join('')}
    <line class="fth k" x1="${L}" x2="${W-R}" y1="${Y(85)}" y2="${Y(85)}"/><text class="ftl k" x="${W-R+8}" y="${Y(85)+5}">Krisis 85%</text>
    <line class="fth d" x1="${L}" x2="${W-R}" y1="${Y(100)}" y2="${Y(100)}"/><text class="ftl d" x="${W-R+8}" y="${Y(100)+5}">Darurat 100%</text>
    <g class="fa"><polyline points="${pts(FM.a)}"/>${dots(FM.a,'pa')}<text class="fpk a" x="${X(2)}" y="${Y(125)-14}" text-anchor="middle">125%</text></g>
    <g class="fb"><polyline points="${pts(FM.b)}"/>${dots(FM.b,'pb')}<text class="fpk b" x="${X(1)}" y="${Y(90)-14}" text-anchor="middle">90%</text>
     <line class="fnl" x1="${X(1)}" x2="${X(1)}" y1="${Y(90)+8}" y2="${Y(50)}"/><text class="fnt" x="${X(1)+8}" y="${Y(50)+4}">H+1 Krisis: pesan resmi, kuota QR</text></g>
    <circle class="f0" cx="${X(0)}" cy="${Y(75)}" r="5.5"/></svg>
    <p class="fmm" aria-hidden="true"><small>Diteruskan berkali-kali</small><b>BBM AKAN HABIS. ISI PENUH SEKARANG!</b></p></div>
   <div class="fmr"><p><small></small><b></b></p><p><small></small><b></b></p></div>`;
  const T0=[['Stok depot','cukup',''],['Pemicu','pesan viral','r']],TS=[T0,[['Beban puncak','125%','r'],['Lama gangguan','±6 hari','r']],[['Beban puncak','90%',''],['Lama gangguan','±3 hari','']],[['Beban puncak','125% → 90%',''],['Lama gangguan','±6 → ±3 hari','']]];
  let at=-1;
  return{el,enter(){at=-1;},sync(){const f=S.fm||0;if(f===at)return;const was=at;at=f;el.dataset.fm=f;
    $$('.fmr p',el).forEach((p,k)=>{const t=TS[f][k];$('small',p).textContent=t[0];$('b',p).textContent=t[1];p.classList.toggle('r',!!t[2]);});
    if(f===1&&was!==3)drawIn($('.fa polyline',el));if(f===2&&was<2)drawIn($('.fb polyline',el));}};}

function riskRoom(){
  const el=el_('div','env e-ol');
  el.innerHTML=`<section class="olh"><small class="kick">Ditanggung masyarakat · 12–17 Okt</small>
    <p class="olv"><b class="olbig">Rp47–82 miliar</b><span class="ols">Hemat Rp23–40 miliar</span></p>
    <div class="olbar" aria-hidden="true"><i class="ogh"></i><i class="sb"></i><i class="st"></i><i class="sx"></i><em class="sv">hemat</em></div>
    <div class="olr"><span class="oi t">${ico('clock')}</span><p><b class="rh">3,9 juta jam</b> warga mengantre<small class="rht">= Rp36–72 miliar waktu yang hilang</small></p></div>
    <div class="olr"><span class="oi f">${ico('fuel')}</span><p><b class="rl">1,1 juta liter</b> BBM terbakar sambil menunggu<small class="rlt">= Rp11 miliar ikut terbakar</small></p></div></section>
   <section class="olp"><small class="kick">Ditanggung Pertamina</small>
    <div class="olt"><span class="oi">${ico('truck')}</span><b>+15 mobil tangki</b><small>penanganan darurat, 90 → 105</small></div>
    <div class="olt"><span class="oi">${ico('tank')}</span><b>Cadangan 11 → 15 hari</b><small>±12 ribu KL stok dibiayai terus</small></div>
    <div class="olt"><span class="oi">${ico('mega')}</span><b>Reputasi</b><small>Dirut minta maaf, kontrak distribusi diperiksa ulang</small></div></section>
   <section class="olz"><span class="oi">${ico('shield')}</span><p><b>Biaya protokol ≈ nol</b><small>Memakai data ATG dan QR yang sudah ada.</small></p></section>`;
  let shown=-1,big=[0,0],ta=0;const BG=$('.olbig',el),M=83;
  const tween=(to,ms)=>{cancelAnimationFrame(ta);const fr=big.slice(),t0=performance.now(),f=now=>{const u=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-u,3);big=[fr[0]+(to[0]-fr[0])*e,fr[1]+(to[1]-fr[1])*e];BG.textContent=`Rp${Math.round(big[0])}–${Math.round(big[1])} miliar`;if(u<1)ta=requestAnimationFrame(f);};
    if(calm.matches){big=to.slice();BG.textContent=`Rp${to[0]}–${to[1]} miliar`;}else ta=requestAnimationFrame(f);};
  return{el,enter(){shown=-1;big=[0,0];},sync(){el.classList.toggle('tight',el.classList.contains('sm')&&el.clientHeight<520);const a=S.rk?1:0;if(a===shown)return;const first=shown<0;shown=a;const D=a?OLB:OLA;el.classList.toggle('after',!!a);
    el.style.setProperty('--b',D.bb/M);el.style.setProperty('--t',D.t0/M);el.style.setProperty('--x',(D.t1-D.t0)/M);el.style.setProperty('--g',(D.bb+D.t1)/M);
    $('.rh',el).textContent=D.h;$('.rl',el).textContent=D.l;$('.rht',el).textContent=D.ht;$('.rlt',el).textContent=D.lt;tween([D.lo,D.hi],first?1100:900);}};}

@@LAB@@
const ROOM={data:()=>chartRoom(0),sim:()=>chartRoom(1),talk:talkRoom,photo:photoRoom,loop:loopRoom,time:timeRoom,panel:panelRoom,card:cardRoom,kpi:kpiRoom,city:cityRoom,qa:qaRoom,plan:planRoom,sign:signRoom,kt:ktRoom,line:lineRoom,hmw:hmwRoom,cycle:cycleRoom,risk:riskRoom,fomo:fomoRoom};
