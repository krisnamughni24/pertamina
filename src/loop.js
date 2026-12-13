/* Theme and light */
const tone=new T.Color(1,1,1);
function theme(){const d=isDark();hemi.intensity=d?.5:.74;hemi.groundColor.set(d?0x32487a:0xc9d4e6);sun.intensity=d?.3:.42;floor.visible=false;shallow.opacity=d?.07:.3;pinKey='';
  dynMats.forEach(m=>m.emissiveIntensity=d?.5:0);glows.forEach(g=>{g.material=d?glowN:glowD;g.geometry.setAttribute('color',d?g.userData.n:g.userData.d);});halos.forEach(h=>h.visible=d);sky();wake();}
R.shadowMap.autoUpdate=false;
/* Camera and loop: one world, so moving between scenes is only a zoom */
const views=$$('.view');let Wd=0,Hd=0;
function rect(i){const n=layW()<820,hl=[0,22].includes(i);if(S.sheet&&i===S.i)return n?{x:Wd/2,y:Hd*.2,w:Wd*.95,h:Hd*.36}:{x:(Wd-$('#sheet').offsetWidth)/2,y:Hd/2,w:(Wd-$('#sheet').offsetWidth)*.96,h:Hd*.9};
  const v=views[i],p=v.parentElement;if(!n&&hl)return{x:Wd*.56,y:Hd*.46,w:Wd*.96,h:Hd*.88};if(!n&&(i===1||i===11))return{x:Wd*.69,y:Hd*.5,w:Wd*.66,h:Hd*.84};
  if(i===21){const q=$('.labp'),ph=q?q.offsetHeight:0;return n?{x:Wd/2,y:(v.offsetTop+v.offsetHeight-ph)/2+8,w:Wd*.96,h:(v.offsetHeight-ph-v.offsetTop)*.95}:{x:(v.offsetParent===p?v.offsetLeft:v.offsetLeft-p.offsetLeft)+v.offsetWidth/2,y:(Hd-ph-24)/2,w:v.offsetWidth*.96,h:(Hd-ph-24)*.92};}
  return{x:(v.offsetParent===p?v.offsetLeft:v.offsetLeft-p.offsetLeft)+v.offsetWidth/2,y:v.offsetTop+v.offsetHeight*(n?.55:.5)+(n&&i>1&&i<12?38:0),w:v.offsetWidth,h:v.offsetHeight*(n?.96:.94)-(n&&i>1&&i<12?72:0)};}
function size(){Wd=cv.clientWidth;Hd=cv.clientHeight;R.setPixelRatio(lq?Math.min(fpr(),[1,1,.8,.6][lq]):fpr());R.setSize(Wd,Hd,false);wake();}
addEventListener('resize',()=>size());
const YY=V(0,1,0);
/* Viewer's own drag and zoom, laid over the framing of the scene */
const U={x:0,y:0,z:0,X:0,Y:0,Z:0},GD=V(-1,0,-1).normalize();let C0=null;
const RT0=RT.clone(),GD0=GD.clone();
const F=V(0,0,0);let px=1,last=0,raf=0,time=0,skip=0,pit=ISO,G=null,fl=null,az=0,amb=0,rawT=0,slow=0,lq=0,sunP=1,sunA=.4;const smid=V(1e9,0,0);let shalf=0;
const camOf=i=>{const r=rect(i),c=camNow(i),k=layW()<820?c.k:1,a=c.p*Math.PI/180,w=c.w*k,h=c.d*(k<1?k:1)*Math.sin(a)+c.h*Math.cos(a);return{f:E(c.e,c.n,c.h*.35),s:Math.log(Math.min(r.w/w,r.h/h)),x:r.x,y:r.y,p:c.p};};
const mix=(a,b,t)=>({f:a.f.clone().lerp(b.f,t),s:a.s+(b.s-a.s)*t,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,p:a.p+(b.p-a.p)*t});
/* One flight from wherever the camera is now to the new scene */
api.fly=intro=>{if(!lively()){G=null;fl=null;wake();return;}const g=camOf(S.i);if(intro||!G)G={f:g.f.clone().add(E(-26,34)),s:g.s-1.15,x:g.x,y:g.y,p:84,a:-.9};
  const d=G.f.distanceTo(g.f)*Math.exp(Math.min(G.s,g.s))/Math.max(Wd,400);fl={a:{f:G.f.clone(),s:G.s,x:G.x,y:G.y,p:G.p},z:G.a||0,t:0,d:intro?4.6:clip(1.25+d*.5+Math.abs(G.s-g.s)*.35,1.3,3),up:intro?0:Math.min(1,d*.55),b:intro?0:clip((g.f.x-G.f.x-(g.f.z-G.f.z))*.006,-.3,.3)};wake();};
/* From the cover: start close on the main station, then pull back over the whole island, turning as it goes */
api.reveal=()=>{if(!lively()){G=null;fl=null;wake();return;}const a=camOf(0);G={f:a.f.clone(),s:a.s,x:a.x,y:a.y,p:a.p,a:.85};fl={a:{f:a.f.clone(),s:a.s,x:a.x,y:a.y,p:a.p},z:.85,t:0,d:5.4,up:.3,b:0};wake();};
api.flying=()=>!!fl;
api.sun=()=>{if(MO!=='off'){sunP=0;sunA=tm?.22:.36;}};
/* Slow graphics: give up sharpness before giving up motion */
function pace(d){if(window.__Q===0||lq>2)return;rawT+=(d-rawT)*.08;slow=rawT>.048?slow+d:0;if(slow>1.6){slow=0;rawT=.03;lq++;R.setPixelRatio(Math.min(fpr(),[1,1,.8,.6][lq]));R.setSize(Wd,Hd,false);}}
let paused=false,lastC=null;
api.pause=v=>{if(paused===v)return;paused=v;if(!v){last=performance.now();wake();}};
api.project=id=>{const o=OBJ[id];if(!o||!lastC)return null;const p=o[3]().clone().sub(F);return[p.dot(RT)*px+lastC.x,lastC.y-p.dot(UP)*px];};
function frame(now){
  raf=0;if(paused||roadOwn)return;if(Wd<2||Hd<2){last=now;return;}const real=Math.max(0,(now-last)/1000)||.016,dt=Math.min(.2,real);if(real<.5)pace(real);last=now;time+=dt;let move=false;
  const t=Math.max(0,Math.min(NV-1,deck.scrollLeft/deck.clientWidth)),p0=Math.floor(t+1e-4),fr=Math.max(0,t-p0),i0=KEEP[p0],i1=KEEP[Math.min(NV-1,p0+1)];
  if(tick(dt,time))move=true;
  let c,bk=0;
  if(fr>.0005&&i0===0){c=camOf(0);bk=.85;move=true;}   /* leaving the cover: hold close on the station until the reveal starts */
  else if(fr>.0005){const A=camOf(i0),B=camOf(i1),q=fr*fr*(3-2*fr);c=mix(A,B,q);const d=A.f.distanceTo(B.f)*Math.exp(Math.min(A.s,B.s))/Math.max(Wd,400);c.s-=Math.min(.9,d*.55)*Math.sin(Math.PI*q);fl=null;move=true;}
  else{const g=camOf(S.i);
    if(fl){fl.t=Math.min(1,fl.t+dt/fl.d);const u=fl.t,q=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;c=mix(fl.a,g,q);c.s-=fl.up*Math.sin(Math.PI*q);bk=fl.z*(1-q)+fl.b*Math.sin(Math.PI*q);if(u>=1)fl=null;move=true;}
    else if(G&&!calm.matches){const far=G.f.distanceTo(g.f)*Math.exp(Math.min(G.s,g.s))/Math.max(Wd,Hd);c=mix(G,g,1-Math.exp(-dt*(far>.4?3:5)));if(c.f.distanceTo(g.f)<.01&&Math.abs(c.s-g.s)<.002&&Math.abs(c.y-g.y)<.2&&Math.abs(c.x-g.x)<.2)c=g;else move=true;}
    else c=g;}
  if(!isFinite(c.s)||!isFinite(c.x)||!isFinite(c.y)){G=null;return;}G={f:c.f.clone(),s:c.s,x:c.x,y:c.y,p:c.p,a:bk};
  /* Drift like a hovering helicopter: a slow swing round the scene */
  const hv=[0,1,11,22].includes(S.i);amb+=((lively()&&!S.sel&&!S.sheet&&!isMoved()&&!pts.size?1:0)-amb)*(1-Math.exp(-dt*1.6));
  az=bk+amb*(S.i===0?.17:hv?.1:.06)*Math.sin(time*.19);if(amb>.01){c.s+=amb*.014*Math.sin(time*.31);move=true;}
  const ph=Math.PI/4+az;RT.set(Math.cos(ph),0,-Math.sin(ph));GD.set(-Math.sin(ph),0,-Math.cos(ph));
  C0={f:c.f.clone(),s:c.s,x:c.x,y:c.y,p:c.p};{const k=calm.matches?1:1-Math.exp(-dt*9);for(const a of['x','y','z']){const to=U[a.toUpperCase()],d=to-U[a];if(Math.abs(d)>(a==='z'?.001:.01)){U[a]+=d*k;move=true;}else U[a]=to;}c=Object.assign({},C0,{f:c.f.clone().addScaledVector(RT0,U.x).addScaledVector(GD0,U.y),s:c.s+U.z});}
  F.copy(c.f);px=Math.exp(c.s);pit=c.p;lastC=c;const a=pit*Math.PI/180;FW.copy(GD).multiplyScalar(Math.cos(a)).setY(-Math.sin(a));UP.copy(GD).multiplyScalar(Math.sin(a)).setY(Math.cos(a));
  cam.left=-c.x/px;cam.right=(Wd-c.x)/px;cam.top=c.y/px;cam.bottom=-(Hd-c.y)/px;cam.near=1;cam.far=900;cam.position.copy(F).addScaledVector(FW,-420);cam.lookAt(F);cam.updateProjectionMatrix();
  const half=Math.min(150,Math.max(16,Math.hypot(Wd,Hd/Math.sin(a))/px*.6)),mid=F.clone().addScaledVector(RT,(Wd/2-c.x)/px),sh=sun.shadow.camera;
  if(Math.abs(shalf-half)>shalf*.06){shalf=half*1.04;sh.left=sh.bottom=-shalf;sh.right=sh.top=shalf;sh.near=1;sh.far=520;sh.updateProjectionMatrix();sun.shadow.normalBias=shalf*.0012;}
  if(smid.distanceTo(mid)>shalf*.05)smid.copy(mid);
  /* A new day: the sun sets, rises on the other side, and the light dips in between */
  let sa=0,dip=1;if(sunP<1){sunP=Math.min(1,sunP+dt/(tm?.6:1.1));sa=(sunP<.5?sunP:sunP-1)*2.6;dip=1-sunA*Math.sin(Math.PI*sunP);move=true;}
  sun.target.position.copy(smid);sun.position.copy(smid).add(V(-.62,1,.42).applyAxisAngle(YY,sa).multiplyScalar(200));sun.intensity=(isDark()?.3:.42)*dip;hemi.intensity=(isDark()?.5:.74)*dip;
  life(dt,time,c,half,a);
  const want=new T.Color(MOOD[SKY[S.i]][4]);if(Math.abs(tone.r-want.r)+Math.abs(tone.g-want.g)+Math.abs(tone.b-want.b)>.006){tone.lerp(want,calm.matches?1:1-Math.exp(-dt*3));move=true;}else tone.copy(want);
  sun.color.set(isDark()?0xa9c4ff:0xffffff).multiply(tone);hemi.color.set(isDark()?0x8fb0ea:0xffffff).lerp(tone,isDark()?.12:.5);
  cloudM.opacity=Math.max(0,Math.min(1,(130-half)/-40+.0))*(isDark()?.22:.82);clouds.forEach(g=>g.visible=cloudM.opacity>.02);
  R.shadowMap.needsUpdate=lq<2&&move||++skip%3===0;R.render(SC,cam);hud();
  const pl=layW()<820,lo=pl||[0,22].includes(S.i)||S.sheet?4:Wd*.4,hi=S.sheet&&!pl?Wd-$('#sheet').offsetWidth:Wd,still=(fr<.3||fr>.7)&&!(fl&&fl.t<.62),boxes=[],top=pl&&!hd.hidden?hd.offsetTop+hd.offsetHeight+5:4;
  tagsL.forEach(q=>{let on=still&&q.on()&&!(S.sel&&q.e.classList.contains('big')),x=0,y=0;if(on){const p=q.p.clone().sub(F);x=p.dot(RT)*px+c.x;y=c.y-p.dot(UP)*px;on=x>lo-30&&x<hi+30&&y>-30&&y<Hd+20;}if(on){const tx=q.e.textContent;if(q.l!==tx||!q.w){q.l=tx;q.w=q.e.offsetWidth;q.h=q.e.offsetHeight;}
    let X=Math.max(lo,Math.min(hi-q.w-6,x-q.w/2)),Y=Math.max(top,y-q.h/2);if(!q.e.classList.contains('n')){const go=s=>{let y=Y;for(let r=0;r<4;r++)for(const b of boxes)if(X<b[0]+b[2]+3&&X+q.w+3>b[0]&&y<b[1]+b[3]+3&&y+q.h+3>b[1])y=s<0?b[1]-q.h-4:b[1]+b[3]+4;return y;},u=go(-1),w=go(1);Y=u>=top&&Y-u<=w-Y+6?u:w;}boxes.push([X,Y,q.w,q.h]);q.e.style.transform=`translate(${X.toFixed(1)}px,${Math.max(top-2,Y).toFixed(1)}px)`;}
    if(q.v!==on){q.v=on;q.e.style.visibility=on?'visible':'hidden';}});
  if(move||!calm.matches)wake();
}
/* Date, state and timeline of the island */
const hd=$('#hud'),hs=$('#hs'),tl=$('#tl');let hk='';
function drawTl(){const A=S.i===11?S.sim:SIM0,c=S.i===11?lv5(A.S,A.I):S.L0||(S.L0=lv5(STOCK)),H=34,y=v=>Math.min(H-1,v/NOUT/2.1*(H-2));
 tl.innerHTML=`<svg viewBox="0 0 220 ${H}" preserveAspectRatio="none" aria-hidden="true">${A.S.map((v,k)=>`<rect x="${k*10+1}" width="8" y="${H-y(v)}" height="${y(v)}" style="fill:var(--s${c[k]})" opacity="${k+1===S.day?1:.5}"/>`+(S.i===11&&!same()?`<path d="M${k*10} ${H-y(STOCK[k])}h10" stroke="var(--ink)" stroke-width="1.6"/>`:'')).join('')}<path d="M0 ${H-y(.9*NOUT)}H220" stroke="var(--ink)" stroke-width="1" stroke-dasharray="3 3" opacity=".55"/></svg><i style="left:${(S.day-.5)/22*100}%"></i>`;
 tl.setAttribute('aria-valuenow',S.day);tl.setAttribute('aria-valuetext',`${S.day} Oktober, stok ${de(cur.stock||0)} hari`);}
function hud(){const i=S.i,on=ENV[i]==='map'&&((i>1&&i<12)||i===14||i===16||i===22||(i===12&&S.opt<2)),d=S.day,a=cur,s=a.stock||0,sm=i===11&&!same(),cf=sm||i===16&&S.prot,g=i>1&&i<11?stageDay(d):-1,k=!on?'':[d,s.toFixed(2),i,cf,S.done].join()+(i===11?JSON.stringify(S.L):'');if(k===hk)return;hk=k;hd.hidden=!on;if(!on)return;tl.hidden=i>11;
 if(i===22){hs.innerHTML='<span><b>Lain waktu</b>kapal terlambat lagi</span><span><b>Krisis · SAM</b>tahap dinyatakan</span>';return;}
 const I=sm?S.sim.I[d-1]:IN[d-1],O=sm?S.sim.O[d-1]:OUT[d-1],o=pct(O,NOUT)-100;hs.innerHTML=`<span><b>${d} Okt</b>2026</span><span><b>${pct(I,NIN)}%</b>kiriman</span>${i===16&&cf?'':`<span><b>${o>0?'+':o<0?'−':''}${Math.abs(o)}%</b>penjualan</span>`}<span><b>${de(s)}</b>hari stok${cf?' (ilustrasi)':''}</span>${g<0?'':`<span class="g" style="background:var(--s${g});color:${SF[g]}"><b>${ST[g]}</b>andai ada protokol</span>`}`;if(i<12)drawTl();}
const scrub=d=>{d=clip(d,1,22);halt();if(waiting()){S.done=1;showAct();}if(d!==S.day){S.day=d;showDay();}};
{let on=0;const at=e=>{const r=tl.getBoundingClientRect();scrub(Math.ceil((e.clientX-r.left)/r.width*22));};tl.addEventListener('pointerdown',e=>{on=1;tl.setPointerCapture(e.pointerId);at(e);});tl.addEventListener('pointermove',e=>on&&at(e));['pointerup','pointercancel'].forEach(n=>tl.addEventListener(n,()=>on=0));
 tl.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(k){e.preventDefault();scrub(S.day+k);}});}
wake=()=>{poke();if(!raf&&!window.__hold&&!paused)raf=requestAnimationFrame(frame);};
document.addEventListener('visibilitychange',()=>{last=performance.now();wake();});
const rz=new ResizeObserver(()=>{tagsL.forEach(t=>t.w=0);size();});rz.observe(cv);$$('.cap').forEach(c=>rz.observe(c));
const mo=new MutationObserver(theme);mo.observe(root,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
/* Touch the island: tap, drag, zoom */
const ray=new T.Raycaster(),pick=e=>{for(const q of tagsL)if(q.fn&&q.v){const r=q.e.getBoundingClientRect();if(e.clientX>=r.left-4&&e.clientX<=r.right+4&&e.clientY>=r.top-5&&e.clientY<=r.bottom+5)return{fn:q.fn,name:''};}
 const o=F.clone().addScaledVector(RT,cam.left+lx(e)/px).addScaledVector(UP,cam.top-ly(e)/px).addScaledVector(FW,-400);ray.set(o,FW);ray.far=900;const l=hits.filter(h=>h.on()),r=ray.intersectObjects(l.map(h=>h.m)).map(x=>l.find(h=>h.m===x.object));return r.length?r.reduce((a,b)=>b.pr>a.pr?b:a):null;};
const isMoved=()=>Math.abs(U.X)+Math.abs(U.Y)>.5||Math.abs(U.Z)>.03,ctl=()=>{$('#zh').hidden=!isMoved()&&!S.sel;wake();};
const lim=()=>{if(!C0)return;const w=Math.min(Wd,Hd*1.7);U.Z=clip(U.Z,Math.log(w/320)-C0.s,Math.log(Math.min(Wd,900)/9)-C0.s);const f=C0.f.clone().addScaledVector(RT0,U.X).addScaledVector(GD0,U.Y),[e,n]=en(f),g=E(clip(e,-95,95),clip(n,-66,60)).sub(C0.f.clone().setY(0));U.X=g.dot(RT0);U.Y=g.dot(GD0);},shift=(r,g)=>{U.X+=r*RT.dot(RT0)+g*GD.dot(RT0);U.Y+=r*RT.dot(GD0)+g*GD.dot(GD0);};
const snap=()=>{U.x=U.X;U.y=U.Y;U.z=U.Z;},zoom=(k,x,y)=>{if(!C0)return;const z0=U.Z;U.Z+=Math.log(k);lim();const q=1-Math.exp(z0-U.Z),p=Math.exp(C0.s+z0);shift((x-C0.x)/p*q,(C0.y-y)/p/Math.sin(pit*Math.PI/180)*q);lim();ctl();};
const drag=(dx,dy)=>{shift(-dx/px,dy/px/Math.sin(pit*Math.PI/180));lim();snap();ctl();};
function look(p,w){if(!C0)return;const r=rect(S.i);U.Z=Math.log(Math.min(r.w/w,r.h/(w*.72)))-C0.s;const d=p.clone().sub(C0.f);d.addScaledVector(FW,-d.y/FW.y);U.X=d.dot(RT0);U.Y=d.dot(GD0);lim();ctl();}
api.home=()=>{U.X=U.Y=U.Z=0;ctl();};
const card=$('#card');
api.card=()=>{card.hidden=!S.sel;ctl();if(!S.sel)return;const o=OBJ[S.sel],by=Object.keys(OBJ).filter(k=>OBJ[k][2].includes(S.sel)),ch=(l,a)=>l.map(k=>`<button data-go="${k}">${a?'':'← '}${OBJ[k][0]}${a?' →':''}</button>`).join('');
 card.innerHTML=`<button class="x" aria-label="Tutup"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h3>${o[0]}</h3><p>${esc(o[1]())}</p>${by.length?`<div><small>Digerakkan oleh</small>${ch(by,0)}</div>`:''}${o[2].length?`<div><small>Menggerakkan</small>${ch(o[2],1)}</div>`:''}`;};
const select=id=>{S.sel=id;api.card();look(OBJ[id][3]().clone().setY(1),OBJ[id][4]);};
card.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go)select(b.dataset.go);else{S.sel=null;api.card();api.home();}};
$('#zi').onclick=()=>{const r=rect(S.i);zoom(1.5,r.x,r.y);};$('#zo').onclick=()=>{const r=rect(S.i);zoom(1/1.5,r.x,r.y);};$('#zh').onclick=()=>{S.sel=null;api.card();api.home();};
const tip=$('#tip'),pts=new Map();let mv=0,dn=null;
$$('.s').forEach(v=>{const bg=e=>e.target===v||e.target.classList.contains('view');
 v.addEventListener('pointerdown',e=>{if(!bg(e)||e.button>0)return;e.target.setPointerCapture(e.pointerId);pts.set(e.pointerId,[lx(e),ly(e)]);if(pts.size===1){mv=0;dn=[lx(e),ly(e)];}else mv=9;});
 v.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);
  if(!p){if(e.pointerType==='mouse'){const h=bg(e)?pick(e):null;v.style.cursor=bg(e)?h?'pointer':'grab':'';tip.hidden=!h?.name;if(h?.name){tip.textContent=h.name;tip.style.transform=`translate(${Math.min(Wd-tip.offsetWidth-8,lx(e)+14)}px,${Math.max(6,ly(e)-34)}px)`;}}return;}
  const q=[lx(e),ly(e)];if(S.sheet)return;
  if(pts.size===1){mv=Math.max(mv,Math.hypot(q[0]-dn[0],q[1]-dn[1]));if(mv>6){tip.hidden=true;v.style.cursor='grabbing';drag(q[0]-p[0],q[1]-p[1]);}}
  else{const o=[...pts].find(x=>x[0]!==e.pointerId)[1],d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(q[0]-o[0],q[1]-o[1]);drag((q[0]-p[0])/2,(q[1]-p[1])/2);if(d0>8){zoom(d1/d0,(q[0]+o[0])/2,(q[1]+o[1])/2);snap();}}
  pts.set(e.pointerId,q);});
 const up=e=>{if(!pts.delete(e.pointerId)||e.type!=='pointerup'||pts.size||mv>6)return;if(S.sheet&&S.i!==13)return sheet(0);const h=pick(e);if(h)h.fn();else if(S.sel){S.sel=null;api.card();api.home();}else if(S.i===21&&S.focus>=0){S.focus=-1;show5();}};
 v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);v.addEventListener('pointerleave',()=>tip.hidden=true);
 v.addEventListener('dblclick',e=>bg(e)&&!pick(e)&&zoom(1.8,lx(e),ly(e)));
 v.addEventListener('wheel',e=>{if(!bg(e)||S.sheet)return;e.preventDefault();if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey)drag(-e.deltaX,0);else{zoom(Math.exp(-clip(e.deltaY*(e.deltaMode?16:1),-120,120)*(e.ctrlKey?.01:.0022)),lx(e),ly(e));}},{passive:false});});
theme();size();if(S.i===0&&lively())api.fly(1);window.__world={R,step:(ms,n=1)=>{for(let k=0;k<n;k++)frame(last+ms);},flying:()=>!!fl,S,U,tagsL,pick,hits,cur:()=>cur,wake,n:()=>[ST39.length,HOUSE.length,R.info.render.triangles,R.info.render.calls]};
