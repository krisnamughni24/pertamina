{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,nf=n=>n.toLocaleString('id-ID');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
/* Data: daily Bali series (KL) behind the chart on slide 3; stages and FOMO values from slide 5 */
const STOCK=[4355,4113,3820,3061,2701,2679,3174,2686,2821,2585,1613,1756,2032,1654,1881,2040,2757,3631,4613,5734,5656,5631];
const IN=[3217,3128,3281,1785,2808,2725,3647,2838,3752,2853,1471,2992,3991,3321,3889,4631,4545,4521,3990,3842,2641,2807];
const OUT=[3024,3240,3134,2970,2736,2841,3056,3237,2925,3102,2796,2106,3398,3418,3368,4074,3523,3121,2497,2487,2493,2535];
const NIN=3003,NOUT=3027;
const DAY=[1,0,0,0,0,0,0,2,2,3,3,3,3,2,2,0,0,0,0];
const FOMO=[[75,115,125,118,105,90,75],[75,90,78,66,60,58,58]];
const ST=['Normal','Waspada','Krisis','Darurat'],LEAD=['Pengawas SPBU','SBM','SAM','EGM Regional'];
const SF=['#fff','#0b2d5b','#fff','#fff'];
const CARD=[['Pantau harian','Pesan BBM dari titik pesan ulang','Pool operator, kesepakatan Pemda'],['Lapor SAM ≤ 30 menit','≤ 2 jam: koordinasi S&D atau RAE','≤ 12 jam: pesan resmi siap'],['Lapor EGM ≤ 30 menit','≤ 2 jam: alokasi ulang kiriman','≤ 24 jam: usulan ke Pemda'],['Lapor Pusat ≤ 60 menit','≤ 6 jam: kiriman darurat','≤ 12 jam: satu juru bicara']];
const GRP=['Perilaku permintaan','Pasokan dan layanan','Dampak'],GI=[0,0,0,1,1,2,2];
const IND=[['Volume per transaksi','QR MyPertamina, EDC','+10%','+25%','+50%'],['Frekuensi beli per kendaraan','QR MyPertamina','1,2×','1,5×','2×'],['Laporan dan percakapan publik','Laporan SPBU, pantauan AI','2× · 1 kec.','5× · > 1 kec.','10× · kab/kota'],['Beban layanan SPBU','Penjualan ÷ kapasitas per jam','70%','85%','100%'],['Ketahanan stok SPBU','ATG, penerimaan BBM, S&D','< 0,80 hari','< 0,70 hari','< 0,33 hari'],['Waktu tunggu konsumen','Hitungan pengawas','10 menit','30 menit','60 menit'],['SPBU kosong atau tutup di wilayah','ATG stok nol, laporan SPBU','≥ 5%','≥ 15%','≥ 30%']];
const KPI=[{v:'≤ 60',u:'menit',t:'waktu tunggu',w:'4–8 jam',a:8,s:4,b:1,q:'jam',la:'4–8 jam',lb:'≤ 60 menit'},{v:'≤ 7',u:'hari',t:'lama krisis',w:'13 hari',a:13,s:13,b:7,q:'hari',la:'13 hari',lb:'≤ 7 hari'},{v:'≤ 24',u:'jam',t:'usulan ke Pemda',w:'±6 hari',a:6,s:6,b:1,q:'hari',la:'±6 hari',lb:'≤ 24 jam'},{v:'≤ +16',u:'%',t:'penjualan puncak',w:'+35%',a:35,s:35,b:16,q:'1%',la:'+35%',lb:'≤ +16%'}];
const NAMES=[['sampul','Sampul'],['ringkasan','Executive summary'],['masalah','Masalah'],['usulan','Usulan'],['bukti','Bukti'],['dampak','Dampak dan output'],['keputusan','Keputusan']];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const S={i:0,kpi:1,day:11,lv:[1,0,0,0,2,0,0],stage:0,tab:0,d4:12,h:1,mode:0,focus:-1,ok:[0,0,0,0]};
let wake=()=>{},draws=[];

/* Stage rule, slide 4 footnote */
function detect(l){
  const g=[0,0,0];l.forEach((v,i)=>g[GI[i]]=Math.max(g[GI[i]],v));
  for(const L of [3,2])if(l[3]>=L||l[4]>=L||g.filter(v=>v>=L).length>1)return L;
  return Math.max(...l)>0?1:0;
}
S.stage=detect(S.lv);

/* Static lists */
$('#kpis').innerHTML=KPI.map((k,i)=>`<button class="kpi" data-k="${i}"><p class="num">${k.v}<small>${k.u}</small></p><span>${k.t}</span><span class="was">Bali: ${k.w}</span></button>`).join('');
$('#leg').innerHTML=ST.map((n,i)=>`<span style="--sc:var(--s${i})"><i></i>${n}</span>`).join('');
$('#strip').innerHTML=DAY.map((v,i)=>`<button data-d="${i+4}" style="--sc:var(--s${v})" aria-label="${i+4} Oktober: ${ST[v]}">${i+4}</button>`).join('');
$('#cards').innerHTML=ST.map((n,i)=>`<div class="card" style="--sc:var(--s${i});--sf:${SF[i]}"><h3>${n} <span>· ${LEAD[i]}</span></h3>${CARD[i].map(t=>`<p>${esc(t)}</p>`).join('')}</div>`).join('');
$('#ind').innerHTML=`<thead><tr><th scope="col">Indikator dan sumber data</th>${[1,2,3].map(i=>`<th scope="col" style="background:var(--s${i});color:${SF[i]}">${ST[i]}</th>`).join('')}</tr></thead><tbody>`+IND.map((r,i)=>(GI[i]!==GI[i-1]?`<tr class="g"><td colspan="4"><b>${'ABC'[GI[i]]}</b>${GRP[GI[i]]}</td></tr>`:'')+`<tr><td><div class="nm"><i>${i+1}</i><b>${r[0]}</b><small>${esc(r[1])}</small></div></td>${[1,2,3].map(L=>`<td><button data-i="${i}" data-l="${L}" style="--sc:var(--s${L});--sf:${SF[L]}" aria-label="${r[0]}, ${ST[L]}: ${esc(r[1+L])}">${esc(r[1+L])}</button></td>`).join('')}</tr>`).join('')+'</tbody>';
$('#steps').innerHTML=NAMES.map((n,i)=>`<button data-go="${i}" aria-label="${n[1]}"><span>${n[1]}</span></button>`).join('');

/* Views of the state */
function showKpi(){$$('#kpis button').forEach((b,i)=>b.setAttribute('aria-pressed',i===S.kpi));const k=KPI[S.kpi];$('#unit').textContent=`1 lempeng = ${k.q==='1%'?'1% di atas normal':'1 '+k.q}`+(S.kpi===0?', bagian pudar = rentang 4–8 jam':'');wake();}
const pct=(v,n)=>Math.round(v/n*100);
function showDay(){
  const i=S.day-1,o=pct(OUT[i],NOUT)-100;
  $('#d2').value=S.day;$('#o2').textContent=S.day+' Okt';
  $('#r1').textContent=nf(IN[i]);$('#r1p').textContent=pct(IN[i],NIN)+'% normal';
  $('#r2').textContent=nf(OUT[i]);$('#r2p').textContent=(o>0?'+':o<0?'−':'')+Math.abs(o)+'% dari normal';
  $('#r3').textContent=nf(STOCK[i]);
  $$('#ev button').forEach(b=>b.classList.toggle('on',S.day>=+b.dataset.a&&S.day<=+b.dataset.b));
  draw1();wake();
}
const list=a=>a.length>1?a.slice(0,-1).join(', ')+' dan '+a.at(-1):a[0];
function showStage(){
  const l=S.lv,d=detect(l),mx=Math.max(...l),g=[0,0,0];l.forEach((v,i)=>g[GI[i]]=Math.max(g[GI[i]],v));
  let why;
  if(d<S.stage)why=`Sinyal sudah turun ke tingkat ${ST[d]}. Tahap turun satu tingkat setelah 24 jam di bawah ambang.`;
  else if(!d)why='Semua indikator di bawah ambang.';
  else if(d===1)why=mx>1?`Indikator ${list(l.map((v,i)=>v>1?i+1:0).filter(Boolean))} melewati ambang ${ST[mx]}, tetapi baru satu kelompok dan bukan indikator 4 atau 5.`:'Satu sinyal sudah cukup untuk Waspada.';
  else{const s=[3,4].filter(i=>l[i]>=d).map(i=>i+1),k=[0,1,2].filter(i=>g[i]>=d).map(i=>'ABC'[i]);why=s.length?`Indikator ${list(s)} mencapai ambang ${ST[d]}.`:`Kelompok ${list(k)} mencapai ambang ${ST[d]}.`;}
  const n=$('#now');n.style.setProperty('--sc',`var(--s${S.stage})`);n.style.setProperty('--sf',SF[S.stage]);
  $('#nowt').textContent=ST[S.stage]+' · '+LEAD[S.stage];$('#nowr').textContent=why;$('#next24').hidden=d>=S.stage;
  $$('#ind button').forEach(b=>b.setAttribute('aria-pressed',l[b.dataset.i]===+b.dataset.l));
  $$('#cards .card').forEach((c,i)=>c.classList.toggle('on',i===S.stage));wake();
}
function setLv(){const d=detect(S.lv);if(d>S.stage)S.stage=d;showStage();}
function show4(){
  const f=S.tab,r=$('#d4');r.min=f?0:4;r.max=f?6:22;r.value=f?S.h:S.d4;
  $('#o4').textContent=f?(S.h?'H+'+S.h:'H0'):S.d4+' Okt';
  $$('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===f));
  $$('#mode button').forEach((b,i)=>b.setAttribute('aria-pressed',i===S.mode));
  $$('#strip button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===S.d4));draw2();wake();
}
function show5(){$$('#s5 .pick button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.f===S.focus));$('#h5').textContent=S.focus<0?'Ketuk bangunan atau daftar untuk mendekat':'Ketuk lagi untuk melihat semuanya';wake();}
function show6(){const n=S.ok.filter(Boolean).length;$('#h6').textContent=n===4?'Keempat keputusan disetujui: palang terbuka, uji coba berjalan':n?`${n} dari 4 palang terbuka`:'Setiap keputusan yang disetujui membuka satu palang';wake();}

/* Charts at true pixel size */
const css=v=>`var(--${v})`;
function draw1(){
  const s=$('#c1'),W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const l=46,b=24,t=8,w=(W-l-4)/22,y=v=>H-b-(H-b-t)*v/6000,wide=W>=500;let o='';
  for(let v=0;v<=6000;v+=wide?1000:2000)o+=`<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${css('line')}" stroke-width="${v?.6:1.2}"/><text x="${l-7}" y="${y(v)+4.5}" text-anchor="end">${nf(v)}</text>`;
  o+=`<rect x="${l+(S.day-1)*w}" y="${t-6}" width="${w}" height="${H-b-t+6}" rx="4" fill="#e31e24" opacity=".16"/>`;
  for(let i=0;i<22;i++){const x=l+i*w+w*.12,k=w*.38;o+=`<rect x="${x}" y="${y(IN[i])}" width="${k}" height="${y(0)-y(IN[i])}" fill="${css('in')}"/><rect x="${x+k}" y="${y(OUT[i])}" width="${k}" height="${y(0)-y(OUT[i])}" fill="${css('out')}"/>`;
    if(i+1===S.day||((wide||i%3===0)&&(wide||Math.abs(i+1-S.day)>1)))o+=`<text x="${l+(i+.5)*w}" y="${H-6}" text-anchor="middle" ${i+1===S.day?`style="fill:${css('ink')};font-weight:700"`:''}>${i+1}</text>`;}
  const p=STOCK.map((v,i)=>`${l+(i+.5)*w},${y(v)}`);
  o+=`<polyline points="${p.join(' ')}" fill="none" stroke="${css('surface')}" stroke-width="5.5" stroke-linejoin="round"/><polyline points="${p.join(' ')}" fill="none" stroke="#e31e24" stroke-width="3" stroke-linejoin="round"/><circle cx="${l+(S.day-.5)*w}" cy="${y(STOCK[S.day-1])}" r="6" fill="#e31e24" stroke="${css('surface')}" stroke-width="2.5"/>`;
  s.innerHTML=o;s._x=x=>Math.max(1,Math.min(22,Math.floor((x-l)/w)+1));
}
function draw2(){
  const s=$('#c2'),W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const l=36,b=24,t=8,w=(W-l)/7,y=v=>H-b-(H-b-t)*(v-40)/100,x=i=>l+(i+.5)*w;let o='';
  for(let v=40;v<=140;v+=20)o+=`<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${css('line')}" stroke-width="${v>40?.6:1.2}"/><text x="${l-7}" y="${y(v)+4.5}" text-anchor="end">${v}</text>`;
  o+=`<rect x="${l+S.h*w}" y="${t}" width="${w}" height="${H-b-t}" rx="4" fill="#e31e24" opacity=".1"/><line x1="${l}" x2="${W}" y1="${y(85)}" y2="${y(85)}" stroke="${css('s2')}" stroke-width="1.6"/><line x1="${l}" x2="${W}" y1="${y(100)}" y2="${y(100)}" stroke="${css('s3')}" stroke-width="1.6"/>`;
  [0,1].forEach(m=>{const c=m?css('out'):'#e31e24',a=m===S.mode;o+=`<g opacity="${a?1:.45}"><polyline points="${FOMO[m].map((v,i)=>x(i)+','+y(v)).join(' ')}" fill="none" stroke="${c}" stroke-width="${a?3.5:2.5}" stroke-linejoin="round"/>${FOMO[m].map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${a&&i===S.h?7:4}" fill="${c}"/>`).join('')}</g>`;});
  for(let i=0;i<7;i++)o+=`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${i?'H+'+i:'H0'}</text>`;
  s.innerHTML=o;s._x=px=>Math.max(0,Math.min(6,Math.floor((px-l)/w)));
}
const ro=new ResizeObserver(()=>{draw1();draw2();});ro.observe($('#c1'));ro.observe($('#c2'));

/* Navigation: native sideways scroller */
const deck=$('#deck');
let quiet=0;
function go(i,jump){i=Math.max(0,Math.min(6,i));quiet=performance.now()+900;deck.scrollTo({left:i*deck.clientWidth,behavior:jump||calm.matches?'auto':'smooth'});mark(i);}
function mark(i){
  if(i!==S.i)stopAll();
  S.i=i;$$('#steps button').forEach((b,k)=>{k===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');b.classList.toggle('done',k<i);});
  $('#prev').disabled=!i;$('#nextb').disabled=i===6;
  $$('.s').forEach((s,k)=>s.inert=k!==i);
  try{if(location.hash.slice(1)!==NAMES[i][0])history.replaceState(null,'','#'+NAMES[i][0]);}catch(e){}
  wake();
}
deck.addEventListener('scroll',()=>{wake();if(performance.now()>quiet){const i=Math.round(deck.scrollLeft/deck.clientWidth);if(i!==S.i)mark(i);}},{passive:true});
addEventListener('resize',()=>go(S.i,1));
addEventListener('hashchange',()=>{const i=NAMES.findIndex(n=>'#'+n[0]===location.hash);if(i>=0&&i!==S.i)go(i);});
$('#prev').onclick=()=>go(S.i-1);$('#nextb').onclick=()=>go(S.i+1);
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go);});
addEventListener('keydown',e=>{
  if(e.target.matches('input[type=range]')&&e.key.startsWith('Arrow'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();go(S.i+1);}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(S.i-1);}
  else if(e.key===' '&&!e.target.closest('button,input,label')){e.preventDefault();if(S.i===2)play2();if(S.i===4)play4();}
});
$('#theme').onclick=()=>{root.dataset.theme=isDark()?'light':'dark';};
if(document.fullscreenEnabled)$('#full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():root.requestFullscreen();p?.catch?.(()=>{});};else $('#full').hidden=true,$('#full').style.display='none';

/* Players */
const timers={};
function stop(id){clearInterval(timers[id]);timers[id]=0;$('#'+id).setAttribute('aria-pressed',false);}
function stopAll(){stop('p2');stop('p4');}
function run(id,ms,step){if(timers[id])return stop(id);$('#'+id).setAttribute('aria-pressed',true);timers[id]=setInterval(()=>{if(!step())stop(id);},ms);}
const play2=()=>{if(!timers.p2&&S.day===22){S.day=1;showDay();}run('p2',900,()=>{S.day++;showDay();return S.day<22;});};
const play4=()=>{const f=S.tab;if(!timers.p4){if(f&&S.h===6)S.h=0;if(!f&&S.d4===22)S.d4=4;show4();}run('p4',f?1100:800,()=>{if(f){S.h++;show4();return S.h<6;}S.d4++;show4();return S.d4<22;});};
$('#p2').onclick=play2;$('#p4').onclick=play4;
$('#d2').oninput=e=>{stop('p2');S.day=+e.target.value;showDay();};
$('#d4').oninput=e=>{stop('p4');S.tab?S.h=+e.target.value:S.d4=+e.target.value;show4();};
$('#c1').onclick=e=>{stop('p2');S.day=$('#c1')._x(e.offsetX);showDay();};
$('#c2').onclick=e=>{stop('p4');setTab(1);S.h=$('#c2')._x(e.offsetX);show4();};
$$('#ev button').forEach(b=>b.onclick=()=>{stop('p2');S.day=b.dataset.a==='12'?16:+b.dataset.a;showDay();});
$$('#kpis button').forEach((b,i)=>b.onclick=()=>{S.kpi=i;showKpi();});
const bump=(i,L)=>{S.lv[i]=L;setLv();};
$('#ind').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.i,L=+b.dataset.l;bump(i,S.lv[i]===L?0:L);}};
$$('.pre button').forEach(b=>b.onclick=()=>{S.lv=b.dataset.p.split(',').map(Number);S.stage=detect(S.lv);showStage();});
$('#next24').onclick=()=>{S.stage=Math.max(detect(S.lv),S.stage-1);showStage();};
const pan4=$('#pan4'),fomo=$('#fomo');let hold=0;
function setTab(t){if(t!==S.tab){stop('p4');S.tab=t;show4();}}
$$('#tabs button').forEach((b,i)=>b.onclick=()=>{hold=performance.now()+900;setTab(i);pan4.scrollTo({top:i?fomo.offsetTop-pan4.offsetTop-12:0,behavior:calm.matches?'auto':'smooth'});});
pan4.addEventListener('scroll',()=>{if(performance.now()<hold||S.i!==4)return;const a=fomo.getBoundingClientRect(),p=pan4.getBoundingClientRect();setTab(a.top<p.top+p.height*.5?1:0);},{passive:true});
$$('#mode button').forEach((b,i)=>b.onclick=()=>{S.mode=i;setTab(1);show4();});
$$('#strip button').forEach(b=>b.onclick=()=>{stop('p4');setTab(0);S.d4=+b.dataset.d;show4();});
const focus=f=>{S.focus=S.focus===f?-1:f;show5();};
$$('#s5 .pick button').forEach(b=>b.onclick=()=>focus(+b.dataset.f));
$$('#dec input').forEach((c,i)=>c.onchange=()=>{S.ok[i]=c.checked?1:0;show6();});

/* ---------------- World ---------------- */
function world(){
const T=THREE,cv=$('#world'),tags=$('#tags');
const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const SC=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,400);
const V=(x,y,z)=>new T.Vector3(x,y,z),RT=V(1,0,-1).normalize(),UP=V(-1,2,-1).normalize(),FW=V(-1,-1,-1).normalize();
const hemi=new T.HemisphereLight(0xffffff,0xc9d4e6,.74),sun=new T.DirectionalLight(0xffffff,.42);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:130});
SC.add(hemi,sun,sun.target);
const floor=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.13}));floor.position.y=-.72;floor.receiveShadow=true;SC.add(floor);
const K={white:0xffffff,off:0xe9eef5,grey:0xb9c4d3,mid:0x8b9ab0,road:0x8391a8,dark:0x35435a,navy:0x0b2d5b,blue:0x2f6db5,red:0xe31e24,green:0x7dbf8c,leaf:0x4fa36a,trunk:0xa07a56,brick:0xc9704b,stone:0x9aa5b5,sand:0xf1dcae,skin:0xd9a071,glass:0x9cc4ea,lamp:0xffd98a,tint:0xd3dfee};
const SCOL=[0x2e8b57,0xf2b705,0xe8731a,0xb5121a];
const solid=new T.MeshLambertMaterial({vertexColors:true}),glowD=new T.MeshLambertMaterial({vertexColors:true}),glowN=new T.MeshBasicMaterial({vertexColors:true});
const dynMats=[],glows=[],halos=[];const small=()=>cv.clientWidth<820;
const geo={};
const ng=(k,f)=>{if(!geo[k]){const g=f();geo[k]=g.index?g.toNonIndexed():g;}return geo[k];};
const gBox=(w,h,d)=>ng(`b${w},${h},${d}`,()=>new T.BoxGeometry(w,h,d).translate(0,h/2,0));
const gCyl=(a,b,h,n=20)=>ng(`c${a},${b},${h},${n}`,()=>new T.CylinderGeometry(a,b,h,n).translate(0,h/2,0));
const gSph=(r,d=2)=>ng(`s${r},${d}`,()=>{const g=new T.SphereGeometry(r,14,10);return g;});
const gRb=(w,h,d,r)=>{const k=`r${w},${h},${d},${r}`;if(geo[k])return geo[k];const s=new T.Shape(),x=w/2,y=d/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI);
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5}).rotateX(-Math.PI/2);return geo[k]=g.index?g.toNonIndexed():g;};
/* Batches many primitives into one vertex-coloured mesh */
function batch(){
  const a={p:[],n:[],c:[]},g={p:[],n:[],c:[],c2:[]};let st=[new T.Matrix4()];
  const E=new T.Euler(),Q=new T.Quaternion(),v=new T.Vector3(),c=new T.Color();
  const mat=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(V(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),V(s,s,s));
  const put=(t,ge,m,hex,hex2)=>{const M=st[st.length-1].clone().multiply(m),P=ge.attributes.position,N=ge.attributes.normal;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);t.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).transformDirection(M);t.n.push(v.x,v.y,v.z);c.setHex(hex);t.c.push(c.r,c.g,c.b);if(t.c2){c.setHex(hex2);t.c2.push(c.r,c.g,c.b);}}};
  const o={
    at(x,y,z,ry,s,f){st.push(st[st.length-1].clone().multiply(mat(x,y,z,0,ry,0,s)));f(o);st.pop();return o;},
    g(ge,x,y,z,hex,rx,ry,rz){put(a,ge,mat(x,y,z,rx,ry,rz),hex);return o;},
    box(w,h,d,x,y,z,hex,r){return o.g(r?gRb(w,h,d,r):gBox(w,h,d),x,y,z,hex);},
    cyl(r,h,x,y,z,hex,r2,n){return o.g(gCyl(r2??r,r,h,n),x,y,z,hex);},
    sph(r,x,y,z,hex){return o.g(gSph(r),x,y,z,hex);},
    lit(w,h,d,x,y,z,day=K.glass,night=K.lamp){put(g,gBox(w,h,d),mat(x,y,z),day,night);return o;},
    mesh(p,cast=true){const r=new T.Group();
      const mk=(t,m)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(t.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(t.n,3));q.setAttribute('color',new T.Float32BufferAttribute(t.c,3));const s=new T.Mesh(q,m);s.castShadow=cast;s.receiveShadow=true;r.add(s);return s;};
      if(a.p.length)mk(a,solid);
      if(g.p.length){const s=mk(g,glowD);s.userData={d:s.geometry.attributes.color,n:new T.Float32BufferAttribute(g.c2,3)};glows.push(s);}
      p&&p.add(r);return r;}};
  return o;
}
const clones=(b,n,p)=>Array.from({length:n},(_,i)=>{const m=i?b.clone():b;if(i)m.children.forEach((q,k)=>{const u=b.children[k].userData;if(u.n){q.userData=u;glows.push(q);}});p.add(m);return m;});
function dyn(ge,hex,p,op){const m=new T.MeshLambertMaterial({color:hex,emissive:hex,emissiveIntensity:0});if(op){m.transparent=true;m.opacity=op;m.depthWrite=false;}dynMats.push(m);const q=new T.Mesh(ge,m);q.castShadow=!op;q.receiveShadow=!op;p.add(q);return q;}
const tint=(q,hex)=>{q.material.color.setHex(hex);q.material.emissive.setHex(hex);};
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,214,130,.95)');g.addColorStop(1,'rgba(255,214,130,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);return(p,x,z,w,d,y=.06)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(x,y,z);p.add(m);halos.push(m);return m;};})();
/* Painted text lying on a top face or a side */
function word(p,txt,h,x,y,z,o={}){
  const c=document.createElement('canvas'),q=c.getContext('2d'),f='600 96px Jost,"Century Gothic",sans-serif';q.font=f;c.width=Math.ceil(q.measureText(txt).width)+16;c.height=124;q.font=f;q.fillStyle=o.c||'#0b2d5b';q.textBaseline='middle';q.fillText(txt,8,66);
  const t=new T.CanvasTexture(c);t.anisotropy=4;const w=h*c.width/c.height,g=new T.PlaneGeometry(w,h);if(o.side!=='z')g.rotateX(-Math.PI/2);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.rotation.y=o.ry||0;p.add(m);return m;
}
/* Shared models */
const slab=(b,w,d,r=1.4)=>b.box(w+.5,.22,d+.5,0,-.72,0,K.grey,r+.2).box(w,.5,d,0,-.5,0,K.white,r);
const palm=(b,x,z,s=1,ry=0)=>b.at(x,0,z,ry,s,b=>{for(let i=0;i<5;i++)b.cyl(.17-.015*i,.75,i*i*.035,i*.72,0,K.trunk,.15-.015*i,8);for(let i=0;i<8;i++){const a=i*Math.PI/4,k=.55;b.at(.56,3.6,0,a,1,b=>{b.g(gBox(1.1,.07,.42),.5,.03,0,K.leaf,0,0,-.12);b.g(gBox(.95,.07,.32),1.35,-.18,0,0x3f9059,0,0,-k);});}b.sph(.2,.56,3.55,.2,K.trunk);});
const tree=(b,x,z,s=1)=>b.at(x,0,z,0,s,b=>b.cyl(.13,.9,0,0,0,K.trunk,.1,8).sph(.75,0,1.35,0,K.leaf).sph(.5,.35,1.75,.2,0x62b47c));
const man=(b,x,z,hex,ry=0,s=1)=>b.at(x,0,z,ry,s,b=>b.cyl(.2,.62,0,0,0,K.navy,.2,10).cyl(.24,.6,0,.6,0,hex,.17,10).sph(.2,0,1.36,0,K.skin).cyl(.21,.12,0,1.45,0,hex,.19,10));
const car=hex=>b=>{b.box(2.3,.5,1.12,0,.24,0,hex,.22).box(1.35,.42,.98,-.1,.74,0,K.white,.2).lit(1.37,.26,.8,-.1,.8,0,0x3c5575,0x7f96b5).lit(.06,.16,.9,1.14,.42,0,K.white,0xfff3c4);for(const x of [-.72,.72])b.g(gCyl(.25,.25,1.16,14),x,.25,-.58,K.dark,Math.PI/2);};
const moto=hex=>b=>{for(const x of [-.5,.5])b.g(gCyl(.26,.26,.12,14),x,.26,-.06,K.dark,Math.PI/2);b.box(1,.26,.24,0,.36,0,hex,.1).box(.5,.1,.26,-.2,.62,0,K.dark,.05).box(.08,.5,.5,.42,.5,0,K.dark).cyl(.19,.55,-.12,.7,0,K.off,.16,10).sph(.2,-.08,1.42,0,hex);};
const tanker=b=>{b.box(1.15,1.35,1.35,2.35,.35,0,K.red,.18).lit(.06,.5,1.1,2.92,.95,0,0x3c5575,0x9fb6d6).box(4.1,.22,1.2,-.05,.42,0,K.dark);b.g(gCyl(.74,.74,3.7,22),1.6,1.32,0,K.white,0,0,Math.PI/2);b.g(gCyl(.755,.755,.5,22),.2,1.32,0,K.red,0,0,Math.PI/2);for(const x of [-1.4,-.7,2.3])b.g(gCyl(.36,.36,1.36,16),x,.36,-.68,K.dark,Math.PI/2);};
const pump=(b,x,z)=>b.at(x,.18,z,0,1,b=>b.box(.95,1.75,.62,0,0,0,K.white,.1).box(.97,.42,.64,0,1.42,0,K.red,.1).lit(.6,.4,.66,0,.9,0,0x3c5575,0xbfe0ff).box(.1,.7,.1,.56,.5,.1,K.dark));
function station(b){
  b.box(11.5,.06,7.6,0,0,0,K.tint,.3);
  for(const z of [-1.5,1.7]){b.box(7,.18,1.05,0,0,z,K.grey,.4);pump(b,-2,z);pump(b,2,z);}
  for(const x of [-3.6,3.6])for(const z of [-1.5,1.7])b.box(.42,4.3,.42,x,.1,z,K.white,.08).box(.46,.7,.46,x,.15,z,K.red,.08);
  b.box(10.4,.3,6.4,0,4.3,0,K.white,.35).box(10.8,.75,6.8,0,4.6,0,K.red,.4).box(10.2,.06,6.2,0,5.35,0,0xf0555a,.3);
  b.lit(10.82,.16,5.9,0,4.72,0,K.white,0xffffff).lit(9.9,.16,6.82,0,4.72,0,K.white,0xffffff);
}
const shop=b=>b.box(6.4,2.7,3.4,0,0,0,K.white,.2).box(6.7,.42,3.7,0,2.7,0,K.red,.25).lit(4.6,1.5,.08,-.4,.6,1.7).lit(.08,1.5,2.2,3.2,.6,0).box(.9,1.9,.1,2.5,0,1.72,K.navy);
const gate=b=>{for(const s of [-1,1])for(let i=0;i<7;i++){const w=2.1-i*.27,h=i?.62:1;b.box(w,h,1.5-i*.16,s*(.75+w/2),i?.38+i*.62:0,0,i%2?K.stone:K.brick);}};
const pemda=b=>{b.box(8.6,.35,5.4,0,0,0,K.grey,.2).box(8,.3,4.8,0,.35,0,K.off,.2).box(7,3,3.6,0,.65,-.3,K.white);for(let i=0;i<6;i++)b.cyl(.2,2.9,-3.1+i*1.24,.65,2,K.white,.17,12);b.box(7.6,.4,5,0,3.6,0,K.off);const g=ng('roof',()=>{const s=new T.Shape();s.moveTo(-4.2,0);s.lineTo(4.2,0);s.lineTo(0,1.9);return new T.ExtrudeGeometry(s,{depth:5.4,bevelEnabled:false}).translate(0,0,-2.7);});b.g(geo.roof||g,0,4,0,K.brick);for(const x of [-2,0,2])b.lit(.8,1.4,.08,x,1.2,1.52);b.cyl(.06,3.2,-5,0,2.2,K.mid,.06,8).box(1.5,.45,.05,-4.25,2.7,2.2,K.red).box(1.5,.45,.05,-4.25,2.25,2.2,K.white);};
const tower=b=>{b.box(5.4,.4,5.4,0,0,0,K.grey,.3).box(4.6,8.6,4.2,0,.4,0,K.white,.25).box(4.8,.5,4.4,0,9,0,K.red,.3);for(let i=0;i<6;i++)b.lit(3.8,.8,.06,0,1.2+i*1.3,2.1).lit(.06,.8,3.4,2.3,1.2+i*1.3,0);b.box(3,2.6,3.4,-3.3,.2,1,K.off,.2).lit(2.4,1.2,.06,-3.3,.9,2.72);};
const house=(b,x,z,hex,ry=0,s=1)=>b.at(x,0,z,ry,s,b=>{b.box(3,1.7,2.4,0,0,0,K.white);const g=ng('hr',()=>new T.ConeGeometry(2.35,1.35,4).rotateY(Math.PI/4).translate(0,.675,0));b.g(g,0,1.7,0,hex);b.lit(.7,.7,.06,-.75,.7,1.2).box(.6,1.2,.06,.6,0,1.21,K.trunk).lit(.06,.7,.8,1.5,.7,0);});

/* Scenes */
const scenes=[],hits=[];
const at=(i,k=0)=>V(i*44+k*26,0,-i*44+k*26);
const fit=(x,z,w,d,h,y=0)=>({f:V(x,y+h*.42,z),w:(w+d)*.7071+1,h:(w+d)*.408+h*.8165+1});
function scene(i,c,tick,k=0){const g=new T.Group();g.position.copy(at(i,k));SC.add(g);const s={i,k,g,cam:c,tick,tags:[],on:0};scenes.push(s);return s;}
function tag(s,x,y,z,txt,cls=''){const e=document.createElement('div');e.className='tag '+cls;e.textContent=txt;tags.append(e);const o={e,p:V(x,y,z),show:true,set(t){if(e.textContent!==t)e.textContent=t;}};s.tags.push(o);return o;}
function hit(s,w,h,d,x,y,z,fn){const m=new T.Mesh(gBox(w,h,d),solid);m.visible=false;m.position.set(x,y,z);s.g.add(m);hits.push({m,s,fn});return m;}
const ease=(a,b,dt,k=7)=>{const d=b-a;return Math.abs(d)<.002?b:a+d*(1-Math.exp(-dt*k));};

/* 0 cover */
{const s=scene(0,fit(0,0,28,24,6),null);const b=batch();slab(b,28,24);
b.box(28,.04,5,0,0,8.6,K.road,.3);for(let i=0;i<7;i++)b.box(1.8,.05,.16,-12+i*4,.02,8.6,K.white);
b.box(28,.1,1.1,0,0,5.5,K.off,.3);
b.at(1.5,0,.6,0,1.12,station);b.at(1,0,-8.2,0,1.15,shop);
b.box(9,.07,6,-9,0,-8,0xa9d6b3,.8).box(5,.07,14,11,0,-3.5,0xa9d6b3,.8);
b.at(-8.6,0,-7.2,Math.PI/2*0,.95,gate);palm(b,-12,-9.6,1.1);palm(b,-5.2,-10,.95,2);palm(b,11.4,-9.4,1.2,1);palm(b,12,-4,1,3);tree(b,10.4,-6.4);tree(b,10.8,1.4,1.1);tree(b,-12,-4.6);
/* price totem carrying the four stage colours */
b.box(1.9,.3,1.1,-10.8,0,2.6,K.grey,.2).box(1.5,6.4,.6,-10.8,.3,2.6,K.white,.12);[0,1,2,3].forEach(i=>{b.lit(1.2,.95,.66,-10.8,1.5+i*1.15,2.6,SCOL[i],SCOL[i]);});b.box(1.6,.3,.7,-10.8,6.6,2.6,K.red,.12);
man(b,-.8,3.9,K.red,0,1.15);man(b,5.4,-.6,K.red,0,1.15);
b.at(1.6,0,4.4,0,1,car(K.navy));b.at(5.6,0,4.3,0,1,moto(K.blue));b.at(-2.4,0,4.5,0,1,moto(K.red));b.at(-1,.1,.7,0,1,car(K.white));b.at(4.4,.1,.7,0,1,car(K.mid));b.at(11.4,0,4.2,Math.PI/2,.9,moto(K.green));
b.mesh(s.g);halo(s.g,1.5,.8,17,12,.09);
const mk=(f,sc=1)=>{const q=batch();q.at(0,0,0,0,sc,f);const m=q.mesh(s.g);return m;};
const mv=[[mk(car(K.red)),7.5,3.2,0],[mk(tanker),7.5,3.2,11],[mk(car(K.blue)),7.5,3.2,20],[mk(moto(K.navy)),9.8,-4.2,4],[mk(car(K.off)),9.8,-4.2,13],[mk(moto(K.red)),9.8,-4.2,22]];
s.tick=(dt,t)=>{mv.forEach(([m,z,v,o])=>{const L=27.6,x=(((o+(calm.matches?0:t)*v)%L)+L)%L-L/2,e=Math.min(1,(L/2-Math.abs(x))/1.6);m.position.set(x,0,z);m.rotation.y=v<0?Math.PI:0;m.scale.setScalar(Math.max(.001,e));});return !calm.matches;};}

/* 1 summary: unit towers */
{const s=scene(1,fit(0,0,20,12,9),null);const b=batch();slab(b,20,12);
b.box(6,.35,6,-5,0,0,K.off,.8).box(6,.35,6,5,0,0,K.off,.8);tree(b,-9,-4.6,.9);palm(b,0,-4.6,.9,1);tree(b,9,-4.4,.8);man(b,-1.4,3.6,K.red);man(b,1.2,3.9,K.blue);b.mesh(s.g);
word(s.g,'Bali',1.5,-5,.04,4.6);word(s.g,'Dengan protokol',1.15,5,.04,4.6);
const mk=(x,hex,op)=>{const m=new T.MeshLambertMaterial({color:hex,emissive:hex,emissiveIntensity:0,transparent:!!op,opacity:op||1});dynMats.push(m);const q=new T.InstancedMesh(gRb(4.2,1,4.2,.5),m,35);q.castShadow=!op;q.receiveShadow=true;q.frustumCulled=false;s.g.add(q);q.x=x;return q;};
const A=mk(-5,K.red),A2=mk(-5,K.red,.32),B=mk(5,K.blue);const ta=tag(s,-5,9,0,'','big red'),tb=tag(s,5,9,0,'','big navy');
let cur=-1,a=0;const M=new T.Matrix4();
s.tick=dt=>{const k=KPI[S.kpi];if(cur!==S.kpi){cur=S.kpi;a=0;ta.set(k.la);tb.set(k.lb);}
 const was=a;a=calm.matches?1:Math.min(1,a+dt*1.25);const u=8.4/k.a,gap=Math.min(.12,u*.22);
 const lay=(q,from,n)=>{for(let i=0;i<35;i++){const j=i+from,on=j<n,p=Math.max(0,Math.min(1,(a*(k.a+5)-j)/5)),e=1-Math.pow(1-p,3);M.makeScale(on&&p>0?1:.0001,on&&p>0?u-gap:.0001,on&&p>0?1:.0001);M.setPosition(q.x,.38+j*u+(1-e)*4,0);q.setMatrixAt(i,M);}q.instanceMatrix.needsUpdate=true;};
 lay(A,0,k.s);lay(A2,k.s,k.a);lay(B,0,k.b);ta.p.y=1.3+k.a*u*a;tb.p.y=1.3+Math.min(k.b,k.a*a)*u;return a<1;};}

/* 2 problem: trucks in, tank, cars out */
{const s=scene(2,fit(0,0,27,21,8),null);const b=batch();slab(b,27,21);
b.box(4.2,.04,20,-11,0,0,K.road,.5).box(22,.04,3.4,2,0,8,K.road,.5).box(8,.07,4,8,0,-8,0xa9d6b3,.8);
b.at(7.6,0,.6,0,.86,station);b.cyl(3.15,.4,-5,0,-6,K.grey,3.15,40);
b.box(8,.26,.3,1,.1,-6,K.mid).box(.3,.26,4,5,.1,-4,K.mid).box(2,.26,.3,-8.6,.1,-6,K.mid);palm(b,10.6,-8.6,1,1);tree(b,8,-8.4);palm(b,5.2,-8.8,.85,2);man(b,1.4,4.6,K.red,0,1.1);b.mesh(s.g);halo(s.g,7.6,.8,14,10,.09);
const H=6.6,r=2.75,liq=dyn(gCyl(r-.1,r-.1,1,40),K.red,s.g),glass=new T.Mesh(gCyl(r,r,H,40),new T.MeshLambertMaterial({color:0xbfd9f2,transparent:true,opacity:.34,depthWrite:false}));
liq.position.set(-5,.42,-6);glass.position.copy(liq.position);s.g.add(glass);
const ring=new T.MeshLambertMaterial({color:K.mid});for(let i=1;i<=6;i++){const q=new T.Mesh(new T.TorusGeometry(r+.02,i===6?.1:.035,6,48).rotateX(Math.PI/2),ring);q.position.set(-5,.42+i*H/6,-6);s.g.add(q);}
const tk=(()=>{const q=batch();q.at(0,0,0,-Math.PI/2,.78,tanker);return clones(q.mesh(),5,s.g);})();
const cols=[K.navy,K.blue,K.mid,K.navy,K.red,K.blue,K.navy,K.mid];const cars=cols.map(c=>{const q=batch();q.at(0,0,0,0,1.05,car(c));return q.mesh(s.g);});
const bar=(()=>{const q=batch();q.box(.5,1.5,.5,0,0,0,K.red,.1);q.mesh(s.g).position.set(11.6,0,5.9);const a=new T.Group(),p=batch();for(let i=0;i<5;i++)p.box(.9,.2,.2,0,0,.45+i*.9,i%2?K.dark:K.red);p.mesh(a);a.children[0].rotation.y=0;a.position.set(11.6,1.35,5.9);s.g.add(a);return a;})();
const tl=tag(s,-5,H+1.7,-6,'','big red'),tp=tag(s,13.4,-.6,9.6,'Pembatasan Pemda','navy');
let lv=0;const px=Array(5).fill(0),cx=Array(8).fill(0);let ba=0;
s.tick=dt=>{const i=S.day-1,sp=calm.matches?1e3:5;let m=false;const tgt=STOCK[i]/6000*H;const o=lv;lv=ease(lv,tgt,dt,sp);m=o!==lv;liq.scale.y=Math.max(.01,lv);tl.set('Sisa stok '+nf(STOCK[i])+' KL');
 const nt=Math.round(IN[i]/1000),nc=Math.round(OUT[i]/500);
 tk.forEach((q,j)=>{const v=ease(px[j],j<nt?1:0,dt,sp);m=m||v!==px[j];px[j]=v;q.visible=v>.01;q.position.set(-11,0,-7.6+j*3.85+(1-v)*3);q.scale.setScalar(Math.max(.01,v));});
 cars.forEach((q,j)=>{const v=ease(cx[j],j<nc?1:0,dt,sp);m=m||v!==cx[j];cx[j]=v;q.visible=v>.01;q.position.set(10.6-j*2.72-(1-v)*2,0,8);q.scale.setScalar(Math.max(.01,v));});
 const v=ease(ba,S.day>=17?1:0,dt,sp);m=m||v!==ba;ba=v;bar.rotation.x=-(1-v)*1.35;tp.show=v>.6;return m;};}

/* 3 proposal: seven pillars and the stage staircase */
{const s=scene(3,fit(0,0,27,20,6),null);const b=batch();slab(b,27,20);
const gx=[[-7.6,8.4],[1.1,6],[8.6,6]],px=[-10.2,-7.6,-5,-.3,2.5,7.2,10];
gx.forEach(([x,w])=>b.box(w,.12,5.2,x,0,5.4,K.tint,.5));for(let i=0;i<4;i++)b.box(5.9,.06,6.4,-9.6+i*6.4,0,-4.6,K.off,.5);
palm(b,-12.4,-.2,.7);tree(b,12.3,.6,.7);b.mesh(s.g);
['A','B','C'].forEach((c,i)=>word(s.g,c,1.5,gx[i][0]-gx[i][1]/2+.7,.16,7.1));
const ht=[.9,2.1,3.3,4.5],step=ht.map((h,i)=>{const q=dyn(gRb(5.4,h,5.4,.5),SCOL[i],s.g);q.position.set(-9.6+i*6.4,.06,-4.6);word(s.g,ST[i],1.15,-9.6+i*6.4,h+.1,-3.1,{c:SF[i]});tag(s,-9.6+i*6.4,h+3.9,-5.6,LEAD[i],'lead');const p=batch();man(p,-1.2,-1.4,i===3?K.navy:K.off,0,1.15);p.mesh(s.g).position.set(-9.6+i*6.4,h+.06,-4.6);return q;});
const bc=new T.Group();{const p=batch();p.cyl(.75,.25,0,0,0,K.navy,.75,24).cyl(.5,.2,0,.25,0,K.white,.5,24);p.mesh(bc);const d=dyn(gCyl(.36,.46,.95,20),K.red,bc);d.position.y=.45;const r=new T.Mesh(new T.TorusGeometry(1,.08,8,36).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:K.red,transparent:true}));r.position.y=.9;bc.add(r);bc.d=d;bc.r=r;s.g.add(bc);}
const pl=px.map((x,i)=>{const q=dyn(gRb(1.9,1,1.9,.35),SCOL[0],s.g);q.position.set(x,.12,5.2);const t=tag(s,x,2,5.2,String(i+1),'n');hit(s,2.4,4,3,x,0,5.2,()=>bump(i,(S.lv[i]+1)%4));return{q,t,h:.2,l:-1};});
let bx=-9.6,by=1,ph=0;
s.tick=dt=>{let m=false;const sp=calm.matches?1e3:8;pl.forEach((p,i)=>{const l=S.lv[i],h=ease(p.h,.55+l*1.05,dt,sp);m=m||h!==p.h;p.h=h;p.q.scale.y=h;p.t.p.y=h+1;if(p.l!==l){p.l=l;tint(p.q,SCOL[l]);}});
 const X=-9.6+S.stage*6.4,Y=ht[S.stage]+.08,nx=ease(bx,X,dt,sp*.7),ny=ease(by,Y,dt,sp*.7);m=m||nx!==bx||ny!==by;bx=nx;by=ny;const far=Math.abs(X-bx)/6.4;bc.position.set(bx+1.2,by+Math.sin(Math.min(1,far)*Math.PI)*1.6,-5.8);tint(bc.d,S.stage?K.red:K.green);
 s.tags.forEach((t,i)=>{if(i<4){const n=small();t.show=!n||i===S.stage;t.set(n?ST[i]+' · '+LEAD[i]:LEAD[i]);t.e.classList.toggle('on',i===S.stage);}});
 if(!calm.matches){ph=(ph+dt*.7)%1;bc.r.scale.setScalar(.5+ph*1.2);bc.r.material.opacity=S.stage?(1-ph)*.9:0;return S.stage>0||m;}bc.r.material.opacity=S.stage?.8:0;return m;};}

/* 4a evidence: day blocks and the two flags */
{const s=scene(4,fit(0,-1,31,13,8),null);const b=batch();slab(b,31,13);
b.at(11,0,-3.3,0,.66,pemda);palm(b,-13.6,-4.4,.9);tree(b,-12,-4.8);palm(b,-3.6,-4.6,.8,2);tree(b,5.6,-4.6);tree(b,-8.4,-4.6,.8);house(b,-6,-4,K.brick,0,.8);house(b,-10.2,-3.6,K.blue,0,.7);b.mesh(s.g);
const X=d=>-13.5+(d-4)*1.5,hh=[.7,1.5,2.4,3.3];
const bl=DAY.map((l,i)=>{const d=i+4,q=dyn(gRb(1.34,1,2.6,.2),SCOL[l],s.g);q.position.set(X(d),0,2.6);q.scale.y=hh[l];q.base=hh[l];word(s.g,String(d),.8,X(d),.45,3.92,{side:'z',c:SF[l]});hit(s,1.5,4,3,X(d),0,2.6,()=>{stop('p4');S.d4=d;show4();});return q;});
const flag=(d,hex,y)=>{const q=batch();q.cyl(.09,4.2,0,0,0,K.dark,.09,8).box(1.5,.9,.08,.8,3.2,0,hex);q.mesh(s.g).position.set(X(d),y,2.6);};
flag(12,K.navy,hh[2]);flag(17,K.red,hh[2]);
tag(s,X(12)-.5,hh[2]+4.4,2.6,'Protokol 12 Okt','navy').dx=-1;tag(s,X(17)+.4,hh[2]+4.4,2.6,'Nyata 17 Okt','red').dx=1;
const arc=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(V(X(12),6.8,2.6),V(X(14.5),11,2.6),V(X(17),6.8,2.6)),24,.08,8),new T.MeshBasicMaterial({color:K.red}));s.g.add(arc);
const t5=tag(s,X(12)+.3,9.2,2.6,'','big');t5.dx=1;const tP=tag(s,11,5.4,-3.3,'Pemda');
const tr=(()=>{const q=batch();q.at(0,0,0,0,.6,car(K.white));return q.mesh(s.g);})();let x=X(12),y=2.4;const td=tag(s,0,0,4.6,'','');
s.tick=dt=>{const sp=calm.matches?1e3:7,i=S.d4-4,nx=ease(x,X(S.d4),dt,sp),ny=ease(y,hh[DAY[i]],dt,sp),m=nx!==x||ny!==y;x=nx;y=ny;tr.position.set(x,y+.02,3);td.p.set(x+.3,-1.5,4.6);td.set(`${S.d4} Okt: ${ST[DAY[i]]}`);t5.set(small()?'5 hari':'5 hari lebih cepat');tP.show=!small();return m;};}

/* 4b evidence: FOMO city, 40 stations */
{const s=scene(4,fit(0,0,27,19,6),null,1);const b=batch();slab(b,27,19);const G=(i,j)=>[-11.2+i*3.2,-6.6+j*3.3],mid=[];
for(let j=0;j<4;j++)b.box(26,.04,.7,0,0,-4.95+j*3.3,K.off);for(let i=0;i<7;i++)b.box(.7,.04,18,-9.6+i*3.2,0,0,K.off);
const mini=(b,hex)=>{b.box(1.9,.1,1.5,0,0,0,K.tint,.15);for(const x of [-.6,.6])b.box(.12,1,.12,x,.1,0,K.white);b.box(.3,.5,.3,0,.1,0,K.white).box(1.8,.32,1.4,0,1.05,0,hex,.15);};
for(let j=0;j<5;j++)for(let i=0;i<8;i++){const[x,z]=G(i,j);if(i>1&&i<6&&j>0&&j<4)mid.push([x,z]);else b.at(x,0,z,0,1,b=>mini(b,K.mid));}
b.mesh(s.g);
const col=mid.map(([x,z])=>{const g=new T.Group();g.position.set(x,0,z);s.g.add(g);const c=dyn(gRb(2.1,1,1.8,.25),SCOL[0],g);const q=batch();mini(q,K.red);const m=q.mesh(g);return{c,m};});
const plane=(v,hex)=>{const e=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(13.6,10.6).rotateX(-Math.PI/2)),new T.LineBasicMaterial({color:hex}));const y=(v-40)*.055;e.position.set(0,y,0);s.g.add(e);const f=new T.Mesh(new T.PlaneGeometry(13.6,10.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:hex,transparent:true,opacity:.13,depthWrite:false}));f.position.set(0,y,0);s.g.add(f);return y;};
const y85=plane(85,SCOL[2]),y100=plane(100,SCOL[3]);tag(s,-6.8,y85-.5,5.3,'85%').dx=-1;tag(s,-6.8,y100+.5,5.3,'100%').dx=-1;
const tv=tag(s,0,6,-5,'','big'),tm=tag(s,-9,3.4,-6,'"BBM akan habis"','red');let v=75;
s.tick=(dt)=>{const g=FOMO[S.mode][S.h],n=ease(v,g,dt,calm.matches?1e3:6),m=n!==v;v=n;const l=v>=99.9?3:v>=84.9?2:v>=69.9?1:0,h=(v-40)*.055;col.forEach(o=>{o.c.scale.y=h;o.m.position.y=h;tint(o.c,SCOL[l]);});tv.p.y=h+3.4;tv.set('Beban '+g+'%');tv.e.style.background=`var(--s${l})`;tv.e.style.color=SF[l];tm.show=S.h<2;return m;};}

/* 5 impact */
const PZ=12.6,PX=[-7.2,-3.6,0,3.6,7.2],FOC=[[-8.6,-8,9,8,4],[8.4,-8.4,9,8,9],[-8.2,4.6,9,8,5],[8.4,4.4,10,8,5],...PX.map(x=>[x,PZ,3,3,2])];
{const s=scene(5,fit(0,0,30,31,6),null);const b=batch();slab(b,30,31);
b.at(0,0,-2,0,1,b=>{b.box(30,.05,1.8,0,0,0,K.road).box(1.8,.05,25,0,0,-2.6,K.road).box(27,.06,4.4,0,0,10.6,K.tint,.8);
b.box(11.5,.08,7.4,-8.2,0,-7.2,0xa9d6b3,.8).box(11.5,.08,7.4,-8.2,0,7.2,K.tint,.8).box(11.5,.08,7.4,8.2,0,-7.2,K.tint,.8).box(11.5,.08,7.4,8.2,0,7.2,K.tint,.8);
house(b,-11.4,-8.2,K.brick);house(b,-6.8,-8.6,K.red,0,.95);house(b,-11.2,-4.9,K.blue,0,.8);man(b,-8.4,-5.2,K.red);man(b,-7.4,-4.8,K.blue);man(b,-6.4,-5.4,K.brick);b.at(-4.8,0,-5.1,0,.9,moto(K.red));tree(b,-8.9,-9.4);palm(b,-3.4,-9.6,.8);
b.at(9,0,-7.4,0,.86,tower);tree(b,4,-9.8);tree(b,12.8,-4.8,.8);
b.at(-8,0,6.8,0,.86,pemda);tree(b,-12.8,9.8);palm(b,-3.4,9.6,.8,2);
b.at(8.2,0,7,0,.88,station);man(b,5.6,10.2,K.red);man(b,6.7,10.4,K.red);man(b,7.8,10.3,K.red);b.at(11,.05,10.1,0,.9,moto(K.navy));
});
/* five deliverables on plinths */
PX.forEach(x=>b.box(2.6,.7,2.6,x,0,PZ,K.white,.3).box(2.7,.14,2.7,x,0,PZ,K.red,.3));
b.at(PX[0],.7,PZ,.5,1,b=>b.box(1.1,.32,1.4,0,0,0,K.navy,.06).box(1.06,.2,1.36,.04,.06,0,K.white).box(1.1,.06,1.4,0,.3,0,K.navy,.06).box(.5,.02,.16,0,.36,-.2,K.red));
b.at(PX[1],.7,PZ,.3,1,b=>{SCOL.forEach((c,i)=>b.box(.8,.06,1.05,-.4+i*.24,i*.1,.25-i*.14,c,.08));b.box(.9,1.3,.06,0,.25,-.7,K.white).box(.6,.12,.08,0,1.2,-.69,K.navy).box(.6,.1,.08,0,.9,-.69,K.red);});
b.at(PX[2],.7,PZ,.3,1,b=>b.box(.1,1.7,.1,-.6,0,0,K.dark).box(.1,1.7,.1,.6,0,0,K.dark).box(1.6,1,.1,0,.7,.06,K.navy,.04).lit(.2,.4,.1,-.4,.85,.1,K.white,K.white).lit(.2,.6,.1,0,.85,.1,K.white,K.white).lit(.2,.28,.1,.4,.85,.1,0xe31e24,0xff6b6b));
b.at(PX[3],.7,PZ,.3,1,b=>{b.box(1.4,.08,1.5,0,0,0,K.white,.08);[0,1,2,3].forEach(i=>b.box(.22,.3+i*.28,.22,-.45+i*.3,.08,.1,SCOL[i]));});
b.at(PX[4],.7,PZ,0,1,b=>{man(b,-.42,0,K.navy,0,.85);man(b,.42,0,K.red,0,.85);b.box(.6,.1,.1,0,.72,.12,K.skin);});
b.mesh(s.g);halo(s.g,8.2,5,14,10,.1);
const tt=[['Masyarakat',-8.6,4.4,-8],['Pertamina',9,9.9,-9.4],['Pemda',-8,6.8,4.8],['SPBU dan operator',8.2,6.8,5],['Pedoman',PX[0],2.4,PZ],['Kartu aksi',PX[1],3,PZ],['Papan info',PX[2],3.4,PZ],['Lembar ambang',PX[3],2.8,PZ],['Kesepakatan',PX[4],3,PZ]].map(a=>tag(s,a[1],a[2],a[3],a[0]));
FOC.forEach((f,i)=>hit(s,i<4?f[2]+1:2.2,f[4]+1,i<4?f[3]:2.2,f[0],0,f[1],()=>focus(i)));
const all=s.cam;s.tick=()=>{s.cam=S.focus<0?all:(([x,z,w,d,h])=>fit(x,z,w+2,d+2,h))(FOC[S.focus]);tt.forEach((t,i)=>{t.show=S.focus<0?i<4:i===S.focus;t.e.classList.toggle('on',i===S.focus);});return false;};}

/* 6 decision road */
{const s=scene(6,fit(0,0,40,11,5),null);const b=batch();slab(b,40,11);b.box(39,.05,2.4,0,0,3.2,K.road,.6);for(let i=0;i<13;i++)b.box(1.3,.06,.14,-17.5+i*3,.02,3.2,K.white);
const X=[-7.4,-1.1,5.2,11.5,17.2],h=[.5,.8,1.1,1.4,1.7],W=[5.6,5.6,5.6,5.6,4.6];
X.forEach((x,i)=>b.box(W[i],h[i],5.2,x,0,-1.9,i===2?K.red:K.navy,.5).box(W[i]-.5,.06,4.7,x,h[i],-1.9,i===2?0xfbdcdd:K.white,.4));
b.at(X[0],h[0]+.06,-2,0,1,b=>b.box(1.7,.12,2.2,-.7,0,0,K.white,.1).box(1.7,.1,2.2,-.7,.1,0,K.tint,.1).box(1.1,.04,.18,-.7,.2,-.5,K.navy).box(1.1,.04,.18,-.7,.2,0,K.mid).cyl(.42,.16,-.4,.2,.65,K.red,.42,20).cyl(.16,.6,-.4,.36,.65,K.dark,.13,12).box(1.1,1.9,1.1,1.3,0,-.4,K.dark,.12).lit(.7,.14,.06,1.3,1.4,.16,K.glass,0x7fe0a0).lit(.7,.14,.06,1.3,1,.16,K.glass,0x7fe0a0).lit(.7,.14,.06,1.3,.6,.16,K.glass,0x7fe0a0));
b.at(X[1],h[1]+.06,-2,0,1,b=>{b.cyl(.2,.7,0,0,0,K.dark,.2,12).cyl(1.25,.14,0,.7,0,K.white,1.25,30);SCOL.forEach((c,i)=>b.box(.42,.08,.5,-.6+i*.4,.84,0,c,.05));man(b,-1.75,0,K.navy);man(b,1.75,0,K.red);man(b,0,-1.7,K.blue);man(b,.1,1.6,K.mid);});
b.at(X[2],h[2]+.06,-1.9,0,.44,station);palm(b.at(0,0,0,0,1,()=>{}),X[2]-2.2,-3.6,.01);
b.at(X[3],h[3]+.06,-2,0,1,b=>[0,1,2].forEach(i=>b.box(.16,.1,2.8,-1.2+i*1.2,0,0,K.mid).box(.7,.5,.5,-1.2+i*1.2,.06,[-.6,.5,-.1][i],SCOL[i+1],.12)));
b.at(X[4],h[4]+.06,-2,0,1,b=>{b.box(3.6,.1,3.6,0,0,0,0xa9d6b3,.8);[[-1,-1],[1,-.9],[0,.1],[-1,1.1],[1.1,1]].forEach(([x,z],i)=>b.at(x,.1,z,0,1,b=>b.cyl(.05,.8,0,0,0,K.dark,.05,8).sph(.28,0,1,0,i===2?K.red:K.navy)));});
b.mesh(s.g);halo(s.g,X[2],-1.7,8,7,1.2);
const nm=['Bulan 1','Bulan 2','Bulan 3–4','Bulan 5','Setelahnya'],tt=nm.map((n,i)=>tag(s,X[i],h[i]+(i===2?3.6:3.1),-2.4,n,'mon'));
const gx=[-15.2,-13.7,-12.2,-10.7],gs=gx.map((x,i)=>{const q=batch();q.box(.4,1.3,.4,0,0,0,K.dark,.08).sph(.2,0,1.5,0,K.off);q.mesh(s.g).position.set(x,0,1.4);const a=new T.Group(),p=batch();for(let k=0;k<4;k++)p.box(.16,.2,.85,0,0,.4+k*.85,k%2?K.dark:K.red);p.mesh(a);a.position.set(x,1.1,1.4);s.g.add(a);const d=dyn(gSph(.24),K.red,s.g);d.position.set(x,1.5,1.4);return{a,d,v:0,t:tag(s,x,2.7,1.4,String(i+1),'n')};});
const tr=(()=>{const q=batch();q.at(0,0,0,0,.8,tanker);return q.mesh(s.g);})();let x=-18;
s.tick=dt=>{const sp=calm.matches?1e3:7;let m=false;gs.forEach((g,i)=>{const v=ease(g.v,S.ok[i],dt,sp);m=m||v!==g.v;g.v=v;g.a.rotation.x=-v*1.4;tint(g.d,S.ok[i]?SCOL[0]:K.red);g.t.e.style.background=S.ok[i]?'var(--s0)':'';g.t.e.style.color=S.ok[i]?'#fff':'';});
 const all=S.ok.every(Boolean)&&gs.every(g=>g.v>.9),to=all?17.2:-18,d=to-x,st=(all?4.2:26)*dt;const nx=calm.matches?to:Math.abs(d)<st?to:x+Math.sign(d)*st;m=m||nx!==x;x=nx;tr.position.set(x,0,3.2);
 tt.forEach((t,i)=>{t.e.classList.toggle('on',all&&Math.abs(x-X[i])<3.2);t.e.classList.toggle('sm',small());});return m;};}

/* Theme */
function theme(){const d=isDark();hemi.intensity=d?.5:.74;hemi.color.set(d?0x8fb0ea:0xffffff);hemi.groundColor.set(d?0x32487a:0xc9d4e6);sun.intensity=d?.3:.42;sun.color.set(d?0xa9c4ff:0xffffff);floor.material.opacity=d?.34:.13;
  dynMats.forEach(m=>m.emissiveIntensity=d?.5:0);glows.forEach(g=>{g.material=d?glowN:glowD;g.geometry.setAttribute('color',d?g.userData.n:g.userData.d);});halos.forEach(h=>h.visible=d);
  scenes.forEach(s=>s.g.traverse(o=>{const m=o.material;if(m&&m.map&&m.map.image&&m.map.image.width!==128&&o.position.y<.2)m.color.set(0xffffff);}));wake();}

/* Camera and loop */
const views=$$('.view');let W=0,H=0;
function rect(i){const v=views[i],s=v.parentElement,h=$('.hud',v),b=h?h.offsetHeight+14:0,x=v.offsetLeft-s.offsetLeft;return{x:x+v.offsetWidth/2,y:(v.offsetHeight-b)/2+4,w:v.offsetWidth*.95,h:(v.offsetHeight-b)*.95};}
function size(){W=cv.clientWidth;H=cv.clientHeight;R.setSize(W,H,false);wake();}
const C=scenes.map(()=>null);let k4=0,F=V(0,0,0),px=1,last=0,raf=0,tm=0;
const camOf=s=>{const r=rect(s.i),c=s.cam;return{f:c.f.clone().add(s.g.position),s:Math.min(r.w/c.w,r.h/c.h),x:r.x,y:r.y};};
const mix=(a,b,t)=>({f:a.f.clone().lerp(b.f,t),s:a.s+(b.s-a.s)*t,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const eng=scenes.map(()=>null);
function frame(now){
  raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;tm+=dt;let busy=false;
  const t=Math.max(0,Math.min(6,deck.scrollLeft/deck.clientWidth)),i0=Math.floor(t),fr=t-i0;
  k4=ease(k4,S.tab,dt,calm.matches?1e3:5);if(k4!==S.tab)busy=true;
  const get=i=>{const l=scenes.filter(s=>s.i===i),out=l.map(s=>{const n=scenes.indexOf(s),g=camOf(s),e=eng[n];if(!e||s.on===0)return eng[n]=g;const k=calm.matches?1:1-Math.exp(-dt*6),m=mix(e,g,k);if(m.f.distanceTo(g.f)<.01&&Math.abs(m.s-g.s)<.01&&Math.abs(m.y-g.y)<.2&&Math.abs(m.x-g.x)<.2)return eng[n]=g;busy=true;return eng[n]=m;});return l.length>1?mix(out[0],out[1],k4):out[0];};
  scenes.forEach(s=>{let a=1-Math.abs(t-s.i);if(s.i===4)a=Math.min(a,s.k?k4:1-k4);s.on=Math.max(0,a);s.g.visible=a>.002;if(s.g.visible&&s.tick(dt,tm))busy=true;});
  const e=fr*fr*(3-2*fr);let c=get(i0);if(fr>.0005){c=mix(c,get(i0+1),e);c.s*=1-.28*Math.sin(Math.PI*e);}
  F.copy(c.f);px=c.s;
  cam.left=-c.x/px;cam.right=(W-c.x)/px;cam.top=c.y/px;cam.bottom=-(H-c.y)/px;cam.position.copy(F).addScaledVector(FW,-150);cam.lookAt(F);cam.updateProjectionMatrix();
  sun.target.position.copy(F);sun.position.copy(F).add(V(-.62,1,.42).multiplyScalar(48));floor.position.x=F.x;floor.position.z=F.z;
  R.render(SC,cam);
  scenes.forEach(s=>{const vis=s.on>.7,h=views[s.i].offsetHeight;s.tags.forEach(q=>{const on=vis&&q.show;if(on){const p=q.p.clone().add(s.g.position).sub(F),x=p.dot(RT)*px+c.x,y=c.y-p.dot(UP)*px,w=q.w||(q.w=q.e.offsetWidth),ww=q.e.textContent.length;if(q.l!==ww){q.l=ww;q.w=q.e.offsetWidth;}
      const X=x-(q.dx?q.dx>0?0:q.w:q.w/2),vw=views[s.i].offsetWidth;q.e.style.transform=`translate(${Math.round(Math.max(6,Math.min(vw-q.w-6,X)))}px,${Math.round(Math.max(4,y-12))}px)`;}
    if(q.v!==on){q.v=on;q.e.style.visibility=on?'visible':'hidden';}});});
  if(busy&&!document.hidden)wake();
}
wake=()=>{if(!raf)raf=requestAnimationFrame(frame);};
document.addEventListener('visibilitychange',()=>{last=performance.now();wake();});
const rs=new ResizeObserver(()=>{scenes.forEach(s=>s.tags.forEach(t=>t.w=0));size();});rs.observe(cv);
const mo=new MutationObserver(theme);mo.observe(root,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
/* Tap objects in the diorama */
const ray=new T.Raycaster(),pick=e=>{const c=camPoint(e);ray.set(c.addScaledVector(FW,-150),FW);ray.far=400;const l=hits.filter(h=>h.s.on>.9),r=ray.intersectObjects(l.map(h=>h.m));return r.length?l.find(h=>h.m===r[0].object):null;};
const camPoint=e=>F.clone().addScaledVector(RT,cam.left+(e.clientX)/px).addScaledVector(UP,cam.top-(e.clientY)/px);
views.forEach(v=>{v.addEventListener('click',e=>{if(e.target!==v)return;const h=pick(e);if(h)h.fn();else if(S.i===5&&S.focus>=0){S.focus=-1;show5();}});v.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')v.style.cursor=e.target===v&&pick(e)?'pointer':'';});});
theme();size();window.__world={S,wake,show:{showKpi,showDay,showStage,show4,show5,show6}};
}
showKpi();showDay();showStage();show4();show5();show6();
{const i=NAMES.findIndex(n=>'#'+n[0]===location.hash);go(Math.max(0,i),1);}
try{if(!window.THREE)throw 0;const boot=()=>{world();wake();};Promise.race([document.fonts?.load('600 96px Jost')??0,new Promise(r=>setTimeout(r,1500))]).then(boot,boot);}
catch(e){$('#unit').textContent='Model 3D tidak dapat dimuat di perangkat ini; isi presentasi tetap lengkap.';}
}
