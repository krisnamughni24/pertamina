{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,nf=n=>n.toLocaleString('id-ID');
/* Motion: 'full' flies the camera; 'soft' (the device asks for less motion) keeps the objects moving but cuts between views; 'off' stops everything */
const osCalm=matchMedia('(prefers-reduced-motion:reduce)');
let MO=(()=>{try{return localStorage.getItem('protokol-gerak')}catch(e){}})()||(osCalm.matches?'soft':'full');
const calm={get matches(){return MO==='off'}},lively=()=>MO==='full';root.dataset.motion=MO;
const isDark=()=>false;
/* Data: daily Bali series (KL), stages and FOMO values from the proposal */
const STOCK=[4355,4113,3820,3061,2701,2679,3174,2686,2821,2585,1613,1756,2032,1654,1881,2040,2757,3631,4613,5734,5656,5631];
const IN=[3217,3128,3281,1785,2808,2725,3647,2838,3752,2853,1471,2992,3991,3321,3889,4631,4545,4521,3990,3842,2641,2807];
const OUT=[3024,3240,3134,2970,2736,2841,3056,3237,2925,3102,2796,2106,3398,3418,3368,4074,3523,3121,2497,2487,2493,2535];
const NIN=3003,NOUT=3027;
const DAY=[1,1,1,1,1,1,1,2,2,3,3,3,3,2,1,0,0,0,0];
const FOMO=[[75,115,125,118,105,90,75],[75,90,78,66,60,58,58]];
const ST=['Normal','Waspada','Krisis','Darurat'],LEAD=['Pengawas SPBU','SBM','SAM','EGM Regional'];
const SF=['#fff','#0b2d5b','#fff','#fff'];
const CARD=[['Pantau harian','Pesan BBM dari titik pesan ulang','Pool operator, kesepakatan Pemda'],['Lapor SAM ≤ 30 menit','≤ 2 jam: koordinasi S&D atau RAE','≤ 12 jam: pesan resmi siap'],['Lapor EGM ≤ 30 menit','≤ 2 jam: alokasi ulang; ≤ 6 jam: kuota QR (Retail)','≤ 24 jam: usulan ke Pemda'],['Lapor Pusat ≤ 60 menit','≤ 6 jam: kiriman darurat','≤ 12 jam: satu juru bicara']];
const GRP=['Perilaku permintaan','Pasokan dan kapasitas layanan','Dampak layanan dan wilayah'],GI=[0,0,0,1,1,2,2];
const IND=[['Volume per transaksi','QR MyPertamina, EDC','+10%','+25%','+50%'],['Frekuensi beli per kendaraan','QR MyPertamina','1,2×','1,5×','2×'],['Laporan SPBU + cek AI percakapan publik','Laporan SPBU, pantauan AI','2× · 1 kec.','5× · > 1 kec.','10× · kab/kota'],['Beban layanan SPBU','Penjualan ÷ kapasitas per jam','70%','85%','100%'],['Ketahanan stok SPBU + sinyal pasokan','ATG, penerimaan BBM, S&D','< 0,90 hari · masuk < 70%','< 0,70 hari','< 0,33 hari'],['Waktu tunggu konsumen','Hitungan pengawas','10 menit','30 menit','60 menit'],['SPBU kosong atau tutup di wilayah','ATG stok nol, laporan SPBU','≥ 5%','≥ 15%','≥ 30%']];

const GRPX=0;
const KPI=[{v:'≤ 60',u:'menit',t:'waktu tunggu',w:'4–8 jam',a:8,s:4,b:1,q:'jam',la:'4–8 jam',lb:'≤ 60 menit'},{v:'≤ 7',u:'hari',t:'lama krisis',w:'13 hari',a:13,s:13,b:7,q:'hari',la:'13 hari',lb:'≤ 7 hari'},{v:'≤ 24',u:'jam',t:'usulan ke Pemda',w:'tidak tercatat',a:6,s:6,b:1,q:'hari',la:'±6 hari',lb:'≤ 24 jam'},{v:'≤ +16',u:'%',t:'penjualan puncak',w:'+35%',a:35,s:35,b:16,q:'1%',la:'+35%',lb:'≤ +16%'}];
const FTXT=[['Malam hari. Belum ada tanda bahaya.','H+1 siang: tanda bahaya baru terbaca.','RAE baru diminta.','Antrean belum turun ke bawah kapasitas.','Usulan baru sampai ke Pemda.','Beban mulai turun.','Kembali ke titik awal setelah sekitar 6 hari.'],['19.00 Waspada: percakapan "BBM habis" 5 kali normal. 22.00: RAE diminta dari depot terdekat.','Krisis: beban 88% di 6 SPBU pusat kota. Kuota QR, usulan ke Pemda, lalu RAE tiba sore hari.','Beban turun di bawah ambang Krisis.','Waspada: beban di bawah 70%.','Normal: transaksi kembali biasa.','Normal, pantauan harian.','Normal, pantauan harian.']],FST=[1,2,2,1,0,0,0];
const MON=[['Bulan 1','Pengesahan dan data'],['Bulan 2','Telaah dan simulasi meja'],['Bulan 3–5','Uji coba bayangan Bali, 3 bulan'],['Bulan 6','Revisi ambang'],['Setelahnya','Perluasan ke wilayah rawan']];
const ACTS=[['Sistem',2],['Problem',5],['Strategy',3],['Simulasi 1',1],['Opportunity loss',1],['Simulasi 2',1],['Keputusan',2]];
const N=29,LINK=[['Kapal',4],['Data Oktober',24],['Antrean',8]];
/* Scenes shown, in the order of the outline. A scene's id is its place in the markup; the order on screen comes from KEEP
   (CSS order on each section), so scenes added later (ids 23+) can sit anywhere. Scenes not in KEEP are hidden. */
const KEEP=[0,1,23,4,24,8,25,26,13,14,21,27,28,20,22],POS={};KEEP.forEach((k,p)=>POS[k]=p);const NV=KEEP.length;
document.querySelectorAll('.deck>.s').forEach((s,k)=>{s.classList.toggle('skip',!(k in POS));s.style.order=k in POS?POS[k]:99;});
const snap=i=>KEEP.reduce((b,k)=>Math.abs(k-i)<Math.abs(b-i)?k:b,KEEP[0]),step=(i,d)=>KEEP[Math.max(0,Math.min(NV-1,POS[snap(i)]+d))];
/* Speaker script: [seconds, text] */
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const S={sh:0,tq:0,fm:0,i:0,kpi:1,day:10,lv:[0,0,0,0,2,0,0],stage:2,d4:12,h:0,mode:0,focus:-1,ok:[0,0,0,0],opt:2,dd:17,step:0,mon:2,sheet:0,prot:1,last:-1,qa:0,safe:0,done:0,sel:null,L:null,br:'',bs:0};
const bukti=i=>i===7;
let wake=()=>poke();const api={home(){},card(){},fly(){},sun(){}};

/* Stage rule (deck slide 6): naik cepat, turun pelan. One signal is enough for Waspada; Krisis and Darurat need group B
   (indicator 4 or 5) or two groups; a group's level is its highest indicator. Step down one stage after 24 safe hours. */
function groups(l){return[Math.max(l[0],l[1],l[2]),Math.max(l[3],l[4]),Math.max(l[5],l[6])];}
function detect(l){
  const g=groups(l),k=g[1]>=2||g.filter(v=>v>=2).length>1;
  if(g[1]>=3||(g[1]>=2&&(g[0]>=3||g[2]>=3)))return 3;
  return k?2:Math.max(...g)>0?1:0;
}

/* Decision-date illustration: sales pattern after 17 Oct moved to the chosen date */
function path(d){const p=STOCK.map((v,i)=>v);let s=STOCK[d-2];for(let k=d;k<=22;k++){const i=k-1,res=STOCK[i]-(STOCK[i-1]+IN[i]-OUT[i]);s+=IN[i]+res-Math.min(OUT[i],OUT[Math.min(21,16+k-d)]);p[i]=s;}return p;}
const TH=[.9,.7,.33],back=p=>{for(let k=12;k<=22;k++)if(p[k-1]/NOUT>=TH[0])return k;};
/* Indicator 5 with the hold rule: Waspada is lifted only after two days in a row at 0.90 or more */
const lv5=(p,inn=IN)=>{const o=[];p.forEach((v,i)=>{const s=v/NOUT;let q=s<TH[2]?3:s<TH[1]?2:s<TH[0]||inn[i]<.7*NIN?1:0;if(!q&&i&&o[i-1]&&!(p[i-1]/NOUT>=TH[0]&&p[i-2]/NOUT>=TH[0]))q=1;o.push(q);});return o;};
const stageDay=d=>d<4?0:DAY[d-4];

/* What-if model for October. It starts from the real daily series: with the levers as they really were it returns the data unchanged.
   w = worry carried to the next day; g = how far the day is in crisis (1) or back to routine (0). */
const LV0={ship:1,extra:0,quota:0,msg:0,rumor:0,R:17},AL=.55,LOW=600,clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function simRun(L,base){
  const A={S:[],O:[],I:[],W:[]};let s=0,w=0,g=1,h=1,f=1;
  for(let k=1;k<=22;k++){const i=k-1,res=i?STOCK[i]-(STOCK[i-1]+IN[i]-OUT[i]):0;let q=IN[i],o=OUT[i];
    if(k<11){q+=k>=7&&k<=10?.1*L.extra*NIN:0;s=i?s+q+res-o:STOCK[0];}
    else{
      if(k<=L.R){g=k<12?1:clip(w/.2);h=clip((.9-s/NOUT)/.2);}
      if(k===L.R)f=base?w/base.W[i-1]:1;
      q=L.ship>k-11?IN[10]:k===11?NIN:NOUT+(IN[i]-NOUT)*g+Math.max(0,NOUT*1.1-s)*.2*(1-g);
      const wb=base?base.W[i-1]:w,wd=k>=L.R?wb*f:w,dm=v=>NOUT*(1+AL*v*(k>11?1-.25*L.quota-.25*L.msg:1));
      if(k>11){o=dm(wd)+(OUT[i]-NOUT*(1+AL*wb))*h*g;if(k>=L.R)o=NOUT+(Math.min(o,OUT[Math.min(21,16+k-L.R)])-NOUT)*g;}
      o=Math.min(o,Math.max(0,s+q+res*g-LOW));s+=q+res*g-o;
      w=k>=L.R?w*.5:Math.min(1,w*.95+(Math.max(0,(.7-s/NOUT)/.7)*.9+(L.rumor&&k===11?.3:0))*1);}
    A.I.push(q);A.O.push(o);A.S.push(s);A.W.push(w);}
  return A;}
const SIM0=simRun(LV0),sim=L=>simRun(L,SIM0);
/* Levers of the what-if scene: [name, values, first day to replay] */
const LEV={ship:['Kapal',['tepat waktu','telat 1 hari','telat 2 hari'],10],rumor:['Kabar "BBM habis"',['tidak ada','viral 11 Okt'],10],extra:['Pesanan tambahan saat Waspada',['tidak ada','+10%, 7–10 Okt','+20%, 7–10 Okt'],6],quota:['Kuota QR',['tidak ada','sejak 12 Okt, lonjakan −25%'],11],msg:['Pesan resmi',['tidak ada','sejak 12 Okt, lonjakan −25%'],11],R:['Pembatasan Pemda',['17 Okt','16 Okt','15 Okt','14 Okt','13 Okt'],12]};
const levI=k=>k==='R'?17-S.L.R:S.L[k],levT=k=>LEV[k][1][levI(k)];
/* Story events: the presenter or the audience sets each one off */
const ACT={2:'Jalankan 4 Oktober',3:'Putar seminggu',4:'Sandarkan kapal',5:'Buka SPBU hari itu',6:'Lanjut ke 12 Oktober',7:'Biarkan orang mengisi penuh',8:'Coba tambah truk',9:'Ulang dengan protokol',10:'Berlakukan pembatasan',23:'Lihat kenyataannya',24:'Gali lebih dalam',25:'Rumuskan pertanyaan',26:'Putar contoh Bali',27:'Terapkan protokol'};
/* titles: one span per word for the entrance; a bold keyword (<b>) stays one unit */
const wsplit=h=>{let i=0;const o=[],e=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');[...h.childNodes].forEach(n=>{if(n.nodeType===3)n.textContent.split(/( +)/).forEach(t=>{if(!t)return;o.push(/^ +$/.test(t)?' ':`<span class="w" style="--i:${i++}">${e(t)}</span>`);});else o.push(`<span class="w" style="--i:${i++}">${n.outerHTML}</span>`);});h.innerHTML=o.join('').trim();};
$$('.cap h1,.cap h2').forEach(wsplit);
/* Standar Grand Design: page header on every scene (? to the appendix slide that explains it, act, page) */
const bk=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
/* which appendix slide explains each scene (Data Oktober follows its step); shared by "?" and Lampiran */
const QS={28:12,0:2,1:6,23:5,4:3,24:[3,3,3,3,13,12],8:4,25:7,26:8,13:9,14:11,21:14,16:14,27:17,20:20,22:20};
const qsl=i=>{const v=QS[i];return (Array.isArray(v)?v[S.gs||0]:v)||2;};
{let k=0;const sec=$$('.s');ACTS.forEach(([nm,n],a)=>{for(let j=0;j<n;j++,k++){const i=KEEP[k],c=i&&sec[i]&&sec[i].querySelector('.cap');if(!c)continue;
  const d=document.createElement('div');d.className='gdh';d.innerHTML=`<button class="qb" type="button" aria-label="Penjelasan di lampiran">?</button><span class="gdhl"><b>${String(a+1).padStart(2,'0')}</b>${nm}</span><span class="gdpn">${String(k+1).padStart(2,'0')}</span>`;c.prepend(d);}});}
$$('.qb').forEach(b=>b.onclick=()=>sheet(qsl(S.i)));
function qset(){const n=qsl(S.i);let t='';try{t=SVT[n-1]||'';}catch(e){}$$('.qb').forEach(b=>{b.title=`Lampiran ${n}${t?': '+t:''}`;b.setAttribute('aria-label',`Penjelasan di lampiran, slide ${n}${t?': '+t:''}`);});}
$$('.cap').forEach(c=>[...c.children].forEach((e,i)=>e.style.setProperty('--d',i)));$$('.late').forEach(c=>[...c.children].forEach((e,i)=>e.style.setProperty('--d',i)));
/* Static lists */
$('#kpis').innerHTML=KPI.map(k=>`<div class="kpi"><p class="num">${k.v}<small>${k.u}</small></p><span>${k.t}</span><span class="was">Bali: ${k.w}</span></div>`).join('');
$('#leg').innerHTML=ST.map((n,i)=>`<span style="--sc:var(--s${i})"><i></i>${n}</span>`).join('');
$('#strip').innerHTML=DAY.map((v,i)=>`<button data-d="${i+4}" style="--sc:var(--s${v})" aria-label="${i+4} Oktober: ${ST[v]}">${i+4}</button>`).join('');
$('#cards').innerHTML=ST.map((n,i)=>`<div class="card" style="--sc:var(--s${i});--sf:${SF[i]}"><h3>${n} <span>· ${LEAD[i]}</span></h3>${CARD[i].map(t=>`<p>${esc(t)}</p>`).join('')}</div>`).join('');
$('#ind').innerHTML=`<thead><tr><th scope="col">Indikator dan sumber data</th>${[1,2,3].map(i=>`<th scope="col" style="background:var(--s${i});color:${SF[i]}">${ST[i]}</th>`).join('')}</tr></thead><tbody>`+IND.map((r,i)=>(GI[i]!==GI[i-1]?`<tr class="g"><td colspan="4"><b>${'ABC'[GI[i]]}</b>${GRP[GI[i]]}</td></tr>`:'')+`<tr><td><div class="nm"><i>${i+1}</i><b>${r[0]}</b><small>${esc(r[1])}</small></div></td>${[1,2,3].map(L=>`<td><button data-i="${i}" data-l="${L}" style="--sc:var(--s${L});--sf:${SF[L]}" aria-label="${r[0]}, ${ST[L]}: ${esc(r[1+L])}">${esc(r[1+L])}</button></td>`).join('')}</tr>`).join('')+'</tbody>';

$('#mon').innerHTML=MON.map((m,i)=>`<button data-mon="${i}">${m[0]}</button>`).join('');
$$('.chain').forEach(c=>{const at=+c.dataset.at;c.innerHTML=LINK.map((l,i)=>`<button data-step="${l[1]}" class="${i===at?'on':i<at?'past':''}">${l[0]}</button>`).join('');});
{let k=0;$('#acts').innerHTML=ACTS.map(a=>`<div style="--n:${Math.max(a[1]+.6,a[0].length/5.5)}"><i>${Array.from({length:a[1]},()=>`<button data-step="${KEEP[k]}" aria-label="Adegan ${++k}"></button>`).join('')}</i><span>${a[0]}</span></div>`).join('');}

/* Views of the state */
const press=(sel,f)=>$$(sel).forEach(b=>b.setAttribute('aria-pressed',!!f(b)));
const pct=(v,n)=>Math.round(v/n*100);
let dayWas=0;
function showDay(){
  if(S.day!==dayWas){if(dayWas)api.sun();dayWas=S.day;}
  const i=S.day-1,o=pct(OUT[i],NOUT)-100;
  $('#r1').textContent=nf(IN[i]);$('#r1p').textContent=pct(IN[i],NIN)+'% normal, '+S.day+' Okt';
  $('#r2').textContent=nf(OUT[i]);$('#r2p').textContent=(o>0?'+':o<0?'−':'')+Math.abs(o)+'% dari normal';
  $('#r3').textContent=nf(STOCK[i]);if(S.i===7)$('#w4').textContent=(S.done?S.day:13)+' Oktober';if(S.sel)api.card();draw1();wake();
}
function showProt(){press('#prot button',b=>+b.dataset.v===S.prot);wake();}
const list=a=>a.length>1?a.slice(0,-1).join(', ')+' dan '+a.at(-1):a[0];
function showStage(){
  const l=S.lv,d=detect(l),g=groups(l),mx=Math.max(...l),nm=a=>list(a.map(i=>'ABC'[i]));
  let why;
  if(d<S.stage)why=S.stage===1?(S.safe?'Hari pertama aman. Waspada dicabut setelah stok ≥ 0,90 hari dua hari berturut-turut.':'Sinyal sudah reda, tetapi Waspada ditahan sampai aman dua hari berturut-turut.'):`Sinyal sudah turun ke tingkat ${ST[d]}. Tahap turun satu tingkat setiap 24 jam.`;
  else if(!d)why='Semua indikator di bawah ambang.';
  else if(d===1)why=mx>1?`Indikator ${list(l.map((v,i)=>v>1?i+1:0).filter(Boolean))} melewati ambang ${ST[mx]}, tetapi belum cukup untuk Krisis: perlu indikator 4 atau 5, atau dua kelompok.`:'Satu sinyal sudah cukup untuk Waspada.';
  else if(d===3&&g[1]<3)why=`Syarat Krisis terpenuhi dan kelompok ${nm([0,2].filter(i=>g[i]>=3))} sudah Darurat.`;
  else{const s=[3,4].filter(i=>l[i]>=d).map(i=>i+1);why=s.length?`Indikator ${list(s)} mencapai ambang ${ST[d]}.`:`Kelompok ${nm([0,1,2].filter(i=>g[i]>=2))} mencapai ambang Krisis.`;}
  S.why=why;
  $$('.now').forEach(n=>{n.style.setProperty('--sc',`var(--s${S.stage})`);n.style.setProperty('--sf',SF[S.stage]);});
  $$('.nowt').forEach(e=>e.textContent=ST[S.stage]+' · '+LEAD[S.stage]);$$('.nowr').forEach(e=>e.textContent=why);$$('.next24').forEach(e=>e.hidden=d>=S.stage);
  press('.pre button',b=>b.dataset.p===l.join()&&d===S.stage);press('#ind button',b=>l[b.dataset.i]===+b.dataset.l);
  $$('#cards .card').forEach((c,i)=>c.classList.toggle('on',i===S.stage));wake();
}
function setLv(){const d=detect(S.lv);if(d>=S.stage)S.stage=d;S.safe=0;showStage();}
function show4(){
  $('#hh').value=S.h;$('#hho').textContent=S.h?'H+'+S.h:'H0';press('[data-m]',b=>+b.dataset.m===S.mode);$('#ftx').textContent=FTXT[S.mode][S.h];
  press('#strip button',b=>+b.dataset.d===S.d4);draw2();wake();
}
const de=v=>v.toFixed(2).replace('.',',');
S.L={...LV0};S.sim=sim(S.L);
$('#lev').innerHTML=Object.entries(LEV).map(([k,l])=>`<button data-lev="${k}"><span>${l[0]}</span><b></b><i>${l[1].map(()=>'<u></u>').join('')}</i></button>`).join('');
const sum=A=>{const c=A.S.slice(10,20).map(v=>v/NOUT);return[Math.min(...c),c.filter(v=>v<.7).length,Math.round(Math.max(...A.O.slice(10,20))/NOUT*100-100)];},same=()=>Object.keys(LV0).every(k=>S.L[k]===LV0[k]);
function showSim(){S.sim=sim(S.L);const a=sum(S.sim),z=sum(SIM0),pp=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+'%',eq=same();
  $$('#lev button').forEach(b=>{const k=b.dataset.lev,n=levI(k);b.querySelector('b').textContent=levT(k);b.classList.toggle('ch',S.L[k]!==LV0[k]);b.querySelectorAll('u').forEach((u,q)=>u.className=q===n?'on':'');});
  $('#res').innerHTML=[['stok terendah',de(a[0])+' hari',de(z[0])],['stok di bawah 0,70 hari',a[1]+' hari',z[1]+' hari'],['puncak penjualan',pp(a[2]),pp(z[2])]].map(([t,v,w],q)=>`<p class="${a[q]===z[q]?'':(q?a[q]<z[q]:a[q]>z[q])?'good':'bad'}"><b>${v}</b><span>${t}</span><small>nyata ${w}</small></p>`).join('');
  $('#vd').textContent=eq?'Inilah kejadian nyatanya. Ubah salah satu pilihan.':a[1]===0?'Stok tidak pernah jatuh ke bawah 0,70 hari.':a[1]<z[1]?`Masa kritis ${z[1]-a[1]} hari lebih pendek.`:a[1]>z[1]||a[0]<z[0]-.005?'Lebih buruk daripada kejadian nyata.':'Lama masa kritisnya sama dengan kejadian nyata.';
  $('#rst').disabled=eq;tlKey='';wake();}
function replay(from){S.day=calm.matches?17:from;showDay();if(!calm.matches)play(620,()=>{S.day++;showDay();return S.day<20;});}
function pull(k){const n=LEV[k][1].length,i=(levI(k)+1)%n;S.L[k]=k==='R'?17-i:i;showSim();replay(k==='R'?Math.min(S.L.R,13)-1:LEV[k][2]);}
let tlKey='';
/* Disturb the system by hand (scene 2) */
const BR={k:['Kapal terlambat sandar','pengiriman truk berkurang','stok SPBU menipis','warga khawatir','antrean memanjang'],t:['Pengiriman truk terhambat','stok SPBU menipis','warga khawatir','antrean memanjang'],w:['Isu kelangkaan BBM beredar','warga khawatir','antrean memanjang','stok menipis meski pengiriman normal']};
/* the chain text is rebuilt only when the disruption changes; the looping highlight just toggles classes,
   so screen readers hear the chain once and the colours can fade */
let brK=null;
function showBr(){press('#br [data-br]',b=>!!S.br&&b.dataset.br===S.br);const el=$('#brt');
  if(brK!==S.br){brK=S.br;el.innerHTML=S.br?BR[S.br].map(t=>`<span>${esc(t)}</span>`).join(''):'';}
  const k=S.bt??S.bs;[...el.children].forEach((e,i)=>e.classList.toggle('on',i<=k));wake();}
/* Cover → "Satu pulau, satu sistem": while the camera pulls back, the October case lights up point by point, then calms down */
/* from the symptom the camera starts on to the cause it pulls back to */
const MTG=[['spbu','Stok hanya 0,53 hari',0,-40],['spbu','Antrean 4–8 jam',0,28],['warga','Kabar "BBM habis" menyebar',0,-34],['truck','Pengiriman hanya 49%',0,-30],['ship','Kapal terlambat sandar · 11 Okt',0,-34],['pemda','Pembatasan baru berlaku 17 Okt',0,-30]];
let mtOn=0,mtT=0;S.mt=-1;
function montage(on){mtOn=on&&lively()?1:0;S.mt=mtOn?0:-1;mtT=performance.now();const el=$('#mtg');el.innerHTML=mtOn?MTG.map((x,i)=>`<span data-k="${i}"><i></i>${esc(x[1])}</span>`).join(''):'';el.hidden=!mtOn;document.body.classList.toggle('mtg',!!mtOn);if(mtOn)requestAnimationFrame(mtTick);wake();}
function mtTick(){if(!mtOn)return;const t=(performance.now()-mtT)/1000,el=$('#mtg');
  /* one disruption every 0.65 s from 0.9 s; all visible until 6.1 s; the island calms from 6.4 s */
  const k=t<6.4?Math.max(0,Math.min(MTG.length,Math.floor((t-.9)/.65)+1)):-1;if(k!==S.mt){S.mt=k;wake();}
  $$('span',el).forEach((sp,i)=>{const x=MTG[i],p=api.project&&api.project(x[0]);const on=k>i&&t<6.1;sp.classList.toggle('on',on);if(p){const w=sp.offsetWidth/2+8,h=sp.offsetHeight/2+6,X=Math.max(w,Math.min(el.clientWidth-w,p[0]+x[2])),Y=Math.max(h,Math.min(el.clientHeight-h,p[1]+x[3]));sp.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`;}});
  if(t>7){mtOn=0;S.mt=-1;el.hidden=true;el.innerHTML='';document.body.classList.remove('mtg');wake();return;}requestAnimationFrame(mtTick);}
/* 3x the old pace (was 1250 ms per link). The island plays the chain once and stays there;
   the highlight in the text keeps looping, holding the full chain briefly before it starts again */
function runBr(k){if(k)montage(0);halt();S.br=k;S.bs=0;S.bt=0;showBr();if(!k)return;const n=BR[k].length-1;
  if(calm.matches){S.bs=S.bt=n;showBr();return;}
  let t=0;play(420,()=>{t++;if(S.bs<n)S.bs++;S.bt=Math.min(t%(n+4),n);showBr();return true;});}
function showOpt(){press('#opt button',b=>+b.dataset.o===S.opt);wake();}
function showClock(){press('#ksx button',b=>+b.dataset.ks===(S.ks||0));$$('.clock button').forEach(b=>{const i=+b.dataset.c;b.classList.toggle('on',i===S.step);b.classList.toggle('past',i<S.step);});wake();}
function showMon(){$('#mond').textContent=MON[S.mon][0]+': '+MON[S.mon][1].toLowerCase().replace('bali','Bali');press('#mon button',b=>+b.dataset.mon===S.mon);wake();}
function show5(){press('#stk button',b=>+b.dataset.f===S.focus);wake();}
function show6(){const n=S.ok.filter(Boolean).length;$('#okt').textContent='';wake();}

@@CHARTS@@
const ro=new ResizeObserver(()=>{draw1();draw2();});ro.observe($('#c1'));ro.observe($('#c2'));

/* Timers for scenes that play by themselves */
let tm=0;const halt=()=>{clearInterval(tm);tm=0;};
const play=(ms,f)=>{halt();tm=setInterval(()=>{if(!f())halt();},ms);};
const run=(from,to,ms)=>{S.day=calm.matches?to:from;showDay();if(!calm.matches&&from<to)play(ms,()=>{S.day++;showDay();return S.day<to;});};
const DO={2:()=>run(4,4),3:()=>run(5,10,900),4:()=>{halt();S.sh=2;api.fly();},5:()=>run(4,11,750),6:()=>run(12,12),7:()=>run(13,16,1500),8:()=>{S.tq=0;tqShow();},9:()=>{},10:()=>run(17,20,1500),23:()=>ktRest(),24:()=>{},26:()=>runCycle(0),27:()=>{S.rk=1;}};
const waiting=()=>!!ACT[S.i]&&(S.i===24?(S.gs||0)<5:S.i===25?(S.hw||0)<2:S.i===23?!(S.kt&&S.kt.length===4&&S.kt.every(Boolean)):!S.done);
function showAct(){$$('.s').forEach((e,k)=>e.classList.toggle('wait',k===S.i&&waiting()));$('#nextb').classList.toggle('run',waiting());$('#nextb').setAttribute('aria-label',waiting()?ACT[S.i]:'Adegan berikutnya');}
/* Numbers run up to their value when they appear */
const cnts=new Map();
function count(el){const s=el.dataset.v||(el.dataset.v=el.textContent);cancelAnimationFrame(cnts.get(el));if(calm.matches){el.textContent=s;return;}
  const p=s.split(/(\d[\d.]*(?:,\d+)?)/),t0=performance.now(),f=n=>{const q=Math.min(1,(n-t0)/1100),e=1-Math.pow(1-q,3);el.textContent=q===1?s:p.map((x,i)=>{if(i%2===0)return x;const d=(x.split(',')[1]||'').length;return(parseFloat(x.replace(/\./g,'').replace(',','.'))*e).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});}).join('');if(q<1)cnts.set(el,requestAnimationFrame(f));};f(t0);}
const counts=()=>{if(!waiting())$$('.fact b,.flows b',$$('.s')[S.i]).forEach(count);};
function doAct(){if(!waiting())return;liveTell({k:'act',i:S.i});if(S.i===24){gsGo((S.gs||0)+1);return;}if(S.i===25){hwGo((S.hw||0)+1);return;}S.done=1;showAct();counts();DO[S.i]();wake();}
/* Chart scene (24): [when, headline, line, numbers] per step, and the button that opens the next step */
/* October in one chart, six short steps; the speaker tells the rest */
/* chronological: the month is revealed up to 14 Okt, then 16 Okt, then 22 Okt; steps 5-6 look back */
const GSX=[['Stok SPBU Bali · 1–14 Oktober','Stok turun **dua minggu**.','',[]],
 ['Sales in dan sales out','Pasokan **pulih** sejak 12 Oktober.','Stok tetap rendah.',[]],
 ['13–16 Oktober','**Panic buying**.','',[]],
 ['17 Oktober','Pembatasan **baru berlaku**.','Setelah panic buying. Stok kembali naik.',[]],
 ['4–10 Oktober','Tanda **sudah ada**.','Kiriman 59% dan 49%. Tujuh hari tindakan belum berdampak.',[]],
 ['11–17 Oktober','Minggu **keputusan**.','Akar masalah: keputusan tanpa pemicu terukur.',[]]],
 GSB=['Munculkan sales','Tandai panic buying','Lihat pembatasan','Lihat tandanya','Minggu keputusan'];
function gsShow(){const g=S.gs||0,x=GSX[g];$('#gsw').textContent=x[0];$('#gsh').innerHTML=bk(x[1]);$('#gsp').textContent=x[2];$('#gsp').hidden=!x[2];
  const f=$('#gsf');f.className='flows'+(x[3].length>2?' f3':'');f.innerHTML=x[3].map(n=>`<p><b>${n[0]}</b><span>${n[1]}</span></p>`).join('');f.hidden=!x[3].length;$$('b',f).forEach(count);
  const b=$('#gsb');b.textContent=GSB[g]||'';b.hidden=g>=5;press('#gsx button',e=>+e.dataset.gs===g);qset();}
/* scene 25: what is seen, then the two questions, then the answers */
const HWB=['Rumuskan pertanyaan','Lihat jawaban'];
function hwShow(){const g=S.hw||0,b=$('#hwb');if(!b)return;b.textContent=HWB[g]||'';b.hidden=g>=2;press('#hwx button',e=>+e.dataset.hw===g);}
function hwGo(g){g=Math.max(0,Math.min(2,g));S.hw=g;S.hm=-1;S.done=g>=2?1:0;halt();hwShow();showAct();poke();wake();}
function gsGo(g){g=Math.max(0,Math.min(5,g));S.gs=g;S.lk=-1;S.done=g>=5?1:0;halt();S.day=16;gsShow();showAct();wake();}
/* scenes whose steps are buttons rather than one action: n steps, the current one, and how to show step k.
   Steps are taken by clicking the scene's own controls, so live followers see the same clicks. */
const BRF=['','k','t','w'],tapq=s=>{const b=$(s);b&&b.click();};
const FLOW={
 1:{n:4,at:()=>Math.max(0,BRF.indexOf(S.br||'')),to:k=>tapq(`#br [data-br="${BRF[k]||S.br}"]`)},
 13:{n:5,at:()=>$$('.pre button').findIndex(b=>b.getAttribute('aria-pressed')==='true'),to:k=>{const b=$$('.pre button')[k];b&&b.click();}},
 8:{n:4,at:()=>S.tq||0,to:k=>tapq(`#tqx [data-tq="${k}"]`)},
 28:{n:4,at:()=>S.fm||0,to:k=>tapq(`#fmx [data-fm="${k||S.fm}"]`)},
 14:{n:4,at:()=>S.ks||0,to:k=>tapq(`#ksx [data-ks="${k}"]`)},
 16:{n:4,at:()=>!S.prot?0:1+(S.sv||0),to:k=>k<2?tapq(`#prot [data-v="${k}"]`):tapq(`#stage .e-kpi [data-s="${k-1}"]`)},
 20:{n:5,at:()=>{let a=0;while(a<4&&S.ok[a])a++;return a;},to:k=>$$('#dec input').forEach((c,i)=>{if(c.checked!==(i<k))c.click();})},
 21:{n:4,at:()=>LS.mode===2?3:LS.mode===1?2:LS.play||LS.t>0?1:0,to:k=>{if(k===3){LS.play=0;labMode(2);return;}labMode(k?k-1:0);LS.t=0;if(k)labPlay(1);else{LS.play=0;labUI();LS.sync&&LS.sync();}}}};
/* one-action scenes: ← after the action puts the scene back as it was before it */
const acted=()=>S.i===23?(S.kt||[]).some(Boolean):!waiting();
function undoAct(){liveTell({k:'undo',i:S.i});halt();const cb=cameBack;cameBack=false;S.done=0;ENTER[S.i]?.();cameBack=cb;showDay();show4();showAct();wake();}
/* Kepner-Tregoe: each → turns one card (the first still closed), each ← turns the last open one back */
const ktCard=q=>$(`#stage .e-kt .ktc[data-q="${q}"]`);
const next=()=>{if(S.i===23&&waiting()){const c=ktCard(Math.max(0,(S.kt||[]).findIndex(v=>!v)));if(c){c.click();return;}}if(waiting())return doAct();const f=FLOW[S.i],a=f&&f.at();if(f&&a<f.n-1){f.to(a+1);return;}go(step(S.i,1));};
/* Back inside the October chart steps back one layer first (through its step button, so live viewers follow) */
/* scene 8: more trucks on top of 12–16 Oct, absorbed as the real extra was */
function fmShow(){press('#fmx button',b=>+b.dataset.fm===(S.fm||0));poke();wake();}
function tqShow(){const q=S.tq||0,x=TQ[q],kept=Math.round(x*KEPT);press('#tqx button',b=>+b.dataset.tq===q);const r=$('#tqr');if(r)r.innerHTML=x?`<b>+${nf(x)} KL</b> kiriman → stok 16 Okt naik ±${nf(kept)} KL. <b>Antrean tetap.</b>`:`Aktual: kiriman ekstra <b>${nf(Math.round(XTRA))} KL</b>, stok hanya naik <b>${nf(STOCK[15]-STOCK[10])} KL</b>.`;poke();wake();}
const stepBack=()=>{if(S.i===24&&(S.gs||0)>0){$(`#gsx [data-gs="${S.gs-1}"]`).click();return;}if(S.i===25&&(S.hw||0)>0){$(`#hwx [data-hw="${S.hw-1}"]`).click();return;}if(S.i===23&&(S.kt||[]).some(Boolean)){const c=ktCard((S.kt||[]).lastIndexOf(1));if(c){c.click();return;}}const f=FLOW[S.i],a=f&&f.at();if(f&&a>0){f.to(a-1);return;}if(ACT[S.i]&&S.i!==24&&S.i!==25&&acted()){undoAct();return;}go(step(S.i,-1));};
const ENTER={0:()=>S.day=3,1:()=>{S.day=3;runBr(cameBack?'w':'');},2:()=>S.day=3,3:()=>S.day=4,4:()=>{S.day=11;if(cameBack){S.sh=2;S.done=1;api.shipIn&&api.shipIn();return;}S.sh=0;api.shipSea&&api.shipSea();if(!lively()){S.sh=1;return;}let n=0;play(250,()=>{if(api.flying&&api.flying())return true;if(++n<5)return true;S.sh=1;api.fly();wake();return false;});},5:()=>S.day=3,6:()=>S.day=11,7:()=>S.day=12,8:()=>{S.day=12;S.tq=cameBack?3:0;S.done=cameBack?1:0;tqShow();},9:()=>S.day=16,10:()=>S.day=16,
 11:()=>{S.L={...LV0};showSim();S.day=16;},12:()=>{S.day=16;},13:()=>{S.day=11;const b=cameBack&&$$('.pre button')[4];S.lv=b?b.dataset.p.split(',').map(Number):[0,0,0,0,0,0,0];S.stage=b?detect(S.lv):0;S.safe=0;showStage();},14:()=>{S.day=4;S.ks=cameBack?3:0;runClock();},15:()=>{S.day=11;runClock();},16:()=>{S.day=16;S.prot=cameBack?1:0;S.sv=cameBack?2:0;showProt();},17:()=>{S.day=3;S.h=0;S.mode=0;runH();},
 18:()=>S.day=11,19:()=>{S.day=3;S.mon=2;showMon();},20:()=>{S.day=3;S.last=-1;const on=cameBack?1:0;S.ok=[on,on,on,on];$$('#dec input').forEach(c=>c.checked=!!on);show6();},21:()=>{LS.play=0;if(cameBack)labMode(2);else{LS.t=0;labMode(0);}},22:()=>S.day=11,
 23:()=>{S.day=11;S.kt=cameBack?[1,1,1,1]:[0,0,0,0];S.done=cameBack?1:0;S.ktSeq=null;},24:()=>{S.day=16;S.gs=cameBack?5:0;S.done=cameBack?1:0;S.lk=-1;gsShow();},25:()=>{S.day=16;S.hm=-1;S.hw=cameBack?2:0;S.done=cameBack?1:0;hwShow();},26:()=>{S.day=4;S.ce=cameBack?5:-1;S.cy=-1;S.done=cameBack?1:0;},27:()=>{S.day=16;S.rk=cameBack?1:0;S.done=cameBack?1:0;S.uv=0;},28:()=>{S.day=16;S.fm=cameBack?3:0;fmShow();}};
/* Six steps (scene 26): the Bali example, one event of the deck's timeline per turn of the loop */
function runCycle(from){S.ce=from;S.cy=-1;wake();if(calm.matches){S.ce=5;wake();return;}play(2900,()=>{S.ce++;wake();return S.ce<5;});}
function runClock(){const n=(CK[S.ks||0]||[0]).length-1;S.step=calm.matches?n:0;showClock();if(!calm.matches)play(630,()=>{S.step++;showClock();return S.step<n;});}
function runH(){show4();play(1500,()=>{S.h++;show4();return S.h<6;});}

/* Film: the story plays by itself, including the events and the controls. Any touch or key hands it back to the viewer */
let film=0,ft=[];const tap_=s=>()=>{const e=$(s);if(!e)return;if(typeof e.click==='function')e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));},later=(ms,f)=>ft.push(setTimeout(f,ms));
const DEMO={1:[7800,'#br [data-br="k"]'],8:[5600,'#tqx [data-tq="1"]',8800,'#tqx [data-tq="2"]',12000,'#tqx [data-tq="3"]'],24:[6800,()=>gsGo(2),11600,()=>gsGo(3),16000,()=>gsGo(4),21000,()=>gsGo(5)],11:[4000,()=>{S.L={...LV0,ship:2};showSim();replay(10);},13500,()=>{S.L={...LV0,extra:1};showSim();replay(6);}],12:[500,'#opt [data-o="0"]',5000,'#opt [data-o="1"]',9500,'#opt [data-o="2"]'],13:[2000,'.pre button:nth-child(2)',4800,'.pre button:nth-child(3)',7600,'.pre button:nth-child(4)',10400,'.pre button:nth-child(5)'],9:[],16:[300,'#prot [data-v="0"]',8000,'#prot [data-v="1"]',15000,'.e-kpi [data-s="1"]',20000,'.e-kpi [data-s="2"]',25000,'.e-kpi [data-s="2"]'],17:[11500,'.md [data-m="1"]'],18:[2500,'.e-qa .qc:nth-child(1) .qq',9000,'.e-qa .qc:nth-child(4) .qq'],19:[5000,'.e-plan [data-st="1"]',9000,'.e-plan [data-st="0"]'],20:[2000,'#k1',4600,'#k2',7200,'#k3',9800,'#k4'],21:[800,()=>{labMode(0);LS.t=0;labPlay(1);},14000,()=>{labMode(1);LS.t=0;labPlay(1);},29000,()=>labMode(2)],
 14:[6000,'#ksx [data-ks="1"]',12000,'#ksx [data-ks="2"]',18000,'#ksx [data-ks="3"]'],25:[4500,'.e-hmw [data-hm="0"]',7500,'.e-hmw [data-hm="1"]',10000,()=>hwGo(2),12000,'.e-hmw [data-hm="0"]'],26:[18600,'.e-cycle [data-cs="1"]'],27:[],28:[2600,'#fmx [data-fm="1"]',7600,'#fmx [data-fm="2"]',12400,'#fmx [data-fm="3"]']},
 LEN_={1:17,4:14,5:17,3:15,7:15,8:16,9:15,10:15,11:27,12:15,13:14,14:24,15:15,16:30,17:24,18:14,19:12,20:15,21:44,22:14,23:16,24:27,25:15,26:21,27:15,28:17};
function plan(){ft.forEach(clearTimeout);ft=[];if(!film)return;const i=S.i,d=DEMO[i]||[];let t=(LEN_[i]||Math.min(13,5+$$('.s')[i].querySelector('.cap').textContent.split(/\s+/).length/7))*1000;
  if(ACT[i])later(i===4?7600:2600,doAct);if(i===20)$$('#dec input').forEach(c=>c.checked&&c.click());
  for(let k=0;k<d.length;k+=2)later(d[k],typeof d[k+1]==='string'?tap_(d[k+1]):d[k+1]);
  root.style.setProperty('--ft',t+'ms');later(t,()=>POS[i]<NV-1?go(step(i,1)):setFilm(0));}
{const t=KEEP.slice(1).reduce((a,i)=>a+(LEN_[i]||Math.min(13,5+$$('.s')[i].querySelector('.cap').textContent.split(/\s+/).length/7)),0);$$('.cap [data-film]').forEach(b=>b.textContent=`Putar cerita, ${Math.round(t/60)} menit`);}
function setFilm(v){film=v;document.body.classList.toggle('film',!!v);$('#film').setAttribute('aria-pressed',!!v);$('#film').setAttribute('aria-label',v?'Jeda film':'Putar sebagai film');if(v){if(MO!=='full')setMotion('full');sheet(0);api.road&&api.road.restart();if(POS[S.i]===NV-1||!POS[S.i])go(POS[S.i]?KEEP[0]:KEEP[1]);else{S.done=0;showAct();ENTER[S.i]?.();showDay();plan();}}else plan();}
for(const n of['pointerdown','keydown','wheel'])addEventListener(n,e=>{if(film&&e.isTrusted&&!e.target.closest?.('#film,[data-film]'))setFilm(0);},{capture:true,passive:true});
/* Motion switch */
function setMotion(v,save){MO=v;root.dataset.motion=v;if(save)try{localStorage.setItem('protokol-gerak',v)}catch(e){}showMo();wake();}
function showMo(){$('#mot').textContent=MO==='full'?'Matikan animasi':'Nyalakan animasi penuh';$('#moi').textContent=MO==='soft'?'Perangkat ini meminta animasi dikurangi, jadi penerbangan kamera dimatikan.':'';}
/* Navigation */
const deck=$('#deck');let quiet=0;
/* cover <-> "Satu pulau": the road camera climbs into cloud, the worlds swap behind it, and the island comes out of it.
   Taken over by a timeline (not the deck scroll) so it keeps its pace whatever the browser's scroll does. */
const CL=$('#cloud'),CB=$$('#cloud i'),SS=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const CBR=CB.map((b,k)=>{const a=k*2.399+.4,r=k<3?.06+k*.05:.2+((k*37)%10)/22,x=Math.cos(a)*r,y=Math.sin(a)*r*.7,l=Math.hypot(x,y)||1;return{b,x,y,dx:x/l,dy:y/l,s:k<3?1.25:.8+((k*53)%10)/20};});
function cloud(c,out){if(!CL)return;CL.hidden=c<=.002;if(CL.hidden)return;CL.style.setProperty('--v',(out?SS((c-.45)/.55):SS((c-.45)/.5)).toFixed(3));
  for(const q of CBR){const d=out?(1-c)*75:(1-c)*58,sc=q.s*(out?1.15+.9*(1-c):.5+.65*c),o=out?c:Math.min(1,c*1.7);
   q.b.style.transform=`translate(calc(-50% + ${(q.x*100+q.dx*d).toFixed(2)}vmax),calc(-50% + ${(q.y*100+q.dy*d).toFixed(2)}vmax)) scale(${sc.toFixed(3)})`;q.b.style.opacity=o.toFixed(3);}}
let cin=null;
function cine(j){const fw=j===1,K=window.__cs||1,IN=(fw?850:700)*K,OUT=(fw?1500:1300)*K,t0=performance.now();cin={to:j,raf:0,sw:0};document.body.classList.add('cine');
  const f=now=>{if(!cin)return;const t=now-t0;
   if(t<IN){const c=SS(t/IN);cloud(c,0);if(fw)api.road&&api.road.dive(c);}
   else{if(!cin.sw){cin.sw=1;cloud(1,0);if(!fw)api.road&&api.road.dive(1);go0(j);setTimeout(()=>document.body.classList.remove('cine'),260);}
    const u=Math.min(1,(t-IN)/OUT);cloud(1-SS(u),1);if(!fw)api.road&&api.road.dive(1-SS(u*1.08));if(u>=1){cineStop();return;}}
   cin.raf=requestAnimationFrame(f);};
  cin.raf=requestAnimationFrame(f);}
function cineStop(){if(!cin)return;cancelAnimationFrame(cin.raf);const sw=cin.sw,to=cin.to;cin=null;cloud(0,1);document.body.classList.remove('cine');api.road&&api.road.dive(0);if(!sw)go0(to);}
function go(i,jump){const j=snap(Math.max(0,Math.min(N-1,i)));if(cin){if(cin.to===j)return;cineStop();}
  if(!jump&&lively()&&CL&&(S.i===0&&j===1||S.i===1&&j===0)){cine(j);return;}go0(i,jump);}
function go0(i,jump){i=snap(Math.max(0,Math.min(N-1,i)));quiet=performance.now()+250;const ch=i!==S.i,rv=S.i===0&&i===1;deck.scrollTo({left:POS[i]*deck.clientWidth,behavior:'auto'});mark(i);
  if(ch||first0){first0=0;$$('.s').forEach((s,k)=>s.classList.toggle('fresh',k===i));if(ch&&!rv)api.fly();counts();}}
let first0=1;
let first=true;
/* arriving by stepping back: multi-step scenes open on their last step, so Back keeps walking backwards */
let cameBack=false;
function mark(i){
  const ch=first||i!==S.i,pv=S.i;first=false;S.i=i;
  if(ch){cameBack=POS[pv]>POS[i];const rv=pv===0&&i===1&&!first0;montage(0);halt();S.done=0;S.sel=null;api.home();api.card();ENTER[i]?.();showDay();show4();plan();if(rv){api.reveal&&api.reveal();montage(1);}liveTell({k:'go',i});}
  showAct();
  $$('#acts button').forEach((b,k)=>{KEEP[k]===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');b.classList.toggle('done',k<POS[i]);});
  let k=0;const p=POS[i];$$('#acts div').forEach((d,a)=>{d.classList.toggle('cur',p>=k&&p<k+ACTS[a][1]);k+=ACTS[a][1];});
  $('#prev').disabled=!POS[i];$('#nextb').disabled=POS[i]===NV-1;$$('.s').forEach((s,k)=>s.inert=k!==i);
  sky();qset();try{history.replaceState(null,'',i?'#adegan-'+(POS[i]+1):location.pathname+location.search);}catch(e){}
  wake();
}
deck.addEventListener('scroll',()=>{wake();if(!cin&&CL){const t=deck.scrollLeft/deck.clientWidth;if(t>0&&t<1&&S.i<=1&&lively()){cloud(Math.pow(Math.sin(Math.PI*t),1.3),t>.5?1:0);api.road&&api.road.dive(SS(t*1.8));}else if(!CL.hidden){cloud(0,1);api.road&&api.road.dive(0);}}if(performance.now()>quiet){const i=KEEP[Math.max(0,Math.min(NV-1,Math.round(deck.scrollLeft/deck.clientWidth)))];if(i!==S.i){sheet(0);mark(i);}}},{passive:true});
addEventListener('resize',()=>go(S.i,1));
const fromHash=()=>{const m=/^#adegan-(\d+)$/.exec(location.hash);return m?KEEP[Math.max(0,Math.min(NV-1,m[1]-1))]:0;};
addEventListener('hashchange',()=>{const i=fromHash();if(i!==S.i)go(i,1);});
$('#prev').onclick=()=>{sheet(0);stepBack();};$('#nextb').onclick=()=>{sheet(0);next();};
/* Appendix: the full-data deck as slides (images in lampiran/). S.sheet = slide number, 0 = closed; live mode mirrors it. */
const SVT=0;const SVN=SVT.length,svSrc=n=>`lampiran/s${String(n).padStart(2,'0')}.webp`;
function sheet(n){n=Math.max(0,Math.min(SVN,+n||0));if(S.sheet!==n)liveTell({k:'sheet',n});S.sheet=n;const e=$('#sheet');e.hidden=!n;document.body.classList.toggle('sheeted',!!n);$('#lb').setAttribute('aria-pressed',!!n);
  if(n)svShow(n);wake();}
function svShow(n){const im=$('#svi');if(im.dataset.n!=n){im.dataset.n=n;im.src=svSrc(n);}im.alt=`Slide ${n}: ${SVT[n-1]}`;$('#svn').textContent=n;$('#svsec').textContent=SVS[n-1];$('#svt').textContent=SVT[n-1];
  const p=$('#svp'),x=$('#svx');p.dataset.sheet=Math.max(1,n-1);p.disabled=n<=1;x.dataset.sheet=Math.min(SVN,n+1);x.disabled=n>=SVN;$('#svc').classList.remove('z');
  const th=$('#svth');$$('button',th).forEach(b=>+b.dataset.sheet===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  const q=$(`[data-sheet="${n}"]`,th);if(q)th.scrollTo({left:q.offsetLeft-th.clientWidth/2+q.offsetWidth/2,behavior:calm.matches?'auto':'smooth'});
  [n+1,n-1].forEach(k=>{if(k>=1&&k<=SVN)new Image().src=svSrc(k);});}
{const sc=$('#svc');let x0=null,y0=0;
  $('#svi').addEventListener('click',e=>{if(root.classList.contains('locked'))return;const r=e.target.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height,z=sc.classList.toggle('z');
    if(z)requestAnimationFrame(()=>{sc.scrollLeft=fx*sc.scrollWidth-sc.clientWidth/2;sc.scrollTop=fy*sc.scrollHeight-sc.clientHeight/2;});});
  sc.addEventListener('pointerdown',e=>{x0=sc.classList.contains('z')||e.pointerType==='mouse'?null:e.clientX;y0=e.clientY;});
  sc.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))sheet(S.sheet+(dx<0?1:-1)||1);});}
$('#lb').onclick=()=>sheet(S.sheet?0:qsl(S.i));$('#sx').onclick=()=>sheet(0);
document.addEventListener('click',e=>{if([12,14,15,18,19,20,21].includes(S.i)&&e.target.closest('.cap button:not(.qb),.cap summary,.cap label')){S.sel=null;api.card();api.home();}const t=e.target.closest('[data-step],[data-sheet],[data-p],[data-m],.next24');if(!t)return;const d=t.dataset;
  if(d.step)sheet(0),go(+d.step);else if(d.sheet)sheet(+d.sheet);
  else if(d.p){S.lv=d.p.split(',').map(Number);S.stage=detect(S.lv);S.safe=0;showStage();}
  else if(d.m){S.mode=+d.m;S.i===17&&!S.sheet?(S.h=0,runH()):show4();}
  else if(t.matches('.next24')){S.safe++;if(S.stage>1||S.safe>1)S.stage=Math.max(detect(S.lv),S.stage-1);showStage();}});
addEventListener('keydown',e=>{if(root.classList.contains('locked')||e.target.closest?.('#pind'))return;
  if(e.target.matches('input[type=range],[role=slider]')&&e.key.startsWith('Arrow'))return;
  if(S.sheet&&/^(ArrowRight|ArrowLeft|PageDown|PageUp|Home|End)$/.test(e.key)){e.preventDefault();sheet(e.key==='Home'?1:e.key==='End'?SVN:S.sheet+(/Right|Down/.test(e.key)?1:-1)||1);}
  else if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();sheet(0);next();}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();sheet(0);stepBack();}
  else if(e.key==='Escape'){if(S.sheet)sheet(0);else{S.sel=null;api.card();api.home();}}else if(e.key==='p'||e.key==='P')setFilm(film?0:1);else if(e.key==='l'||e.key==='L')$('#lb').click();
});
/* one version only: always the light theme */
if(document.fullscreenEnabled)$('#full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():root.requestFullscreen();p?.catch?.(()=>{});};else $('#full').hidden=true;

$('#film').onclick=()=>setFilm(film?0:1);$$('[data-film]').forEach(b=>b.onclick=()=>setFilm(1));$('#mot').onclick=()=>{setMotion(MO==='full'?'off':'full',1);if(MO==='full')api.fly(1);};showMo();
/* Controls */
$$('#lev button').forEach(b=>b.onclick=()=>pull(b.dataset.lev));$('#rst').onclick=()=>{S.L={...LV0};showSim();replay(10);};
$$('[data-act]').forEach(b=>b.onclick=doAct);$$('#br [data-br]').forEach(b=>b.onclick=()=>runBr(S.br===b.dataset.br?'':b.dataset.br));   /* second click on the same disruption undoes it */
$$('#opt button').forEach(b=>b.onclick=()=>{S.opt=+b.dataset.o;showOpt();});
$$('.clock button').forEach(b=>b.onclick=()=>{halt();S.step=+b.dataset.c;showClock();});$$('.replay').forEach(b=>b.onclick=runClock);
$$('#gsx [data-gs]').forEach(b=>b.onclick=()=>gsGo(+b.dataset.gs));$$('#hwx [data-hw]').forEach(b=>b.onclick=()=>hwGo(+b.dataset.hw));$$('#tqx [data-tq]').forEach(b=>b.onclick=()=>{S.tq=+b.dataset.tq;tqShow();});$$('#ksx [data-ks]').forEach(b=>b.onclick=()=>{S.ks=+b.dataset.ks;runClock();});$$('#fmx [data-fm]').forEach(b=>b.onclick=()=>{const v=+b.dataset.fm;S.fm=S.fm===v?0:v;fmShow();});   /* second click on the same view goes back a step */
$$('#prot button').forEach(b=>b.onclick=()=>{S.prot=+b.dataset.v;S.sv=0;showProt();});$$('.qa details').forEach((d,i)=>d.addEventListener('toggle',()=>{if(d.open){S.qa=i;wake();}}));
$('#hh').oninput=e=>{halt();S.h=+e.target.value;show4();};$('#p4').onclick=()=>{S.h=0;runH();};
$$('#mon button').forEach(b=>b.onclick=()=>{S.mon=+b.dataset.mon;showMon();});
const bump=(i,L)=>{S.lv[i]=L;setLv();};
$('#ind').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.i,L=+b.dataset.l;bump(i,S.lv[i]===L?0:L);}};
const focus=f=>{S.focus=S.focus===f?-1:f;show5();};
$$('#stk button').forEach(b=>b.onclick=()=>focus(+b.dataset.f));
$$('#dec input').forEach((c,i)=>c.onchange=()=>{S.ok[i]=c.checked?1:0;S.last=c.checked?i:-1;if(S.ok.every(Boolean))setTimeout(()=>{S.last=-1;wake();},calm.matches?0:2600);show6();});
$$('#strip button').forEach(b=>b.onclick=()=>{S.d4=+b.dataset.d;show4();});
$('#c1').onclick=e=>{S.day=$('#c1')._x(e.offsetX);showDay();};
$('#c2').onclick=e=>{halt();S.h=$('#c2')._x(e.offsetX);show4();};

/* Sky per scene: [light sky, light glow, dark sky, dark glow, sun tint, warmth] */
const MOOD={dawn:['#f4dccb','#fdf0e4','#15152f','#33244a',0xffe0cc],calm:['#c6e2eb','#e9f6f9','#06182a','#0f3350',0xffffff],pale:['#e7e6cd','#f8f6e4','#12190f','#2b321d',0xfff3cf],cold:['#c2cfd9','#e6edf2','#0a121c','#1c2c3d',0xe9f0ff],heat:['#f3cdb8','#fceadf','#260f14','#4d1e1d',0xffd6c2],turn:['#bde5dc','#e8f8f3','#04211f','#0b433c',0xf4fffc],deep:['#0b2d5b','#15437f','#05122b','#10305a',0xffffff]};
for(const k in MOOD){MOOD[k][0]=MOOD[k][1]='#ffffff';MOOD[k][4]=0xffffff;}
const SKY=['dawn','calm','pale','pale','cold','cold','calm','heat','cold','deep','turn','calm','calm','calm','pale','turn','calm','heat','cold','pale','calm','turn','dawn','pale','cold','calm','calm','heat','calm'];
const sky=()=>{const m=MOOD[SKY[S.i]],d=isDark()?2:0;root.style.setProperty('--sky',m[d]);root.style.setProperty('--glow',m[d+1]);document.body.classList.toggle('heli',[0,22].includes(S.i));};

@@STAGE@@
/* ---------------- World ---------------- */
function world(){
@@LIB@@
@@ISLAND@@
@@LOOP@@
}
showStage();showSim();showBr();showProt();showOpt();showClock();showMon();show5();show6();
go(fromHash(),1);
const no3d=()=>{$('#no3d').hidden=false;$('#zoom').hidden=true;};
if(!window.THREE)no3d();else{const boot=()=>{try{world();wake();}catch(e){no3d();}};Promise.race([document.fonts?.load('600 96px Jost')??0,new Promise(r=>setTimeout(r,1500))]).then(boot,boot);}
}
