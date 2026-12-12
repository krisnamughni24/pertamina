var pk=0;function poke(){if(!pk)pk=requestAnimationFrame(()=>{pk=0;if(typeof envSync==='function')envSync();});}
/* ---------------- Stage: every topic gets its own environment; the island is kept for the field ---------------- */
const ENV=['map','map','data','data','map','data','talk','photo','loop','time','map','sim','loop','panel','card','card','kpi','city','qa','plan','sign','map','map','kt','line','hmw','cycle','risk'];
const ANCH={2:'truck',3:'spbu',5:'spbu',6:'warga',7:'spbu',8:'spbu',9:'hq',11:'spbu',12:'spbu',13:'hq',14:'hq',15:'hq',16:'spbu',17:'spbu',18:'hq',19:'hq',20:'pemda',21:'spbu',23:'hq',24:'spbu',25:'hq',26:'hq',27:'spbu'};
const stg=$('#stage'),pring=$('#pring'),VW=$$('.view'),EV={};let envOn='map',pz=0,pg=0,pRaf=0,pT=0,pO=[0,0],envAt=-1;
const el_=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const vb=i=>{const v=VW[i],p=v.parentElement;return[v.offsetLeft-p.offsetLeft,v.offsetTop,v.offsetWidth,v.offsetHeight];};
const sg_=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);

/* A loop that runs only while the environment on screen asks for it */
let ticking=0,tLast=0;const tickers=new Set();
function tickOn(f){tickers.add(f);if(!ticking){ticking=1;tLast=performance.now();requestAnimationFrame(tick);}}
function tick(t){const dt=Math.min(.05,(t-tLast)/1000);tLast=t;tickers.forEach(f=>{if(!f(dt,t/1000))tickers.delete(f);});if(tickers.size&&!document.hidden)requestAnimationFrame(tick);else ticking=0;}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tickers.size&&!ticking){ticking=1;tLast=performance.now();requestAnimationFrame(tick);}});

/* Portal between the field and the other rooms: a circle that opens from the place being talked about */
const eIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function pApply(){const W=stg.clientWidth,H=stg.clientHeight,[x,y]=pO,R=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+6,r=eIO(pz)*R,soft=MO!=='full';
  stg.style.visibility=pz>0?'visible':'hidden';if(pz<=0)$$('#stage>.env.on').forEach(e=>e.classList.remove('on'));stg.style.opacity=soft?pz:1;
  stg.style.clipPath=soft||pz>=1?'none':`circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
  const on=!soft&&pz>0&&pz<1;pring.style.opacity=on?Math.min(1,Math.sin(Math.PI*pz)*1.8):0;if(on){pring.style.width=pring.style.height=2*r+'px';pring.style.transform=`translate(${(x-r).toFixed(1)}px,${(y-r).toFixed(1)}px)`;}
  api.pause?.(pz>=1);}
function pTo(v){pg=v;if(MO==='off'){pz=v;pApply();return;}if(!pRaf){pT=performance.now();pRaf=requestAnimationFrame(pStep);}}
function pStep(t){pRaf=0;const dt=Math.min(.25,(t-pT)/1000),sp=pg>pz?1/1.05:1/.85;pT=t;pz=pg>pz?Math.min(pg,pz+dt*sp):Math.max(pg,pz-dt*sp);pApply();if(pz!==pg)pRaf=requestAnimationFrame(pStep);}
function origin(i){const b=vb(i),c=[b[0]+b[2]/2,b[1]+b[3]/2],p=api.project?.(ANCH[i]);if(!p)return c;return[clip(p[0],b[0]+20,b[0]+b[2]-20)||c[0],clip(p[1],b[1]+20,b[1]+b[3]-20)||c[1]];}

function envSync(){
  const i=S.i,n=ENV[i];
  if(n!==envOn){const was=envOn;envOn=n;root.dataset.env=n==='map'?'map':'room';
    if(n!=='map'&&!EV[n]){EV[n]=ROOM[n]();EV[n].el.dataset.env=n;stg.append(EV[n].el);}
    if(n!=='map')$$('#stage>.env').forEach(e=>e.classList.toggle('on',e.dataset.env===n));
    if(n==='map'){const b=vb(i);pO=[b[0]+b[2]/2,b[1]+b[3]/2];pTo(0);}else if(was==='map'){pO=origin(i);pTo(1);}}
  if(n==='map'){envAt=i;return;}
  const e=EV[n],b=vb(i);Object.assign(e.el.style,{left:b[0]+'px',top:b[1]+'px',width:b[2]+'px',height:b[3]+'px'});
  e.el.classList.toggle('inv',$$('.s')[i].classList.contains('inv'));e.el.classList.toggle('sm',b[2]<560||b[3]<380);
  if(envAt!==i){envAt=i;e.el.classList.remove('fresh');void e.el.offsetWidth;e.el.classList.add('fresh');e.enter?.(i);}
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
  const N=[['Antrean dan SPBU kosong',-90],['Khawatir, kabar beredar',0],['Isi penuh, beli lebih sering',90],['Stok SPBU',180]];
  const E=N.map((n,k)=>{const a=n[1]+22,b=N[(k+1)%4][1]+(k===3?360:0)-22;return{d:`M${f(P(a))}A${rx},${ry} 0 0 1 ${f(P(b))}`,m:P((a+b)/2),s:['+','+','−','−'][k]};});
  el.innerHTML=`<svg viewBox="0 0 720 440" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
   <defs><marker id="ahl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mkl" d="M0 0L10 5L0 10z"/></marker><marker id="aht" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path class="mkt" d="M0 0L10 5L0 10z"/></marker></defs>
   ${E.map((e,k)=>`<path class="ed" id="ed${k}" d="${e.d}" marker-end="url(#ahl)"/><text class="pol" x="${(e.m[0]+(e.m[0]-cx)*.12).toFixed(0)}" y="${(e.m[1]+(e.m[1]-cy)*.14+6).toFixed(0)}">${e.s}</text>`).join('')}
   <path class="ed tr" id="edt" d="M132,402 L132,246" marker-end="url(#aht)"/><g class="trk"><rect x="57" y="402" width="150" height="34" rx="9"/><text x="132" y="425">Kiriman truk</text></g>
   <g class="ctr"><path class="cr" d="M${cx+34},${cy} A34,34 0 1 1 ${cx},${cy-34}" marker-end="url(#ahl)"/><text class="R" x="${cx}" y="${cy+12}">R</text><text class="lab" x="${cx}" y="${cy+66}">Lingkaran antrean</text></g>
   ${N.map((n,k)=>{const p=P(n[1]),w=n[0].length*F*.56+34,h=F*2.5;return`<g class="nd n${k}" style="font-size:${F}px"><rect x="${(p[0]-w/2).toFixed(0)}" y="${(p[1]-h/2).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="${(h/2).toFixed(0)}"/><text x="${p[0].toFixed(0)}" y="${(p[1]+F*.38).toFixed(0)}">${n[0]}</text></g>`;}).join('')}
   <g class="gauge"><rect class="gb" x="20" y="92" width="34" height="96" rx="7"/><rect class="gl" x="23" width="28" rx="5"/><path class="gm" d="M14,0H60"/><text class="gt" x="37" y="80"></text><text class="gmt" x="64" y="0">10 Okt: 2.585 KL</text></g>
   <g class="iv i0"><path d="M${f(P(-45))}m-16,-16l32,32"/><rect x="500" y="22" width="200" height="38" rx="10"/><text x="600" y="47">Pesan resmi satu pintu</text></g>
   <g class="iv i1"><path d="M${f(P(45))}m-16,16l32,-32"/><rect x="490" y="392" width="226" height="38" rx="10"/><text x="603" y="417">Kuota QR, pembatasan Pemda</text></g>
   <g class="wq"><rect x="476" y="-12" width="244" height="52" rx="14"/><text class="w1" x="490" y="8">Diteruskan berkali-kali</text><text class="w2" x="490" y="29">“BBM habis, isi penuh sekarang!”</text></g>
   <g class="fl"><rect x="520" y="380" width="194" height="54" rx="14"/><text class="f1" x="617" y="403">15 → 40 liter</text><text class="f2" x="617" y="423">per pengisian · penjualan +35%</text></g>
   <g class="dots"></g></svg>
   <blockquote class="q">“Seperti menyiram air di pasir.”<small>Retail Business Support, 30 Nov 2026</small></blockquote><p class="vd2"></p>`;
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
const LAP=['Laporan harian ke SBM','SBM lapor SAM ≤ 30 menit','SAM lapor EGM Regional ≤ 30 menit','EGM lapor Pertamina Pusat ≤ 60 menit'],GRUL=['1 sinyal → Waspada','Bisa sendiri → Krisis','Menegaskan dampak'];
const gcol=g=>`<section class="gc" data-g="${g}"><header><i class="lamp"></i><div><b>${'ABC'[g]} · ${GRP[g]}</b><small>${GRUL[g]}</small></div></header>${IND.map((n,q)=>GI[q]!==g?'':`<button class="ti" data-q="${q}"><span class="no">${q+1}</span><span class="nm">${n[0]}</span><span class="lv"><i></i><i></i><i></i><i></i></span><span class="th3">${[1,2,3].map(L=>`<i data-l="${L}">${esc(n[1+L].split(' · ')[0])}</i>`).join('')}</span></button>`).join('')}</section>`;
function panelRoom(){
  const el=el_('div','env e-panel');
  el.innerHTML=`<div class="grp"><div class="ld le"><p class="lh"><b>Leading</b> sebelum antrean · bertindak lebih awal</p><div class="gcs">${gcol(0)}${gcol(1)}</div></div><div class="ld la"><p class="lh"><b>Lagging</b> saat antrean · menegaskan dampak</p><div class="gcs">${gcol(2)}</div></div></div>
  <aside class="tower"><small>Status SPBU</small><b class="tn"></b><p class="tl"></p><button class="next24 btn alt">Maju 24 jam</button></aside><p class="why"></p>`;
  $$('.ti',el).forEach(b=>b.onclick=()=>{const q=+b.dataset.q;bump(q,(S.lv[q]+1)%4);});
  return{el,sync(){const l=S.lv,g=groups(l);
    $$('.ti',el).forEach(b=>{const q=+b.dataset.q,v=l[q];b.dataset.l=v;$$('.lv i',b).forEach((e,k)=>e.classList.toggle('on',k<=v));$$('.th3 i',b).forEach(e=>e.classList.toggle('on',+e.dataset.l===v));b.setAttribute('aria-label',`${IND[q][0]}: ${v?ST[v]:'di bawah ambang'}`);});
    $$('.gc',el).forEach((s,k)=>s.dataset.l=g[k]);
    const t=$('.tower',el);t.dataset.l=S.stage;$('.tn',t).textContent=ST[S.stage];$('.tl',t).innerHTML=`Dipimpin <b>${LEAD[S.stage]}</b><br>${LAP[S.stage]}`;$('.why',el).textContent=S.why||'';}};}

/* ---------- Room: the action cards of deck slide 7, one status at a time (scene 14) ---------- */
// each line: [deadline, action, who, minutes after the status is declared (0 = preparation or trigger)]
const CK=[[['Harian','Pesan BBM menurut titik pesan ulang','Pengawas',0],['Siapkan','Personel 24 jam dan pool operator','Pengawas',0],['Siapkan','Tetapkan SPBU penyangga','SBM',0],['Siapkan','Kesepakatan awal dengan Pemda','SAM',0]],
 [['≤ 30 mnt','SBM cek laporan dan AI; nyatakan status','SBM',30],['≤ 2 jam','Pencegahan: koordinasi S&D, percepatan kapal atau RAE','SBM, S&D',120],['≤ 6 jam','Pencegahan: cek SPBU siap 24 jam dan penyangga','SBM',360],['≤ 12 jam','Pesan resmi siap; info awal ke Pemda','SAM',720]],
 [['≤ 2 jam','Alokasi ulang kiriman ke SPBU rawan','SAM, S&D',120],['≤ 6 jam','SPBU rawan buka 24 jam; arahkan ke penyangga','SAM',360],['≤ 6 jam','Kuota per kendaraan via QR','Retail',360],['≤ 24 jam','Usulan pembatasan ke Pemda','SAM, EGM',1440]],
 [['≤ 6 jam','Kiriman darurat dari terminal lain','EGM, S&D',360],['Pemicu','24 jam > 2 hari → Pertamina tambah operator','Pertamina',0],['≤ 12 jam','Satu juru bicara; info stok terbuka','EGM',720],['Harian','Pembatasan mengikuti keputusan Pemda','Pemda',1440]]];
const KC=[{t:'Normal',ld:'Pengawas SPBU',lp:'Harian',pm:'Persiapan',when:'Masa normal',full:24,ico:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'},
 {t:'Waspada',ld:'SBM',lp:'≤ 30 menit',pm:'1 sinyal',when:'4 Okt, sejak status',full:12,ico:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'},
 {t:'Krisis',ld:'SAM',lp:'≤ 30 menit',pm:'Indikator 4/5 atau 2 kelompok',when:'11 Okt, sejak status',full:24,ico:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'},
 {t:'Darurat',ld:'EGM',lp:'≤ 60 menit',pm:'Indikator 4/5 Darurat',when:'13 Okt, sejak status',full:24,ico:'<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path d="M12 8v5M12 16v.5"/>'}];
function cardRoom(){
  const el=el_('div','env e-card');let at=-1;
  el.innerHTML=`<article class="kc"></article><div class="xtra"></div>`;
  const kc=$('.kc',el),xt=$('.xtra',el);let fg=null,ct=null;
  return{el,enter(){const k=S.ks||0;at=k;const c=KC[k],R=CK[k];el.dataset.l=k;
    kc.innerHTML=`<header><svg viewBox="0 0 24 24">${c.ico}</svg><div class="kt2"><b>${c.t}</b><small>${c.when}</small></div><span class="hck"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100"/></svg><b class="ct"></b></span></header><dl><div><dt>Pemicu</dt><dd>${c.pm}</dd></div><div><dt>Pemimpin</dt><dd><b>${c.ld}</b></dd></div><div><dt>Lapor</dt><dd>${c.lp}</dd></div></dl><ol>${R.map((r,q)=>`<li data-k="${q}"><i class="ck"></i><span class="pl">${r[0]}</span><span class="tx">${esc(r[1])}</span><span class="by">${r[2]}</span></li>`).join('')}</ol><footer><b>Komunikasi:</b> kuota dan layanan 24 jam = pengaturan antrean, bukan kelangkaan.</footer>`;
    fg=$('.fg',kc);ct=$('.ct',kc);$$('li',kc).forEach(li=>li.onclick=()=>{halt();S.step=+li.dataset.k;showClock();});
    xt.innerHTML=k===2?`<div class="papan"><b>Informasi stok resmi</b><p><span>Pertalite</span><i class="y">Tersedia</i></p><p><span>Pertamax</span><i class="y">Tersedia</i></p><p><span>Kuota</span><i>… liter per kendaraan</i></p><small>Diperbarui tiap 6 jam</small></div><div class="surat"><small>Kepada Pemerintah Provinsi Bali</small><b>Usulan pembatasan pembelian BBM</b><p>Data stok per wilayah terlampir.</p><small>12 Oktober 2026 · SAM, EGM</small></div>`:'';},
    sync(){if(at!==(S.ks||0))this.enter();const k=at,R=CK[k],s=Math.min(S.step,R.length-1),m=R[s][3],c=KC[k];
      $$('li',kc).forEach((li,q)=>{li.classList.toggle('done',q<=s);li.classList.toggle('cur',q===s);});
      fg.style.strokeDasharray=`${m?Math.min(100,m/(c.full*60)*100).toFixed(1):(k===0?100:0)} 100`;ct.textContent=m?(m<60?`${m} menit`:`${m/60} jam`):R[s][0];
      el.classList.toggle('pap',k===2&&s>=2);el.classList.toggle('sur',k===2&&s>=3);}};}

/* ---------- Room: before and after, four numbers ---------- */
/* ---------- Room: the price of the queue, actual vs protocol (group simulation) ---------- */
// Figures are the group's model results as reported in the deck; none are computed here.
const SG={a:{k:'Simulasi 1 · Aktual',h:39,hv:'3,9 juta',cv:'Rp47–83 miliar'},b:{k:'Simulasi 2 · Dengan protokol',h:20,hv:'2,0 juta',cv:'Rp24–43 miliar',sv:'hemat Rp23–40 miliar'},
  s1:{k:'Uji kepekaan · lonjakan hanya turun 25%',h:25,hv:'2,5 juta',cv:'Rp30–53 miliar',sv:'jam tunggu −36%'},s2:{k:'Uji kepekaan · + pesanan 10% saat Waspada'}};
const SM=[{t:'Rata-rata tunggu di hari puncak',a:'2,0 jam',b:'1,5 jam',r:.75,d:'−24%'},{t:'Hari krisis',n:'stok < 0,70 hari atau tunggu ≥ 1 jam',a:'6 hari',b:'3 hari',r:.5,d:'−3 hari',c:'0 hari',cr:0},{t:'Hari-SPBU kosong',n:'214 SPBU × 22 hari',a:'349',b:'229',r:229/349,d:'−34%'}];
function kpiRoom(){
  const el=el_('div','env e-kpi');S.sv=S.sv||0;
  el.innerHTML=`<header><small class="kk">Model simulasi kelompok · Bali, 1–22 Okt 2026</small><b class="kh"></b></header>
  <div class="hero"><div class="hrs"><div class="tiles" aria-hidden="true">${Array.from({length:39},(_,k)=>`<i style="--k:${k}"></i>`).join('')}</div><p><b class="hv"></b><span>jam konsumen mengantre, 12–17 Okt</span></p></div>
   <div class="cost"><small>Biaya sosial</small><b class="cv"></b><span>waktu antre dan BBM terbuang, ditanggung masyarakat</span><em class="save"></em></div><p class="na"><span>Tidak dihitung pada uji ini</span></p></div>
  ${SM.map((m,q)=>`<div class="kr" style="--q:${q}"><p class="kl">${m.t}${m.n?` <small>${m.n}</small>`:''}</p><div class="kb"><i class="kbar"></i></div><p class="kv"><b class="va">${m.a}</b><b class="vb">${m.b}</b><em>${m.d}</em></p></div>`).join('')}
  <div class="sens"><small>Uji kepekaan</small><button data-s="1">Lonjakan hanya turun 25%</button><button data-s="2">+ pesanan 10% saat Waspada</button></div>`;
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
  el.innerHTML=`<article class="doc"><header><small>Lembar persetujuan</small><b>Protokol Pengendalian Krisis SPBU, versi 1</b></header><ol>${lb.map((l,k)=>`<li data-k="${k}"><span class="no">${k+1}</span><span class="tx">${esc([...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim())}</span><span class="pf"><svg viewBox="0 0 90 34"><path pathLength="200" d="M4 24c8-14 14-18 16-12s-4 14 2 12 10-16 16-14-2 14 4 12 12-10 18-8 8 6 14 2"/></svg><em>Setuju</em></span></li>`).join('')}</ol><footer><p class="pr2"></p><div class="lit">Jalur keputusan menyala. Uji coba bayangan dapat dimulai.</div></footer></article>`;
  $$('li',el).forEach(li=>li.onclick=()=>$('#k'+(+li.dataset.k+1)).click());
  return{el,sync(){const n=S.ok.filter(Boolean).length;$$('li',el).forEach((li,k)=>li.classList.toggle('on',!!S.ok[k]));el.classList.toggle('all',n===4);$('.pr2',el).textContent=n?`${n} dari 4 disetujui`:'Ketuk setiap baris untuk menyetujuinya.';}};}

/* ---------- Room: Kepner-Tregoe, starting from what did not happen (deck slide 2) ---------- */
const KT=[['Apa','BBM habis lama · pasokan normal sejak 12 Okt, hingga 154%','Pasokan tipis 4–11 Okt → antrean berlanjut saat pasokan normal',24],
 ['Di mana','Lonjakan terjadwal (Lebaran, Nataru) · ada Satgas','Gangguan mendadak di SPBU',4],
 ['Kapan','Setelah pembatasan 17 Okt','13–17 Okt · puncak 14–15',8],
 ['Sejauh apa','Semua SPBU siap','13 hari · antre 4–8 jam · SPBU tolak buka 24 jam',16]];
function ktRoom(){
  const el=el_('div','env e-kt');
  el.innerHTML=`<small class="kick">Analisis Kepner-Tregoe · dimulai dari yang tidak terjadi</small>
  <div class="ktg" role="table" aria-label="Kepner-Tregoe: IS NOT dan IS">
   <div class="kx k-h" role="row"><span role="columnheader">Dimensi</span><span role="columnheader" class="k-no">IS NOT <small>tidak terjadi, padahal bisa</small></span><span role="columnheader" class="k-is">IS <small>yang terjadi</small></span></div>
   ${KT.map((r,q)=>`<div class="kx" role="row" style="--q:${q}"><b role="rowheader">${r[0]}</b><span role="cell" class="k-no">${esc(r[1])}</span><span role="cell" class="k-is"><i class="qm" aria-hidden="true">?</i><span class="k-cv">${esc(r[2])}</span><button class="go2" data-step="${r[3]}" aria-label="Lihat buktinya">›</button></span></div>`).join('')}
  </div>
  <p class="ktq"><b>Pertanyaannya:</b> pasokan normal sejak 12 Okt. Mengapa stok tetap kosong?</p>`;
  return{el,sync(){el.classList.toggle('go',!!S.done);}};}

/* ---------- Room: one chart, four steps (scene 24). The stock line seems to point at 17 October; sales in and out show
   panic buying; the same stock in days turns yellow from 4 October; the decision timeline closes it. ---------- */
const GSC=[[],
 [[[11],'11 Okt','Sales in 49% → stok terendah','r'],[[13,14,15,16],'13–16 Okt','Sales in 111–154%, sales out +35% → stok tak pulih','y'],[[17],'17 Okt','Pembatasan: sales out turun → stok +1.022 KL','g']],
 [[[4],'4 Okt','Kiriman 59% → Waspada','y'],[[5,6,7,8,9,10],'5–10 Okt','Stok 0,85–1,05 hari, tak pernah 2 hari aman','y'],[[11],'11 Okt','Stok 0,53 hari → Krisis','r']],
 [[[4,5,6,7,8,9,10],'7 hari','Tanda ada, belum dibaca','y'],[[11,12,13,14,15,16],'6 hari','Krisis tanpa keputusan','r'],[[12,13,14,15,16,17],'5 hari','Lebih cepat ke Pemda dengan protokol','g']]];
const GSL=[['Sisa stok SPBU (KL) · rata-rata 1–10 Okt: 3.200 KL',''],['Sisa stok SPBU (KL) · rata-rata 1–10 Okt: 3.200 KL','Sales in vs sales out (KL)'],['Sisa stok, hari penjualan normal · warna = status protokol','Kiriman sampai ke SPBU, % hari normal'],['Sisa stok, hari penjualan normal · warna = status protokol','Timeline keputusan']];
function lineRoom(){
  const el=el_('div','env e-line');
  el.innerHTML=`<div class="lp1"><p class="lt"></p><svg class="sv1" role="img" aria-label="Sisa stok SPBU Bali 1–22 Oktober"></svg></div>
   <div class="lp2"><p class="lt"></p><svg class="sv2" role="img" aria-label="Panel kedua grafik Oktober"></svg></div>
   <aside class="l-as"><p class="l-st"></p><p class="l-q">Mengapa stok baru naik 17 Okt?</p><p class="l-h">Dugaan: pembatasan.</p><div class="l-cards"></div><p class="rdo" aria-live="polite"></p></aside>`;
  const s1=$('.sv1',el),s2=$('.sv2',el),rdo=$('.rdo',el),cards=$('.l-cards',el),lt=$$('.lt',el);let hov=0,sz='',hl='',gs_=-1;
  const L=46,R=12,day=(sv,e)=>{const r=sv.getBoundingClientRect(),W=+sv.dataset.w||1,x=(e.clientX-r.left)/r.width*W;return clip(Math.ceil((x-L)/((W-L-R)/22)),1,22);};
  [s1,s2].forEach(sv=>{sv.addEventListener('pointermove',e=>{const d=day(sv,e);if(d!==hov){hov=d;poke();}});sv.addEventListener('pointerleave',()=>{hov=0;poke();});});
  const ax=(W,H,T,B,mx,ticks,fmt=nf)=>{const pw=W-L-R,ph=H-T-B,X=d=>L+(d-.5)/22*pw,Y=v=>T+ph*(1-v/mx),cw=pw/22,every=cw<16?[1,4,8,11,13,17,22]:null;
    return{pw,ph,X,Y,cw,T,B,g:ticks.map(v=>`<line class="l-gl" x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="yl" x="${L-6}" y="${(Y(v)+4).toFixed(1)}">${fmt(v)}</text>`).join('')+Array.from({length:22},(_,k)=>(!every||every.includes(k+1))?`<text class="xl" data-d="${k+1}" x="${X(k+1).toFixed(1)}" y="${H-6}">${k+1}</text>`:'').join('')};};
  const f1=v=>v.toFixed(1),dl=v=>v.toFixed(1).replace('.',',');
  function build(){
    const W1=Math.max(240,s1.clientWidth),H1=Math.max(120,s1.clientHeight),W2=Math.max(240,s2.clientWidth),H2=Math.max(110,s2.clientHeight);
    s1.setAttribute('viewBox',`0 0 ${W1} ${H1}`);s1.dataset.w=W1;s2.setAttribute('viewBox',`0 0 ${W2} ${H2}`);s2.dataset.w=W2;
    /* top: stock in KL as a line (steps 1-2), the same stock in days as status bars (steps 3-4) */
    const a=ax(W1,H1,16,22,6000,[0,2000,4000,6000]),p=STOCK.map((v,k)=>`${f1(a.X(k+1))},${f1(a.Y(v))}`);
    const gLine=`<g class="gL"><rect class="l-band" x="${f1(a.X(4)-a.cw/2)}" y="${a.T}" width="${f1(a.cw*14)}" height="${f1(a.ph)}"/><text class="bt" x="${f1(a.X(4)-a.cw/2+8)}" y="${a.T+14}">Di bawah rata-rata: 4–17 Okt</text>${a.g}
      <line class="avg" x1="${L}" x2="${W1-R}" y1="${f1(a.Y(3200))}" y2="${f1(a.Y(3200))}"/>
      <g class="m17"><line x1="${f1(a.X(17))}" x2="${f1(a.X(17))}" y1="${a.T}" y2="${f1(a.T+a.ph)}"/><circle class="pu" cx="${f1(a.X(17))}" cy="${f1(a.Y(STOCK[16]))}" r="9"/><text x="${f1(a.X(17)-6)}" y="${a.T+30}">17 Okt · pembatasan</text></g>
      <path class="ln" pathLength="100" d="M${p.join('L')}"/>${STOCK.map((v,k)=>`<circle class="dt" data-d="${k+1}" cx="${f1(a.X(k+1))}" cy="${f1(a.Y(v))}" r="3.6"/>`).join('')}</g>`;
    const b=ax(W1,H1,16,22,2.1,[0,.5,1,1.5,2],dl),bw=Math.max(3,b.cw*.62),th=[[.9,'Waspada 0,90','t1'],[.7,'Krisis 0,70','t2'],[.33,'Darurat 0,33','t3']];
    const gDays=`<g class="gD">${b.g}${STOCK.map((v,k)=>{const s=v/NOUT,h=b.Y(0)-b.Y(Math.min(s,2.1));return`<rect class="sb2" data-d="${k+1}" data-l="${stageDay(k+1)}" style="--k:${k}" x="${f1(b.X(k+1)-bw/2)}" y="${f1(b.Y(Math.min(s,2.1)))}" width="${f1(bw)}" height="${f1(h)}" rx="3"/>`;}).join('')}
      ${th.map(t=>`<line class="thl ${t[2]}" x1="${L}" x2="${W1-R}" y1="${f1(b.Y(t[0]))}" y2="${f1(b.Y(t[0]))}"/><text class="tht ${t[2]}" x="${W1-R-4}" y="${f1(b.Y(t[0])-4)}">${t[1]}</text>`).join('')}
      <g class="an4"><text x="${f1(b.X(4))}" y="${f1(b.Y(STOCK[3]/NOUT)-8)}">kiriman 59%</text></g><g class="an11"><text x="${f1(b.X(11))}" y="${f1(b.Y(STOCK[10]/NOUT)-8)}">0,53 hari</text></g></g>`;
    s1.innerHTML=`${gLine}${gDays}<line class="l-cur" y1="${a.T}" y2="${f1(a.T+a.ph)}"/>`;
    /* bottom: sales in and out (step 2), deliveries in % of normal (step 3), the decision timeline (step 4) */
    const c=ax(W2,H2,32,22,5000,[0,2500,5000]),cw=Math.max(2,c.cw*.36),ch=v=>Math.max(0,c.Y(0)-c.Y(v));
    const bd=(d0,d1,cls,t,up)=>`<rect class="l-bd ${cls}" x="${f1(c.X(d0)-c.cw/2)}" y="${c.T-(up?30:16)}" width="${f1(c.cw*(d1-d0+1))}" height="${f1(c.ph+(up?30:16))}"/><text class="bdt ${cls}" x="${f1(c.X((d0+d1)/2))}" y="${c.T-(up?17:3)}">${t}</text>`;
    const gSales=`<g class="gS">${bd(13,16,'y','Panic buying',1)}${bd(17,19,'g','Pembatasan',0)}${c.g}${IN.map((v,k)=>`<g class="dy" data-d="${k+1}" style="--k:${k}"><rect class="bi" x="${f1(c.X(k+1)-cw-.5)}" y="${f1(c.Y(v))}" width="${f1(cw)}" height="${f1(ch(v))}"/><rect class="bo" x="${f1(c.X(k+1)+.5)}" y="${f1(c.Y(OUT[k]))}" width="${f1(cw)}" height="${f1(ch(OUT[k]))}"/></g>`).join('')}</g>`;
    const k2=ax(W2,H2,14,22,1.6,[0,.7,1,1.5],v=>Math.round(v*100)+'%'),kw=Math.max(3,k2.cw*.62);
    const gKir=`<g class="gK">${k2.g}<line class="thl t1" x1="${L}" x2="${W2-R}" y1="${f1(k2.Y(.7))}" y2="${f1(k2.Y(.7))}"/><text class="tht t1" x="${W2-R-4}" y="${f1(k2.Y(.7)-4)}">ambang 70%</text>
      ${IN.map((v,k)=>{const r=v/NIN;return`<rect class="kir${r<.7?' lo':''}" data-d="${k+1}" style="--k:${k}" x="${f1(k2.X(k+1)-kw/2)}" y="${f1(k2.Y(Math.min(r,1.6)))}" width="${f1(kw)}" height="${f1(k2.Y(0)-k2.Y(Math.min(r,1.6)))}" rx="3"/>`;}).join('')}
      <text class="kpc" x="${f1(k2.X(4))}" y="${f1(k2.Y(IN[3]/NIN)-6)}">59%</text><text class="kpc" x="${f1(k2.X(11))}" y="${f1(k2.Y(IN[10]/NIN)-6)}">49%</text></g>`;
    const t=ax(W2,H2,10,22,1,[]),ya=Math.round(t.T+H2*.14),yb=Math.round(t.T+H2*.58),ev=(x,y,cls,tt,ss,pos)=>{const X=t.X(x),ty=pos==='a'?y-26:y+20,anc=pos==='r'?'end':pos==='l'?'start':'middle',dx=pos==='r'?8:pos==='l'?-8:0;
      return`<g class="tev ${cls}" style="--q:${x}"><circle cx="${f1(X)}" cy="${y}" r="7"/><text class="tb" x="${f1(X+dx)}" y="${pos==='r'||pos==='l'?y-24:ty}" text-anchor="${anc}">${tt}</text><text class="ts" x="${f1(X+dx)}" y="${(pos==='r'||pos==='l'?y-24:ty)+13}" text-anchor="${anc}">${ss}</text></g>`;};
    const br=(d0,d1,y,cls,txt)=>`<g class="tbr ${cls}"><path d="M${f1(t.X(d0))},${y-6}V${y}H${f1(t.X(d1))}V${y-6}"/><text x="${f1((t.X(d0)+t.X(d1))/2)}" y="${y+15}">${txt}</text></g>`;
    const gTime=`<g class="gT"><text class="tl0" x="${L}" y="${ya-30}">Yang terjadi</text><line class="tax" x1="${L}" x2="${W2-R}" y1="${ya}" y2="${ya}"/>
      ${ev(4,ya,'y','4 Okt · tanda','kiriman 59%','b')}${ev(11,ya,'o','11 Okt · Krisis','stok 0,53 hari','b')}${ev(17,ya,'g','17 Okt · keputusan','pembatasan','b')}
      ${br(4,11,ya+40,'r','7 hari tanda')}${br(11,17,ya+40,'r','6 hari tanpa keputusan')}
      <text class="tl0 p" x="${L}" y="${yb-30}">Dengan protokol</text><line class="tax" x1="${L}" x2="${W2-R}" y1="${yb}" y2="${yb}"/>
      ${ev(4,yb,'y','4 Okt · Waspada','SBM','b')}${ev(11,yb,'o','11 Krisis','SAM','r')}${ev(12,yb,'g','12 Okt · usulan Pemda','≤ 24 jam','b')}${ev(13,yb,'d','13 Darurat','EGM','l')}${ev(19,yb,'n','19 Okt · Normal','turun bertahap','b')}
      ${br(12,17,yb+40,'g','5 hari lebih cepat ke Pemda')}${Array.from({length:22},(_,k)=>[1,4,11,12,17,19,22].includes(k+1)?`<text class="xl" data-d="${k+1}" x="${f1(t.X(k+1))}" y="${H2-6}">${k+1}</text>`:'').join('')}</g>`;
    s2.innerHTML=gSales+gKir+gTime;el._X=a.X;}
  return{el,enter(){hov=0;gs_=-1;},sync(){
    const k=[s1.clientWidth,s1.clientHeight,s2.clientWidth,s2.clientHeight].join();if(k!==sz){sz=k;build();hl='';}
    const g=S.gs||0;if(g!==gs_){gs_=g;el.dataset.gs=g;lt[0].textContent=GSL[g][0];lt[1].textContent=GSL[g][1];
      $('.l-st',el).textContent=`${g+1}/4`;cards.innerHTML=GSC[g].map((c,q)=>`<button class="lcd ${c[3]}" data-lk="${q}" style="--q:${q}"><b><i></i>${c[1]}</b><span>${c[2]}</span></button>`).join('');
      $$('.lcd',cards).forEach(b=>b.onclick=()=>{const q=+b.dataset.lk;S.lk=S.lk===q?-1:q;poke();});hl='';}
    const shown=g===2?Math.max(3,Math.min(22,S.day)):22;$$('.sb2,.kir',el).forEach(r=>r.classList.toggle('fut',+r.dataset.d>shown));
    const sel=S.lk>=0&&GSC[g][S.lk]?GSC[g][S.lk][0]:hov?[hov]:[],h=[sel.join(),S.lk,g,shown].join('|');if(h===hl)return;hl=h;
    el.classList.toggle('hl',sel.length>0);$$('[data-d]',el).forEach(e=>e.classList.toggle('sel',sel.includes(+e.dataset.d)));
    $$('.lcd',el).forEach((c,q)=>c.setAttribute('aria-pressed',S.lk===q));
    const cur=$('.l-cur',s1);if(sel.length===1&&el._X){cur.setAttribute('x1',el._X(sel[0]));cur.setAttribute('x2',el._X(sel[0]));cur.style.opacity=1;}else cur.style.opacity=0;
    const d=sel[0];rdo.innerHTML=!d?'Arahkan ke grafik: angka harian.':g<2?`<b>${sel.length>1?sel[0]+'–'+sel.at(-1):d} Okt</b> stok ${nf(STOCK[d-1])} KL · in ${nf(IN[d-1])} · out ${nf(OUT[d-1])}`:`<b>${sel.length>1?sel[0]+'–'+sel.at(-1):d} Okt</b> stok ${de(STOCK[d-1]/NOUT)} hari · kiriman ${pct(IN[d-1],NIN)}% · ${ST[stageDay(d)]}`;}};}

/* ---------- Room: How Might We, from what Bali showed to what answers it (deck slide 4) ---------- */
const HPB=[['4 Okt: kiriman 59%, tak ada yang bergerak',24,0],['4–10 Okt: stok 0,85–1,05 hari, tanpa status',24,0],['SPBU tolak buka 24 jam',23,1],['Pembatasan baru 17 Okt',24,1]],
 HQS=['Baca tanda lonjakan dan stok menipis lebih awal, sebagai pemicu tindakan?','Siapkan tenaga, layanan, pasokan, dan koordinasi sebelum lonjakan?'],
 HAS=[['7 indikator · 4 status','Naik cepat, turun pelan',13],['Kartu aksi berbatas waktu','Siapa, apa, paling lambat kapan',14]];
function hmwRoom(){
  const el=el_('div','env e-hmw');let sz='';
  el.innerHTML=`<svg class="wires" aria-hidden="true"></svg>
   <div class="hk h0"><small class="kick">Yang terlihat</small>${HPB.map((p,k)=>`<button class="hp" data-step="${p[1]}" data-g="${p[2]}" style="--q:${k}"><span>${esc(p[0])}</span><i>›</i></button>`).join('')}</div>
   <div class="hk h1"><small class="kick">How might we</small>${HQS.map((q,k)=>`<button class="hq" data-hm="${k}" data-g="${k}" style="--q:${k}"><b>How might we ${k+1}</b><span>${esc(q)}</span></button>`).join('')}</div>
   <div class="hk h2"><small class="kick">Dijawab oleh</small>${HAS.map((a,k)=>`<button class="ha" data-step="${a[2]}" data-g="${k}" style="--q:${k}"><b>${a[0]}</b><span>${a[1]}</span><em>Lihat di Strategy ›</em></button>`).join('')}</div>`;
  $$('.hq',el).forEach(b=>b.onclick=()=>{const k=+b.dataset.hm;S.hm=S.hm===k?-1:k;poke();});
  const wires=$('.wires',el);
  function wire(){const rr=el.getBoundingClientRect(),sc=rr.width/el.offsetWidth||1,loc=e=>{const r=e.getBoundingClientRect();return{l:(r.left-rr.left)/sc,r:(r.right-rr.left)/sc,y:(r.top+r.height/2-rr.top)/sc};};
    const P=$$('.hp',el).map(loc),Q=$$('.hq',el).map(loc),A=$$('.ha',el).map(loc),c=(a,b,g)=>{const m=(a.r+b.l)/2;return`<path class="hw" data-g="${g}" pathLength="100" d="M${a.r.toFixed(1)},${a.y.toFixed(1)} C${m.toFixed(1)},${a.y.toFixed(1)} ${m.toFixed(1)},${b.y.toFixed(1)} ${b.l.toFixed(1)},${b.y.toFixed(1)}"/>`;};
    wires.setAttribute('viewBox',`0 0 ${el.offsetWidth} ${el.offsetHeight}`);
    wires.innerHTML=HPB.map((p,k)=>c(P[k],Q[p[2]],p[2])).join('')+HQS.map((q,k)=>c(Q[k],A[k],k)).join('');}
  return{el,enter(){sz='';},sync(){const k=[el.offsetWidth,el.offsetHeight,el.classList.contains('sm')].join();if(k!==sz){sz=k;requestAnimationFrame(wire);}
    el.dataset.hm=S.hm>=0?S.hm:'';$$('[data-g]',el).forEach(e=>e.classList.toggle('on',S.hm>=0&&+e.dataset.g===S.hm));$$('.hq',el).forEach((b,q)=>b.setAttribute('aria-pressed',S.hm===q));}};}

/* ---------- Room: six steps, steps 2 to 6 repeated every day (deck slide 5) ---------- */
const CS6=[['Data masuk','ATG, transaksi QR/EDC, laporan SPBU, AI percakapan publik',0],['Baca 7 indikator','Dibandingkan dengan ambang Waspada, Krisis, Darurat',13],['SBM verifikasi','Cek lapangan dan data ≤ 30 menit',0],['Tetapkan status','Per SPBU; wilayah naik bila ≥ 5% SPBU Krisis',0],['Jalankan kartu aksi','Tindakan berbatas waktu; lapor ke atasan',14],['Komunikasi dan turun','Info satu pintu; turun 1 tahap setelah 24 jam aman',0]];
const CEV=[['4 Okt','Waspada','BBM masuk 59%',1,[0,1,2,3],'Kiriman 59% < ambang 70% → SBM verifikasi → Waspada'],
 ['4–10 Okt','Waspada ditahan','Stok 0,85–1,05 hari',1,[1,5],'Dibaca ulang tiap hari. Stok belum aman → tetap Waspada'],
 ['11 Okt','Krisis','Stok 0,53 hari',2,[1,3,4],'Stok < 0,70 hari → Krisis · kartu aksi jalan, dipimpin SAM'],
 ['12 Okt','Usulan ke Pemda','≤ 24 jam setelah Krisis',2,[4,5],'Usulan pembatasan sampai di Pemda ≤ 24 jam'],
 ['13 Okt','Darurat','Antrean meluas',3,[1,3,4],'Antrean meluas → Darurat, dipimpin EGM'],
 ['19 Okt','Normal','Turun bertahap',0,[5],'Turun 1 tahap per 24 jam aman → Normal']];
function cycleRoom(){
  const el=el_('div','env e-cycle'),cx=362,cy=214,r=150,ang=[180,252,324,36,108],P=a=>[cx+r*Math.cos(a*Math.PI/180),cy+r*Math.sin(a*Math.PI/180)],f=p=>p.map(v=>v.toFixed(1)).join(',');
  const arc=(a,b)=>{const p=P(a+15),q=P(b-15);return`M${f(p)}A${r},${r} 0 0 1 ${f(q)}`;};
  el.innerHTML=`<svg class="ring" viewBox="-58 36 626 360" role="img" aria-label="Enam langkah protokol; langkah 2 sampai 6 berputar setiap hari">
   <defs><marker id="cyh" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>
   <path id="cyp" class="c-rp" d="M${cx-r},${cy}A${r},${r} 0 1 1 ${cx+r},${cy}A${r},${r} 0 1 1 ${cx-r},${cy}"/>
   ${ang.map((a,k)=>`<path class="ra${k===4?' back':''}" d="${arc(a,k===4?ang[0]+360:ang[k+1])}" marker-end="url(#cyh)"/>`).join('')}
   <text class="rl" x="${(cx+(r+30)*Math.cos(144*Math.PI/180)).toFixed(0)}" y="${(cy+(r+30)*Math.sin(144*Math.PI/180)).toFixed(0)}">diulang setiap hari</text>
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
    const s=S.cy>=0?CS6[S.cy]:null;$('.kick',el).textContent=s?`Langkah ${S.cy+1}`:e?'Contoh Bali, Oktober 2026':'Cara kerjanya';
    $('.ct2',el).textContent=s?s[0]:e?`${e[0]} · ${e[1]}`:'Langkah 1: data masuk. Langkah 2–6: berputar tiap hari.';
    $('.cx2',el).textContent=s?s[1]:e?e[5]:'Naik secepat sinyal muncul. Turun 1 tahap per 24 jam aman.';
    $('.cl2',el).innerHTML=s&&s[2]?`<button class="btn alt" data-step="${s[2]}">${s[2]===13?'Lihat 7 indikator':'Lihat kartu aksi'} ›</button>`:!s&&S.ce>=5?'<button class="btn alt" data-cyre>Putar lagi</button>':'';
    const rb=$('[data-cyre]',el);if(rb)rb.onclick=()=>runCycle(0);
    if(!run_&&!calm.matches){run_=1;tickOn(spin);}else if(calm.matches)spin(0);}};}

/* ---------- Room: opportunity loss and risk (deck slide 8) ---------- */
const RSK=[['Pasokan ke SPBU terlambat',20,9],['Panic buying',20,9],['Informasi stok simpang siur',16,6],['Pembatasan terlambat',15,8],['Operator lelah, SPBU menolak 24 jam',12,4]];
const rkL=v=>v>=15?3:v>=10?2:v>=5?1:0,HRS=3.9e6,BBM=HRS*.28*1e4/1e9,wage=u=>9300+(18500-9300)*(u-50)/50,mrd=v=>Math.round(v).toLocaleString('id-ID');
function riskRoom(){
  const el=el_('div','env e-risk');
  el.innerHTML=`<section class="rc"><small class="kick">Biaya sosial · 12–17 Okt 2026</small><p class="big"><b class="cvt"></b><span class="cvs"></span></p>
    <div class="uv" role="group" aria-label="Nilai waktu, persen UMP Bali"><span>Nilai waktu, % UMP</span>${[[0,'50–100'],[50,'50'],[75,'75'],[100,'100']].map(u=>`<button data-uv="${u[0]}">${u[1]}</button>`).join('')}</div>
    <div class="stack" aria-hidden="true"><i class="s-w"></i><i class="s-x"></i><i class="s-b"></i></div>
    <dl class="cmp"><div><dt><i class="dw"></i>Waktu hilang mengantre</dt><dd class="r-fw"></dd></div><div><dt><i class="db"></i>BBM terbuang saat antre</dt><dd>3,9 juta jam × 0,28 L/jam × Rp10.000 = <b>Rp11 M</b></dd></div></dl></section>
   <section class="rr"><header><small class="kick">Risiko utama SPBU · skor 1–25</small><div class="r-tg" role="group" aria-label="Sebelum atau sesudah protokol"><button data-rk="0">Sebelum</button><button data-rk="1">Sesudah protokol</button></div></header>
    ${RSK.map((x,q)=>`<div class="rw" style="--q:${q}"><span class="rn">${x[0]}</span><span class="rt"><i class="ghost" style="--w:${x[1]/25}"></i><i class="r-bar"></i></span><b class="rv2"></b></div>`).join('')}</section>
   <section class="rp2"><small class="kick">Biaya bagi Pertamina</small><ul><li><b>Darurat:</b> +15 mobil tangki, kapal, lembur</li><li><b>Cadangan:</b> 11 → 15 hari, ±12 ribu KL</li><li><b>Reputasi:</b> maaf Dirut; kontrak distribusi diperiksa</li></ul></section>
   <section class="rz"><b>Biaya protokol ≈ nol.</b> Data ATG dan QR sudah ada. Jam operasi tambahan: SPBU, sesuai kontrak.</section>`;
  $$('[data-uv]',el).forEach(b=>b.onclick=()=>{S.uv=+b.dataset.uv;poke();});
  $$('[data-rk]',el).forEach(b=>b.onclick=()=>{S.rk=+b.dataset.rk;poke();});
  return{el,sync(){const u=S.uv||0,lo=HRS*wage(50)/1e9,hi=HRS*wage(100)/1e9,w=u?HRS*wage(u)/1e9:0,M=90;
    $('.cvt',el).textContent=u?`Rp${mrd(w+BBM)} miliar`:`Rp${mrd(lo+BBM)}–${mrd(hi+BBM)} miliar`;
    $('.cvs',el).textContent=u?`nilai waktu ${u}% UMP Bali, Rp${nf(Math.round(wage(u)/100)*100)} per jam`:'ditanggung masyarakat';
    $('.r-fw',el).innerHTML=u?`3,9 juta jam × Rp${nf(Math.round(wage(u)/100)*100)} = <b>Rp${mrd(w)} M</b>`:`3,9 juta jam × Rp9.300–18.500 = <b>Rp${mrd(lo)}–${mrd(hi)} M</b>`;
    const st=$('.stack',el);st.style.setProperty('--b',BBM/M);st.style.setProperty('--w',(u?w:lo)/M);st.style.setProperty('--x',u?0:(hi-lo)/M);
    $$('[data-uv]',el).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.uv===u));
    const a=!!S.rk;el.classList.toggle('after',a);$$('[data-rk]',el).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rk===(a?1:0)));
    $$('.rw',el).forEach((r,q)=>{const v=a?RSK[q][2]:RSK[q][1];r.style.setProperty('--v',v/25);r.dataset.l=rkL(v);$('.rv2',r).innerHTML=a?`${v}<small>dari ${RSK[q][1]}</small>`:`${v}`;});}};}

@@LAB@@
const ROOM={data:()=>chartRoom(0),sim:()=>chartRoom(1),talk:talkRoom,photo:photoRoom,loop:loopRoom,time:timeRoom,panel:panelRoom,card:cardRoom,kpi:kpiRoom,city:cityRoom,qa:qaRoom,plan:planRoom,sign:signRoom,kt:ktRoom,line:lineRoom,hmw:hmwRoom,cycle:cycleRoom,risk:riskRoom};
