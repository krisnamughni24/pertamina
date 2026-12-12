var pk=0;function poke(){if(!pk)pk=requestAnimationFrame(()=>{pk=0;if(typeof envSync==='function')envSync();});}
/* ---------------- Stage: every topic gets its own environment; the island is kept for the field ---------------- */
const ENV=['map','map','data','data','map','data','talk','photo','loop','time','map','sim','loop','panel','card','card','kpi','city','qa','plan','sign','map','map'];
const ANCH={2:'truck',3:'spbu',5:'spbu',6:'warga',7:'spbu',8:'spbu',9:'hq',11:'spbu',12:'spbu',13:'hq',14:'hq',15:'hq',16:'spbu',17:'spbu',18:'hq',19:'hq',20:'pemda',21:'spbu'};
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
  const T1=[[4,'Tanda pertama','BBM masuk 59%','y','b c'],[11,'Krisis','stok 0,53 hari','o','b c'],[17,'Keputusan','pembatasan berlaku','g','b c']],T2=[[4,'Waspada','SBM memimpin','y','b c'],[11,'Krisis','SAM memimpin','o','a r'],[12,'Usulan ke Pemda','≤ 24 jam','g','a l'],[14,'Pembatasan','bila Pemda setuju','g','b c'],[19,'Normal','data uji','n','b c']];
  const tr=(t,cls,lab)=>`<div class="tr ${cls}"><small>${lab}</small><div class="ln"><i class="ax"></i>${t.map((e,q)=>`<div class="te ${e[3]} ${e[4]}" style="--x:${x(e[0])};--q:${q}"><i></i><p class="lb"><b>${e[0]} Okt · ${e[1]}</b><span>${e[2]}</span></p></div>`).join('')}</div></div>`;
  el.innerHTML=`${tr(T1,'t1','Oktober 2026, yang terjadi')}<div class="gap"><div class="bk" style="--a:${x(4)};--b:${x(11)}"><b>7 hari</b> tanda ada, belum dibaca</div><div class="bk r" style="--a:${x(11)};--b:${x(17)}"><b>6 hari</b> krisis tanpa keputusan</div></div>${tr(T2,'t2','Dengan protokol, data yang sama')}
  <div class="days">${Array.from({length:22},(_,k)=>`<span style="left:${x(k+1)}">${[1,4,11,17,22].includes(k+1)?k+1:''}</span>`).join('')}</div>`;
  return{el,sync(){}};}

/* ---------- Room: the control panel of seven indicators ---------- */
const V1=[0,0,1,0,1,1,1],LAP=['Laporan harian ke SBM','SBM lapor SAM ≤ 30 menit','SAM lapor EGM Regional ≤ 30 menit','EGM lapor Pertamina Pusat ≤ 60 menit'],GRUL=['Dihitung bila dua dari tiga sepakat','Salah satu cukup, bisa sendiri menetapkan Krisis','Salah satu cukup'];
function panelRoom(){
  const el=el_('div','env e-panel');
  el.innerHTML=`<div class="grp">${[0,1,2].map(g=>`<section class="gc" data-g="${g}"><header><i class="lamp"></i><div><b>${'ABC'[g]} · ${GRP[g]}</b><small>${GRUL[g]}</small></div></header>${IND.map((n,q)=>GI[q]!==g?'':`<button class="ti${V1[q]?'':' later'}" data-q="${q}"><span class="no">${q+1}</span><span class="nm">${n[0]}</span><span class="lv"><i></i><i></i><i></i><i></i></span><span class="vl"></span>${V1[q]?'':'<em>menyusul</em>'}</button>`).join('')}</section>`).join('')}</div>
  <aside class="tower"><small>Status SPBU</small><b class="tn"></b><p class="tl"></p><button class="next24 btn alt">Maju 24 jam</button></aside><p class="why"></p>`;
  $$('.ti',el).forEach(b=>b.onclick=()=>{const q=+b.dataset.q;bump(q,(S.lv[q]+1)%4);});
  return{el,sync(){const l=S.lv,g=groups(l);
    $$('.ti',el).forEach(b=>{const q=+b.dataset.q,v=l[q];b.dataset.l=v;$$('.lv i',b).forEach((e,k)=>e.classList.toggle('on',k<=v));$('.vl',b).textContent=v?ST[v]+' '+IND[q][1+v]:'di bawah ambang';});
    $$('.gc',el).forEach((s,k)=>s.dataset.l=g[k]);
    const t=$('.tower',el);t.dataset.l=S.stage;$('.tn',t).textContent=ST[S.stage];$('.tl',t).innerHTML=`Dipimpin <b>${LEAD[S.stage]}</b><br>${LAP[S.stage]}`;$('.why',el).textContent=S.why||'';}};}

/* ---------- Room: the action card on the table ---------- */
const KC={14:{n:1,t:'Waspada',no:'4.2',ico:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',pm:'Satu kelompok mencapai Waspada',ld:'SBM',lp:'≤ 30 menit kepada SAM',when:'4 Okt, sejak status ditetapkan',full:12},
  15:{n:2,t:'Krisis',no:'4.3',ico:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',pm:'Kelompok B Krisis, atau dua kelompok Krisis',ld:'SAM',lp:'≤ 30 menit kepada EGM Regional',when:'11 Okt, sejak status ditetapkan',full:24}};
const mins=s=>/Segera/.test(s)?5:(+(s.match(/\d+/)||[0])[0])*(/jam/.test(s)?60:1);
function cardRoom(){
  const el=el_('div','env e-card');let at=-1;
  el.innerHTML=`<div class="clk"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" pathLength="100"/></svg><div><b class="ct"></b><small class="cw"></small></div></div><article class="kc"></article><div class="xtra"></div>`;
  const kc=$('.kc',el),fg=$('.fg',el),ct=$('.ct',el),cw=$('.cw',el),xt=$('.xtra',el);
  return{el,enter(i){at=i;const c=KC[i],R=CLOCKS[i];el.dataset.l=c.n;
    kc.innerHTML=`<header><svg viewBox="0 0 24 24">${c.ico}</svg><b>${c.t}</b><small>Kartu aksi ${c.no}</small></header><dl><div><dt>Pemicu</dt><dd>${c.pm}</dd></div><div><dt>Pemimpin</dt><dd><b>${c.ld}</b></dd></div><div><dt>Lapor</dt><dd>${c.lp}</dd></div></dl><ol>${R.map((r,k)=>`<li data-k="${k}"><i class="ck"></i><span class="pl">${r[0]}</span><span class="tx">${esc(r[1])}</span><span class="by">${r[2]}</span></li>`).join('')}</ol><footer>Isi sama dengan kartu saku alert dan Bagian 4 Panduan SPBU.</footer>`;
    $$('li',kc).forEach(li=>li.onclick=()=>{halt();S.step=+li.dataset.k;showClock();});cw.textContent=c.when;
    xt.innerHTML=i===15?`<div class="papan"><b>Informasi stok resmi</b><p><span>Pertalite</span><i class="y">Tersedia</i></p><p><span>Pertamax</span><i class="y">Tersedia</i></p><p><span>Solar</span><i class="y">Tersedia</i></p><p><span>Kuota</span><i>… liter per kendaraan</i></p><small>Diperbarui 11 Okt pukul 14.00</small></div><div class="surat"><small>Kepada Pemerintah Provinsi Bali</small><b>Usulan pembatasan pembelian BBM</b><p>Data stok per wilayah terlampir.</p><small>12 Oktober 2026 · SAM, EGM Regional</small></div>`:'';},
    sync(i){if(at!==i)this.enter(i);const R=CLOCKS[i],s=Math.min(S.step,R.length-1),m=mins(R[s][0]),c=KC[i];
      $$('li',kc).forEach((li,k)=>{li.classList.toggle('done',k<=s);li.classList.toggle('cur',k===s);});
      fg.style.strokeDasharray=`${Math.min(100,m/(c.full*60)*100).toFixed(1)} 100`;ct.textContent=m<60?`${m} menit`:`${m/60} jam`;
      const pi=R.findIndex(r=>/Segera/.test(r[0]));el.classList.toggle('pap',i===15&&s>=pi);el.classList.toggle('sur',i===15&&s>=R.length-1);}};}

/* ---------- Room: before and after, four numbers ---------- */
/* ---------- Room: the price of the queue, actual vs protocol (group simulation) ---------- */
// Figures are the group's model results as reported in the deck; none are computed here.
const SG={a:{k:'Simulasi 1 · Aktual',h:39,hv:'3,9 juta',cv:'Rp47–82 miliar'},b:{k:'Simulasi 2 · Dengan protokol',h:20,hv:'2,0 juta',cv:'Rp24–43 miliar',sv:'hemat Rp23–40 miliar'},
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

@@LAB@@
const ROOM={data:()=>chartRoom(0),sim:()=>chartRoom(1),talk:talkRoom,photo:photoRoom,loop:loopRoom,time:timeRoom,panel:panelRoom,card:cardRoom,kpi:kpiRoom,city:cityRoom,qa:qaRoom,plan:planRoom,sign:signRoom};
