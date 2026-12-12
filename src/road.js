/* ---------- Cover: the tanker's loop ----------
   A Pertamina fuel truck leaves the refinery, climbs two hairpins round a mountain, crosses a ravine, drops into a muddy
   plain in the rain, passes a queue to deliver at a station, and runs back along the coast to the refinery. One closed
   road and one unbroken camera, so the animation repeats without a seam. It has its own canvas and a perspective camera,
   draws only while the cover is on screen, and the island's loop rests underneath until the deck moves on (loop.js
   checks roadOwn). */
let roadOwn=0;
try{(()=>{
const RD=$('#road');if(!RD)return;
let RR;try{RR=new T.WebGLRenderer({canvas:RD,antialias:true});}catch(e){return;}
/* keep the island from flashing on the cover while this world is built */
if(deck.scrollLeft<deck.clientWidth*.5)roadOwn=1;
RR.shadowMap.enabled=true;RR.shadowMap.type=T.PCFSoftShadowMap;
const SCN=new T.Scene(),CAM=new T.PerspectiveCamera(42,1.6,.5,1400),v3=(x,y,z)=>new T.Vector3(x,y,z);
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const hsh=(i,j)=>{let h=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),w=g*g*(3-2*g),a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w;};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+7,z*2.1+3)*.3+vn(x*4.3+1,z*4.3+9)*.15;
let rs=7;const rnd=()=>(rs=Math.imul(rs^(rs>>>15),2246822519)+1013904223|0,(rs>>>0)/4294967296);

/* ---- the loop: refinery (south-east) → hairpins up the east flank → pass → ravine bridge (north-west) → descent →
   mud (west) → town and station (south-west) → coast road (south) → refinery ---- */
const PTS=[[131.4,0,102.3],[131.4,0,83.7],[130.2,.7,62],[125.2,2.9,38.4],[122.8,6.5,16.1],[132.7,9.4,-7.4],[138.9,12.2,-27.3],[132.7,14.4,-50.8],[114.1,16.6,-52.1],[106.6,18.7,-32.2],
 [101.7,20.9,-11.2],[84.3,23,-8.7],[74.4,25.2,-31],[68.2,27.4,-59.5],[52.7,29.5,-80.6],[24.8,31,-93],[3.1,31,-96.1],[-15.5,31,-96.7],[-34.1,30.2,-96.1],[-62,25.9,-86.8],[-86.8,19.4,-69.4],
 [-105.4,13,-46.5],[-114.7,7.9,-21.7],[-119,5,0],[-120.9,3.6,24.8],[-116.6,2.9,49.6],[-105.4,2.9,71.3],[-86.8,2.2,89.9],[-55.8,1.4,102.3],[-12.4,.7,110.4],[37.2,.7,112.8],[80.6,0,116.6],
 [108.5,0,120.3],[124,0,116.6]].map(p=>v3(p[0],p[1],p[2]));
const CRV=new T.CatmullRomCurve3(PTS,true,'centripetal'),LEN=CRV.getLength(),NS=Math.ceil(LEN/2),DS=LEN/NS,SP=CRV.getSpacedPoints(NS);
const wr=s=>((s%LEN)+LEN)%LEN;
const TAN=SP.map((p,k)=>SP[(k+1)%NS].clone().sub(SP[(k-1+NS)%NS]).normalize()),LFT=TAN.map(t=>v3(t.z,0,-t.x).normalize());
/* cubic Hermite between the spaced points, so position and heading both change smoothly (no kink every 2 m) */
const at=(s,o={p:v3(),t:v3(),l:v3()})=>{const f=Math.min(NS-1e-6,wr(s)/DS),k=Math.floor(f),u=f-k,u2=u*u,u3=u2*u,P0=SP[k],P1=SP[k+1],T0=TAN[k],T1=TAN[k+1];
  const a=2*u3-3*u2+1,b=(u3-2*u2+u)*DS,c=3*u2-2*u3,d=(u3-u2)*DS,da=6*u2-6*u,db=(3*u2-4*u+1)*DS,dd=(3*u2-2*u)*DS;
  o.p.set(a*P0.x+b*T0.x+c*P1.x+d*T1.x,a*P0.y+b*T0.y+c*P1.y+d*T1.y,a*P0.z+b*T0.z+c*P1.z+d*T1.z);
  o.t.set(da*(P0.x-P1.x)+db*T0.x+dd*T1.x,da*(P0.y-P1.y)+db*T0.y+dd*T1.y,da*(P0.z-P1.z)+db*T0.z+dd*T1.z).normalize();o.l.set(o.t.z,0,-o.t.x).normalize();return o;};
const AQ=[0,1,2,3,4,5,6,7].map(()=>({p:v3(),t:v3(),l:v3()}));
const sNear=(x,z)=>{let b=0,bd=1e18;for(let k=0;k<NS;k++){const p=SP[k],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=k;}}return b*DS;};
const sGate=sNear(127,46),sSw=sNear(123,20),sHA=sNear(134,-44),sHB=sNear(90,-10),sClimb=sNear(70,-50),sB0=sNear(3,-96),sB1=sNear(-34,-96),sMud0=sNear(-111,-32),sMud1=sNear(-121,26),
 sTown0=sNear(-118,40),sStop=sNear(-86.8,89.9),sCoast=sNear(-55.8,102.3);
const onBridge=s=>s>sB0+1&&s<sB1-1,mudAt=s=>ss(sMud0-12,sMud0+8,s)*(1-ss(sMud1-8,sMud1+12,s));
const BK=new Map(),bk=(x,z)=>Math.floor(x/24)+','+Math.floor(z/24);
for(let k=0;k<NS;k++){const p=SP[k],key=bk(p.x,p.z);if(!BK.has(key))BK.set(key,[]);BK.get(key).push(k);}
function near(x,z){let bd=1e18,b=-1;const i=Math.floor(x/24),j=Math.floor(z/24);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const L=BK.get((i+a)+','+(j+c));if(L)for(const k of L){const p=SP[k],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=k;}}}return[b,Math.sqrt(bd)];}

/* ---- ground: a mountain in the middle, a ravine to the north-west, a sea to the south ---- */
const vf=(x,z)=>Math.exp(-(((x+15.5)/15)**2))*ss(-42,-64,z),seaZ=x=>128+5*Math.sin(x/37)+3*Math.sin(x/13);
const inRef=(x,z)=>x>84&&x<206&&z>48&&z<seaZ(x)-5,inTown=(x,z)=>x>-152&&x<-48&&z>30&&z<110,inMud=(x,z)=>x<-92&&z>-48&&z<38;
function base(x,z){
  let h=62*Math.exp(-(((x-18)/66)**2+((z+30)/58)**2))+22*Math.exp(-(((x-62)/38)**2+((z+62)/32)**2))+20*Math.exp(-(((x-94)/40)**2+((z+20)/44)**2))+12*fbm(x/34+5,z/34)-5;
  h=Math.max(h,1.3*fbm(x/30,z/30)+.6);
  const v=vf(x,z);if(h>1)h-=(h-1)*v;
  if(inRef(x,z))h=.05;if(inTown(x,z))h=2.6;
  const sz=seaZ(x);if(z>sz-9)h=h+(.4-h)*ss(sz-9,sz-2,z);if(z>sz)h=.4-(z-sz)*.35;
  return h;}
const X0=-270,X1=270,Z0=-280,Z1=240,CS=4,NX=Math.round((X1-X0)/CS),NZ=Math.round((Z1-Z0)/CS),GH=new Float32Array((NX+1)*(NZ+1)),GC=new Float32Array((NX+1)*(NZ+1)*3);
const hAt=(x,z)=>{const fx=cl((x-X0)/CS,0,NX-1e-6),fz=cl((z-Z0)/CS,0,NZ-1e-6),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,w=fz-j,g=(a,b)=>GH[b*(NX+1)+a];return g(i,j)*(1-u)*(1-w)+g(i+1,j)*u*(1-w)+g(i,j+1)*(1-u)*w+g(i+1,j+1)*u*w;};
const COL={grass:0xa9d6b3,grass2:0x8fbd94,forest:0x78a884,forest2:0x6fb07d,paddy:0xc7dfae,paddy2:0xbcd9a6,paddyW:0xbfd9f2,rock:0xb9a893,rock2:0xa89a8d,sand:0xeadcb6,mud:0x9b7a5a,mud2:0x86684b,wet:0x8fae84,conc:0xdfe4ea,conc2:0xcfd7e2,pave:0xe7e1d2};
const cc=new T.Color(),c2=new T.Color();
{const D=new Float32Array((NX+1)*(NZ+1));
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=X0+i*CS,z=Z0+j*CS,b=base(x,z),[k,d]=near(x,z);let y=b;
   if(k>=0&&!onBridge(k*DS)){const w=1-ss(9,30,d);y=b+(SP[k].y-.5-b)*w;}GH[j*(NX+1)+i]=y;D[j*(NX+1)+i]=k>=0?d:999;}
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=X0+i*CS,z=Z0+j*CS,o=j*(NX+1)+i,y=GH[o],gx=(GH[o+(i<NX?1:-1)]-y)*(i<NX?1:-1)/CS,gz=(GH[o+(j<NZ?NX+1:-(NX+1))]-y)*(j<NZ?1:-1)/CS,sl=Math.hypot(gx,gz),n=fbm(x/19,z/19);
   if(z>seaZ(x)-9&&y<2.2)cc.set(COL.sand);
   else if(inRef(x,z))cc.set(n>.55?COL.conc2:COL.conc);
   else if(inTown(x,z))cc.set(D[o]<13?COL.pave:n>.5?COL.grass2:COL.grass);
   else if(vf(x,z)>.5&&y<6)cc.set(n>.5?COL.sand:COL.rock2);
   else if(sl>.95)cc.set(n>.5?COL.rock:COL.rock2);
   else if(inMud(x,z))cc.set(n>.62?COL.mud2:n>.4?COL.wet:COL.grass2);
   else if(y<4&&z>30){const f=(Math.floor(x/19)+Math.floor(z/14))&3;cc.set(f===0?COL.paddyW:f===1?COL.paddy2:COL.paddy);if(D[o]<11)cc.set(COL.grass2);}
   else{cc.set(y>22?(n>.5?COL.forest2:COL.forest):(n>.55?COL.grass2:COL.forest));if(sl>.6)cc.lerp(c2.set(COL.rock),cl((sl-.6)/.35,0,1));}
   GC[o*3]=cc.r;GC[o*3+1]=cc.g;GC[o*3+2]=cc.b;}}

/* ---- builder: merged, vertex-coloured, flat-shaded geometry ---- */
const GB={trunk:new T.CylinderGeometry(.5,.36,1,5,1,true),box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(.5,.5,1,10),cyl16:new T.CylinderGeometry(.5,.5,1,20),cone4:new T.ConeGeometry(.5,1,4),cone6:new T.ConeGeometry(.5,1,7),ico:new T.IcosahedronGeometry(.5,0),ico1:new T.IcosahedronGeometry(.5,1),sph:new T.SphereGeometry(.5,16,10),disc:new T.CircleGeometry(.5,14)};
const NI={};for(const k in GB)NI[k]=(GB[k].index?GB[k].toNonIndexed():GB[k]).attributes.position.array;
const M4=new T.Matrix4(),QQ=new T.Quaternion(),EU=new T.Euler(),VS=new T.Vector3(),VP=new T.Vector3(),TV=new T.Vector3();
class Bld{constructor(lamp){this.p=[];this.c=[];this.n=lamp?[]:null;}
  add(k,col,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,nc){const a=NI[k];M4.compose(VP.set(x,y,z),QQ.setFromEuler(EU.set(rx,ry,rz,'YXZ')),VS.set(sx,sy,sz));cc.set(col);if(this.n)c2.set(nc??col);
    for(let i=0;i<a.length;i+=3){TV.set(a[i],a[i+1],a[i+2]).applyMatrix4(M4);this.p.push(TV.x,TV.y,TV.z);this.c.push(cc.r,cc.g,cc.b);if(this.n)this.n.push(c2.r,c2.g,c2.b);}}
  /* a part placed relative to an object at (o.x,o.y,o.z) turned by o.r */
  rel(o,k,col,lx,ly,lz,sx,sy,sz,ry=0,rx=0,rz=0,nc){const c=Math.cos(o.r),s=Math.sin(o.r);this.add(k,col,o.x+lx*c+lz*s,o.y+ly,o.z-lx*s+lz*c,sx,sy,sz,o.r+ry,rx,rz,nc);}
  tri(a,b,c,col){cc.set(col);for(const p of[a,b,c]){this.p.push(p.x,p.y,p.z);this.c.push(cc.r,cc.g,cc.b);}}
  mesh(mat,shadow){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();
    if(this.n){g.userData.d=g.attributes.color;g.userData.n=new T.Float32BufferAttribute(this.n,3);}const m=new T.Mesh(g,mat);m.receiveShadow=!!shadow;m.matrixAutoUpdate=false;m.updateMatrix();return m;}}
const LAM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),GLW=new T.MeshBasicMaterial({vertexColors:true});

/* terrain */
{const g=new T.BufferGeometry(),P=new Float32Array(NX*NZ*18),C=new Float32Array(NX*NZ*18);let q=0;
 const put=(i,j,r,gg,b)=>{const o=j*(NX+1)+i;P[q]=X0+i*CS;P[q+1]=GH[o];P[q+2]=Z0+j*CS;C[q]=r;C[q+1]=gg;C[q+2]=b;q+=3;};
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)for(const t of[[[i,j],[i,j+1],[i+1,j]],[[i+1,j],[i,j+1],[i+1,j+1]]]){let r=0,gg=0,b=0;for(const[a,c]of t){const o=(c*(NX+1)+a)*3;r+=GC[o];gg+=GC[o+1];b+=GC[o+2];}for(const[a,c]of t)put(a,c,r/3,gg/3,b/3);}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();
 const m=new T.Mesh(g,LAM);m.receiveShadow=true;m.matrixAutoUpdate=false;SCN.add(m);}
const SEA=new T.Mesh(new T.PlaneGeometry(900,420).rotateX(-Math.PI/2).translate(0,.25,330),new T.MeshPhongMaterial({color:0x9fd0e8,shininess:60,specular:0xdff0fa}));SCN.add(SEA);

/* road, shoulders, markings, ruts and puddles */
const W=new Bld(),Lm=new Bld(true),ROADC=0x5f6878,DIRT=0x9b7b5c;
{const E=(k,o,dy)=>SP[k].clone().addScaledVector(LFT[k],o).setY(SP[k].y+dy),Q=(k,o1,o2,dy,c)=>{W.tri(E(k,o1,dy),E(k,o2,dy),E(k+1,o1,dy),c);W.tri(E(k,o2,dy),E(k+1,o2,dy),E(k+1,o1,dy),c);};
 for(let k=0;k<NS;k++){const s=k*DS,md=mudAt(s),br=onBridge(s),rf=inRef(SP[k].x,SP[k].z);
   Q(k,5.6,-5.6,.02,br?0xb9c0ca:rf?COL.conc2:md>.5?0x8a6b4f:0xb8b1a3);
   cc.set(ROADC).lerp(c2.set(DIRT),md);Q(k,4.1,-4.1,.1,cc.getHex());
   if(md<.3&&!rf){Q(k,3.85,3.65,.13,0xf4f6f9);Q(k,-3.65,-3.85,.13,0xf4f6f9);if(Math.floor(s/6)%2===0)Q(k,.12,-.12,.13,0xf4f6f9);}
   if(md>.5)for(const o of[3.2,.8,-.8,-3.2])Q(k,o+.35,o-.35,.14,0x6e5440);}}
const PUD=new Bld();
for(let s=sMud0+6;s<sMud1-4;s+=4+rnd()*6){const a=at(s),o=(rnd()-.5)*6.2,p=a.p.clone().addScaledVector(a.l,o);PUD.add('disc',0xffffff,p.x,p.y+.17,p.z,1.8+rnd()*2.6,1.1+rnd()*1.4,1,Math.atan2(a.t.x,a.t.z)+Math.PI/2+(rnd()-.5)*.6,-Math.PI/2);}
const PUDM=new T.MeshPhongMaterial({vertexColors:true,color:0x7d9cbd,shininess:90,specular:0x9fb6d6,transparent:true,opacity:.85});

/* guardrails where the ground drops away; chevrons on the outside of the tightest bends */
{for(let s=sSw-10;s<sMud0-6;s+=3.5){if(onBridge(s-3)||onBridge(s+3))continue;const a=at(s),n=at(s+3.5);for(const sd of[1,-1]){const q=a.p.clone().addScaledVector(a.l,sd*8);if(hAt(q.x,q.z)<a.p.y-2.2){
   const r=a.p.clone().addScaledVector(a.l,sd*4.8),r2=n.p.clone().addScaledVector(n.l,sd*4.8),m=r.clone().lerp(r2,.5);W.add('box',0x8b9ab0,r.x,r.y+.45,r.z,.14,.9,.14);W.add('box',0xe4e9ef,m.x,m.y+.8,m.z,.06,.3,r.distanceTo(r2)+.05,Math.atan2(a.t.x,a.t.z));}}}
 let last=-99;for(let s=sSw;s<sClimb+20;s+=2){const a=at(s-4),b=at(s+4),turn=a.t.x*b.t.z-a.t.z*b.t.x,ang=Math.acos(cl(a.t.dot(b.t),-1,1));if(ang<.42||s-last<9)continue;last=s;
   const c=at(s),sd=turn>0?1:-1,p=c.p.clone().addScaledVector(c.l,sd*6.4),y=Math.max(hAt(p.x,p.z),c.p.y-1),yaw=Math.atan2(c.t.x,c.t.z)+Math.PI/2;
   W.add('box',0x6d7b90,p.x,y+.8,p.z,.12,1.6,.12);W.add('box',0xf2b705,p.x,y+1.85,p.z,1.6,.9,.12,yaw);W.add('box',0x23272f,p.x,y+1.85,p.z,.35,.5,.14,yaw,0,turn>0?.6:-.6);}}

/* ---- props ---- */
const tree=(x,z,s,kind)=>{const y=hAt(x,z);if(kind===1){W.add('trunk',0x9a7b5c,x,y+s*2.6,z,.35*s,s*5.2,.35*s,0,(rnd()-.5)*.2,(rnd()-.5)*.2);for(let i=0;i<6;i++){const a=i/6*Math.PI*2+rnd();W.add('box',i%2?COL.forest2:COL.grass2,x+Math.sin(a)*1.3*s,y+s*5.1,z+Math.cos(a)*1.3*s,.5*s,.12*s,2.8*s,a,.35);}}
  else{W.add('trunk',0x8a6e55,x,y+s*1.2,z,.4*s,s*2.4,.4*s);W.add('ico',[COL.forest,COL.forest2,COL.grass2][Math.floor(rnd()*3)],x,y+s*3.3,z,s*3.2,s*3.4,s*3.2,rnd()*3);}};
for(let i=0;i<2600;i++){const x=X0+20+rnd()*(X1-X0-40),z=Z0+20+rnd()*(Z1-Z0-40);if(inRef(x,z)||z>seaZ(x)-3||inTown(x,z)&&rnd()<.8)continue;const[k,d]=near(x,z);if(d<8.5||vf(x,z)>.45)continue;
  const y=hAt(x,z);if(z>seaZ(x)-16){if(rnd()<.5)tree(x,z,.75+rnd()*.4,1);}else if(inMud(x,z)){if(rnd()<.45)tree(x,z,.7+rnd()*.5,rnd()<.6?1:0);}else if(y>6){if(rnd()<.85)tree(x,z,.7+rnd()*.6,0);}else if(rnd()<.3)tree(x,z,.7+rnd()*.5,rnd()<.5?1:0);}
for(let i=0;i<60;i++){const s=sSw+rnd()*(sMud0-sSw),a=at(s),sd=rnd()<.5?1:-1,p=a.p.clone().addScaledVector(a.l,sd*(6+rnd()*4)),y=hAt(p.x,p.z);if(!onBridge(s)&&y>a.p.y-.3)W.add('ico',rnd()<.5?COL.rock:COL.rock2,p.x,y+.4,p.z,.9+rnd()*2,.7+rnd()*1.4,.9+rnd()*1.8,rnd()*3);}
/* river in the ravine */
const RIV=new T.Mesh(new T.PlaneGeometry(9,240,1,30).rotateX(-Math.PI/2).translate(-15.5,1.5,-180),new T.MeshPhongMaterial({color:0x7fb2dc,shininess:70,specular:0xcfe3f5}));SCN.add(RIV);
for(let i=0;i<26;i++){const z=-70-rnd()*190,x=-15.5+(rnd()-.5)*14;W.add('ico',COL.rock2,x,1.2,z,.8+rnd()*2,.8+rnd(),.8+rnd()*2,rnd()*3);}
/* bridge: concrete deck, red steel truss, two piers */
{const mid=at((sB0+sB1)/2),yaw=Math.atan2(mid.t.x,mid.t.z);
 for(let s=sB0-3;s<sB1+3;s+=2){const a=at(s),n=at(s+2),m=a.p.clone().lerp(n.p,.5);W.add('box',0xcfd7e2,m.x,m.y-.75,m.z,10.8,1.6,2.1,yaw);}
 const nb=Math.max(3,Math.round((sB1-sB0)/7.5));for(let i=0;i<=nb;i++){const s=sB0+i*(sB1-sB0)/nb,a=at(s),n=at(s+(sB1-sB0)/nb);for(const sd of[1,-1]){const p=a.p.clone().addScaledVector(a.l,sd*5.2),q=n.p.clone().addScaledVector(n.l,sd*5.2);
   W.add('box',0xd0181e,p.x,p.y+2.75,p.z,.32,5.5,.32);if(i<nb){const m=p.clone().lerp(q,.5),L=p.distanceTo(q);W.add('box',0xd0181e,m.x,m.y+5.5,m.z,.36,.36,L,yaw);W.add('box',0xb5121a,m.x,m.y+.25,m.z,.3,.3,L,yaw);
     W.add('box',0xd0181e,m.x,m.y+2.75,m.z,.22,Math.hypot(L,5.5),.22,yaw,(i%2?1:-1)*Math.atan2(L,5.5));}}
   if(i<nb){const m=a.p.clone().lerp(n.p,.5);W.add('box',0xb5121a,m.x,m.y+5.6,m.z,10.4,.22,.28,yaw);}}
 for(const f of[.34,.66]){const a=at(sB0+(sB1-sB0)*f),top=a.p.y-1.6;W.add('box',0xbfc6cf,a.p.x,(top+1)/2,a.p.z,2.6,top-1,7,yaw);}}
/* refinery round the start: loading gantry over the road, columns and a flare to the east, spheres to the west */
const ORF=(()=>{const a=at(0);return{x:a.p.x,y:0,z:a.p.z,r:Math.atan2(-a.t.z,a.t.x)};})();
{const T1=0xe4e9ef,T2=0x93a5c4,ST=0x8b9ab0,YL=0xd9b25a,RDc=0xd0181e,lamp=(x,y,z)=>Lm.add('box',0x93a5c4,x,y,z,.35,.35,.35,0,0,0,0xffd36b),O=ORF;
 /* gantry: local x along the road, local z to the right */
 W.rel(O,'box',0xcfd7e2,0,7.6,-1,19,.6,15);[[0xe31e24,7.15],[0x1f9d5a,6.85],[0x2f6db5,6.55]].forEach(([c,y])=>W.rel(O,'box',c,0,y,-8.55,19,.3,.12));
 for(const x of[-8.5,8.5])for(const z of[-8.2,6.2])W.rel(O,'box',YL,x,3.7,z,.6,7.4,.6);
 W.rel(O,'box',ST,0,4.2,3.6,17,.25,2.2);for(const x of[-8,-4,0,4,8])W.rel(O,'box',YL,x,4.8,4.6,.08,1.1,.08);W.rel(O,'box',YL,0,5.3,4.6,17,.08,.08);
 for(const x of[-4,2])W.rel(O,'cyl',0xe8731a,x,5.6,1.6,.25,3.4,.25,0,.5);
 /* pipe rack to the east, clear of the road */
 for(let z=56;z<=112;z+=8){W.add('box',ST,156,3.2,z,.4,6.4,.4);W.add('box',ST,161,3.2,z,.4,6.4,.4);W.add('box',ST,158.5,6.3,z,5.4,.4,.4);}
 [[.35,T1,157],[.5,T2,158.3],[.3,YL,159.6],[.45,0xcfd7e2,160.4]].forEach(([r,c,x],i)=>W.add('cyl',c,x,6.7+(i%2)*.7,84,r*2,58,r*2,0,Math.PI/2));
 for(const[x,z,r,h]of[[174,84,3,42],[186,96,2.3,34],[190,72,3.4,48],[176,64,2.1,30],[200,86,2.6,38]]){W.add('cyl16',T1,x,h/2,z,r*2,h,r*2);for(let y=6;y<h;y+=7){W.add('cyl16',T2,x,y,z,r*2+.9,.42,r*2+.9);lamp(x+r+.5,y+.6,z);}W.add('sph',T1,x,h,z,r*2,r*1.2,r*2);}
 {const x=168,z=104;for(const a of[-5,5])for(const c of[-4,4])W.add('box',ST,x+a,8,z+c,.5,16,.5);for(const y of[4,8,12,16])W.add('box',0xcfd7e2,x,y,z,11,.35,9);W.add('cyl',T1,x,7,z,3.4,7,3.4);}
 for(const z of[74,92]){W.add('sph',0xf4f6f9,102,8,z,13,13,13);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;W.add('box',ST,102+Math.sin(a)*5.2,2.8,z+Math.cos(a)*5.2,.45,5.6,.45);}}
 for(const[x,z,r]of[[184,112,7.5],[198,104,6.5]]){W.add('cyl16',0xeef2f7,x,4.5,z,r*2,9,r*2);W.add('cone6',0xcfd7e2,x,9.5,z,r*2,1.2,r*2);[[RDc,7],[0x1f9d5a,6.4],[0x2f6db5,5.8]].forEach(([c,y])=>W.add('cyl16',c,x,y,z,r*2+.08,.45,r*2+.08));}
 for(let y=0;y<44;y+=7)W.add('cyl',(y/7)%2?0xf4f6f9:RDc,198,y+3.5,58,1.6,7,1.6);
 for(let y=0;y<34;y+=8.5)W.add('cyl',y>20&&(y/8.5)%2?RDc:0xe4e9ef,182,y+4.25,50,3.6,8.5,3.6);
 /* fence across the north side with a gate on the road; guard post and a sign */
 for(let x=86;x<=204;x+=6){if(Math.abs(x-130.6)<8)continue;W.add('box',ST,x,1.2,46,.2,2.4,.2);W.add('box',0xcfd7e2,x+3,1.4,46,6,1.8,.06);}
 W.add('box',0xf4f6f9,141,1.6,44,3,3.2,3);W.add('box',0x2f6db5,141,3.35,44,3.6,.3,3.6);Lm.add('box',0x3c5575,139.45,1.9,44,.04,1,1.6,0,0,0,0xffe08a);
 W.add('box',0x6d7b90,118,2.5,48,.4,5,.4);W.add('box',0xf4f6f9,118,5.6,48,5,2.2,.3);[[RDc,6.1],[0x1f9d5a,5.6],[0x2f6db5,5.1]].forEach(([c,y])=>W.add('box',c,118,y,47.83,4.6,.5,.04));}
const FLAME=new T.Group();FLAME.position.set(198,44,58);{const a=new T.Mesh(new T.ConeGeometry(1.4,5.2,7),new T.MeshBasicMaterial({color:0xff8a2a}));a.position.y=2.6;const b=new T.Mesh(new T.ConeGeometry(.8,3.2,7),new T.MeshBasicMaterial({color:0xffe08a}));b.position.y=1.8;FLAME.add(a,b);}SCN.add(FLAME);
const STEAM=[];for(let i=0;i<8;i++){const m=new T.Mesh(GB.ico1,new T.MeshLambertMaterial({color:0xf4f6f9,transparent:true,opacity:.6,depthWrite:false}));SCN.add(m);STEAM.push(m);}

const person=(b,o,shirt)=>{b.rel(o,'box',0x3c5575,0,.45,0,.34,.9,.26);b.rel(o,'cyl',shirt,0,1.25,0,.5,.8,.36);b.rel(o,'sph',0xc98a5b,0,1.86,0,.36,.38,.36);};
const SHIRT=[0xe31e24,0x2f6db5,0xf2b705,0x1f9d5a,0xf4f6f9,0x8b5cf6,0xe8731a,0x0b2d5b];
const scooter=(b,o,col,rider)=>{b.rel(o,'cyl',0x23272f,.62,.3,0,.6,.16,.6,0,Math.PI/2);b.rel(o,'cyl',0x23272f,-.62,.3,0,.6,.16,.6,0,Math.PI/2);b.rel(o,'box',col,0,.62,0,1.5,.34,.42);b.rel(o,'box',col,.55,.95,0,.26,.7,.36,0,0,-.25);b.rel(o,'box',0x23272f,-.15,.88,0,.75,.12,.34);
  if(rider){b.rel(o,'box',0x3c5575,-.1,1.1,0,.5,.3,.42);b.rel(o,'cyl',SHIRT[Math.floor(rnd()*8)],-.12,1.55,0,.5,.7,.36);b.rel(o,'sph',[0xf4f6f9,0xe31e24,0x23272f,0x2f6db5][Math.floor(rnd()*4)],-.1,2.1,0,.42,.42,.42);}};
const car=(b,o,col)=>{b.rel(o,'box',col,0,.75,0,4.2,.8,1.8);b.rel(o,'box',col,-.3,1.45,0,2.2,.65,1.62);b.rel(o,'box',0x3c5575,.85,1.45,0,.06,.55,1.5,0,0,-.5);for(const a of[1.35,-1.35])for(const c of[.85,-.85])b.rel(o,'cyl',0x23272f,a,.36,c,.7,.24,.7,0,Math.PI/2);};

/* town along the road, kept clear on the open side near the station */
{for(let s=sTown0;s<sStop-24;s+=10+rnd()*5)for(const sd of[1,-1]){if(rnd()<.15)continue;const a=at(s),o=sd*(13+rnd()*6),p=a.p.clone().addScaledVector(a.l,o),r=Math.atan2(sd*a.l.x,sd*a.l.z),O={x:p.x,y:2.6,z:p.z,r},w=6.5+rnd()*2.5,d=5.5+rnd()*2,h=3.4+rnd()*1.4;
   W.rel(O,'box',[0xf3e6c8,0xeef2f7,0xf6e2a4,0xe4e9ef][Math.floor(rnd()*4)],0,h/2,0,w,h,d);W.rel(O,'cone4',[0xc9825d,0xc98a5b,0xb5121a][Math.floor(rnd()*3)],0,h+1,0,w*1.5,2,d*1.5,Math.PI/4);
   for(const lx of[-w/4,w/4])Lm.rel(O,'box',0x3c5575,lx,h*.55,-d/2-.03,1.1,.9,.06,0,0,0,0xffd98a);if(rnd()<.5)W.rel(O,'box',[0xe31e24,0x2f6db5,0x1f9d5a][Math.floor(rnd()*3)],0,2.4,-d/2-.8,w*.8,.12,1.6,0,-.25);
   if(rnd()<.4)person(W,{x:p.x-a.l.x*sd*5,y:2.6,z:p.z-a.l.z*sd*5,r},SHIRT[Math.floor(rnd()*8)]);}
 for(let s=sTown0;s<sStop+20;s+=22){const a=at(s);for(const sd of[1,-1]){const p=a.p.clone().addScaledVector(a.l,sd*7.4);W.add('box',0x8b9ab0,p.x,p.y+3.9,p.z,.2,7.8,.2);}}}
/* the station on the truck's side (left), its queue along the left shoulder */
const QV=[],QP=[];
const OST=(()=>{const a=at(sStop);return{x:a.p.x,y:a.p.y,z:a.p.z,r:Math.atan2(-a.t.z,a.t.x)};})();
{const O=OST,y0=O.y;
 W.rel(O,'box',0xf4f6f9,1,6.9,-17,22,1,13);W.rel(O,'box',0xe31e24,1,6.6,-17,22.3,.6,13.3);W.rel(O,'box',0x2f6db5,1,6.15,-17,22.35,.18,13.35);Lm.rel(O,'box',0xe4e9ef,1,6.35,-17,21,.06,12,0,0,0,0xfff6dc);
 for(const x of[-8,1,10])for(const z of[-13,-21])W.rel(O,'box',0xf4f6f9,x,3,z,.6,6,.6);
 for(const x of[-7,1,9]){W.rel(O,'box',0xcfd7e2,x,.15,-17,7,.3,1.3);for(const dx of[-2,2]){W.rel(O,'box',0xe31e24,x+dx,1.1,-17,.7,1.7,.9);W.rel(O,'box',0xf4f6f9,x+dx,2.05,-17,.75,.25,.95);}}
 W.rel(O,'box',0xf4f6f9,0,2,-31,15,4,6.5);W.rel(O,'box',0x2f6db5,0,4.2,-31,15.4,.5,6.9);W.rel(O,'box',0xe31e24,0,4.55,-31,15.4,.2,6.9);Lm.rel(O,'box',0x3c5575,0,2,-27.7,11,2,.06,0,0,0,0xffe7a8);
 W.rel(O,'box',0x8b9ab0,-16,6,-9,.55,12,.55);W.rel(O,'box',0xe31e24,-16,12.4,-9,.45,4.2,3.4);Lm.rel(O,'box',0xf4f6f9,-15.75,11.5,-9,.06,1.5,2.6,0,0,0,0xffffff);W.rel(O,'box',0x1f9d5a,-15.75,13.7,-9,.06,.4,2.6);W.rel(O,'box',0x2f6db5,-15.75,13.2,-9,.06,.4,2.6);
 for(const x of[-2,0,2])W.rel(O,'cyl',0x1f9d5a,x,.2,-6.4,.8,.25,.8);
 for(let s=sStop-72,n=0;s<sStop-11;s+=2.6,n++){const off=7.2+(rnd()-.5)*.5,b=new Bld();
   if(n%6===5){car(b,{x:0,y:0,z:-.8,r:0},[0xf4f6f9,0x8b9ab0,0xd0181e,0x23272f][Math.floor(rnd()*4)]);QV.push({b,s0:s,off});s+=2.2;}else{scooter(b,{x:0,y:0,z:0,r:0},SHIRT[Math.floor(rnd()*8)],1);QV.push({b,s0:s,off});}
   if(rnd()<.3){const q=new Bld();person(q,{x:0,y:0,z:0,r:1.4},SHIRT[Math.floor(rnd()*8)]);QP.push({b:q,s0:s,off:off+1.6});}}
 for(let i=0;i<8;i++)person(W,{x:O.x+Math.cos(O.r)*(rnd()*16-8)+Math.sin(O.r)*(-12-rnd()*8),y:y0,z:O.z-Math.sin(O.r)*(rnd()*16-8)+Math.cos(O.r)*(-12-rnd()*8),r:rnd()*6},SHIRT[i%8]);}
/* a car stuck in the mud, and boats off the coast */
{const a=at((sMud0+sMud1)/2),p=a.p.clone().addScaledVector(a.l,-7.5);car(W,{x:p.x,y:a.p.y-.6,z:p.z,r:Math.atan2(-a.t.z,a.t.x)+.4},0xe4e9ef);}
for(const[x,z,r]of[[-30,150,.3],[40,162,-.2],[110,150,.8]]){const O={x,y:.3,z,r};W.rel(O,'box',0xf4f6f9,0,.4,0,6,.7,1.1);W.rel(O,'box',0x2f6db5,0,.85,0,6.2,.18,1.15);W.rel(O,'box',0xe31e24,1.8,1.4,0,.12,1.4,.12);for(const sd of[1,-1])W.rel(O,'box',0x8a6e55,0,.35,sd*2.2,5,.15,.15);for(const lx of[-1.6,1.6])W.rel(O,'box',0x8a6e55,lx,.5,0,.1,.1,4.4);}
SCN.add(W.mesh(LAM,true));SCN.add(Lm.mesh(GLW));SCN.add(PUD.mesh(PUDM));
for(const q of[...QV,...QP]){q.m=q.b.mesh(LAM);q.m.matrixAutoUpdate=true;q.b=null;SCN.add(q.m);}
/* the queue waits along the shoulder; once the truck has delivered it flows into the station and is gone,
   and it is back in place when the lap starts again at the refinery, far from the town */
function queue(c){const tq=(((c%TOT)+TOT)%TOT)-(TS[kStop]+.15),A=22,VM=28,ta=VM/A,D=tq<=0?0:tq<ta?.5*A*tq*tq:.5*VM*ta+VM*(tq-ta);
  for(const q of QV){const s=q.s0+D,k=cl((s-(sStop-13))/11,0,1),sc=1-ss(.45,1,k),a=at(s,AQ[5]);q.m.visible=sc>.01;if(!q.m.visible)continue;
   q.m.position.copy(a.p).addScaledVector(a.l,q.off+7*k*k);q.m.rotation.y=Math.atan2(-a.t.z,a.t.x)+.7*k;q.m.scale.setScalar(sc);}
  for(const q of QP){const f=cl((tq-.1-(sStop-q.s0)*.008)/.3,0,1),sc=1-f*f;q.m.visible=sc>.01;if(!q.m.visible)continue;const a=at(q.s0,AQ[5]);
   q.m.position.copy(a.p).addScaledVector(a.l,q.off);q.m.rotation.y=Math.atan2(-a.t.z,a.t.x);q.m.scale.setScalar(sc);}}
const TRAF=[];for(let i=0;i<4;i++){const b=new Bld();scooter(b,{x:0,y:0,z:0,r:0},SHIRT[(i*3)%8],1);const m=b.mesh(LAM);m.matrixAutoUpdate=true;SCN.add(m);TRAF.push(m);}

/* ---- the truck: white tank, red-green-blue bands, white cab with a blue stripe ---- */
const TRK=new T.Group(),BODY=new T.Group();TRK.add(BODY);SCN.add(TRK);const WHEELS=[];
{const b=new Bld(),Wt=0xf4f6f9,DK=0x2a3445,GL=0x1d3557,BL=0x2f6db5,ys=y=>1.25*Math.sqrt(Math.max(0,1-((y-2.55)/1.1)**2));
 b.add('box',DK,0,.78,0,10.6,.32,1.6);b.add('box',DK,3.1,1.5,0,.5,1.6,2.2);
 b.add('box',Wt,4.55,2.15,0,2.2,2.5,2.4);b.add('box',GL,5.66,2.72,0,.06,.95,2.08);b.add('box',GL,4.85,2.75,1.205,1.1,.78,.02);b.add('box',GL,4.85,2.75,-1.205,1.1,.78,.02);
 for(const z of[1.21,-1.21]){b.add('box',BL,4.55,1.45,z,2.2,.34,.02);b.add('box',0xe31e24,4.55,1.18,z,2.2,.12,.02);}
 b.add('box',DK,5.72,.82,0,.2,.42,2.42);b.add('box',0x56627a,5.68,1.55,0,.05,.55,1.3);b.add('box',Wt,4.3,3.47,0,1.8,.16,2.25);b.add('box',DK,5.1,3.1,1.3,.08,.5,.06);b.add('box',DK,5.1,3.1,-1.3,.08,.5,.06);
 b.add('cyl',0xb8c2d0,3.35,3.0,1.0,.22,2.1,.22);b.add('cyl',DK,3.9,1.05,1.15,.7,1.1,.7,0,0,Math.PI/2);
 b.add('cyl16',Wt,-.9,2.55,0,2.2,7.8,2.5,0,0,Math.PI/2);b.add('sph',Wt,-4.8,2.55,0,.7,2.2,2.5);b.add('sph',Wt,3,2.55,0,.7,2.2,2.5);
 [[2.08,0xe31e24],[1.9,0x1f9d5a],[1.72,0x2f6db5]].forEach(([y,c])=>{for(const sd of[1,-1])b.add('box',c,-1.2,y,sd*(ys(y)+.02),7,.16,.03);});
 b.add('box',0x8b9ab0,-.9,3.72,0,7,.08,.7);for(const sd of[1,-1])b.add('box',0xd9b25a,-.9,4.05,sd*.38,7,.06,.06);for(let x=-4;x<=2.4;x+=1.6)for(const sd of[1,-1])b.add('box',0xd9b25a,x,3.9,sd*.38,.06,.36,.06);
 for(const x of[-3.4,-.9,1.6])b.add('cyl',0xcfd7e2,x,3.72,0,.8,.2,.8);
 b.add('box',DK,-.9,1.42,0,7.6,.25,1.8);for(const x of[4.45,-2.95])for(const sd of[1,-1])b.add('box',DK,x,1.32,sd*1.08,x>0?1.5:2.9,.12,.5);
 b.add('box',DK,-5.25,.75,0,.2,.35,2.3);for(let y=1.2;y<3.6;y+=.5)b.add('box',0x8b9ab0,-5.18,y,.5,.05,.05,.5);
 const bm=b.mesh(LAM);bm.castShadow=true;bm.matrixAutoUpdate=true;BODY.add(bm);
 const tg=new T.CylinderGeometry(.56,.56,.44,16).rotateX(Math.PI/2),hg=new T.CylinderGeometry(.26,.26,.46,8).rotateX(Math.PI/2),tm=new T.MeshLambertMaterial({color:0x23272f}),hm=new T.MeshLambertMaterial({color:0xb8c2d0});
 for(const x of[4.45,-2.35,-3.55])for(const sd of[1,-1]){const w=new T.Group();w.position.set(x,.56,sd*1.02);const t=new T.Mesh(tg,tm);t.castShadow=true;w.add(t,new T.Mesh(hg,hm));TRK.add(w);WHEELS.push(w);}}
const HEADM=new T.MeshBasicMaterial({color:0xe9eef5}),TAILM=new T.MeshBasicMaterial({color:0xb5121a});
for(const sd of[1,-1]){const h=new T.Mesh(GB.box,HEADM);h.scale.set(.06,.24,.42);h.position.set(5.83,1.18,sd*.85);BODY.add(h);const t=new T.Mesh(GB.box,TAILM);t.scale.set(.06,.22,.3);t.position.set(-5.36,1.0,sd*.92);BODY.add(t);}

/* ---- daylight, sky, weather ---- */
const HEMI=new T.HemisphereLight(0xffffff,0xc9d4e6,.8),SUN=new T.DirectionalLight(0xfff1e0,.55);SUN.castShadow=true;SUN.shadow.mapSize.set(1024,1024);
{const c=SUN.shadow.camera;c.left=c.bottom=-16;c.right=c.top=16;c.near=1;c.far=150;}SUN.shadow.bias=-.0006;SCN.add(HEMI,SUN,SUN.target);
const SKYG=new T.SphereGeometry(900,24,12),SKY_=new T.Mesh(SKYG,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));SKYG.setAttribute('color',new T.BufferAttribute(new Float32Array(SKYG.attributes.position.count*3),3));SKY_.renderOrder=-1;SCN.add(SKY_);
SCN.fog=new T.Fog(0xf1dccd,130,620);
const RAIN=(()=>{const n=800,P=new Float32Array(n*6),O=[];for(let i=0;i<n;i++)O.push([(rnd()-.5)*70,rnd()*28,(rnd()-.5)*70]);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));
  const m=new T.LineSegments(g,new T.LineBasicMaterial({color:0x9fb0c4,transparent:true,opacity:0}));m.frustumCulled=false;SCN.add(m);return{m,O,P};})();
const PART=(()=>{const n=320,P=new Float32Array(n*3).fill(-9999),C=new Float32Array(n*3),V=new Float32Array(n*3),L=new Float32Array(n),G=new Float32Array(n);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));
  const cv_=document.createElement('canvas');cv_.width=cv_.height=32;{const x=cv_.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.6,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);}
  const m=new T.Points(g,new T.PointsMaterial({size:.9,map:new T.CanvasTexture(cv_),vertexColors:true,transparent:true,opacity:.85,depthWrite:false}));m.frustumCulled=false;SCN.add(m);let k=0;
  return{emit(p,v,col,life,gr){const i=k=(k+1)%n;P.set([p.x,p.y,p.z],i*3);V.set([v.x,v.y,v.z],i*3);cc.set(col);C.set([cc.r,cc.g,cc.b],i*3);L[i]=life;G[i]=gr;},
    step(dt){for(let i=0;i<n;i++){if(L[i]<=0)continue;L[i]-=dt;if(L[i]<=0){P[i*3+1]=-9999;continue;}V[i*3+1]-=G[i]*dt;P[i*3]+=V[i*3]*dt;P[i*3+1]+=V[i*3+1]*dt;P[i*3+2]+=V[i*3+2]*dt;}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;}};})();

const PAL={z:0x8fb7e0,h:0xf6dccb,f:0xf1dccd},PRN={z:0x95a3b3,h:0xc5ccd4,f:0xc2c9d1};let palK=-1;const zc=new T.Color(),hc=new T.Color(),fc=new T.Color();
function paint(rain){const k=Math.round(rain*40);if(k===palK)return;palK=k;rain=k/40;zc.set(PAL.z).lerp(c2.set(PRN.z),rain);hc.set(PAL.h).lerp(c2.set(PRN.h),rain);fc.set(PAL.f).lerp(c2.set(PRN.f),rain);
  const P=SKYG.attributes.position,C=SKYG.attributes.color;for(let i=0;i<P.count;i++){const t=Math.pow(cl(P.getY(i)/900,0,1),.55);cc.copy(hc).lerp(zc,t);C.setXYZ(i,cc.r,cc.g,cc.b);}C.needsUpdate=true;
  SCN.fog.color.copy(fc);SCN.fog.near=130-95*rain;SCN.fog.far=620-380*rain;RR.setClearColor(fc);HEMI.intensity=.8*(1-.22*rain);SUN.intensity=.55*(1-.6*rain);HEADM.color.set(rain>.3?0xfff7d6:0xe9eef5);}

/* ---- time: one lap of the loop with speeds that suit each stretch, a short stop to deliver ---- */
const VK=[[0,8],[14,22],[sGate+10,34],[sSw-6,34],[sSw+14,25],[sClimb-6,25],[sClimb+10,33],[sB0-22,30],[sB1+10,30],[sB1+34,40],[sMud0-10,38],[sMud0+6,23],[sMud1,23],[sTown0+10,26],
 [sStop-20,13],[sStop-8,6.5],[sStop-2.5,2.8],[sStop,1.1],[sStop+2.5,2.8],[sStop+8,6.5],[sStop+22,15],[sCoast+24,64],[LEN-52,64],[LEN-20,26],[LEN-6,10]].map(k=>[wr(k[0]),k[1]]).sort((a,b)=>a[0]-b[0]);
const seg=(K,s)=>{let i=K.length-1;for(let j=0;j<K.length;j++)if(K[j][0]<=s)i=j;const A=K[i],B=K[(i+1)%K.length];let e=B[0];if(e<=A[0])e+=LEN;const x=s<A[0]?s+LEN:s;return[A,B,ss(0,1,(x-A[0])/(e-A[0]))];};
const vAt=s=>{const[A,B,u]=seg(VK,s);return A[1]+(B[1]-A[1])*u;};
const DW=2.6,NT=Math.ceil(LEN/.5),dS=LEN/NT,TS=new Float32Array(NT+1),kStop=Math.floor(sStop/dS);
for(let i=1;i<=NT;i++)TS[i]=TS[i-1]+dS/Math.max(1,vAt((i-.5)*dS))+(i-1===kStop?DW:0);
const TOT=TS[NT];
function sOfT(t){t=((t%TOT)+TOT)%TOT;let lo=0,hi=NT;while(hi-lo>1){const m=(lo+hi)>>1;if(TS[m]<=t)lo=m;else hi=m;}let t0=TS[lo];if(lo===kStop){if(t-t0<DW)return lo*dS;t0+=DW;}return(lo+(t-t0)/Math.max(1e-6,TS[lo+1]-t0))*dS;}

/* ---- one unbroken camera: framing keyed along the road, eased between keys, the same at the end of a lap as at its start.
   Each key: [s, a: along the road from the truck, b: to the side (+ left), c: height, ah: look ahead, h: look height] ---- */
const CK=[[0,3,16,4.6,10,4.5],[sGate+12,-15,0,6.5,14,0],[sSw-4,-14,-4,10,10,0],[sSw+22,-17,-6,22,5,0],[sClimb-12,-17,-6,22,5,0],[sClimb+12,-15,-1,6.5,14,0],
 [sB0-16,-6,-22,9,6,0],[sB0+10,0,-32,9.5,3,-2.5],[sB1+6,-4,-28,10,8,-1],[sB1+28,-15,0,7,14,0],[sMud0+4,-11,1.4,3.2,12,0],[sMud1-6,-11,1.4,3.2,12,0],[sTown0+16,-15,-2,6.5,14,0],
 [sStop-34,-12,-6,9,6,0],[sStop-18,0,-16,13,0,0],[sStop-6,13,-12,14,-9,-1],[sStop,15,-14,16,-20,-2],[sStop+4,15,-14,16,-20,-2],[sStop+19,0,-14,16,0,0],[sStop+40,-14,-12,17,10,0],[sCoast+44,-26,-10,22,20,-1],[LEN-62,-26,-10,22,20,-1],[LEN-26,-12,12,6,10,2],[LEN-8,-2,16,4.8,10,4]].map(k=>[wr(k[0]),...k.slice(1)]).sort((a,b)=>a[0]-b[0]);
const KQ=[0,0,0,0,0];
function camKey(s){const n=CK.length;let i=n-1;for(let j=0;j<n;j++)if(CK[j][0]<=s)i=j;
  const K=d=>{const q=((i+d)%n+n)%n,w=Math.floor((i+d)/n);return[CK[q][0]+w*LEN,CK[q]];},[sP,P]=K(-1),[sA,A]=K(0),[sB,B]=K(1),[sN,N]=K(2),x=s<sA?s+LEN:s,h=sB-sA,u=Math.max(0,Math.min(1,(x-sA)/h)),u2=u*u,u3=u2*u;
  for(let j=1;j<6;j++){const d0=(A[j]-P[j])/(sA-sP),d1=(B[j]-A[j])/h,d2=(N[j]-B[j])/(sN-sB),m=(a,b)=>a*b<=0?0:Math.sign(a)*Math.min(Math.abs(a+b)/2,3*Math.min(Math.abs(a),Math.abs(b)));
   KQ[j-1]=(2*u3-3*u2+1)*A[j]+(u3-2*u2+u)*h*m(d0,d1)+(3*u2-2*u3)*B[j]+(u3-u2)*h*m(d1,d2);}return KQ;}
const camP=v3(),camL=v3(),tp=v3(),FWD=v3(),off=v3(),tmpV=v3(),velV=v3();
function frame_(s,o){const k=camKey(s),a=at(s+k[0],AQ[1]),b=at(s+k[3],AQ[2]);o.p.copy(a.p).addScaledVector(a.l,2+k[1]).setY(a.p.y+k[2]);o.l.copy(b.p).addScaledVector(b.l,2).setY(b.p.y+1.4+k[4]);return o;}
const SH={p:v3(),l:v3()},SHt={p:v3(),l:v3()};
/* the camera is the framing averaged over a short window of the lap clock: hairpins and orbits read as one smooth move,
   and since the clock wraps, a lap still ends exactly where it began */
const GW=[-.8,-.64,-.48,-.32,-.16,0,.16,.32,.48,.64,.8].map(x=>[x,Math.exp(-x*x/(2*.34*.34))]),GWS=GW.reduce((a,b)=>a+b[1],0);
function camAtT(c,o){o.p.set(0,0,0);o.l.set(0,0,0);for(const[x,w]of GW){frame_(sOfT(c+x),SHt);o.p.addScaledVector(SHt.p,w/GWS);o.l.addScaledVector(SHt.l,w/GWS);}
  const g=hAt(o.p.x,o.p.z)+2.2;if(o.p.y<g)o.p.y=g;return o;}


/* ---- draw one moment ---- */
let lastS=-1,spin=0,clock=0,CAMO=null;
function draw(c,dt){const s=sOfT(c),a=at(s,AQ[0]),md=mudAt(s);paint(md);
  /* truck on the left lane, nose along the road, rocking gently on bad ground */
  const amp=md*.9+(s>sSw&&s<sMud0?.25:.08);tp.copy(a.p).addScaledVector(a.l,2);FWD.copy(a.t);
  TRK.position.copy(tp);TRK.rotation.set(0,Math.atan2(-FWD.z,FWD.x),Math.atan2(FWD.y,Math.hypot(FWD.x,FWD.z)),'YZX');
  BODY.position.y=amp*(.05*Math.sin(c*9)+.03*Math.sin(c*15+1));BODY.rotation.x=amp*.03*Math.sin(c*6);BODY.rotation.z=amp*.018*Math.sin(c*7.5+2);
  let ds_=lastS<0?0:s-lastS;if(ds_<-LEN/2)ds_+=LEN;if(ds_>LEN/2)ds_-=LEN;lastS=s;spin-=ds_/.56;WHEELS.forEach(w=>w.rotation.z=spin);TRK.updateMatrixWorld(true);
  /* camera: a pure function of where the truck is, so a lap ends exactly where it began */
  const sh=CAMO?(SH.p.set(...CAMO[0]),SH.l.set(...CAMO[1]),SH):camAtT(c,SH);if(PL&&!CAMO){const z=Math.max(ss(LEN-34,LEN-6,s),1-ss(18,sGate+8,s));sh.l.lerp(tp,.5);sh.p.sub(sh.l).multiplyScalar(1.65-.5*z).add(sh.l);sh.p.y+=5*z;}   /* in the refinery the pull-back is shorter and higher, clear of the plant */   /* upright phones: pull back so the truck fits the strip above the text */
  camP.copy(sh.p);camL.copy(sh.l);
  /* leaving the cover: push in on the truck while the road fades to the island */
  const zf=ss(0,1,1-vis());if(zf>0)camP.lerp(tp,zf*.6);
  /* climbing into the cloud on the way to the island (and dropping out of it on the way back) */
  if(dive>0){const e=dive;camL.lerp(tp,Math.min(1,e*1.4));camP.lerp(tp,.22*e);camP.y+=38*e*e;}
  {const fv=FOV0*(1-.32*zf)*(1-.16*dive);if(Math.abs(fv-CAM.fov)>1e-4){CAM.fov=fv;CAM.updateProjectionMatrix();}}
  CAM.position.copy(camP);CAM.lookAt(camL);SKY_.position.copy(camP);
  SUN.position.copy(tp).add(off.set(-40,70,30));SUN.target.position.copy(tp);
  /* moving bits */
  queue(c);
  FLAME.scale.set(1+.08*Math.sin(c*9),1+.22*Math.sin(c*13)+.12*Math.sin(c*31),1);FLAME.rotation.z=.08*Math.sin(c*3);
  STEAM.forEach((m,i)=>{const f=(c*.09+i/STEAM.length)%1;m.position.set(182+f*20,38+f*18,50-f*6);m.scale.setScalar(2+f*7.5);m.material.opacity=.55*(1-f);});
  TRAF.forEach((m,i)=>{const b=at(sCoast+150-((i*47+c*11)%230),AQ[3]);m.position.copy(b.p).addScaledVector(b.l,-2).setY(b.p.y+.1);m.rotation.y=Math.atan2(-b.t.z,b.t.x)+Math.PI;});
  if(dt>0){if(md>.3&&ds_>0)for(const x of[-2.35,-3.55])for(const sd of[1,-1])if(rnd()<.45){tmpV.set(x,.3,sd*1.25).applyMatrix4(TRK.matrixWorld);PART.emit(tmpV,velV.set((rnd()-.5)*3-FWD.x*2,2+rnd()*3,(rnd()-.5)*3-FWD.z*2),rnd()<.5?0x7a5c44:0x9b7a5a,.6,9);}
    if(s>sSw&&s<sB0&&rnd()<.3){tmpV.set(3.35,4.1,1).applyMatrix4(TRK.matrixWorld);PART.emit(tmpV,velV.set(rnd()-.5,2.2,rnd()-.5),0xb8c2d0,1.4,-.4);}
    PART.step(dt);}
  /* rain over the mud, round the camera */
  RAIN.m.material.opacity=.7*md;RAIN.m.material.color.set(0x8e9fb4);RAIN.m.visible=md>.01;
  if(RAIN.m.visible){const P=RAIN.P;RAIN.O.forEach((o,i)=>{o[1]-=dt*36;if(o[1]<0)o[1]+=28;const x=camP.x+o[0],y=camP.y-8+o[1],z=camP.z+o[2],j=i*6;P[j]=x;P[j+1]=y;P[j+2]=z;P[j+3]=x+.25;P[j+4]=y+1.1;P[j+5]=z+.1;});RAIN.m.geometry.attributes.position.needsUpdate=true;}
  RR.render(SCN,CAM);}

/* ---- size, framing, loop ---- */
let Wd=0,Hd=0,PL=false,FOV0=42,dive=0;function fit(){const w=RD.clientWidth,h=RD.clientHeight;if(!w||!h)return;Wd=w;Hd=h;RR.setPixelRatio(Math.min(fpr(),1.75));RR.setSize(w,h,false);CAM.aspect=w/h;
  const pl=PL=layW()<820;CAM.fov=FOV0=pl?58:42;if(pl)CAM.setViewOffset(w,h,0,h*.31,w,h);else CAM.setViewOffset(w,h,-w*.15,0,w,h);CAM.updateProjectionMatrix();}
/* cover playback speed: 0.7 of the original pace */
const CSPD=.7;
let ready=0,fin=0,raf_=0,lastT=0,lastO=-1,lastK='';
const vis=()=>{const t=deck.scrollLeft/Math.max(1,deck.clientWidth);return cl(1-t*1.35,0,1);};
function step(now){raf_=0;const real=Math.max(0,Math.min(.1,(now-lastT)/1000||.016));lastT=now;if(!ready)return;
  fin=Math.min(1,fin+real/.5);const o=vis()*fin;if(o!==lastO){RD.style.opacity=o.toFixed(3);document.body.classList.toggle('rdon',o>.02);lastO=o;}
  const own=vis()>=.999?1:0;if(own!==roadOwn){roadOwn=own;if(!own)wake();}
  if(o<=0)return;
  if(RD.clientWidth!==Wd||RD.clientHeight!==Hd)fit();
  const still=calm.matches,key=still?[Wd,Hd].join():'';
  if(!S.sheet&&!document.hidden){if(still){if(key!==lastK){lastK=key;lastS=-1;draw(TS[Math.round((sSw+40)/dS)],0);}}else{const sp=(film?2:1)*CSPD;clock+=real*sp;draw(clock,real*sp);}}
  if(!still||fin<1)raf_=requestAnimationFrame(step);}
const kick=()=>{if(!raf_)raf_=requestAnimationFrame(step);};
deck.addEventListener('scroll',kick,{passive:true});setInterval(kick,400);document.addEventListener('visibilitychange',kick);
addEventListener('resize',()=>{Wd=0;kick();});
api.road={dive:v=>{dive=v;kick();},keys:()=>({sGate,sSw,sHA,sHB,sClimb,sB0,sB1,sMud0,sMud1,sTown0,sStop,sCoast,LEN,TOT,tStop:TS[kStop]}),probe:(c)=>{const s=sOfT(c),o=camAtT(c,{p:v3(),l:v3()}),a=at(s,AQ[4]);return[s,...o.p.toArray(),...o.l.toArray(),...a.p.toArray()];},cam:(p,l)=>{CAMO=p?[p,l]:null;},play:(c)=>{const d=Math.max(0,Math.min(.25,c-clock));clock=c;draw(c,d);},info:()=>[RR.info.render.triangles,RR.info.render.calls,TOT,LEN],
  at:(c)=>{clock=c;lastS=-1;draw(c,0);},restart:()=>{clock=0;lastS=-1;},dbg:()=>[TRK.position.toArray().map(Math.round),camP.toArray().map(Math.round),camL.toArray().map(Math.round),Math.round(sOfT(clock))]};
if(window.__world)window.__world.road=api.road;
fit();ready=1;kick();
})();}catch(e){roadOwn=0;wake();}
