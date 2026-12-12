/* ---------- Cover: the tanker's road ----------
   A Pertamina fuel truck leaves the refinery, climbs a mountain pass, crosses a ravine, ploughs through mud in the rain
   and reaches a busy station. One continuous world, shown as five shots cut like a film. It has its own canvas and a
   perspective camera, draws only while the cover is on screen, and the island's loop rests underneath until the deck
   moves on (loop.js checks roadOwn). */
let roadOwn=0;
try{(()=>{
const RD=$('#road'),LEG=$('#rleg');if(!RD)return;
let RR;try{RR=new T.WebGLRenderer({canvas:RD,antialias:true});}catch(e){return;}
/* keep the island from flashing on the cover while this world is built */
if(deck.scrollLeft<deck.clientWidth*.5)roadOwn=1;
RR.shadowMap.enabled=true;RR.shadowMap.type=T.PCFSoftShadowMap;
const SCN=new T.Scene(),CAM=new T.PerspectiveCamera(40,1.6,.5,1500),v3=(x,y,z)=>new T.Vector3(x,y,z);
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},cl=(x,a,b)=>Math.max(a,Math.min(b,x));
/* value noise */
const hsh=(i,j)=>{let h=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),w=g*g*(3-2*g),a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w;};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+7,z*2.1+3)*.3+vn(x*4.3+1,z*4.3+9)*.15;
let rs=7;const rnd=()=>(rs=Math.imul(rs^(rs>>>15),2246822519)+1013904223|0,(rs>>>0)/4294967296);

/* ---- the road: refinery (west) → plain → hairpins up the ridge → ravine bridge → descent → mud → town → station ---- */
const PTS=[[-70,0,-1],[-20,0,-1],[40,0,1],[110,0,10],[190,.4,28],[270,1.5,22],[340,5,-10],[400,10,-36],[470,16,-44],[518,21,-32],[538,25,-10],[526,29,11],[492,33,22],[430,39,30],
 [393,43,48],[392,47,72],[420,51,90],[480,56,100],[550,61,108],[610,64,112],[660,62,108],[700,60,106],[745,59,105],[790,58,104],[840,52,112],[900,42,134],[950,30,170],[995,20,210],
 [1050,12,245],[1110,9,262],[1180,8,266],[1250,7,258],[1310,6,250],[1380,6,246],[1450,6,248],[1492,6,250],[1514,6,240],[1526,6,226]].map(p=>v3(p[0],p[1],p[2]));
const CRV=new T.CatmullRomCurve3(PTS,false,'centripetal'),LEN=CRV.getLength(),NS=Math.ceil(LEN/2),DS=LEN/NS,SP=CRV.getSpacedPoints(NS);
const TAN=SP.map((p,k)=>SP[Math.min(NS,k+1)].clone().sub(SP[Math.max(0,k-1)]).normalize()),LFT=TAN.map(t=>v3(t.z,0,-t.x).normalize());
const at=(s,o={p:v3(),t:v3(),l:v3()})=>{const f=cl(s/DS,0,NS-1e-6),k=Math.floor(f),u=f-k;o.p.copy(SP[k]).lerp(SP[k+1],u);o.t.copy(TAN[k]).lerp(TAN[k+1],u).normalize();o.l.copy(LFT[k]).lerp(LFT[k+1],u).normalize();return o;};
const AQ=[0,1,2,3,4,5,6,7].map(()=>({p:v3(),t:v3(),l:v3()}));
const sNear=(x,z)=>{let b=0,bd=1e18;SP.forEach((p,k)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=k;}});return b*DS;};
const sB0=sNear(702,106),sB1=sNear(788,104),onBridge=s=>s>sB0+1&&s<sB1-1,sMud0=sNear(1062,250),sMud1=sNear(1262,256);
const mudAt=s=>ss(sMud0-14,sMud0+10,s)*(1-ss(sMud1-10,sMud1+14,s));
/* nearest road sample, through 40-unit buckets */
const BK=new Map(),bk=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40);
SP.forEach((p,k)=>{const key=bk(p.x,p.z);if(!BK.has(key))BK.set(key,[]);BK.get(key).push(k);});
function near(x,z){let bd=1e18,b=-1;const i=Math.floor(x/40),j=Math.floor(z/40);for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=BK.get((i+a)+','+(j+c));if(L)for(const k of L){const p=SP[k],d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;b=k;}}}return[b,Math.sqrt(bd)];}

/* ---- ground ---- */
const vf=(x,z)=>Math.exp(-(((x-745)/36)**2))*ss(-90,0,z);
const inRef=(x,z)=>x<150&&x>-230&&Math.abs(z)<150,inTown=(x,z)=>x>1285&&x<1600&&z>176&&z<330;
function base(x,z){
  const m=ss(300,430,x)*(1-ss(930,1110,x));let h=1.3*fbm(x/42,z/42)-.5+6*ss(900,1060,x);
  if(m>0){const ridge=78*Math.exp(-(((z-128)/125)**2))*(.62+.38*Math.cos((x-600)/270*Math.PI)),pk=95*Math.exp(-(((x-470)/150)**2+((z-300)/105)**2))+80*Math.exp(-(((x-780)/150)**2+((z-320)/120)**2));h+=m*(ridge+pk+16*fbm(x/55+3,z/55)-7);}
  const v=vf(x,z);if(h>3)h-=(h-3)*v;
  if(inRef(x,z))h=.05;
  if(inTown(x,z))h=6;return h;}
const X0=-300,X1=1780,Z0=-300,Z1=520,CS=8,NX=Math.round((X1-X0)/CS),NZ=Math.round((Z1-Z0)/CS),GH=new Float32Array((NX+1)*(NZ+1)),GC=new Float32Array((NX+1)*(NZ+1)*3);
const hAt=(x,z)=>{const fx=cl((x-X0)/CS,0,NX-1e-6),fz=cl((z-Z0)/CS,0,NZ-1e-6),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,w=fz-j,g=(a,b)=>GH[b*(NX+1)+a];return g(i,j)*(1-u)*(1-w)+g(i+1,j)*u*(1-w)+g(i,j+1)*(1-u)*w+g(i+1,j+1)*u*w;};
const COL={grass:0xa9d6b3,grass2:0x8fbd94,forest:0x78a884,forest2:0x6fb07d,paddy:0xc7dfae,paddy2:0xbcd9a6,paddyW:0xbfd9f2,rock:0xb9a893,rock2:0xa89a8d,sand:0xe2d5b3,mud:0x9b7a5a,mud2:0x86684b,wet:0x8fae84,conc:0xdfe4ea,conc2:0xcfd7e2,pave:0xe7e1d2};
const cc=new T.Color(),c2=new T.Color();
{const D=new Float32Array((NX+1)*(NZ+1));
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=X0+i*CS,z=Z0+j*CS,b=base(x,z),[k,d]=near(x,z);let y=b;
   if(k>=0&&!onBridge(k*DS)){const w=1-ss(11,40,d);y=b+(SP[k].y-.5-b)*w;}GH[j*(NX+1)+i]=y;D[j*(NX+1)+i]=k>=0?d:999;}
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=X0+i*CS,z=Z0+j*CS,o=j*(NX+1)+i,y=GH[o],gx=(GH[o+(i<NX?1:-1)]-y)*(i<NX?1:-1)/CS,gz=(GH[o+(j<NZ?NX+1:-(NX+1))]-y)*(j<NZ?1:-1)/CS,sl=Math.hypot(gx,gz),n=fbm(x/23,z/23);
   if(inRef(x,z))cc.set(n>.55?COL.conc2:COL.conc);
   else if(inTown(x,z))cc.set(D[o]<16?COL.pave:n>.5?COL.grass2:COL.grass);
   else if(vf(x,z)>.55&&y<10)cc.set(n>.5?COL.sand:COL.rock2);
   else if(sl>.95)cc.set(n>.5?COL.rock:COL.rock2);
   else if(x>1040&&x<1290)cc.set(n>.62?COL.mud2:n>.4?COL.wet:COL.grass2);
   else if(x<330){const f=(Math.floor(x/26)+Math.floor(z/19))&3;cc.set(f===0?COL.paddyW:f===1?COL.paddy2:COL.paddy);if(D[o]<14)cc.set(COL.grass2);}
   else{cc.set(y>40?(n>.5?COL.forest2:COL.forest):(n>.55?COL.grass2:COL.forest));if(sl>.6)cc.lerp(c2.set(COL.rock),cl((sl-.6)/.35,0,1));}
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
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const A=j*(NX+1)+i,Bv=A+NX+1,Cv=A+1,Dv=Bv+1;
   for(const t of[[[i,j],[i,j+1],[i+1,j]],[[i+1,j],[i,j+1],[i+1,j+1]]]){let r=0,gg=0,b=0;for(const[a,c]of t){const o=(c*(NX+1)+a)*3;r+=GC[o];gg+=GC[o+1];b+=GC[o+2];}for(const[a,c]of t)put(a,c,r/3,gg/3,b/3);}}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();
 const m=new T.Mesh(g,LAM);m.receiveShadow=true;m.matrixAutoUpdate=false;SCN.add(m);}

/* road, shoulders, markings, ruts and puddles */
const W=new Bld(),Lm=new Bld(true),ROADC=0x5f6878,DIRT=0x9b7b5c;
{const edge=(k,o,dy)=>SP[k].clone().addScaledVector(LFT[k],o).setY(SP[k].y+dy);
 for(let k=0;k<NS;k++){const s=k*DS,md=mudAt(s),br=onBridge(s);
   const sh=br?0xb9c0ca:inRef(SP[k].x,SP[k].z)?COL.conc2:md>.5?0x8a6b4f:0xb8b1a3;
   W.tri(edge(k,5.8,.02),edge(k,-5.8,.02),edge(k+1,5.8,.02),sh);W.tri(edge(k,-5.8,.02),edge(k+1,-5.8,.02),edge(k+1,5.8,.02),sh);
   cc.set(ROADC).lerp(c2.set(DIRT),md);const rc=cc.getHex();
   W.tri(edge(k,4.2,.1),edge(k,-4.2,.1),edge(k+1,4.2,.1),rc);W.tri(edge(k,-4.2,.1),edge(k+1,-4.2,.1),edge(k+1,4.2,.1),rc);
   if(md<.3&&!inRef(SP[k].x,SP[k].z)){for(const o of[3.85,-3.85])W.tri(edge(k,o+.1,.13),edge(k,o-.1,.13),edge(k+1,o+.1,.13),0xf4f6f9),W.tri(edge(k,o-.1,.13),edge(k+1,o-.1,.13),edge(k+1,o+.1,.13),0xf4f6f9);
     if(Math.floor(s/7)%2===0)W.tri(edge(k,.12,.13),edge(k,-.12,.13),edge(k+1,.12,.13),0xf4f6f9),W.tri(edge(k,-.12,.13),edge(k+1,-.12,.13),edge(k+1,.12,.13),0xf4f6f9);}
   if(md>.5)for(const o of[3.2,.8,-.8,-3.2])W.tri(edge(k,o+.35,.14),edge(k,o-.35,.14),edge(k+1,o+.35,.14),0x6e5440),W.tri(edge(k,o-.35,.14),edge(k+1,o-.35,.14),edge(k+1,o+.35,.14),0x6e5440);}}
const PUD=new Bld();
for(let s=sMud0+8;s<sMud1-6;s+=5+rnd()*7){const a=at(s),o=(rnd()-.5)*6.4,p=a.p.clone().addScaledVector(a.l,o);PUD.add('disc',0xffffff,p.x,p.y+.17,p.z,2+rnd()*3,1.2+rnd()*1.6,1,Math.atan2(a.t.x,a.t.z)+Math.PI/2+(rnd()-.5)*.6,-Math.PI/2);}
const PUDM=new T.MeshPhongMaterial({vertexColors:true,color:0x7d9cbd,shininess:90,specular:0x9fb6d6,transparent:true,opacity:.85});

/* guardrails where the ground drops away, and chevron signs before the hairpins */
{const s0=sNear(350,-12),s1=sB0-2,s2=sB1+2,s3=sNear(1040,241);
 for(let s=s0;s<s3;s+=4){if(s>s1&&s<s2)continue;const a=at(s);for(const sd of[1,-1]){const q=a.p.clone().addScaledVector(a.l,sd*9);if(hAt(q.x,q.z)<a.p.y-2.4){const r=a.p.clone().addScaledVector(a.l,sd*4.9),n=at(s+4),r2=n.p.clone().addScaledVector(n.l,sd*4.9),yaw=Math.atan2(a.t.x,a.t.z);
   W.add('box',0x8b9ab0,r.x,r.y+.45,r.z,.14,.9,.14);const m=r.clone().lerp(r2,.5);W.add('box',0xe4e9ef,m.x,m.y+.8,m.z,.06,.3,r.distanceTo(r2)+.05,yaw);}}}
 for(const[x,z,ry]of[[548,-28,0],[552,-14,0],[548,2,0],[380,52,Math.PI],[378,66,Math.PI]]){const y=Math.max(hAt(x,z),at(sNear(x,z)).p.y-1);W.add('box',0x6d7b90,x,y+.8,z,.12,1.6,.12);W.add('box',0xf2b705,x,y+1.85,z,.12,.9,1.6,ry);W.add('box',0x23272f,x+(ry?.07:-.07),y+1.85,z,.04,.5,.35,ry,0,.6);}}

/* ---- props ---- */
const tree=(x,z,s,kind)=>{const y=hAt(x,z);if(kind===1){W.add('trunk',0x9a7b5c,x,y+s*2.6,z,.35*s,s*5.2,.35*s,0,(rnd()-.5)*.2,(rnd()-.5)*.2);for(let i=0;i<6;i++){const a=i/6*Math.PI*2+rnd();W.add('box',i%2?COL.forest2:COL.grass2,x+Math.sin(a)*1.3*s,y+s*5.1,z+Math.cos(a)*1.3*s,.5*s,.12*s,2.8*s,a,.35);}}
  else{W.add('trunk',0x8a6e55,x,y+s*1.2,z,.4*s,s*2.4,.4*s);W.add('ico',[COL.forest,COL.forest2,COL.grass2][Math.floor(rnd()*3)],x,y+s*3.3,z,s*3.2,s*3.4,s*3.2,rnd()*3);}};
for(let i=0;i<4200;i++){const x=X0+40+rnd()*(X1-X0-80),z=Z0+30+rnd()*(Z1-Z0-60);if(inRef(x,z)||inTown(x,z)&&rnd()<.75)continue;const[k,d]=near(x,z);if(d<10||vf(x,z)>.5)continue;
  const y=hAt(x,z),mt=x>330&&x<1050;if(mt){if(rnd()<.18)continue;tree(x,z,.8+rnd()*.7,0);}else if(x>1040&&x<1290){if(rnd()<.55)continue;tree(x,z,.75+rnd()*.5,rnd()<.6?1:0);}else{if(rnd()<.8)continue;tree(x,z,.8+rnd()*.5,1);}}
for(let i=0;i<70;i++){const s=sNear(350,-12)+rnd()*(sB0-sNear(350,-12)),a=at(s),sd=rnd()<.5?1:-1,o=6+rnd()*5,p=a.p.clone().addScaledVector(a.l,sd*o);const y=hAt(p.x,p.z);if(y>a.p.y-.2)W.add('ico',rnd()<.5?COL.rock:COL.rock2,p.x,y+.5,p.z,1+rnd()*2.4,.8+rnd()*1.6,1+rnd()*2,rnd()*3);}
/* river and its rocks */
const RIV=new T.Mesh(new T.PlaneGeometry(26,510,1,40).rotateX(-Math.PI/2).translate(745,4.3,245),new T.MeshPhongMaterial({color:0x7fb2dc,shininess:70,specular:0xcfe3f5}));SCN.add(RIV);
for(let i=0;i<40;i++){const z=-30+rnd()*480,x=745+(rnd()-.5)*30;W.add('ico',COL.rock2,x,4,z,1+rnd()*3,1+rnd()*1.5,1+rnd()*3,rnd()*3);}

/* bridge: concrete deck, red steel truss, two piers */
{const yaw=Math.atan2(TAN[Math.round((sB0+sB1)/2/DS)].x,TAN[Math.round((sB0+sB1)/2/DS)].z);
 for(let s=sB0-4;s<sB1+4;s+=2){const a=at(s),n=at(s+2),m=a.p.clone().lerp(n.p,.5);W.add('box',0xcfd7e2,m.x,m.y-.75,m.z,11,1.6,2.1,yaw);}
 const nb=Math.round((sB1-sB0)/9);for(let i=0;i<=nb;i++){const s=sB0+i*(sB1-sB0)/nb,a=at(s),n=at(s+(sB1-sB0)/nb);for(const sd of[1,-1]){const p=a.p.clone().addScaledVector(a.l,sd*5.3),q=n.p.clone().addScaledVector(n.l,sd*5.3);
   W.add('box',0xd0181e,p.x,p.y+3,p.z,.35,6,.35);if(i<nb){const m=p.clone().lerp(q,.5),L=p.distanceTo(q);W.add('box',0xd0181e,m.x,m.y+6,m.z,.4,.4,L,yaw);W.add('box',0xb5121a,m.x,m.y+.25,m.z,.35,.35,L,yaw);
     W.add('box',0xd0181e,m.x,m.y+3,m.z,.25,Math.hypot(L,6),.25,yaw,(i%2?1:-1)*Math.atan2(L,6));}}
   if(i<nb){const m=a.p.clone().lerp(n.p,.5);W.add('box',0xb5121a,m.x,m.y+6.1,m.z,10.6,.25,.3,yaw);}}
 for(const f of[.33,.67]){const a=at(sB0+(sB1-sB0)*f);W.add('box',0xbfc6cf,a.p.x,(a.p.y-1.6+3)/2,a.p.z,3.2,a.p.y-1.6-3,9,yaw);}}

/* refinery */
{const T1=0xe4e9ef,T2=0x93a5c4,ST=0x8b9ab0,YL=0xd9b25a,RDc=0xd0181e,lamp=(x,y,z)=>Lm.add('box',0x93a5c4,x,y,z,.35,.35,.35,0,0,0,0xffd36b);
 /* loading gantry over the start */
 W.add('box',0xcfd7e2,-62,7.6,-1,20,.6,15);W.add('box',0xe31e24,-62,7.15,6.6,20,.3,.12);W.add('box',0x1f9d5a,-62,6.85,6.6,20,.3,.12);W.add('box',0x2f6db5,-62,6.55,6.6,20,.3,.12);
 for(const x of[-71,-53])for(const z of[-8,6])W.add('box',0xd9b25a,x,3.7,z,.6,7.4,.6);
 W.add('box',0x8b9ab0,-62,4.2,3.4,18,.25,2.2);for(const x of[-70,-66,-62,-58,-54])W.add('box',0xd9b25a,x,4.8,4.4,.08,1.1,.08);W.add('box',0xd9b25a,-62,5.3,4.4,18,.08,.08);
 for(const x of[-66,-60])W.add('cyl',0xe8731a,x,5.6,1.6,.25,3.4,.25,0,.5);
 for(let x=-70;x<=-54;x+=4)Lm.add('box',0xcfd7e2,x,7.25,-1,.8,.12,.8,0,0,0,0xfff3cf);
 /* pipe rack along the road */
 for(let x=-40;x<=96;x+=8.5){W.add('box',ST,x,3.2,27,.4,6.4,.4);W.add('box',ST,x,3.2,32,.4,6.4,.4);W.add('box',ST,x,6.3,29.5,.4,.4,5.4);}
 [[.35,T1,28],[.5,T2,29.3],[.3,YL,30.6],[.45,0xcfd7e2,31.4]].forEach(([r,c,z],i)=>W.add('cyl',c,28,6.7+(i%2)*.7,z,r*2,138,r*2,0,0,Math.PI/2));
 /* distillation columns and a cracker frame */
 for(const[x,z,r,h]of[[22,52,3.2,48],[38,66,2.4,40],[54,46,3.8,56],[70,70,2.2,34],[8,78,2.8,44]]){W.add('cyl16',T1,x,h/2,z,r*2,h,r*2);for(let y=6;y<h;y+=7){W.add('cyl16',T2,x,y,z,r*2+1,.45,r*2+1);lamp(x+r+.5,y+.6,z);lamp(x-r-.5,y+.6,z);}W.add('sph',T1,x,h,z,r*2,r*1.2,r*2);lamp(x,h+r*.6+.4,z);}
 for(const[x,z]of[[86,34],[100,58]]){for(const a of[-6,6])for(const c of[-5,5])W.add('box',ST,x+a,10,z+c,.6,20,.6);for(const y of[5,10,15,20])W.add('box',0xcfd7e2,x,y,z,13,.4,11);W.add('cyl',T1,x,8,z,4,8,4);W.add('cyl',T2,x+2,14,z-2,2.6,6,2.6,0,0,Math.PI/2);lamp(x+6,20.6,z+5);lamp(x-6,20.6,z-5);}
 /* spheres and storage tanks */
 for(const x of[-22,-2,18]){W.add('sph',0xf4f6f9,x,9,-58,14,14,14);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;W.add('box',ST,x+Math.sin(a)*5.6,3,-58+Math.cos(a)*5.6,.5,6,.5);}lamp(x,16.4,-58);}
 for(const[x,z,r]of[[-120,52,12],[-92,84,10],[-136,94,11],[-62,62,9],[-150,-40,12],[-110,-70,10]]){W.add('cyl16',0xeef2f7,x,5.5,z,r*2,11,r*2);W.add('cone6',0xcfd7e2,x,11.6,z,r*2,1.4,r*2);
   W.add('cyl16',RDc,x,8.4,z,r*2+.08,.5,r*2+.08);W.add('cyl16',0x1f9d5a,x,7.8,z,r*2+.08,.5,r*2+.08);W.add('cyl16',0x2f6db5,x,7.2,z,r*2+.08,.5,r*2+.08);}
 /* flare stack and a chimney */
 for(let y=0;y<62;y+=8)W.add('cyl',(y/8)%2?0xf4f6f9:RDc,108,y+4,-60,1.8,8,1.8);for(const a of[0,2.1,4.2])W.add('box',ST,108+Math.sin(a)*3,24,-60+Math.cos(a)*3,.3,48,.3,0,Math.sin(a)*.06,Math.cos(a)*.06);
 for(let y=0;y<46;y+=9)W.add('cyl',y>30&&(y/9)%2?RDc:0xe4e9ef,124,y+4.5,42,4.4,9,4.4);
 /* fence, guard post and sign at the gate */
 for(let z=-140;z<=140;z+=6){if(Math.abs(z)<9)continue;W.add('box',ST,150,1.2,z,.2,2.4,.2);W.add('box',0xcfd7e2,150,1.4,z+3,.06,1.8,6);}
 W.add('box',0xf4f6f9,153,1.6,10.5,3,3.2,3);W.add('box',0x2f6db5,153,3.35,10.5,3.6,.3,3.6);Lm.add('box',0x3c5575,151.45,1.9,10.5,.04,1,1.6,0,0,0,0xffe08a);
 W.add('box',0x6d7b90,156,2.5,-10,.4,5,.4);W.add('box',0xf4f6f9,156,5.6,-10,.3,2.2,5);W.add('box',RDc,156.17,6.1,-10,.04,.5,4.6);W.add('box',0x1f9d5a,156.17,5.6,-10,.04,.5,4.6);W.add('box',0x2f6db5,156.17,5.1,-10,.04,.5,4.6);}
const BOOM=new T.Group();BOOM.position.set(150,1.1,-6.6);{const b=new Bld();for(let i=0;i<7;i++)b.add('box',i%2?0xf4f6f9:0xe31e24,0,0,.5+i,.16,.16,1);BOOM.add(b.mesh(LAM));}SCN.add(BOOM);
const FLAME=new T.Group();FLAME.position.set(108,62,-60);{const a=new T.Mesh(new T.ConeGeometry(1.6,6,7),new T.MeshBasicMaterial({color:0xff8a2a}));a.position.y=3;const b=new T.Mesh(new T.ConeGeometry(.9,3.6,7),new T.MeshBasicMaterial({color:0xffe08a}));b.position.y=2;FLAME.add(a,b);}SCN.add(FLAME);
const FL=new T.PointLight(0xff9a40,0,90,1.6);FL.position.set(108,66,-60);SCN.add(FL);
const STEAM=[];for(let i=0;i<9;i++){const m=new T.Mesh(GB.ico1,new T.MeshLambertMaterial({color:0xf4f6f9,transparent:true,opacity:.6,depthWrite:false}));SCN.add(m);STEAM.push(m);}

/* town, people, scooters, cars, the station and its queue */
const person=(b,o,shirt)=>{b.rel(o,'box',0x3c5575,0,.45,0,.34,.9,.26);b.rel(o,'cyl',shirt,0,1.25,0,.5,.8,.36);b.rel(o,'sph',0xc98a5b,0,1.86,0,.36,.38,.36);};
const SHIRT=[0xe31e24,0x2f6db5,0xf2b705,0x1f9d5a,0xf4f6f9,0x8b5cf6,0xe8731a,0x0b2d5b];
const scooter=(b,o,col,rider)=>{b.rel(o,'cyl',0x23272f,.62,.3,0,.6,.16,.6,0,Math.PI/2);b.rel(o,'cyl',0x23272f,-.62,.3,0,.6,.16,.6,0,Math.PI/2);b.rel(o,'box',col,0,.62,0,1.5,.34,.42);b.rel(o,'box',col,.55,.95,0,.26,.7,.36,0,0,-.25);b.rel(o,'box',0x23272f,-.15,.88,0,.75,.12,.34);
  if(rider){b.rel(o,'box',0x3c5575,-.1,1.1,0,.5,.3,.42);b.rel(o,'cyl',SHIRT[Math.floor(rnd()*8)],-.12,1.55,0,.5,.7,.36);b.rel(o,'sph',[0xf4f6f9,0xe31e24,0x23272f,0x2f6db5][Math.floor(rnd()*4)],-.1,2.1,0,.42,.42,.42);}};
const car=(b,o,col)=>{b.rel(o,'box',col,0,.75,0,4.2,.8,1.8);b.rel(o,'box',col,-.3,1.45,0,2.2,.65,1.62);b.rel(o,'box',0x3c5575,.85,1.45,0,.06,.55,1.5,0,0,-.5);for(const a of[1.35,-1.35])for(const c of[.85,-.85])b.rel(o,'cyl',0x23272f,a,.36,c,.7,.24,.7,0,Math.PI/2);};
{for(let s=sNear(1300,250);s<sNear(1478,250);s+=11+rnd()*6)for(const sd of[1,-1]){if(rnd()<.18)continue;const a=at(s),o=sd*(15+rnd()*8),p=a.p.clone().addScaledVector(a.l,o),r=Math.atan2(sd*a.l.x,sd*a.l.z),O={x:p.x,y:6,z:p.z,r},w=7+rnd()*3,d=6+rnd()*2,h=3.6+rnd()*1.6;
   W.rel(O,'box',[0xf3e6c8,0xeef2f7,0xf6e2a4,0xe4e9ef][Math.floor(rnd()*4)],0,h/2,0,w,h,d);W.rel(O,'cone4',[0xc9825d,0xc98a5b,0xb5121a][Math.floor(rnd()*3)],0,h+1.1,0,w*1.5,2.2,d*1.5,Math.PI/4);
   for(const lx of[-w/4,w/4])Lm.rel(O,'box',0x3c5575,lx,h*.55,-d/2-.03,1.2,1,.06,0,0,0,0xffd98a);if(rnd()<.5)W.rel(O,'box',[0xe31e24,0x2f6db5,0x1f9d5a][Math.floor(rnd()*3)],0,2.6,-d/2-.9,w*.8,.12,1.8,0,-.25);
   if(rnd()<.5)scooter(W,{x:p.x-a.l.x*sd*5,y:6,z:p.z-a.l.z*sd*5,r:r+Math.PI/2},SHIRT[Math.floor(rnd()*8)],0);if(rnd()<.35)person(W,{x:p.x-a.l.x*sd*6,y:6,z:p.z-a.l.z*sd*6,r},SHIRT[Math.floor(rnd()*8)]);}
 for(let s=sNear(1300,250);s<sNear(1490,252);s+=26){const a=at(s);for(const sd of[1,-1]){const p=a.p.clone().addScaledVector(a.l,sd*8.2);W.add('box',0x8b9ab0,p.x,p.y+4.2,p.z,.22,8.4,.22);Lm.add('box',0xcfd7e2,p.x-a.l.x*sd*.8,p.y+8.4,p.z-a.l.z*sd*.8,1.2,.16,.42,Math.atan2(a.l.x,a.l.z),0,0,0xfff3cf);}}
 /* station */
 const sx=1500,sz=214;W.add('box',0xf4f6f9,sx,6.9+6,sz,26,1,18);W.add('box',0xe31e24,sx,6.6+6,sz,26.3,.6,18.3);W.add('box',0x2f6db5,sx,6.15+6,sz,26.35,.18,18.35);Lm.add('box',0xe4e9ef,sx,6.35+6,sz,24.5,.06,16.5,0,0,0,0xfff6dc);
 for(const x of[-9,0,9])for(const z of[-5,5])W.add('box',0xf4f6f9,sx+x,6+3,sz+z,.7,6,.7);
 for(const x of[-9,0,9]){W.add('box',0xcfd7e2,sx+x,6.15,sz,1.4,.3,9);for(const z of[-2.4,2.4]){W.add('box',0xe31e24,sx+x,7.1,sz+z,.9,1.7,.7);W.add('box',0xf4f6f9,sx+x,8.05,sz+z,.95,.25,.75);}}
 W.add('box',0xf4f6f9,sx-2,8,sz-17,16,4,7);W.add('box',0x2f6db5,sx-2,10.2,sz-17,16.4,.5,7.4);W.add('box',0xe31e24,sx-2,10.55,sz-17,16.4,.2,7.4);Lm.add('box',0x3c5575,sx-2,8,sz-13.46,12,2,.06,0,0,0,0xffe7a8);
 W.add('box',0x8b9ab0,1480,6+6,233,.6,12,.6);W.add('box',0xe31e24,1480,6+12.5,233,3.6,4.4,.5);Lm.add('box',0xf4f6f9,1480,6+11.6,233.3,2.8,1.6,.06,0,0,0,0xffffff);W.add('box',0x1f9d5a,1480,6+13.9,233.3,2.8,.4,.06);W.add('box',0x2f6db5,1480,6+13.4,233.3,2.8,.4,.06);
 for(const z of[211,214,217])W.add('cyl',0x1f9d5a,1518,6.2,z,.8,.25,.8);
 /* the queue of consumers along the truck's side of the road */
 for(let s=sNear(1414,247),n=0;s<sNear(1488,250);s+=2.6,n++){const a=at(s),p=a.p.clone().addScaledVector(a.l,7.2+(rnd()-.5)*.6),r=Math.atan2(a.t.x,a.t.z)-Math.PI/2;
   if(n%6===5){car(W,{x:p.x+a.l.x*.9,y:6,z:p.z+a.l.z*.9,r},[0xf4f6f9,0x8b9ab0,0xd0181e,0x23272f][Math.floor(rnd()*4)]);s+=2.4;}else scooter(W,{x:p.x,y:6,z:p.z,r},SHIRT[Math.floor(rnd()*8)],1);
   if(rnd()<.3)person(W,{x:p.x+a.l.x*1.6,y:6,z:p.z+a.l.z*1.6,r:r+1.4},SHIRT[Math.floor(rnd()*8)]);}
 for(let i=0;i<10;i++)person(W,{x:sx-14+rnd()*8,y:6,z:sz-8+rnd()*16,r:rnd()*6},SHIRT[i%8]);}
SCN.add(W.mesh(LAM,true));const LMm=Lm.mesh(GLW);SCN.add(LMm);SCN.add(PUD.mesh(PUDM));
/* oncoming traffic in town */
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
const SPOT=new T.SpotLight(0xfff1cc,0,80,.5,.55,1.1);SPOT.position.set(5.9,1.5,0);SPOT.target.position.set(30,-1.5,0);BODY.add(SPOT,SPOT.target);

/* ---- light, sky, weather ---- */
const HEMI=new T.HemisphereLight(0xffffff,0xc9d4e6,.78),SUN=new T.DirectionalLight(0xfff1e0,.52);SUN.castShadow=true;SUN.shadow.mapSize.set(1024,1024);
{const c=SUN.shadow.camera;c.left=c.bottom=-18;c.right=c.top=18;c.near=1;c.far=160;}SUN.shadow.bias=-.0006;SCN.add(HEMI,SUN,SUN.target);
const SKYG=new T.SphereGeometry(1000,24,12),SKYM=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}),SKY_=new T.Mesh(SKYG,SKYM);SKYG.setAttribute('color',new T.BufferAttribute(new Float32Array(SKYG.attributes.position.count*3),3));SKY_.renderOrder=-1;SCN.add(SKY_);
const STP=[];for(let i=0;i<300;i++){const a=hsh(i,1)*Math.PI*2,e=.08+hsh(i,2)*1.3;STP.push(900*Math.cos(e)*Math.cos(a),900*Math.sin(e),900*Math.cos(e)*Math.sin(a));}
const STARS=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(STP,3)),new T.PointsMaterial({color:0xdfe8ff,size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:.8}));SCN.add(STARS);
SCN.fog=new T.Fog(0xf6dccb,140,700);
const RAIN=(()=>{const n=800,P=new Float32Array(n*6),O=[];for(let i=0;i<n;i++)O.push([(rnd()-.5)*70,rnd()*28,(rnd()-.5)*70]);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));
  const m=new T.LineSegments(g,new T.LineBasicMaterial({color:0x9fb0c4,transparent:true,opacity:0}));m.frustumCulled=false;SCN.add(m);return{m,O,P};})();
const PART=(()=>{const n=320,P=new Float32Array(n*3).fill(-9999),C=new Float32Array(n*3),V=new Float32Array(n*3),L=new Float32Array(n),G=new Float32Array(n);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));
  const cv_=document.createElement('canvas');cv_.width=cv_.height=32;{const x=cv_.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.6,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);}
  const m=new T.Points(g,new T.PointsMaterial({size:.9,map:new T.CanvasTexture(cv_),vertexColors:true,transparent:true,opacity:.85,depthWrite:false}));m.frustumCulled=false;SCN.add(m);let k=0;
  return{emit(p,v,col,life,gr){const i=k=(k+1)%n;P.set([p.x,p.y,p.z],i*3);V.set([v.x,v.y,v.z],i*3);cc.set(col);C.set([cc.r,cc.g,cc.b],i*3);L[i]=life;G[i]=gr;},
    step(dt){for(let i=0;i<n;i++){if(L[i]<=0)continue;L[i]-=dt;if(L[i]<=0){P[i*3+1]=-9999;continue;}V[i*3+1]-=G[i]*dt;P[i*3]+=V[i*3]*dt;P[i*3+1]+=V[i*3+1]*dt;P[i*3+2]+=V[i*3+2]*dt;}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;}};})();
const PAL={day:{z:0x8fb7e0,h:0xf6dccb,f:0xf1dccd},rain:{z:0x95a3b3,h:0xc5ccd4,f:0xc2c9d1},night:{z:0x070b1a,h:0x2b2448,f:0x1d1a33},nrain:{z:0x0a0f18,h:0x1c2330,f:0x161c27}};
let palKey='',dark=false;const fogC=new T.Color(),zc=new T.Color(),hc=new T.Color();
function paint(rain){dark=isDark();const a=dark?PAL.night:PAL.day,b=dark?PAL.nrain:PAL.rain,key=dark+':'+rain.toFixed(2);if(key===palKey)return;palKey=key;
  zc.set(a.z).lerp(c2.set(b.z),rain);hc.set(a.h).lerp(c2.set(b.h),rain);fogC.set(a.f).lerp(c2.set(b.f),rain);
  const P=SKYG.attributes.position,C=SKYG.attributes.color;for(let i=0;i<P.count;i++){const y=P.getY(i)/1000,t=Math.pow(cl(y,0,1),.55);cc.copy(hc).lerp(zc,t);C.setXYZ(i,cc.r,cc.g,cc.b);}C.needsUpdate=true;
  SCN.fog.color.copy(fogC);SCN.fog.near=140-100*rain;SCN.fog.far=700-430*rain;RR.setClearColor(fogC);
  HEMI.intensity=(dark?.4:.8)*(1-.25*rain);HEMI.color.set(dark?0x8fb0ea:0xffffff);HEMI.groundColor.set(dark?0x32487a:0xc9d4e6);SUN.intensity=(dark?.16:.55)*(1-.6*rain);SUN.color.set(dark?0xa9c4ff:0xfff1e0);
  STARS.visible=dark&&rain<.5;LMm.geometry.setAttribute('color',dark?LMm.geometry.userData.n:LMm.geometry.userData.d);
  HEADM.color.set(dark||rain>.3?0xfff7d6:0xe9eef5);TAILM.color.set(dark?0xff3b3b:0xb5121a);SPOT.intensity=dark?2.2:rain*.9;FL.intensity=dark?2.4:.4;
  RIV.material.color.set(dark?0x1d3b5c:0x7fb2dc);PUDM.color.set(dark?0x2b3f5c:0x7d9cbd);}

/* ---- five shots, one per leg, about 26 s; cuts are cross-dissolves ---- */
const prof={acc:(u,f=.45)=>(u<f?.5*u*u/f:u-f/2)/(1-f/2),lin:u=>u,stop:(u,f=.5)=>{const w=u-(1-f);return(u<1-f?u:(1-f)+w-w*w/(2*f))/(1-f/2);}};
const SEG=[{n:0,a:sNear(-63,-1),b:sNear(-4,0),d:5,p:prof.acc},{n:1,a:sNear(516,-32),b:sNear(498,20),d:5,p:prof.lin},{n:2,a:sNear(688,107),b:sNear(796,104),d:5,p:prof.lin},
 {n:3,a:sNear(1110,262),b:sNear(1166,266),d:4.5,p:prof.lin},{n:4,a:sNear(1462,248),b:LEN-.6,d:6,p:prof.stop,hold:1.5}];
let acc=0;SEG.forEach((g,i)=>{g.t0=acc;acc+=g.d+(g.hold||0);g.i=i;});const TOT=acc,XF=.7;
const camP=v3(0,30,40),camL=v3(0,0,0),tp=v3(0,0,0),HC=v3(520,24,-10);let lastSeg=-1,lastS=0,spin=0,clock=0;
const chase=(s,D,H,side,ah,o)=>{const a=at(Math.max(0,s-D),AQ[1]),b=at(Math.min(LEN,s+ah),AQ[2]);o.p.copy(a.p).addScaledVector(a.l,2+side).setY(a.p.y+H);o.l.copy(b.p).addScaledVector(b.l,2).setY(b.p.y+1.4);return o;};
const SH={p:v3(),l:v3()},e2=u=>u*u*(3-2*u),ST4=v3(1502,7,232),S0T=sNear(1380,246);
/* every camera keeps moving: a dolly, a crane orbit, a drone track, a low chase, a slow push-in */
function shot(g,u,s,tr){const A=SH,q=e2(u);
  switch(g.n){
  case 0:A.p.set(tr.x-20+q*7,4.2+q*3.2,tr.z-23+q*5);A.l.set(tr.x+15,7.5-q*2,tr.z+19);return A;
  case 1:{const an=-.52+q*.42,r=88-q*10;A.p.set(HC.x+Math.cos(an)*r,50-q*6,HC.z+Math.sin(an)*r);A.l.copy(tr).setY(tr.y+1.5).lerp(HC,.22);return A;}
  case 2:A.p.set(tr.x-9-q*4,73-q*3,59+q*3);A.l.set(tr.x+7,48,105);return A;
  case 3:return chase(s,12.5-q*1.5,3.4,-3.4,12,A);
  default:A.p.set(1560-q*8,27-q*4,290-q*10);A.l.set(1494+q*12,6,236-q*7).lerp(tr,.22);return A;}}
function pose(c){c=((c%TOT)+TOT)%TOT;let g=SEG[0];for(const x of SEG)if(c>=x.t0)g=x;const lt=c-g.t0,u=Math.min(1,lt/g.d);return{g,lt,u,s:g.a+(g.b-g.a)*g.p(u)};}

/* ---- route strip ---- */
const LEGN=['Kilang','Pegunungan','Jembatan','Jalan rusak','SPBU'];
LEG.innerHTML='<ol>'+LEGN.map(n=>`<li><i></i><span>${n}</span></li>`).join('')+'</ol>';const LI=[...LEG.querySelectorAll('li')];let legK=-1,legP=-1;

/* ---- cross-dissolve: the last frame of a shot is kept on a 2D canvas and fades over the next one ---- */
const XC=$('#roadx'),XX=XC.getContext('2d');let xf=0;
function freeze(){if(XC.width!==RD.width||XC.height!==RD.height){XC.width=RD.width;XC.height=RD.height;}XX.clearRect(0,0,XC.width,XC.height);XX.drawImage(RD,0,0);xf=1;XC.style.opacity='1';}

/* ---- draw one moment ---- */
const off=v3(),tmpV=v3(),velV=v3(),FWD=v3();
function draw(c,dt,cut){const{g,lt,u,s}=pose(c),a=at(s,AQ[0]),md=mudAt(s),rain=g.n===3?ss(0,1,lt)*(1-ss(g.d-.6,g.d+.2,lt)):0;
  /* a new shot: render the old one once more, keep it, then move on */
  if(!cut&&lastSeg!==-1&&lastSeg!==g.i&&!calm.matches){RR.render(SCN,CAM);freeze();}
  paint(rain);
  /* truck on the left lane, nose along the road, rocking gently on bad ground */
  const amp=md*.9+(g.n===1?.3:.08);tp.copy(a.p).addScaledVector(a.l,2);FWD.copy(a.t);
  TRK.position.copy(tp);TRK.rotation.set(0,Math.atan2(-FWD.z,FWD.x),Math.atan2(FWD.y,Math.hypot(FWD.x,FWD.z)),'YZX');
  BODY.position.y=amp*(.05*Math.sin(c*9)+.03*Math.sin(c*15+1));BODY.rotation.x=amp*.03*Math.sin(c*6);BODY.rotation.z=amp*.018*Math.sin(c*7.5+2);
  const newShot=cut||lastSeg!==g.i,ds_=newShot?0:s-lastS;lastS=s;spin-=ds_/.56;WHEELS.forEach(w=>w.rotation.z=spin);TRK.updateMatrixWorld(true);
  SPOT.visible=g.n!==2;   /* on the bridge the beam would shine through the deck onto the piers */
  /* camera */
  const sh=CAMO?(SH.p.set(...CAMO[0]),SH.l.set(...CAMO[1]),SH):shot(g,u,s,tp);if(PL&&!CAMO)sh.l.lerp(tp,g.n===2?.85:.6);   /* upright phones see a narrow strip: keep the truck in it */if(newShot){camP.copy(sh.p);camL.copy(sh.l);}else{const k=1-Math.exp(-dt*6);camP.lerp(sh.p,k);camL.lerp(sh.l,k);}lastSeg=g.i;
  CAM.position.copy(camP);CAM.lookAt(camL);SKY_.position.copy(camP);STARS.position.copy(camP);
  SUN.position.copy(tp).add(off.set(-40,70,30));SUN.target.position.copy(tp);
  /* moving bits */
  FLAME.scale.set(1+.08*Math.sin(c*9),1+.22*Math.sin(c*13)+.12*Math.sin(c*31),1);FLAME.rotation.z=.08*Math.sin(c*3);
  STEAM.forEach((m,i)=>{const f=(c*.09+i/STEAM.length)%1;m.position.set(124+f*26,47+f*22,42-f*8);m.scale.setScalar(2.4+f*9);m.material.opacity=.55*(1-f)*(dark?.5:1);});
  TRAF.forEach((m,i)=>{const b=at(S0T+((i*27-c*10)%104+104)%104,AQ[3]);m.position.copy(b.p).addScaledVector(b.l,-2).setY(b.p.y+.1);m.rotation.y=Math.atan2(-b.t.z,b.t.x)+Math.PI;});
  if(dt>0&&!newShot){if(md>.3&&ds_>0)for(const x of[-2.35,-3.55])for(const sd of[1,-1])if(rnd()<.45){tmpV.set(x,.3,sd*1.25).applyMatrix4(TRK.matrixWorld);PART.emit(tmpV,velV.set((rnd()-.5)*3-FWD.x*2,2+rnd()*3,(rnd()-.5)*3-FWD.z*2),rnd()<.5?0x7a5c44:0x9b7a5a,.6,9);}
    if(g.n===1&&rnd()<.35){tmpV.set(3.35,4.1,1).applyMatrix4(TRK.matrixWorld);PART.emit(tmpV,velV.set(rnd()-.5,2.2,rnd()-.5),dark?0x56627a:0xb8c2d0,1.4,-.4);}
    PART.step(dt);}
  /* rain falls round the camera */
  RAIN.m.material.opacity=.75*rain;RAIN.m.material.color.set(dark?0xcfd9e6:0x8e9fb4);RAIN.m.visible=rain>.01;
  if(RAIN.m.visible){const P=RAIN.P;RAIN.O.forEach((o,i)=>{o[1]-=dt*36;if(o[1]<0)o[1]+=28;const x=camP.x+o[0],y=camP.y-8+o[1],z=camP.z+o[2],j=i*6;P[j]=x;P[j+1]=y;P[j+2]=z;P[j+3]=x+.25;P[j+4]=y+1.1;P[j+5]=z+.1;});RAIN.m.geometry.attributes.position.needsUpdate=true;}
  /* route strip */
  if(legK!==g.n){legK=g.n;LI.forEach((l,i)=>{l.classList.toggle('on',i===g.n);l.classList.toggle('past',i<g.n);});}
  const lp=Math.round(cl(lt/(g.d+(g.hold||0)),0,1)*40)/40;if(lp!==legP){legP=lp;LEG.style.setProperty('--p',lp);}
  RR.render(SCN,CAM);}

/* ---- size, framing, loop ---- */
let Wd=0,Hd=0,PL=false;function fit(){const w=RD.clientWidth,h=RD.clientHeight;if(!w||!h)return;Wd=w;Hd=h;RR.setPixelRatio(Math.min(fpr(),1.75));RR.setSize(w,h,false);CAM.aspect=w/h;
  const pl=PL=layW()<820;CAM.fov=pl?50:40;if(pl)CAM.setViewOffset(w,h,0,h*.31,w,h);else CAM.setViewOffset(w,h,-w*.16,0,w,h);CAM.updateProjectionMatrix();}
let ready=0,fin=0,raf_=0,lastT=0,lastO=-1,lastK='';
const vis=()=>{const t=deck.scrollLeft/Math.max(1,deck.clientWidth);return cl(1-t*1.35,0,1);};
function step(now){raf_=0;const real=Math.min(.1,(now-lastT)/1000||.016);lastT=now;if(!ready)return;
  fin=Math.min(1,fin+real/.5);const o=vis()*fin;if(o!==lastO){RD.style.opacity=o.toFixed(3);XC.hidden=o<=0;LEG.hidden=o<.5;document.body.classList.toggle('rdon',o>.02);lastO=o;}
  const own=vis()>=.999?1:0;if(own!==roadOwn){roadOwn=own;if(!own)wake();}
  if(o<=0)return;
  if(RD.clientWidth!==Wd||RD.clientHeight!==Hd)fit();
  const still=calm.matches,key=still?[isDark(),Wd,Hd].join():'';
  if(!S.sheet&&!document.hidden){if(still){if(key!==lastK){lastK=key;xf=0;XC.style.opacity='0';draw(SEG[1].t0+SEG[1].d*.55,0,true);}}else{const sp=film?2:1;clock+=real*sp;draw(clock,real*sp,false);}}
  if(xf>0){xf=Math.max(0,xf-real/XF);XC.style.opacity=(xf*xf*(3-2*xf)).toFixed(3);}
  if(!still||fin<1||xf>0)raf_=requestAnimationFrame(step);}
const kick=()=>{if(!raf_)raf_=requestAnimationFrame(step);};
deck.addEventListener('scroll',kick,{passive:true});setInterval(kick,400);document.addEventListener('visibilitychange',kick);
new MutationObserver(()=>{palKey='';lastK='';kick();}).observe(root,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{palKey='';lastK='';kick();});
addEventListener('resize',()=>{Wd=0;kick();});
let CAMO=null;api.road={cam:(p,l)=>{CAMO=p?[p,l]:null;},play:(c)=>{const d=Math.max(0,Math.min(.25,c-clock));clock=c;draw(c,d,false);if(xf>0){xf=Math.max(0,xf-d/XF);XC.style.opacity=(xf*xf*(3-2*xf)).toFixed(3);}},info:()=>[RR.info.render.triangles,RR.info.render.calls],at:(c)=>{clock=c;lastSeg=-1;draw(c,0,true);},restart:()=>{clock=0;lastSeg=-1;},dbg:()=>[TRK.position.toArray().map(Math.round),camP.toArray().map(Math.round),camL.toArray().map(Math.round)]};if(window.__world)window.__world.road=api.road;
fit();ready=1;kick();
})();}catch(e){roadOwn=0;wake();}
