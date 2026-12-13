/* ---------- Room: the lab. One illustrative "rawan" station, hour by hour, 4 to 20 October.
   Tanpa = what happened (24 h with tired crews from 14 Oct, restriction 17 Oct); Dengan = the protocol's cards fire on their deadlines. ---------- */
const LAB=(()=>{let SP=.55,KS=.7;let DV=2200;const D0=4,D1=20,HH=(D1-D0+1)*24,L0=8,CAP=240,PROF=(()=>{const w=[.4,.3,.3,.3,.5,1.2,3.5,6.5,7,6.5,6,6,6,5.8,5.6,6,6.5,7,6.8,6,5,3.5,2,1],s=w.reduce((a,b)=>a+b);return w.map(x=>x/s);})();
const CARDS={1:[['W1','Nyatakan Waspada','SBM',.5],['W2','Koordinasi S&D: kiriman tambahan','SBM',2],['W3','Cek SPBU siap 24 jam dan penyangga','SBM',6],['W4','Pesan resmi siap; info awal ke Pemda','SBM',12]],
 2:[['K1','Alokasi ulang kiriman ke SPBU rawan','SAM',2],['K2','Buka 24 jam dengan pool operator','SAM',6],['K3','Kuota per kendaraan via QR','SAM',6],['K5','Satu juru bicara; info stok terbuka','SAM',12],['K4','Usulan pembatasan ke Pemda','SAM',24]],
 3:[['D1','Kiriman darurat dari terminal lain','EGM',6]]};
function labRun(P,prot){
  const o={t:[],S:[],Q:[],W:[],st:[],cap:[],open:[],ev:[],cards:[],pemda:{}};
  let S=1.3*DV*L0,Q=0,def=0,w=0,st=0,below=0,served=0,lost=0,qh=0,qh6=0,emptyH=0,ext=0,boost=1,t24=-1,pool=false,info=false,quota=false,restr=-1,decide=-1,proposed=-1,lastIn=IN[2]/NIN;
  const done={};const due=[];
  const R=prot?null:{h24:(14-D0)*24,restr:(17-D0)*24+6};
  for(let h=0;h<HH;h++){const d=D0+Math.floor(h/24),hr=h%24,day=d-1;
    /* deliveries: 60% at 06.00, 40% at 15.00, scaled by Bali's daily ratio */
    if(hr===6||hr===15){let q=DV*L0*(IN[day]/NIN)*(hr===6?.6:.4)*boost;if(prot&&d>=7&&d<=10&&st>=1)q*=1+P.extra;if(ext>0){q*=1.3;ext--;}S+=q;if(hr===6)lastIn=IN[day]/NIN;o.ev.push(...(hr===6&&IN[day]/NIN<.7?[[h,`Kiriman hanya ${Math.round(IN[day]/NIN*100)}%`,'bad']]:[]));}
    const news=d>=11?P.news:0,rs=restr>=0&&h>=restr;
    const open=(t24>=0&&h>=t24)||(hr>=6&&hr<22);
    const night=hr<6||hr>=22,capH=open?CAP*(night&&!pool?.5:1):0;
    const f=1-P.eff*((info?.5:0)+(quota?.5:0));const sd0=S/(DV*L0),e=Math.max(0,Math.min(.5,(.8-sd0)/.8*SP));let A=DV*PROF[hr]*(1+.35*KS*w*f)*(rs?.78:1)/(1-e);if(!open){def+=A;A=0;}else if(def>0){const m=def*.35;A+=m;def-=m;}const v=L0*(1+.4*KS*w*f);
    Q+=A;let sv=Math.min(Q,capH,Math.max(0,Math.floor(S/v)));Q-=sv;S-=sv*v;served+=sv;
    const nx=hr<6?6-hr:hr<15?15-hr:30-hr,wait=Q<1?0:Math.min(8,(S<v?Math.min(nx,3):0)+Q/(capH||CAP)),aband=S<v?Q*.22:wait>4?Q*.15:0;Q-=aband;lost+=aband;if(S<v)emptyH++;
    qh+=Q;if(d>=12&&d<=17)qh6+=Q;
    const g=(news*.035+Math.min(1,Q/500)*.05+(S<v?.06:0))*(1-w),dn=(rs?.06:.02)*w;w=Math.min(1,Math.max(0,w+g-dn));
    /* indicators and stage (protocol only) */
    const sd=S/(DV*L0),ld=capH?A/capH:0,l4=ld>=1?3:ld>=.85?2:ld>=.7?1:0,l5=sd<.33?3:sd<.7?2:(sd<.9||lastIn<.7)?1:0,wm=wait*60,l6=wm>=60?3:wm>=30?2:wm>=10?1:0;
    let det=detect([0,0,0,l4,l5,l6,0]);
    if(prot){if(det>st){st=det;below=0;(CARDS[st]||[]).forEach(c=>due.push([h,c]));o.ev.push([h,['','Waspada','Krisis','Darurat'][st]+' dinyatakan','st'+st]);}
      else if(det<st){below++;if(below>=(st===1?48:24)){st--;below=0;o.ev.push([h,'Turun ke '+['Normal','Waspada','Krisis'][st],'st'+st]);}}else below=0;
      for(let k=due.length-1;k>=0;k--){const [h0,c]=due[k],fin=h0+Math.max(1,Math.round(c[3]*.8));if(h>=fin&&!done[c[0]]){done[c[0]]=h;o.cards.push([h0,fin,c]);due.splice(k,1);
        if(c[0]==='K2'){t24=h;pool=true;}if(c[0]==='K3')quota=true;if(c[0]==='K5')info=true;
        if(c[0]==='K4'&&proposed<0){proposed=h;decide=h+P.jeda;restr=(Math.floor(decide/24)+1)*24+6;o.pemda={usul:h,putus:decide,laku:restr};}
        }}}
    else{if(h===R.h24){t24=h;o.ev.push([h,'SPBU buka 24 jam, operator tanpa cadangan','warn']);}if(h===R.restr){restr=h;o.ev.push([h,'Pemda: ganjil-genap berlaku','ok']);}}
    if(restr===h&&prot)o.ev.push([h,'Pembatasan Pemda berlaku','ok']);
    o.t.push(h);o.S.push(sd);o.Q.push(Math.round(Q));o.W.push(wait);o.st.push(prot?st:-1);o.cap.push(capH);o.open.push(open);}
  Object.assign(o,{served:Math.round(served),lost:Math.round(lost),qh:Math.round(qh),qh6:Math.round(qh6),emptyH,maxQ:Math.max(...o.Q),maxW:Math.max(...o.W),minS:Math.min(...o.S)});
  return o;}
return{run:labRun,CARDS,DV,D0,HH};})();
const LV={news:.8,jeda:24,extra:0,eff:.5},LVD={...LV},LBV=[['news','Tekanan pemberitaan',0,1.5,.1,v=>de1(v),'Seberapa kuat berita dan media sosial mendorong orang membeli lebih awal. Bawaan 0,8.'],
 ['jeda','Jeda persetujuan Pemda',0,72,6,v=>v+' jam','Waktu dari usulan pembatasan sampai keputusan Pemda. Bawaan 24 jam.'],
 ['eff','Efek pesan resmi dan kuota',.25,.75,.05,v=>Math.round(v*100)+'%','Seberapa besar lonjakan beli turun setelah pesan resmi dan kuota QR berjalan. Asumsi kelompok 50% (uji 25–75%).'],
 ['extra','Kiriman tambahan saat Waspada',0,.2,.05,v=>'+'+Math.round(v*100)+'%','Pesanan tambahan ke S&D pada 7–10 Okt bila status Waspada. Bawaan 0.']];
const de1=v=>v.toFixed(1).replace('.',','),hm=h=>`${LAB.D0+Math.floor(h/24)} Okt ${String(h%24).padStart(2,'0')}.00`,jt=n=>Math.round(n).toLocaleString('id-ID');
const LS={mode:0,t:0,play:0,sp:1,A:null,B:null,dirty:0};
function labCalc(){LS.A=LAB.run(LV,0);LS.B=LAB.run(LV,1);LS.dirty=0;}
/* The lab drives the presentation's own island: the hero station, its queue around the block, trucks and links. */
function labState(){const R=LS.mode===0?LS.A:LS.B,t=LS.t,d=LAB.D0+Math.floor(t/24),Q=R.Q[t],sd=R.S[t],P=R.pemda||{},rT=(17-LAB.D0)*24+6,
  rs=LS.mode?P.laku!=null&&t>=P.laku:t>=rT,dec=LS.mode?P.putus!=null&&t>=P.putus:t>=rT,prop=LS.mode?P.usul!=null&&t>=P.usul:t>=rT,k5=LS.mode&&R.cards.some(c=>c[2][0]==='K5'&&t>=c[1]);
  return{truck:Math.round(IN[d-1]/500),ghost:IN[d-1]<.7*NIN,stock:sd,queue:Math.max(1,Q/15),worry:Math.min(24,Q/25),ship:d===11?0:1,bar:rs?1:0,dec:dec?1:0,data:LS.mode&&R.st[t]>0||dec?1:0,prop:prop?1:0,
    pin:sd<.33?3:sd<.7?2:sd<.9?1:0,stage:LS.mode?R.st[t]:-1,sens:LS.mode?1:0,board:k5?1:0,load:0,penjor:0,busy:0,lv:[0,0,0,0,sd<.33?3:sd<.7?2:sd<.9?1:0,0,0]};}
function labPanel(){const el=$('.labp');if(!el||el.dataset.on)return;el.dataset.on=1;labCalc();const W=640,Hc=90;
  el.innerHTML=`<div class="lp-top"><p class="lp-pill"><b class="lp-pn"></b><span class="lp-pr"></span></p><p class="lp-ck"><b></b><span></span></p>
   <p class="lp-t"><small>Stok</small><b class="lp-s"></b></p><p class="lp-t"><small>Antrean</small><b class="lp-q"></b></p><p class="lp-t"><small>Tunggu</small><b class="lp-w"></b></p><p class="lp-fl"></p></div>
  <div class="lp-body"><div class="lp-ch"><svg viewBox="0 0 ${W} ${Hc}" preserveAspectRatio="none" aria-label="Waktu tunggu per jam, 4–20 Oktober"></svg>
   <div class="lp-x">${[4,7,11,14,17,20].map(d=>`<span style="left:${((d-4)*24/LAB.HH*100).toFixed(2)}%">${d} Okt</span>`).join('')}</div><div class="lp-met"></div></div>
   <div class="lp-side"><p class="lp-h">Kartu aksi</p><div class="lp-cards"></div><p class="lp-h">Jalur ke Pemda</p><div class="lp-flow">${['Usulan','Keputusan','Berlaku'].map(n=>`<p><b>${n}</b><span></span></p>`).join('')}</div></div></div>`;
  const svg=$('svg',el),X=h=>h/LAB.HH*W,Yw=v=>Hc-5-Math.min(8,v)/8*(Hc-12),line=r=>'M'+r.W.map((v,h)=>X(h).toFixed(1)+' '+Yw(v).toFixed(1)).join('L');let key='';
  function chart(){const k=[LS.mode,LS.A.qh,LS.B.qh].join();if(k===key)return;key=k;const B=LS.B;
    svg.innerHTML=`${[2,4,6,8].map(v=>`<path d="M0 ${Yw(v)}H${W}" class="gl"/>`).join('')}${LS.mode?B.st.map((s,h)=>s>0?`<rect x="${X(h).toFixed(1)}" y="${Hc-4}" width="${(W/LAB.HH+.4).toFixed(2)}" height="4" class="sb s${s}"/>`:'').join(''):''}
     <path d="${line(LS.A)}" class="sa${LS.mode===1?' dim':''}"/>${LS.mode?`<path d="${line(B)}" class="sbl"/>`:''}<path class="ph" d="M0 0V${Hc}"/>`;}
  svg.addEventListener('pointerdown',e=>{const r=svg.getBoundingClientRect();LS.t=Math.max(0,Math.min(LAB.HH-1,Math.round((e.clientX-r.left)/r.width*LAB.HH)));LS.play=0;labUI();sync();});
  const ax=$('.lp-ax',el);
  function sync(){chart();const R=LS.mode===0?LS.A:LS.B,t=LS.t,Q=R.Q[t],sd=R.S[t],st=R.st[t],d=LAB.D0+Math.floor(t/24);
    $('.ph',svg).setAttribute('transform',`translate(${X(t).toFixed(1)} 0)`);el.dataset.st=LS.mode?st:'x';
    $('.lp-pn',el).textContent=LS.mode?['Normal','Waspada','Krisis','Darurat'][st]:'Tanpa tahap';$('.lp-pr',el).textContent=LS.mode?['Pengawas','SBM','SAM','EGM'][st]:'';
    $('.lp-ck b',el).textContent=hm(t);$('.lp-ck span',el).textContent='';
    const lv=sd<.33?3:sd<.7?2:sd<.9?1:0;$('.lp-s',el).textContent=de(sd)+' hari';$('.lp-s',el).dataset.l=lv;$('.lp-q',el).textContent=jt(Q);$('.lp-w',el).textContent=Q<1?'0':R.W[t]<1?Math.round(R.W[t]*60)+' mnt':de1(R.W[t])+' jam';
    const empty=sd*LAB.DV*8<8.5,P=R.pemda||{},rs=LS.mode?P.laku!=null&&t>=P.laku:t>=(17-LAB.D0)*24+6;
    $('.lp-fl',el).innerHTML=(!R.open[t]?'<span class="c">Tutup malam</span>':'')+(R.open[t]&&empty?'<span class="e">Stok habis</span>':'')+(rs?'<span class="r">Ganjil-genap</span>':'');
    let ch='';if(LS.mode){ch=R.cards.filter(c=>c[0]<=t).slice(-2).reverse().map(([h0,f,c])=>`<div class="lp-ac" style="--sc:var(--s${'xWKD'.indexOf(c[0][0])})"><b>${c[0]} · ${c[1]}</b><span>${c[2]} · ≤ ${c[3]<1?'30 mnt':c[3]+' jam'} · <em class="${t>=f?'ok':'run'}">${t>=f?'✓ '+hm(f):'sisa '+(f-t)+' jam'}</em></span></div>`).join('')||'<p class="lp-no">—</p>';}
    else ch=LS.A.ev.filter(e=>e[0]<=t).slice(-2).reverse().map(e=>`<div class="lp-ac lg"><b>${e[1]}</b><span>${hm(e[0])}</span></div>`).join('')||'<p class="lp-no">—</p>';
    const cd=$('.lp-cards',el);if(cd.dataset.k!==ch){cd.innerHTML=ch;cd.dataset.k=ch;}
    const L=[P.usul,P.putus,LS.mode?P.laku:(17-LAB.D0)*24+6];$$('.lp-flow p',el).forEach((p,k)=>{const h=L[k];p.classList.toggle('on',h!=null&&t>=h);$('span',p).textContent=h!=null?hm(h):LS.mode?'…':'—';});
    const M=r=>({q:r.Q.slice(0,t+1).reduce((x,y)=>x+y,0),w:Math.max(...r.W.slice(0,t+1)),e:r.S.slice(0,t+1).filter(v=>v*LAB.DV*8<8.5).length}),a=M(LS.A),b=M(LS.B),
      wt=v=>v<1?Math.round(v*60)+' mnt':de1(v)+' jam',rp=q=>q<1?'—':`Rp${jt(q*9300/1e6)}–${jt(q*18500/1e6)} jt`,
      cell=(l,va,vb)=>`<p><small>${l}</small>${LS.mode===2?`<b class="o">${va}</b><b>${vb}</b>`:`<b>${LS.mode?vb:va}</b>`}</p>`;
    $('.lp-met',el).innerHTML=cell('Jam antre',jt(a.q),jt(b.q))+cell('Tunggu maks',wt(a.w),wt(b.w))+cell('Stok habis',a.e+' jam',b.e+' jam')+cell('Nilai waktu',rp(a.q),rp(b.q));
    if(S.i===21){S.day=d;wake();}}
  LS.sync=sync;sync();}
let lbSent='';function labUI(){if(LIVE&&LIVE.role==='op'){const k=JSON.stringify([LS.mode,LS.play?1:0,LS.sp,LS.play?-1:LS.t,LV]);if(k!==lbSent){lbSent=k;liveTell({k:'lab',LS:{mode:LS.mode,t:LS.t,play:LS.play,sp:LS.sp},LV:{...LV}});}}press('#lmode button',b=>+b.dataset.lm===LS.mode);const p=$('#lplay');if(p){p.textContent=LS.play?'Jeda':LS.t>=LAB.HH-1?'Ulang ▶':'Jalan ▶';}press('#lsp button',b=>+b.dataset.s===LS.sp);
  $$('#lvar .var').forEach(v=>{const k=v.dataset.k,d=LBV.find(x=>x[0]===k);$('output',v).textContent=d[5](+$('input',v).value);v.classList.toggle('ch',+$('input',v).value!==LVD[k]);});
  const ap=$('#lapply');if(ap)ap.classList.toggle('dirty',!!LS.dirty);labNarr();}
/* Bandingkan: the comparison told in three short lines, from the two runs (it follows the assumptions) */
let lnKey='';function labNarr(){const el=$('#lcmp');if(!el)return;el.hidden=LS.mode!==2;if(LS.mode!==2||!LS.A||!LS.B)return;
  const A=LS.A,B=LS.B,k=[A.qh,B.qh,LV.jeda].join();if(k===lnKey)return;lnKey=k;
  const dy=h=>h==null?'—':`${LAB.D0+Math.floor(h/24)} Okt`,ev=(R,c)=>(R.ev.find(e=>e[2]===c)||[])[0],
    a24=ev(A,'warn'),aRs=ev(A,'ok'),bW=ev(B,'st1'),P=B.pemda||{},k2=(B.cards.find(c=>c[2][0]==='K2')||[])[1],
    eh=r=>r.S.filter(v=>v*LAB.DV*8<8.5).length,early=aRs!=null&&P.laku!=null?Math.round((aRs-P.laku)/24):0,cut=A.qh?Math.round((1-B.qh/A.qh)*100):0;
  el.innerHTML=`<p><b>Tanpa protokol</b> SPBU bertahan sendiri. Buka 24 jam baru ${dy(a24)}, tanpa operator cadangan. Ganjil-genap baru ${dy(aRs)}.</p>
   <p><b>Dengan protokol</b> Waspada menyala ${dy(bW)}. Kartu aksi menyiapkan SPBU lebih dulu${k2!=null?`, buka 24 jam dengan cadangan sejak ${dy(k2)}`:''}. Usulan ke Pemda ${dy(P.usul)}, pembatasan berlaku ${dy(P.laku)}${early>0?`, ${early} hari lebih awal`:''}.</p>
   <p class="lcr"><b>Hasilnya di SPBU ini</b> jam antre ${cut>0?'−'+cut+'%':'sama'} · tunggu maks ${de1(A.maxW)}&nbsp;→ ${de1(B.maxW)}&nbsp;jam · stok habis ${eh(A)}&nbsp;→ ${eh(B)}&nbsp;jam</p>`;}
let lbT=0,lbLast=0;function labTick(now){lbT=0;if(!LS.play||S.i!==21){LS.play=0;labUI();return;}const dt=Math.min(.1,(now-(lbLast||now))/1000);lbLast=now;
  LS.acc=(LS.acc||0)+dt*12*(LS.sp||1);if(LS.acc>=1){LS.t=Math.min(LAB.HH-1,LS.t+Math.floor(LS.acc));LS.acc%=1;LS.sync&&LS.sync();}
  if(LS.t>=LAB.HH-1){LS.play=0;labUI();return;}lbT=requestAnimationFrame(labTick);}
function labPlay(v){LS.play=v;if(v&&LS.t>=LAB.HH-1)LS.t=0;lbLast=0;labUI();if(v&&!lbT)lbT=requestAnimationFrame(labTick);}
function labMode(m){LS.mode=m;if(!LS.play&&m===2)LS.t=LAB.HH-1;labUI();LS.sync&&LS.sync();}
/* Lab controls live in the caption */
(()=>{const v=$('#lvar .vars');if(!v)return;
  v.innerHTML=LBV.map(([k,n,a,b,s,f,h])=>`<div class="var" data-k="${k}"><div class="vh"><button class="vlab" type="button" aria-expanded="false">${n}</button><output></output></div><input type="range" min="${a}" max="${b}" step="${s}" value="${LV[k]}" aria-label="${n}"><p class="hint" hidden>${h}</p></div>`).join('');
  $$('#lvar .vlab').forEach(b=>b.onclick=()=>{const p=b.closest('.var').querySelector('.hint');p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden);});
  $$('#lvar input').forEach(i=>i.oninput=()=>{LS.dirty=1;labUI();});
  $('#lapply').onclick=()=>{$$('#lvar .var').forEach(v=>LV[v.dataset.k]=+$('input',v).value);labCalc();labUI();LS.sync&&LS.sync();};
  $('#lreset').onclick=()=>{$$('#lvar .var').forEach(v=>{$('input',v).value=LVD[v.dataset.k];LV[v.dataset.k]=LVD[v.dataset.k];});labCalc();labUI();LS.sync&&LS.sync();};
  $$('#lmode button').forEach(b=>b.onclick=()=>labMode(+b.dataset.lm));
  $$('#lsp button').forEach(b=>b.onclick=()=>{LS.sp=+b.dataset.s;labUI();});
  $('#lplay').onclick=()=>labPlay(LS.play?0:1);labPanel();labUI();})();
