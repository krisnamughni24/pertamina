/* ---------- One island. Map units: e = east, n = north; screen up is north ---------- */
const E=(e,n,y=0)=>V((e-n)*Math.SQRT1_2,y,-(e+n)*Math.SQRT1_2),en=p=>[(p.x-p.z)*Math.SQRT1_2,-(p.x+p.z)*Math.SQRT1_2];
const G0=new T.Group();SC.add(G0);const tagsL=[],hits=[];
const ease=(a,b,dt,k=7)=>{const d=b-a;return Math.abs(d)<.002?b:a+d*(1-Math.exp(-dt*k));};
let rs=12345;const rnd=()=>(rs=rs*16807%2147483647)/2147483647;
function tag(p,txt,cls,on,dx){const e=document.createElement('div');e.className='tag '+(cls||'');e.textContent=txt;e.style.visibility='hidden';tags.append(e);const o={e,p,on,dx,set(t){if(e.textContent!==t)e.textContent=t;}};tagsL.push(o);return o;}
function hit(p,w,h,d,fn,on,name,pr){const m=new T.Mesh(gBox(w,h,d),solid);m.visible=false;m.position.copy(p);G0.add(m);m.updateMatrixWorld();const o={m,fn,on,name,pr:pr||0};hits.push(o);return o;}
/* Coast of Bali, simplified (longitude, latitude) */
const geoPt=([o,a])=>[(o-115.1)*148.5,(a+8.45)*150];
const COAST=[[114.43,-8.1],[114.52,-8.09],[114.6,-8.13],[114.7,-8.18],[114.85,-8.18],[115,-8.14],[115.09,-8.09],[115.18,-8.065],[115.3,-8.09],[115.42,-8.16],[115.53,-8.22],[115.62,-8.3],[115.71,-8.39],[115.68,-8.45],[115.6,-8.48],[115.51,-8.53],[115.42,-8.56],[115.33,-8.6],[115.265,-8.67],[115.25,-8.72],[115.2,-8.755],[115.235,-8.79],[115.22,-8.835],[115.15,-8.852],[115.085,-8.83],[115.12,-8.785],[115.16,-8.76],[115.165,-8.72],[115.13,-8.66],[115.07,-8.605],[114.98,-8.54],[114.88,-8.47],[114.75,-8.42],[114.62,-8.4],[114.55,-8.34],[114.48,-8.25],[114.43,-8.18]].map(geoPt);
const smooth=(pts,n,closed)=>new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],0,p[1])),!!closed,'catmullrom',.5).getPoints(n).map(p=>[p.x,p.z]);
const coast=smooth(COAST,300,true).slice(0,-1);
const inside=(e,n,P=coast)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[x,y]=P[j];if(b>n!==y>n&&e<(x-a)*(n-b)/(y-b)+a)c=!c;}return c;};
const shore=(e,n)=>{let d=1e9;for(const[a,b]of coast)d=Math.min(d,Math.hypot(a-e,b-n));return d;};
const grow=(P,k)=>P.map((p,i)=>{const a=P[(i-2+P.length)%P.length],b=P[(i+2)%P.length],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[p[0]-y/l*k,p[1]+x/l*k];});
const plate=(P,y,h,mat,cast)=>{const s=new T.Shape();P.forEach((p,i)=>{const w=E(p[0],p[1]);i?s.lineTo(w.x,-w.z):s.moveTo(w.x,-w.z);});const g=h?new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}):new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat);m.position.y=y;m.receiveShadow=true;m.castShadow=!!cast;G0.add(m);return m;};
const L=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o));
const shallow=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.28,depthWrite:false});
plate(grow(coast,4.5),-1.45,0,shallow);plate(grow(coast,2.2),-1.4,0,shallow);
plate(grow(coast,.9),-1.4,1.1,L(0xf3e6c8),true);plate(coast,-.4,.4,L(0xd5e7d0));
/* Neighbours, seen only from very high */
const java=[[-190,70],[-128,62],[-112,50],[-108,36],[-112,18],[-122,2],[-128,-22],[-150,-30],[-190,-28]],lombok=[[128,34],[150,44],[180,40],[190,10],[180,-30],[150,-36],[128,-34],[122,-28],[132,-18],[126,-4],[120,12]],penida=[[58,-46],[64,-42],[71,-45],[70,-52],[63,-54],[58,-51]];
[[java,120],[lombok,120],[penida,50]].forEach(([p,n])=>{let q=smooth(p,n,true).slice(0,-1);let a=0;for(let i=0;i<q.length;i++){const[x,y]=q[i],[u,v]=q[(i+1)%q.length];a+=x*v-u*y;}if(a>0)q=q.reverse();plate(grow(q,2.4),-1.45,0,shallow);plate(grow(q,.8),-1.4,1.1,L(0xf3e6c8));plate(q,-.4,.4,L(0xd5e7d0));});
/* Places */
const HP=[14,-9],HK=.5,WP=[-12,8],KP=[39,8],PP=[27,-23],DP=[57,-3.5],BP=[1,8.5],TP=[32.4,3.4];
const hero=new T.Group();hero.position.copy(E(...HP));hero.scale.setScalar(HK);G0.add(hero);
const hw=(x,y,z)=>hero.position.clone().add(V(x,y,z).multiplyScalar(HK));
/* Flat ribbons for roads and links */
function ribbon(pts,w,y,mat,closed,wave=.25){const P=pts.map(p=>E(p[0],p[1])),pos=[],uv=[],nor=[],idx=[];let len=0;const n=P.length;for(let i=0;i<n;i++){const a=P[closed?(i-1+n)%n:Math.max(0,i-1)],b=P[closed?(i+1)%n:Math.min(n-1,i+1)],d=b.clone().sub(a).normalize(),s=V(-d.z,0,d.x).multiplyScalar(w/2);if(i)len+=P[i].distanceTo(P[i-1]);pos.push(P[i].x-s.x,y,P[i].z-s.z,P[i].x+s.x,y,P[i].z+s.z);uv.push(len/w*wave*4/4,0,len/w*wave,1);nor.push(0,1,0,0,1,0);if(i<n-1){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);const m=new T.Mesh(g,mat);m.receiveShadow=true;G0.add(m);return m;}
/* Road network. Laid out in world x/z so it lines up with the station block and the town grid:
   a coastal ring, an avenue through town and the block, a truck road from the depot, and local streets.
   Every road ends at a junction or at a destination; nothing stops in the middle of a field. */
const w2en=([x,z])=>[(x-z)*Math.SQRT1_2,-(x+z)*Math.SQRT1_2],en2w=([e,n])=>[(e-n)*Math.SQRT1_2,-(e+n)*Math.SQRT1_2];
const rdLen=P=>P.reduce((l,p,i)=>i?l+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);
const rdLine=P=>{const o=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],k=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.1));for(let j=0;j<k;j++)o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}o.push(P[P.length-1]);return o.map(w2en);};
const rdCurve=P=>smooth(P.map(w2en),Math.max(8,Math.round(rdLen(P)/1.1)));
const RW=[
 /* 0 ring, south-west coast, into the town's south-west corner */ {c:1,w:2,d:1,p:[[-93,44],[-82,30],[-70,17],[-56,12]].map(en2w).concat([[-34,24],[-29,18.2],[-25.6,13.6]])},
 /* 1 ring, west, north and east coast, to the depot's north gate */ {c:1,w:2,d:1,p:[[-93,44],[-70,43],[-48,36],[-28,38],[-10,46],[8,52],[26,49],[44,39],[58,28],[72,19],[84,9],[74,1]].map(en2w).concat([[44.5,-45.5]])},
 /* 2 north road: ring to the station block's west street */ {c:1,w:1.7,d:1,p:[[-22.6,-48.1],[-10,-40],[2,-33.5],[6.41,-30],[6.41,-21],[6.41,-13]]},
 /* 3 west road: ring to the town, between two hills */ {c:1,w:1.5,d:0,p:[[-41.7,-20.5],[-40.6,-12],[-35.3,-5.6],[-30.5,-2.2],[-25.6,-1.8]]},
 /* 4 south road: avenue to the southern villages */ {c:1,w:1.5,d:0,p:[[33,3.76],[32.6,12],[33.6,22],[36.6,30.5]]},
 /* 5 east road: avenue to the truck road, past the Pemda office */ {c:1,w:1.7,d:1,p:[[41,3.76],[41.6,-6],[41.2,-16],[40,-24.6]]},
 /* 6, 7 avenue: town to the block, block to the east road */ {c:0,w:2.4,d:1,p:[[-2.6,3.76],[4.5,3.76]]},{c:0,w:2.4,d:1,p:[[28,3.76],[41,3.76]]},
 /* 8-12 town: four sides and the middle street */ {c:0,w:1.3,d:0,p:[[-25.6,-4.5],[-2.6,-4.5]]},{c:0,w:1.3,d:0,p:[[-2.6,-4.5],[-2.6,13.6]]},{c:0,w:1.3,d:0,p:[[-2.6,13.6],[-25.6,13.6]]},{c:0,w:1.3,d:0,p:[[-25.6,13.6],[-25.6,-4.5]]},{c:0,w:1.2,d:0,p:[[-14.1,-4.5],[-14.1,13.6]]},
 /* 13, 14 driveways: Pertamina office, Pemda office */ {c:0,w:1.2,d:0,p:[[6.41,-30],[17.4,-30]]},{c:0,w:1.2,d:0,p:[[35.4,3.76],[35.4,.2]]}];
/* truck road: depot's south gate to the block's east street (the trucks continue along it) */
const HWYW=[[42.8,-30],[40,-24.6],[34,-18],[29,-14.2],[26.06,-13]],HWY=rdCurve(HWYW);
const ROADS=RW.map(r=>r.c?rdCurve(r.p):rdLine(r.p));
{const dc=document.createElement('canvas');dc.width=64;dc.height=4;const x=dc.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,30,4);const dt=new T.CanvasTexture(dc);dt.wrapS=T.RepeatWrapping;dt.anisotropy=8;
 const shM=L(0xe4e9ef),asM=L(K.road,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),daM=new T.MeshBasicMaterial({map:dt,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const cap=(p,r,y,m)=>{const w=E(p[0],p[1]),c=new T.Mesh(new T.CircleGeometry(r,20).rotateX(-Math.PI/2),m);c.position.set(w.x,y,w.z);c.receiveShadow=true;G0.add(c);};
 const lay=(P,w,d)=>{ribbon(P,w+.55,.02,shM);ribbon(P,w,.03,asM);if(d){const m=ribbon(P,.13,.036,daM,false,.13/1.7);m.receiveShadow=false;}
   [P[0],P[P.length-1]].forEach(p=>{cap(p,w/2+.275,.02,shM);cap(p,w/2,.03,asM);});};
 RW.forEach((r,k)=>lay(ROADS[k],r.w,r.d));lay(HWY,1.9,1);
 /* the north road turns at the driveway; the ring and the east road meet the depot gates */
 [[6.41,-30],[40,-24.6]].forEach(p=>{const q=w2en(p);cap(q,1.15,.02,shM);cap(q,.9,.03,asM);});}
/* Static scenery in one batch per area */
const W=batch(),place=(e,n,ry,s,f)=>{const p=E(e,n);W.at(p.x,0,p.z,ry,s,f);};
const peak=(e,n,r,h,c=0x86b58c,top=0xb9a893)=>place(e,n,0,1,b=>b.cyl(r,h*.42,0,0,0,c,r*.66,9).cyl(r*.66,h*.33,0,h*.42,0,0x78a884,r*.32,9).cyl(r*.32,h*.25,0,h*.75,0,top,r*.1,9));
peak(61,17,13,17,0x8fbd94,0xa89a8d);peak(42,30,9,9);peak(-8,30,10,12);peak(-3,37,7,8);peak(-45,24,9,8);peak(-60,30,9,9);peak(-74,36,7,6);peak(-31,28,7,6);
[[-30,9,10,6],[-24,18,9,6],[20,14,9,7],[8,24,10,7],[-52,2,9,4],[48,6,7,5],[6,38,9,4]].forEach(([e,n,w,d],i)=>place(e,n,.2*i,1,b=>b.box(w,.05,d,0,.01,0,[0xc7dfae,0xd2e4b4,0xbcd9a6][i%3],1.5)));
/* depot, jetty */
place(DP[0],DP[1],0,1,b=>{b.box(10,.08,9.4,0,0,0,0xeef2f7,1);[[-2.6,-2.4],[1.2,-2.6],[-2.8,1.2],[1,1.1]].forEach(([x,z],i)=>b.cyl(1.55,2,x,.08,z,K.white,1.55,26).cyl(1.57,.34,x,1.35,z,i%2?K.navy:K.red,1.57,26).cyl(1.5,.06,x,2.08,z,K.grey,1.2,26));b.box(.16,.14,9,3.1,.25,0,K.mid).box(6,.14,.16,0,.25,-.7,K.mid).box(2.2,.9,1.5,3.7,.06,3.3,K.white,.1).box(2.4,.16,1.7,3.7,.96,3.3,K.red,.1);});
const J0=E(60.5,-8.5);W.box(15,.22,.9,J0.x+7.2,-.5,J0.z,0xcfd7e2);for(let i=0;i<7;i++)W.cyl(.14,1.1,J0.x+1.5+i*2.1,-1.5,J0.z,K.mid,.14,8);W.box(2.4,.26,2.4,J0.x+14.4,-.5,J0.z,0xcfd7e2);
/* Pertamina offices and stage tower */
place(KP[0],KP[1],0,1,b=>{b.box(15,.08,8,0,0,0,0xeef2f7,1);b.at(-5,.08,0,0,.5,b=>b.box(5,4,4.4,0,0,0,K.white,.2).box(5.2,.5,4.6,0,4,0,K.red,.2).lit(4.2,.9,.06,0,1,2.2).lit(4.2,.9,.06,0,2.5,2.2).lit(.06,.9,3.4,2.5,2.5,0));b.at(-.6,.08,0,0,.52,b=>{b.box(5.2,6.2,4.6,0,0,0,K.white,.2).box(5.4,.5,4.8,0,6.2,0,K.red,.2);for(let i=0;i<3;i++)b.lit(4.4,.9,.06,0,1+i*1.6,2.3).lit(.06,.9,3.6,2.6,1+i*1.6,0);});b.at(4.4,.08,0,0,.6,tower);});
place(TP[0],TP[1],0,1,b=>b.cyl(1.1,.3,0,0,0,K.white,1.1,24).cyl(.16,1,0,.3,0,K.dark,.16,10).box(1.1,4.5,.8,0,1.2,0,K.navy,.2));
const lamps=SCOL.map((c,i)=>{const q=dyn(gSph(.4),0x6d788a,G0);q.position.copy(E(...TP)).add(V(0,1.85+i*1.05,.46));return q;});
/* governor's office, official board */
place(PP[0],PP[1],0,.62,pemda);place(BP[0],BP[1],0,.62,b=>b.box(.2,3.4,.2,-1.7,0,0,K.dark).box(.2,3.4,.2,1.7,0,0,K.dark).box(4.6,2.3,.3,0,1.6,0,K.navy,.1));
const bd=(()=>{const q=batch();q.lit(3.6,.28,.1,0,3.1,.2,K.white,K.white).lit(2.8,.28,.1,-.4,2.5,.2,K.white,K.white).lit(1.9,.34,.1,-.85,1.85,.2,0x2e8b57,0x57d491);const g=q.mesh(G0);g.position.copy(E(...BP));g.scale.setScalar(.62);return g;})();
/* residents */
const HOUSE=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){if(Math.abs(i)+Math.abs(j)>5||i===0||j===-3)continue;const p=E(...WP);HOUSE.push([p.x+i*2.9+(rnd()-.5)*.4,p.z+j*2.75+(rnd()-.5)*.4]);}
HOUSE.forEach(([x,z],i)=>W.at(x,0,z,0,.66,b=>house(b,0,0,[K.brick,K.red,0xc98a5b,K.blue][i*7%4])));
[[-76,22],[-60,15],[-44,11],[-33,36],[-12,50],[20,44],[36,40],[70,14],[80,5],[50,-13],[9,-47],[15,-38],[6,-50],[-36,2],[-66,44]].forEach(([e,n])=>{for(let k=0;k<4;k++)place(e+(rnd()-.5)*6,n+(rnd()-.5)*5,0,.6,b=>house(b,0,0,[K.brick,0xc98a5b,K.red][k%3]));});
W.mesh(G0);
/* the main station block */
{const b=batch();b.box(47,.06,38,0,0,0,0xf4f6f9,3);b.box(47,.04,6.6,0,.06,14.6,K.road,.4).box(3.8,.045,31,-19.7,.06,-1.6,K.road,1).box(35,.046,3.8,-4,.06,-15.3,K.road,1).box(4.2,.05,38,19.6,.06,0,K.road,.4).box(4,.05,8,-3.5,.06,8.6,K.road,.4);
for(let i=0;i<12;i++)b.box(1.8,.06,.15,-21.5+i*3.6,.08,14.7,K.white);
b.box(8,.07,9,12.6,.05,-9,0xa9d6b3,.9).box(9.6,.07,16,-12.4,.05,1.6,0xa9d6b3,.9).box(7,.07,4.4,12.8,.05,8.6,0xa9d6b3,.9);
b.at(5.4,.05,.8,0,1.15,station);b.at(4.6,.05,-8.4,0,1.1,shop);b.cyl(3.4,.4,-8.5,.05,-9,K.grey,3.4,40).box(11,.26,.3,0,.1,-11.4,K.mid).box(12,.26,.3,11,.1,-12.2,K.mid);
house(b,-14,5.4,K.brick,0,1);house(b,-14.6,-.6,K.red,0,.9);b.at(-9,.05,5.4,0,.86,gate);
palm(b,-16.2,2.6,1,1);palm(b,14.8,-11.6,1.15,1);palm(b,11,-6.2,1,3);palm(b,14.6,9,.95,2);tree(b,14.4,-7);tree(b,10.8,9.4);tree(b,-16,8.2,.9);tree(b,-9.6,-1.4);
man(b,2.6,4.6,K.red,0,1.2);man(b,9.2,-.4,K.red,0,1.2);b.at(8.4,.1,.9,0,1.05,car(K.white));b.at(4,.1,.9,0,1.05,car(K.mid));b.mesh(hero);halo(hero,5.4,1,20,14,.2);}
const TH0=6.6,tr=3,tx=-8.5,tz=-9,liq=dyn(gCyl(tr-.1,tr-.1,1,40),K.red,hero),glass=new T.Mesh(gCyl(tr,tr,TH0,40),new T.MeshLambertMaterial({color:0xbfd9f2,transparent:true,opacity:.34,depthWrite:false}));
liq.position.set(tx,.45,tz);glass.position.copy(liq.position);hero.add(glass);{const ring=L(K.mid);for(let i=1;i<=6;i++){const q=new T.Mesh(new T.TorusGeometry(tr+.02,i===6?.1:.035,6,48).rotateX(Math.PI/2),ring);q.position.set(tx,.45+i*TH0/6,tz);hero.add(q);}}
/* other stations: a handful spread over the island, plus the main one (fewer, so the map stays readable) */
const NST=14;
const keep=[[...HP,17],[...WP,12],[...KP,8],[...PP,5],[...DP,8],[...TP,3],[...BP,3],[61,17,14],[42,30,10],[-8,30,11],[-45,24,9],[-60,30,9]],free=(e,n,g=0)=>keep.every(k=>Math.hypot(e-k[0],n-k[1])>k[2]+g);
const ST39=[];const add=(e,n,g)=>{if(ST39.length<NST&&inside(e,n)&&shore(e,n)>2.2&&free(e,n)&&ST39.every(p=>Math.hypot(p[0]-e,p[1]-n)>g))ST39.push([e,n]);};
/* stations stand beside the roads, alternating sides; never in an open field */
{const side=(r,i,d)=>{const a=r[Math.max(0,i-1)],b=r[Math.min(r.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[r[i][0]-y/l*d,r[i][1]+x/l*d];};
 [5,2,4,7,3,0,1,6].forEach(k=>{const r=ROADS[k],w=RW[k].w;for(let i=4;i<r.length-4;i+=3){const q=side(r,i,(i%2?1:-1)*(w/2+2.1));add(q[0],q[1],7.5);}});
 const near=(e,n)=>ROADS.some((r,k)=>RW[k].c&&r.some(p=>Math.hypot(p[0]-e,p[1]-n)<RW[k].w/2+2.6));for(let i=0;i<4000&&ST39.length<NST;i++){const e=-95+rnd()*185,n=-52+rnd()*110;if(near(e,n)&&!ROADS.some(r=>r.some(p=>Math.hypot(p[0]-e,p[1]-n)<1.6)))add(e,n,16);}}
const TOWN=ST39.map((p,i)=>[Math.hypot(p[0]-HP[0],p[1]-HP[1]),i]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(p=>p[1]);
function inst(f,list,s){const q=batch();f(q);const m=q.mesh(),O=new T.Object3D();return m.children.map(c=>{const I=new T.InstancedMesh(c.geometry,c.material,list.length);list.forEach((p,i)=>{O.position.set(p[0],p[3]||0,p[1]);O.rotation.y=p[2]||0;O.scale.setScalar((p[4]||1)*s);O.updateMatrix();I.setMatrixAt(i,O.matrix);});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.userData=c.userData;if(c.userData.n){glows.splice(glows.indexOf(c),1);glows.push(I);}G0.add(I);return I;});}
inst(b=>{b.box(2.5,.1,2,0,0,0,0xf4f6f9,.2);for(const x of[-.75,.75])b.box(.16,1.2,.16,x,.1,0,K.white);b.box(.4,.6,.4,0,.1,0,K.white).box(2.3,.4,1.8,0,1.25,0,K.red,.2);},ST39.map(p=>{const w=E(...p);return[w.x,w.z];}),1);
const poles=ST39.concat([HP]).map((p,i)=>{const w=i<NST?E(...p):hw(5.4,0,.8);return[w.x,w.z,0,i<NST?1.6:2.9];});
inst(b=>b.cyl(.07,1.5,0,0,0,K.dark,.07,6),poles,1);
const pins=new T.InstancedMesh(new T.SphereGeometry(.62,14,10),new T.MeshBasicMaterial({color:0xffffff}),NST+1);{const O=new T.Object3D();poles.forEach((p,i)=>{O.position.set(p[0],p[3]+1.8,p[1]);O.scale.setScalar(i===NST?1.25:1);O.updateMatrix();pins.setMatrixAt(i,O.matrix);pins.setColorAt(i,new T.Color(SCOL[0]));});pins.frustumCulled=false;G0.add(pins);}
/* vegetation */
{const nearRoad=(e,n)=>ROADS.some(r=>r.some((p,i)=>i%2===0&&Math.hypot(p[0]-e,p[1]-n)<2.2))||HWY.some(p=>Math.hypot(p[0]-e,p[1]-n)<2.6),A=[],B=[];for(let i=0;i<5200&&(A.length<190||B.length<60);i++){const e=-97+rnd()*188,n=-57+rnd()*116;if(!inside(e,n)||!free(e,n,-2)||nearRoad(e,n)||ST39.some(p=>Math.hypot(p[0]-e,p[1]-n)<3))continue;const d=shore(e,n),w=E(e,n),s=.8+rnd()*.5;if(d<4&&d>1.2&&B.length<60)B.push([w.x,w.z,rnd()*6,0,s*.8]);else if(d>3&&A.length<190&&(rnd()<.35||e<-40))A.push([w.x,w.z,0,0,s]);}
const ico=new T.IcosahedronGeometry(.8,1),ig=ico.index?ico.toNonIndexed():ico;inst(b=>b.cyl(.12,.7,0,0,0,K.trunk,.1,6).g(ig,0,1.25,0,0x6fb07d),A,1);
inst(b=>{for(let i=0;i<3;i++)b.cyl(.12,.9,i*i*.06,i*.85,0,K.trunk,.1,6);for(let i=0;i<7;i++)b.at(.3,2.6,0,i*.9,1,b=>b.g(gBox(1.3,.06,.36),.6,0,0,K.leaf,0,0,-.35));},B,1);}
/* ship */
const ship=(()=>{const q=batch();q.box(9.6,1.1,2.3,0,-.1,0,K.navy,1.05).box(9.7,.28,2.4,0,-.3,0,0xb5121a,1.1).box(9.2,.12,2,0,1,0,0xc9825d,.9);q.box(1.5,1.9,1.8,-3.6,1.1,0,K.white,.2).box(1.7,.3,2,-3.6,2.5,0,K.white,.1).lit(.1,.35,1.5,-2.82,2.1,0,0x3c5575,K.lamp).cyl(.28,.9,-4.1,2.8,0,K.red,.28,12);q.box(6,.14,.16,.8,1.3,0,K.grey).box(6,.1,.1,.8,1.25,.5,K.grey).box(6,.1,.1,.8,1.25,-.5,K.grey);for(let i=0;i<4;i++)q.cyl(.3,.26,-1.4+i*1.5,1.1,0,K.white,.3,12);q.box(.12,1.5,.12,4.2,1,0,K.dark);const g=q.mesh(G0);g.rotation.y=Math.PI;return g;})();
const BERTH=V(J0.x+14.6,-1.5,J0.z+2.6),FAR=V(J0.x+31,-1.5,J0.z+6);
const wake0=new T.Mesh(new T.PlaneGeometry(7,1.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false}));G0.add(wake0);
/* 11 October (scene 4): the berth stands empty, a blinking dashed hull where the tanker should be, while the tanker
   waits out high waves further out to sea. Sources: due to berth 06.30 WITA, berthed about 22.00 WITA (Suara.com,
   16 Oct); high waves at the jetty kept the ship from berthing (ESDM, 14 Oct). */
const FLASH=new T.Color(0xf4f6ff),STORM=BERTH.clone().add(FAR.clone().sub(BERTH).multiplyScalar(2.25)),farNow=FAR.clone();
const ghost=(()=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:0xd0181e,transparent:true,opacity:0,depthWrite:false}),Lh=10,Wh=2.7,
  pts=[[Lh/2,-Wh/2],[-Lh/2+1.5,-Wh/2],[-Lh/2,0],[-Lh/2+1.5,Wh/2],[Lh/2,Wh/2],[Lh/2,-Wh/2]],dash=.75,gap=.5;
  for(let k=0;k<pts.length-1;k++){const [x0,z0]=pts[k],[x1,z1]=pts[k+1],len=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(z1-z0,x1-x0);
   for(let u=0;u<len-.1;u+=dash+gap){const l=Math.min(dash,len-u),q=new T.Mesh(new T.PlaneGeometry(l,.32).rotateX(-Math.PI/2),m);const c=u+l/2;
    q.position.set(x0+Math.cos(ang)*c,0,z0+Math.sin(ang)*c);q.rotation.y=-ang;q.renderOrder=3;g.add(q);}}
  const fill=new T.Mesh(new T.PlaneGeometry(Lh-.6,Wh-.4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xd0181e,transparent:true,opacity:0,depthWrite:false}));fill.renderOrder=2;g.add(fill);
  g.position.copy(BERTH).setY(-1.2);g.visible=false;G0.add(g);return{g,m,fill};})();
const storm=(()=>{const g=new T.Group();g.visible=false;G0.add(g);
  const cm=new T.MeshLambertMaterial({color:0x4d5866,transparent:true,opacity:0,depthWrite:false});
  [[0,0,0,5.2],[4.4,-.6,1.5,4],[-4.6,-.4,-1,4.3],[1.5,.8,-3.4,3.6],[-1.8,.4,3.4,3.4],[7.6,-1.2,-1.4,2.8]].forEach(([x,y,z,r])=>{const c=new T.Mesh(new T.IcosahedronGeometry(r,1),cm);c.position.set(x,15+y,z);c.scale.y=.55;g.add(c);});
  const N=150,pos=new Float32Array(N*6),sp=[];for(let k=0;k<N;k++){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*10;sp.push([Math.cos(a)*r,Math.random()*16-2,Math.sin(a)*r,9+Math.random()*5]);}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(pos,3));const rm=new T.LineBasicMaterial({color:0x8ea3b8,transparent:true,opacity:0,depthWrite:false});const rain=new T.LineSegments(rg,rm);rain.frustumCulled=false;g.add(rain);
  const gc=document.createElement('canvas');gc.width=gc.height=128;{const x=gc.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);}
  const dm=new T.MeshBasicMaterial({color:0x123a5c,alphaMap:new T.CanvasTexture(gc),transparent:true,opacity:0,depthWrite:false}),dark=new T.Mesh(new T.PlaneGeometry(34,34).rotateX(-Math.PI/2),dm);dark.position.y=-1.42;dark.renderOrder=1;g.add(dark);
  const caps=[],rings=[];for(let k=0;k<22;k++){const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}),a=k/22*Math.PI*2+Math.random()*.4,r=3.2+Math.random()*10;
   const q=new T.Mesh(new T.PlaneGeometry(2.6,.42).rotateX(-Math.PI/2),m);q.position.set(Math.cos(a)*r,-1.3,Math.sin(a)*r);q.rotation.y=-a+Math.PI/2;q.renderOrder=3;g.add(q);caps.push([q,m,Math.random()*6.3]);}
  for(let k=0;k<3;k++){const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}),q=new T.Mesh(new T.RingGeometry(.92,1,48).rotateX(-Math.PI/2),m);q.position.y=-1.32;q.renderOrder=3;g.add(q);rings.push([q,m,k/3]);}
  g.position.copy(STORM).setY(0);
  return{g,cm,rm,rain,pos,sp,dm,caps,rings,flash:0,next:2.2};})();
api.shipSea=()=>{v.ship=0;farNow.copy(STORM);};api.shipIn=()=>{v.ship=1;v.storm=0;};
/* causal links */
const chev=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(255,255,255,.42)';x.fillRect(0,12,64,40);x.strokeStyle='#fff';x.lineWidth=11;x.lineJoin='round';x.lineCap='round';x.beginPath();x.moveTo(20,14);x.lineTo(42,32);x.lineTo(20,50);x.stroke();return c;})();
const links=[];function link(pts,w,y,n=80){const t=new T.CanvasTexture(chev);t.wrapS=T.RepeatWrapping;t.anisotropy=8;const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.5,polygonOffset:true,polygonOffsetFactor:-2});const o={m,t,mesh:ribbon(smooth(pts,n),w,y,m,false,.5),c:new T.Color(0xffffff),o:.5,v:0};o.mesh.receiveShadow=false;o.mesh.renderOrder=2;links.push(o);return o;}
const shipEn=en(BERTH),LK={sea:link([[-70,-74],[-25,-82],[30,-78],[74,-66],[94,-46],[shipEn[0]+6,shipEn[1]-6]],2.2,-1.36,120),road:link(HWY.map(p=>[p[0]+.2,p[1]+2]),1.5,.1),fear:link([[9,4.5],[4,14],[-4,18.5],[-10,17.5]],1.9,.12),buy:link([[-16,-1.5],[-14,-7],[-9,-11],[-3.5,-12.5]],1.9,.12),data:link([[20,3.5],[24,9],[29,10.5],[33,10]],1.7,.12),prop:link([[42,3],[42,-6],[37.5,-15],[32,-20.5]],1.7,.16),rule:link([[23.5,-27],[17.5,-29],[12.5,-26.5],[12.5,-24.5]],1.7,.12)};
/* trucks: 1 = 500 KL, six on a normal day */
const TR=HWY.map(p=>E(p[0],p[1]));TR.push(hw(19.6,0,-14),hw(19.6,0,12));const TL=[0];for(let i=1;i<TR.length;i++)TL.push(TL[i-1]+TR[i].distanceTo(TR[i-1]));const TT=TL[TL.length-1];
const onT=d=>{let i=1;while(i<TL.length-1&&TL[i]<d)i++;const k=(d-TL[i-1])/(TL[i]-TL[i-1]),a=TR[i-1],b=TR[i];return[a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,Math.atan2(-(b.z-a.z),b.x-a.x)];};
const tankB=b=>{b.box(1.15,1.35,1.35,2.35,.35,0,K.navy,.18).lit(.06,.5,1.1,2.92,.95,0,0x3c5575,0x9fb6d6).box(4.1,.22,1.2,-.05,.42,0,K.dark);b.g(gCyl(.74,.74,3.7,22),1.6,1.32,0,K.white,0,0,Math.PI/2);b.g(gCyl(.755,.755,1.5,22),.6,1.32,0,K.blue,0,0,Math.PI/2);for(const x of[-1.4,-.7,2.3])b.g(gCyl(.36,.36,1.36,16),x,.36,-.68,K.dark,Math.PI/2);};
const RANK=[0,5,2,7,4,9,1,6,3,8],mkT=f=>{const q=batch();q.at(0,0,0,0,.5,f);return q.mesh();},tkA=clones(mkT(tanker),6,G0),tkB=clones(mkT(tankB),4,G0),tk=RANK.map(r=>({r,m:r<6?tkA[r]:tkB[r-6],v:0}));
const gm=new T.MeshBasicMaterial({color:0xd0181e,transparent:true,opacity:.38,depthWrite:false}),gh=RANK.map(r=>{if(r>5)return null;const g=new T.Group(),a=new T.Mesh(gRb(2,.95,.75,.2),gm),b=new T.Mesh(gRb(.6,.7,.7,.1),gm);a.position.set(-.1,.2,0);b.position.set(1.2,.18,0);g.add(a,b);G0.add(g);return g;});
/* queue around the block */
const P=[[11.5,6.5],[-3.5,6.5],[-3.5,12.9],[-19.7,12.9],[-19.7,-15.3],[12,-15.3]],seg=[];let LEN=0;for(let i=1;i<P.length;i++){const dx=P[i][0]-P[i-1][0],dz=P[i][1]-P[i-1][1],l=Math.hypot(dx,dz);seg.push([LEN,l,dx/l,dz/l,P[i-1]]);LEN+=l;}
const onQ=d=>{const q=seg.find(q=>d<=q[0]+q[1])||seg[seg.length-1],e=d-q[0];return[q[4][0]+q[2]*e,q[4][1]+q[3]*e,Math.atan2(q[3],-q[2])];};
const pair=(a,c)=>b=>{b.at(.1,0,-.42,0,1,moto(a));b.at(-.35,0,.5,0,1,moto(c));};
const pool=(f,n,p)=>{const q=batch();f(q);const m=q.mesh();return m.children.map(c=>{const I=new T.InstancedMesh(c.geometry,c.material,n);I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.userData=c.userData;if(c.userData.n){glows.splice(glows.indexOf(c),1);glows.push(I);}p.add(I);return I;});};
const kinds=[car(K.navy),pair(K.red,K.blue),car(K.white),car(K.blue),pair(K.green,K.navy),car(K.mid),pair(K.off,K.red),car(K.red)].map(f=>pool(f,8,hero));
const crowd=(()=>{const q=batch();[[-6,9.6,K.red],[-5.4,10.4,K.blue],[-12,10.6,K.brick],[-13,10.3,K.off],[-17.2,9.4,K.red],[-17.3,-4.6,K.blue],[-17.1,-5.6,K.green],[-11,-13,K.red],[-3,-13,K.blue]].forEach(a=>man(q,a[0],a[1],a[2],0,1.15));return q.mesh(hero);})();
/* worry over the houses, and riders heading to the station */
const BUB=HOUSE.map((h,i)=>[h,(i*13)%HOUSE.length]).sort((a,b)=>a[1]-b[1]).map(a=>a[0]).slice(0,24),bub=pool(b=>{b.lit(1.9,1.35,.34,0,0,0,0xe31e24,0xff4d50).lit(.36,.36,.34,-.45,-.28,0,0xe31e24,0xff4d50).lit(.22,.62,.1,0,.52,.2,K.white,K.white).lit(.22,.2,.1,0,.2,.2,K.white,K.white);},24,G0);bub.forEach(b=>b.castShadow=false);
const BUY=smooth([[-12,3],[-15,-1.5],[-13,-7],[-8,-11],[-2,-12.5],[3,-15]],60).map(p=>E(...p)),riders=pool(b=>b.at(0,0,0,0,.62,moto(K.red)),10,G0);
const bar=(()=>{const g=new T.Group(),q=batch();q.box(.6,1.5,.6,0,0,0,K.red,.1);q.mesh(g);const a=new T.Group(),p=batch();for(let i=0;i<5;i++)p.box(.95,.24,.24,-.45-i*.95,0,0,i%2?K.dark:K.red);p.mesh(a);a.position.y=1.35;g.add(a);g.arm=a;g.position.set(-1.2,.05,11);hero.add(g);return g;})();
/* seven sensors where things happen */
const SP=[hw(3.2,0,3.4),hw(-3.5,0,9),E(-12,12),hw(9.6,0,-3.4),hw(-4.4,0,-9),hw(-19.7,0,4),E(...ST39[0]).add(V(1.6,0,1.2))],SY=[2.9,2.4,2.6,3.6,3.2,2.4,2.6];
const sens=SP.map((p,i)=>{const g=new T.Group(),q=batch();q.cyl(.07,SY[i],0,0,0,K.dark,.07,8);q.mesh(g);const d=dyn(gSph(.52),SCOL[0],g);d.position.y=SY[i];g.position.copy(p);G0.add(g);const t=tag(p.clone().add(V(0,SY[i]+.9,0)),String(i+1),[0,1,3].includes(i)?'n later':'n',()=>sensOn>.6&&([13,16,18].includes(S.i)&&!(S.i===18&&S.qa>3)||S.i===19&&S.mon<4||S.i===20&&S.last===1));hit(p.clone(),2.4,SY[i]+1.4,2.4,()=>bump(i,(S.lv[i]+1)%4),()=>S.i===13,IND[i][0],2);return{g,d,l:-1,t};});let sensOn=0;
/* courier for the first 24 hours */
const rd=(()=>{const q=batch();q.at(0,0,0,0,.95,b=>{moto(K.red)(b);b.box(.5,.42,.46,-.62,.72,0,K.red,.06);});return q.mesh(G0);})();
const PLC={14:[[30.5,9],[53,-6],[27,-9.2],[2,6.5]],15:[[30.5,9],[42,4.6],[53,-6],[27,-9.2],[30,-21.5]]},VIA={14:[[],[[36,4.2],[42,-6],[47.5,-10]],[[47.5,-10],[41,-12],[34,-11]],[[26,2],[12,8]]],15:[[],[[36,4.2]],[[42,-6],[47.5,-10]],[[47.5,-10],[41,-12],[34,-11]],[[34,-11],[36,-15]]]};
for(const o of[PLC,VIA])for(const k in o)o[k]=o[k].map(p=>Array.isArray(p[0])||!p.length?p.map(q=>E(...q)):E(...p));
let rp=PLC[15][0].clone(),rs0=0,ri0=0,way=[];
/* holiday gate decorations for March */
const penjor=(()=>{const q=batch();for(let i=0;i<9;i++){const p=[-20+i*4.8,10.8];q.at(p[0],0,p[1],0,1.35,b=>{for(let k=0;k<6;k++)b.cyl(.09,1,k*k*.06,k*.95,0,0xd9b25a,.08,6);b.box(.06,1.3,.5,2.1,4.2,0,0xf6e2a4).sph(.22,2.1,4.1,0,K.red);});}const g=q.mesh(hero);return g;})();
/* clouds, only from high up */
const cloudM=new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}),clouds=[[-70,-20,1.2],[-30,60,1],[40,62,1.3],[96,30,1.1],[100,-60,1.4],[-104,10,1],[20,-72,.9]].map(([e,n,s])=>{const g=new T.Group();[[0,0,0,5],[5,-.6,1,3.8],[-5,-.8,.6,3.6],[1.5,1.4,-1,3.6]].forEach(([x,y,z,r])=>{const m=new T.Mesh(gSph(1),cloudM);m.scale.set(r,r*.55,r*.8);m.position.set(x,y,z);g.add(m);});g.position.copy(E(e,n,26));g.scale.setScalar(s);g.e0=e;g.n0=n;G0.add(g);return g;});
/* March traffic and everyday cars on the main road */
const drive=[[car(K.red),16.6,3.2,0],[car(K.blue),16.6,3.2,17],[moto(K.navy),16.4,3.8,30],[car(K.white),16.6,3.2,9],[car(K.mid),16.6,3.2,25],[car(K.navy),16.6,3.2,36]].map(([f,z,v,o],i)=>{const q=batch();q.at(0,0,0,0,1,f);return[q.mesh(hero),z,v,o,i];});

/* ---------- State of the whole island, from the same data for every scene ---------- */
const QD={4:3,11:9,12:20,13:28,14:34,15:39,16:45},WD={11:4,12:12,13:16,14:19,15:21,16:23},FADE=[.77,.5,.25,.12,.06];
function actual(d,R){const q=x=>QD[Math.min(x,16)]||2,w=x=>WD[Math.min(x,16)]||0;return{truck:Math.round(IN[d-1]/500),ghost:IN[d-1]<.7*NIN,stock:(R<17?path(R):STOCK)[d-1]/NOUT,queue:d<11?q(d):d<R?q(d):q(R-1)*FADE[Math.min(4,d-R)],worry:d<11?0:d<R?w(d):w(R-1)*FADE[Math.min(4,d-R)],ship:d===11?0:1,bar:d>=R&&d<R+5?1:0,dec:d>=R?1:0,data:d>=R?1:0,prop:d>=R?1:0,pin:lv5(R<17?path(R):STOCK)[d-1],stage:-1,sens:0,board:0,load:0,penjor:0,busy:0};}
/* What-if state: the same island, driven by the levers */
function simState(d){const A=S.sim,L=S.L,r=k=>k<11?1:Math.min(1.35,A.W[k-1]/SIM0.W[k-1]),R=L.R,ok=k=>k<11||A.W[k-1]>.02,q=k=>k<11?(QD[k]||2):ok(k)?(QD[Math.min(k,16)]||2)*r(Math.min(k,16)):3,w=k=>k<11||!ok(k)?0:(WD[Math.min(k,16)]||0)*r(Math.min(k,16)),on=d>=R&&A.W[R-2]>.05,f=on?FADE[Math.min(4,d-R)]:1,e=on?R-1:d;
 return{truck:Math.round(A.I[d-1]/500),ghost:A.I[d-1]<.7*NIN,stock:A.S[d-1]/NOUT,queue:Math.max(2,q(e)*f),worry:w(e)*f,ship:d>=11&&d<11+L.ship?0:1,bar:on&&d<R+5?1:0,dec:on?1:0,data:on||L.quota&&d>11||L.msg&&d>11?1:0,prop:on?1:0,pin:lv5(A.S,A.I)[d-1],stage:-1,sens:0,board:L.msg&&d>11?1:0,load:0,penjor:0,busy:0};}
function brState(){if(S.mt>0){const a=actual(3,17),k=S.mt;   /* the reveal from the cover: the case's disruptions one by one */
   if(k>=1){a.stock=.5;a.pin=2;}if(k>=2)a.queue=30;if(k>=3)a.worry=16;if(k>=4){a.truck=3;a.ghost=true;}if(k>=5)a.ship=0;if(k>=6)a.bar=1;return a;}
 const a=actual(3,17),o={k:['s','t','c','w','q'],t:['t','c','w','q'],w:['w','q','c']}[S.br]||[],on=x=>o.indexOf(x)>=0&&o.indexOf(x)<=S.bs+(S.br==='w'?-1:0)+(S.br==='w'&&x==='w'?1:0);
 if(on('s'))a.ship=0;if(on('t')){a.truck=3;a.ghost=true;}if(on('c')){a.stock=.5;a.pin=2;}if(on('w'))a.worry=16;if(on('q'))a.queue=30;return a;}
function target(){const i=S.i,d=S.day;let a=i===11?simState(d):i===1?brState():i===21?labState():actual(d,17);
 if(i===4){a.ship=S.sh>=2?1:0;a.storm=S.sh>=2?0:1;}   /* 11 Oct: tanker held at sea, then rushed in */
 if(i===5&&!S.done){a.stock=STOCK[9]/NOUT;a.pin=1;a.queue=3;}
 if(i===12&&S.opt===2){a=actual(16,14);a.stage=1;a.data=a.prop=a.dec=1;}
 if(i===13){const l=S.lv;a=Object.assign(actual(3,17),{stock:[1.1,.86,.6,.26][l[4]],pin:l[4],queue:[2,12,28,45][Math.max(l[3],l[5],l[1])],worry:[0,7,15,24][l[2]],stage:S.stage,sens:1,data:1,prop:S.stage>1?1:0,dec:0,lv:l,out:l[6]});}
 if(i===14){a=Object.assign(actual(4,17),{stage:1,sens:1,lv:[0,0,0,0,1,0,0],data:1,board:S.step>2?1:0,prop:S.step>2?1:0});}
 if(i===15){const k=S.step;a=Object.assign(actual(k>3?12:11,17),{stage:2,sens:1,lv:[0,0,0,0,2,0,0],data:1,prop:k>3?1:0,board:1,queue:[9,10,10,8,7][k],worry:[4,4,4,3,2][k],ship:k>3?1:0});}
 if(i===16&&S.prot){a=actual(16,14);a.stage=1;a.sens=1;a.board=1;a.data=a.prop=a.dec=1;a.lv=[0,0,0,0,1,0,0];}
 if(i===17){const v=FOMO[S.mode][S.h],k=v>=100?3:v>=85?2:v>=70?1:0;a=Object.assign(actual(3,17),{load:v,queue:Math.max(2,(v-62)*.7),worry:S.h===0?3:Math.max(0,(v-60)*.38),stage:S.mode?FST[S.h]:-1,sens:S.mode,lv:[0,0,FST[S.h],k,0,0,0],data:S.mode,prop:S.mode&&S.h>0&&S.h<3?1:0,board:S.mode});}
 if(i===18){a=Object.assign(actual(11,17),{stage:2,sens:1,lv:[0,0,0,0,2,0,0],data:1,prop:1,queue:7,worry:3});}
 if(i===19){a.penjor=S.mon>=2?1:0;a.busy=S.mon===2?1:0;a.sens=S.mon>=1?1:0;a.stage=S.mon>=1?0:-1;a.data=S.mon>=1?1:0;a.lv=[0,0,0,0,0,0,0];}
 if(i===20){const o=S.ok;a.stage=o[0]?0:-1;a.sens=o[1];a.data=o[1];a.lv=[0,0,0,0,0,0,0];a.prop=a.dec=o[3];a.board=o[3];}
 if(i===22){a=Object.assign(actual(11,17),{stage:2,sens:1,lv:[0,0,0,0,2,0,0],data:1,prop:1,dec:1,board:1,queue:6,worry:2});}
 return a;}
/* Labels */
const sysL=()=>S.i===1||(S.i===12&&S.opt===0)||(S.i===20&&S.last<0&&!S.ok.every(Boolean))||(S.i===21&&S.focus<0),kmOff=()=>!small()||S.i!==1;
const t_=(p,txt,cls,on,dx)=>tag(p,txt,cls,on,dx);
const tShip=t_(V(),'Kapal','',()=>sysL()&&!(S.i===1&&S.br==='k')||S.i===14&&S.step===1),tDep=t_(E(57,-2,4.6),'Depot BBM','',()=>sysL()||S.i===4||(S.i===15&&S.step===2)||(S.i===14&&S.step===1)),tTrk=t_(E(44,-12,2.2),'Truk','',()=>sysL()),tSpb=t_(hw(5.4,9.4,.8),'SPBU','',()=>sysL()||[8,10].includes(S.i)),tWrg=t_(E(-12,9,5),'Warga','',()=>sysL()||[6,8].includes(S.i)),tKan=t_(E(39,8,7.2),'Pertamina','',()=>sysL()||[9,10].includes(S.i)||(S.i===12&&S.opt===2)),tPem=t_(E(27,-23,4.6),'Pemda','',()=>sysL()||[9,10].includes(S.i)||(S.i===12&&S.opt===2)||(S.i===15&&S.step===4)||(S.i===18&&S.qa===2));
const tStk=t_(hw(tx,TH0+2,tz),'','big red',()=>[3,5,7,8,10].includes(S.i)||(S.i===18&&S.qa===0)),tQ=t_(hw(-19.7,2.6,11),'Antrean 4–8 jam','big red',()=>S.i===7&&S.done),tK1=t_(E(0,16.6,.5),'Antrean terlihat, warga khawatir','red',()=>S.i===8&&cur.worry>5),tK2=t_(E(-10,-10.6,.5),'Warga mengisi penuh','red',()=>S.i===8&&cur.worry>5),tJ=t_(E(43.5,-2.2,.8),'Belum ada jalur usulan','',()=>S.i===9),t5=t_(E(33.5,-15.5,1),'12 ke 17 Okt: 5 hari','big',()=>S.i===9),tG=t_(hw(-3.4,4.8,11),'Ganjil-genap berlaku','big green',()=>S.i===10&&S.day>16),tLate=t_(V(),'Kapal terlambat','big red',()=>S.i===22||S.i===1&&S.br==='k');
const tGh=t_(BERTH.clone().setY(2.4),'Jadwal sandar 06.30 WITA','red',()=>S.i===4&&v.ship<.5),tSea=t_(V(),'Gelombang tinggi · belum bisa sandar','big red',()=>S.i===4&&S.sh===1&&v.ship<.3),t49=t_(V(),'49%','big red',()=>S.i===4&&S.sh>=2);
const tExtra=t_(E(38,-8.5,2.5),'Kiriman 154% normal','big navy',()=>S.i===12&&S.opt===1),tJal=t_(E(40.5,-8,1),'Jalur keputusan','big green',()=>S.i===12&&S.opt===2||S.i===22||(S.i===20&&S.ok.every(Boolean)&&S.last<0)),tTow=t_(E(TP[0],TP[1],7.2),'','big',()=>[13,16,17].includes(S.i)&&cur.stage>=0||S.i===15&&S.step<2||S.i===14&&S.step===0||(S.i===18&&S.qa===1)||(S.i===20&&S.last===0));
const tSBM=t_(E(35.4,11.6,4),'SBM','',()=>S.i===18&&S.qa===5||(S.i===15&&S.step<2)||(S.i===14&&S.step===0)),tSAM=t_(E(38.6,8.4,5),'SAM','',()=>S.i===18&&S.qa===5||(S.i===15&&S.step<2)||(S.i===14&&S.step===0)),tEGM=t_(E(42.2,4.8,7.4),'EGM Regional','',()=>S.i===18&&S.qa===5||(S.i===15&&S.step<2)||(S.i===14&&S.step===0)),tPw=t_(hw(5.4,9.4,.8),'Pengawas SPBU','',()=>S.i===13);
const tBd=t_(E(BP[0],BP[1],3.4),'Pesan resmi','green',()=>S.i===14&&S.step===3),tKuo=t_(hw(5.4,10.2,.8),'Kuota QR, buka 24 jam','big navy',()=>S.i===15&&S.step===3),tPy1=t_(E(ST39[0][0],ST39[0][1],3.4),'SPBU penyangga','green',()=>S.i===14&&S.step===2),tPy2=t_(E(ST39[1][0],ST39[1][1],3.4),'SPBU penyangga','green',()=>S.i===14&&S.step===2),tRdy=t_(hw(5.4,9.4,.8),'Siap 24 jam?','',()=>S.i===14&&S.step===2),tLoad=t_(hw(5.4,10.5,.8),'','big',()=>S.i===17),tMsg=t_(E(-12,12.6,5),'"BBM akan habis"','red',()=>S.i===17&&S.h<2),tHol=t_(hw(0,7,13),'Libur 6–15 Maret','big red',()=>S.i===19&&S.mon===2),tFar1=t_(E(-124,20,2),'Jawa','',()=>S.i===19&&S.mon===4),tFar2=t_(E(146,6,2),'Lombok','',()=>S.i===19&&S.mon===4),tBal=t_(E(-30,20,9),'Uji coba bayangan di seluruh Bali','big green',()=>S.i===20&&S.last===2);
/* Everything on the island answers to a tap: what it is, how it is today, what it drives */
const dk_=()=>S.i>1&&S.i<11||S.i===11,inn=()=>S.i===11?S.sim.I[S.day-1]:IN[S.day-1],outt=()=>S.i===11?S.sim.O[S.day-1]:OUT[S.day-1],day_=()=>S.day+' Oktober: ',cv_=()=>de(cur.stock||0)+' hari',sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+'%';
const OBJ={
 ship:['Kapal',()=>cur.ship?'Membongkar muatan ke depot.':'Terlambat sandar. Muatannya belum sampai ke depot.',['depot'],()=>ship.position,30],
 depot:['Depot BBM',()=>'Menampung muatan kapal, lalu mengisi truk.',['truck'],()=>E(57,-3.5),24],
 truck:['Truk tangki',()=>dk_()?`${day_()}${nf(Math.round(inn()))} KL sampai ke SPBU, ${pct(inn(),NIN)}% dari hari normal. Satu truk pada peta ≈ 500 KL.`:'Membawa BBM dari depot ke SPBU. Satu truk pada peta ≈ 500 KL.',['spbu'],()=>E(42,-11.4),28],
 spbu:['SPBU',()=>dk_()?`${day_()}sisa stok cukup untuk ${cv_()} penjualan normal. Batas Waspada 0,90 hari, Krisis 0,70 hari.`:`Stok pada adegan ini: ${cv_()} penjualan normal.`,['warga','hq'],()=>hero.position,24],
 warga:['Warga',()=>(dk_()?`${day_()}membeli ${nf(Math.round(outt()))} KL, ${sg(pct(outt(),NOUT)-100)} dari hari normal. `:'')+(v.worry>3?'Khawatir SPBU kosong, banyak yang mengisi penuh.':'Membeli seperti biasa.'),['spbu'],()=>E(...WP),26],
 hq:['Pertamina',()=>cur.prop?'Usulan pembatasan sudah dikirim ke Pemda.':cur.data?'Membaca titik pantau dan memimpin tahap krisis.':'Menerima data stok setiap hari, tetapi belum punya pemicu untuk mengusulkan pembatasan.',['pemda'],()=>E(37,6.5),24],
 pemda:['Pemda',()=>cur.bar?'Ganjil-genap dan batas pembelian berlaku.':cur.prop?'Menerima usulan pembatasan beserta data wilayah.':'Berwenang membatasi pembelian. Belum ada usulan yang masuk.',['spbu'],()=>E(...PP),18],
 pos:['Titik SPBU',()=>`Salah satu titik SPBU pada peta. Warnanya mengikuti rata-rata stok Bali: ${cv_()}.`,[],()=>E(...ST39[S.pos||0]),16]};
const LVO={ship:'ship',truck:'extra',depot:'extra',spbu:'quota',warga:'rumor',hq:'msg',pemda:'R'},FOC={warga:0,hq:1,pemda:2,spbu:3};
const tap=(id,p)=>()=>{if(S.i===21&&id in FOC)return focus(FOC[id]);if(S.i===11&&id in LVO)return pull(LVO[id]);if(waiting()&&HOT[S.i]&&HOT[S.i][0]===id)return doAct();S.pos=p;select(id);},any=()=>true;
const hShip=hit(V(),13,7,5,tap('ship'),any,'Kapal',1);[[E(57,-3.5),11,4,10,'depot'],[E(...WP),21,5,20,'warga'],[E(...KP),15,8,8,'hq'],[E(...TP),3,7,3,'hq'],[E(...PP),7,5,6,'pemda'],[hw(0,0,0),23,5,18,'spbu']].forEach(([p,w,h,d,id])=>hit(p,w,h,d,tap(id),any,OBJ[id][0]));
[[tShip,'ship'],[tLate,'ship'],[tDep,'depot'],[tTrk,'truck'],[tSpb,'spbu'],[tWrg,'warga'],[tKan,'hq'],[tPem,'pemda'],[tStk,'spbu'],[tQ,'spbu'],[tK1,'warga'],[tG,'pemda'],[tJ,'hq']].forEach(([t,id])=>t.fn=tap(id));
for(let i=1;i<HWY.length-1;i+=2)hit(E(...HWY[i]),3.6,2.6,3.6,tap('truck'),any,'Truk tangki');ST39.forEach((p,i)=>hit(E(...p),3.4,3.4,3.4,tap('pos',i),any,'Titik SPBU'));
/* Ring on the ground: where to act, and what is selected */
const ring=(c,o)=>{const m=new T.Mesh(new T.RingGeometry(.94,1,72).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false}));m.renderOrder=4;m.visible=false;G0.add(m);return m;};
const ringA=ring(0xe31e24,.9),ringB=ring(0xe31e24,.9),ringS=ring(0x2f8bff,.95);
const HOT={2:['truck',7],3:['spbu',11],4:['ship',7],5:['spbu',11],6:['warga',11],7:['spbu',12],8:['truck',8],10:['pemda',4.6]},RAD={ship:7,depot:7,truck:8,spbu:12,warga:11.5,hq:7.5,pemda:4.6,pos:2.6};
const tAct=t_(V(),'','big act',()=>waiting());tAct.fn=doAct;
const LT={ship:[()=>ship.position.clone().add(V(0,5.6,0))],extra:[E(44,-12,2.2)],quota:[hw(5.4,10.2,.8)],rumor:[E(-12,10,5)],msg:[E(37,8,7.6)],R:[E(27,-23,4.8)]};
const lvT=Object.keys(LT).map(k=>{const t=t_(V(),'','lev',()=>S.i===11);t.k=k;t.fn=()=>pull(k);return t;});
const SHORT={ship:['Tepat waktu','Telat 1 hari','Telat 2 hari'],extra:['Tanpa tambahan','+10% pesanan','+20% pesanan'],quota:['Tanpa kuota','Kuota QR −25%'],rumor:['Tanpa kabar','"BBM habis"'],msg:['Tanpa pesan','Pesan resmi −25%'],R:['17 Okt','16 Okt','15 Okt','14 Okt','13 Okt']},LNG={ship:'Kapal: ',extra:'Pesanan: ',R:'Pembatasan: '};
/* Apply state each frame: values glide, nothing is rebuilt */
let cur={stage:-1},v={stock:1.4,queue:2,worry:0,ship:1,storm:0,bar:0,sens:0,board:0,penjor:0,busy:0},flow=0,tflow=0,ph=0,pinKey='';
const Mz=new T.Matrix4().makeScale(1e-4,1e-4,1e-4),OB=new T.Object3D(),col=new T.Color();
function setLink(l,c,o,sp,dt){l.o=ease(l.o,o,dt,4);l.m.opacity=l.o;l.m.color.lerp(col.setHex(c),1-Math.exp(-dt*5));if(!calm.matches)l.t.offset.x-=sp*dt;l.mesh.visible=l.o>.02;}
function tick(dt,t){const a=cur=target(),sp=calm.matches?1e3:3.2;let m=false;
 for(const k of Object.keys(v)){const to=a[k]||0,n=ease(v[k],to,dt,k==='ship'?(calm.matches?1e3:S.i===4&&S.sh>=2?1.7:1.1):sp);if(n!==v[k])m=true;v[k]=n;}
 liq.scale.y=Math.max(.01,Math.min(1,v.stock*NOUT/6000)*TH0);const low=a.pin;tStk.e.style.background=`var(--s${low})`;tStk.e.style.color=SF[low];tStk.set(S.i===18?`${a.stock.toFixed(2).replace('.',',')} hari`:'Sisa stok '+nf(Math.round(a.stock*NOUT/1)===0?0:S.i<11&&S.i!==5?STOCK[S.day-1]:Math.round(a.stock*NOUT))+' KL');
 /* ship */
 farNow.lerp(S.i===4?STORM:FAR,1-Math.exp(-dt*1.5));ship.position.lerpVectors(farNow,BERTH,v.ship);
 {const st=v.storm||0,cm=calm.matches?0:1;ship.position.y=-1.5+cm*(Math.sin(t*1.2)*.06+st*Math.sin(t*1.6)*.28);ship.rotation.z=cm*st*Math.sin(t*1.4)*.08;ship.rotation.x=cm*st*Math.sin(t*1.1+1)*.06;
  storm.g.visible=st>.01;if(storm.g.visible){storm.cm.opacity=.93*st;storm.dm.opacity=.32*st;storm.rm.opacity=.6*st;
   const P=storm.pos;storm.sp.forEach((r,k)=>{if(cm)r[1]-=r[3]*dt;if(r[1]<-1.4)r[1]+=16;P[k*6]=r[0];P[k*6+1]=r[1];P[k*6+2]=r[2];P[k*6+3]=r[0]+.35;P[k*6+4]=r[1]-1.5;P[k*6+5]=r[2]+.12;});storm.rain.geometry.attributes.position.needsUpdate=true;
   storm.caps.forEach(([q,m,ph])=>{const w=Math.max(0,Math.sin(t*(cm?2.2:0)+ph));m.opacity=.9*st*w*w;q.scale.x=.6+w*.9;});
   storm.rings.forEach(([q,m,ph])=>{const u=((cm?t*.45:0)+ph)%1;q.position.x=ship.position.x-STORM.x;q.position.z=ship.position.z-STORM.z;q.scale.setScalar(5+u*9);m.opacity=.55*st*(1-u)*(u<.08?u/.08:1);});
   if(cm){storm.next-=dt;if(storm.next<0){storm.flash=1;storm.next=2.6+Math.random()*2.4;}storm.flash=Math.max(0,storm.flash-dt*5);}storm.cm.color.setHex(0x4d5866).lerp(FLASH,storm.flash*.85);m=true;}
  tSea.p.copy(ship.position).add(V(0,-5.2,0));t49.p.copy(ship.position).add(V(0,6.2,0));if(S.i===4&&S.sh>=2){t49.set(v.ship>.97?'Baru sandar ±22.00 · BBM sampai 49%':Math.round(49*Math.min(1,v.ship/.97))+'%');m=true;}
  const gh=S.i===4?Math.max(0,1-v.ship*1.6):0;ghost.g.visible=gh>.01;if(ghost.g.visible){const b=cm?.5+.5*Math.sin(t*6):1;ghost.m.opacity=gh*(.25+.75*b);ghost.fill.material.opacity=gh*.1*b;m=true;}}wake0.position.set(ship.position.x+7.6,-1.34,ship.position.z);wake0.visible=v.ship<.98;tShip.p.copy(ship.position).add(V(0,5,0));tLate.p.copy(ship.position).add(V(0,5.4,0));tShip.set('Kapal');hShip.m.position.copy(ship.position);hShip.m.updateMatrixWorld();
 {const H=waiting()&&HOT[S.i],pu=calm.matches?.4:(t*.7)%1;[ringA,ringB].forEach((q,j)=>{q.visible=!!H;if(H){const p=j?1:pu;q.position.copy(OBJ[H[0]][3]()).setY(.2);q.scale.setScalar(H[1]*(j?1:.6+.75*p));q.material.opacity=j?.85:1-p;}});
 if(H){tAct.p.copy(OBJ[H[0]][3]()).add(V(0,H[0]==='truck'?3.6:8,0));tAct.set(ACT[S.i]);m=true;}
 ringS.visible=!!S.sel;if(S.sel){ringS.position.copy(OBJ[S.sel][3]()).setY(.22);ringS.scale.setScalar(RAD[S.sel]*(1+(calm.matches?0:Math.sin(t*3)*.03)));}
 if(S.i===11)lvT.forEach(q=>{const f=LT[q.k][0];q.p.copy(typeof f==='function'?f():f);q.set((small()?'':LNG[q.k]||'')+SHORT[q.k][levI(q.k)]);q.e.classList.toggle('ch',S.L[q.k]!==LV0[q.k]);});}
 /* trucks */
 if(!calm.matches)tflow+=dt*2.1;tk.forEach((q,j)=>{const on=q.r<a.truck?1:0;q.v=ease(q.v,on,dt,sp);const d=((j*TT/10+tflow)%TT),[x,z,ry]=onT(d),e=Math.min(1,d/1.6,(TT-d)/1.6);q.m.visible=q.v*e>.02;q.m.position.set(x,.06,z);q.m.rotation.y=ry;q.m.scale.setScalar(Math.max(.01,q.v*e));const g=gh[j];if(g){g.visible=a.ghost&&!on&&S.i<11;g.position.set(x,.05,z);g.rotation.y=ry;g.scale.setScalar(Math.max(.01,e));}});
 /* queue */
 const jam=v.queue>8;if(!calm.matches)flow+=dt*(jam?.12:.22);const k0=Math.floor(flow),fr=flow-k0,cnt=Array(8).fill(0);crowd.visible=v.queue>18;
 for(let j=0;j<48;j++){const p=j+1-fr,e=Math.max(0,Math.min(1,v.queue-p+.5)),u=Math.min(1,p*1.6),kd=((j+k0)*5)%8,sc=Math.min(e,u)*1.02;if(sc<.02||cnt[kd]>7)continue;const[x,z,ry]=onQ(Math.min(LEN,p*2.16));OB.position.set(x,.1,z);OB.rotation.y=ry;OB.scale.setScalar(sc);OB.updateMatrix();kinds[kd].forEach(I=>I.setMatrixAt(cnt[kd],OB.matrix));cnt[kd]++;}
 kinds.forEach((I,k)=>{for(let j=cnt[k];j<8;j++)I.forEach(q=>q.setMatrixAt(j,Mz));I.forEach(q=>q.instanceMatrix.needsUpdate=true);});
 /* worry */
 for(let j=0;j<24;j++){const e=Math.max(0,Math.min(1,v.worry-j)),h=BUB[j];if(h&&e>.02){OB.position.set(h[0],2.3+(calm.matches?0:Math.sin(t*2+j)*.16),h[1]);OB.rotation.y=Math.PI/4;OB.scale.setScalar(e*.95);OB.updateMatrix();bub.forEach(I=>I.setMatrixAt(j,OB.matrix));}else bub.forEach(I=>I.setMatrixAt(j,Mz));}bub.forEach(I=>I.instanceMatrix.needsUpdate=true);
 for(let j=0;j<10;j++){const e=Math.max(0,Math.min(1,v.worry/2.2-j)),d=((j/10+(calm.matches?0:t*.045))%1)*(BUY.length-1.01),i=Math.floor(d),A=BUY[i],B=BUY[i+1];if(e>.02){OB.position.lerpVectors(A,B,d-i);OB.position.y=.08;OB.rotation.y=Math.atan2(-(B.z-A.z),B.x-A.x);OB.scale.setScalar(e);OB.updateMatrix();riders.forEach(I=>I.setMatrixAt(j,OB.matrix));}else riders.forEach(I=>I.setMatrixAt(j,Mz));}riders.forEach(I=>I.instanceMatrix.needsUpdate=true);
 /* pins: average stock on every station; service load in town for the rumour scenario; empty stations for indicator 7 */
 const ll=a.load>=100?3:a.load>=85?2:a.load>=70?1:0,key=[low,a.load?ll:-1,a.out||0].join();if(key!==pinKey){pinKey=key;for(let i=0;i<=NST;i++){let c=SCOL[low];if(a.load)c=SCOL[i===NST||TOWN.includes(i)?ll:0];else if(a.out&&i<[0,1,2,4][a.out])c=SCOL[3];pins.setColorAt(i,col.setHex(c));}pins.instanceColor.needsUpdate=true;m=true;}
 /* links */
 const dim=S.i===0?.35:1,weak=a.truck<5&&S.i!==22;setLink(LK.sea,a.ship?0x2f6db5:0xd0181e,.75*dim,a.ship?.5:.12,dt);setLink(LK.road,weak?0xd0181e:0x2f6db5,.8*dim,weak?.35:.9,dt);
 const R0=v.worry>5;setLink(LK.fear,R0?0xd0181e:S.i===1?0x2f6db5:0x8b9ab0,(R0?.95:S.i===1?.85:.4)*dim,R0?1:.35,dt);setLink(LK.buy,R0?0xd0181e:S.i===1?0x2f6db5:0x8b9ab0,(R0?.95:S.i===1?.85:.4)*dim,R0?1:.2,dt);
 const dk=isDark(),offc=S.i===9?(dk?0xcfdcf2:0x0b2d5b):dk?0x93a5c4:0x6d7b90;[['data',a.data],['prop',a.prop],['rule',a.dec]].forEach(([k,on])=>setLink(LK[k],on?(dk?0x43d184:0x1f9d5a):offc,on?1:(S.i===9?.62:S.i===1?.9:.38)*dim,on?.9:0,dt));
 /* stage tower, board, barrier, sensors, decorations */
 lamps.forEach((q,i)=>{const on=i===a.stage;tint(q,on?SCOL[i]:0x56627a);q.material.emissiveIntensity=on?.55:0;q.scale.setScalar(on?1.25:1);});tTow.set(a.stage>=0?ST[a.stage]+' · '+LEAD[a.stage]:'');if(a.stage>=0){tTow.e.style.background=`var(--s${a.stage})`;tTow.e.style.color=SF[a.stage];}
 bd.visible=v.board>.5;bar.visible=v.bar>.02;bar.arm.rotation.z=-(1-v.bar)*1.35;
 sensOn=v.sens;sens.forEach((q,i)=>{const l=a.lv?a.lv[i]:0;q.g.visible=v.sens>.02;q.g.scale.setScalar(Math.max(.01,v.sens));if(q.l!==l){q.l=l;tint(q.d,SCOL[l]);}});
 penjor.visible=v.penjor>.02;penjor.scale.y=Math.max(.01,v.penjor);
 drive.forEach(([q,z,s,o,i])=>{const L=46,x=(((o+(calm.matches?0:t)*s)%L)+L)%L-L/2,e=Math.min(1,(L/2-Math.abs(x))/1.8)*(i<3?1:v.busy);q.visible=e>.02;q.position.set(x,.1,z);q.scale.setScalar(Math.max(.001,e));});
 if(a.load){tLoad.set('Beban '+a.load+'%');tLoad.e.style.background=`var(--s${ll})`;tLoad.e.style.color=SF[ll];}
 /* courier */
 rd.visible=S.i===14||S.i===15;if(rd.visible){const CS=PLC[S.i];if(S.step!==rs0||S.i!==ri0){if(S.i===ri0&&S.step===rs0+1)way=VIA[S.i][S.step].concat([CS[S.step]]);else{way=[];rp.copy(CS[S.step]||CS[0]);}rs0=S.step;ri0=S.i;}let st=dt*(way.length?rp.distanceTo(way[0])+way.reduce((s,p,i)=>i?s+p.distanceTo(way[i-1]):s,0)>14?30:16:0);if(calm.matches&&way.length){rp.copy(way[way.length-1]);way=[];}while(way.length&&st>0){const d=way[0].clone().sub(rp),l=d.length();if(l<=st){rp.copy(way.shift());st-=l;}else{rp.addScaledVector(d,st/l);rd.rotation.y=Math.atan2(-d.z,d.x);st=0;}m=true;}rd.position.set(rp.x,.1,rp.z);}
 clouds.forEach((c,i)=>{if(!calm.matches)c.position.copy(E(c.e0+Math.sin(t*.05+i)*4,c.n0,26));});
 return m;}
/* Camera per beat: e, n, visible width, visible depth, height of content, pitch, small-screen width factor */
const ISO=35.264,C=(e,n,w,d,h=5,p=ISO,k=1)=>({e,n,w,d,h,p,k});
const HELI=C(-4,2,200,116,4,56,.8),SYS=C(27,-9,116,66,6,50,.84);
/* the cover now shows its own road; under it the island waits close on the main station, ready for the reveal */
const CLOSE=C(14.5,-8.5,15,10,4,30,.8);
const CAMS=[CLOSE,SYS,C(42,-10,25,14,4),C(19,-7,40,26,6,42),()=>[C(69,-21,26,18,6),C(86,-47,36,27,13),C(64,-15,36,27,7)][S.sh||0],C(13,-6,20,16,6),C(-3,2,42,30,5),C(13.5,-8.5,34,30,6),C(2.5,0,48,42,6,42),C(31,-7,40,46,8,42),C(23,-11,48,42,7,42),C(12,-4,146,96,4,55,.82),
()=>[SYS,C(38,-8,34,20,5),C(28,-8,44,46,7,42)][S.opt],C(15.5,1,68,46,7,42),()=>[C(35,8,21,14,8),C(64,-13,34,26,7),C(14,-9,34,28,6),C(-2,7,28,19,5)][S.step],()=>[C(36,6.5,22,15,8),C(38,7,20,14,8),C(56,-5,26,16,5),C(14,-8,30,24,6),C(28,-22,20,14,6)][S.step],C(14,-3,68,50,7,44),C(-1,0,64,46,7,46),
()=>[C(13,-6,20,16,6),C(34,5,20,12,8),C(28,-22,20,14,6),C(13,-9,26,20,6),C(13.5,-8.5,34,30,6),C(37.5,7,22,14,8)][S.qa],()=>[C(37,6,24,16,8),C(26,-1,50,30,7,42),C(13,-9,32,26,7),C(33,4,18,10,8),C(0,4,330,170,4,60,.62)][S.mon],()=>S.last<0?SYS:[C(35,5.5,22,15,8),C(6,1,50,38,7,42),HELI,C(33,-9,36,40,7,42)][S.last],C(9,-5,30,24,6),C(8,-4,176,104,4,54,.74)];
/* rooms added later (23 Kepner-Tregoe, 24 stock line, 25 How Might We, 26 six steps, 27 risk): the field behind them during the portal */
CAMS.push(SYS,CAMS[5],CAMS[13],CAMS[13],CAMS[16]);
CAMS.push(CAMS[16]);   /* 28 FOMO city: a data room, the island waits as for scene 16 */
const camNow=i=>typeof CAMS[i]==='function'?CAMS[i]():CAMS[i];
