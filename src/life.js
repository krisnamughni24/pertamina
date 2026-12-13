/* ---------- Life on the island: things that move whatever the scene is ---------- */
/* Helicopter: the storyteller's seat. It circles the island from afar and crosses the picture on every flight */
const heli=(()=>{const g=new T.Group(),q=batch();
 q.sph(1,.55,0,0,K.white).box(1.9,1.35,1.5,-.25,-.75,0,K.white,.5).box(1.92,.34,1.54,-.25,-.42,0,K.red,.5).box(2.9,.36,.34,-2.4,.02,0,K.white,.12).box(.5,1.15,.14,-3.7,.1,0,K.red,.05).box(.9,.08,1.1,-3.3,.2,0,K.navy,.03).box(.5,.4,.5,-.2,.8,0,K.navy,.1).cyl(.09,.35,-.2,1.15,0,K.dark,.09,8);
 q.lit(.9,.62,1.16,.95,-.12,0,0x3c5575,0xffe2a6);for(const z of[-.72,.72])q.box(2.5,.1,.1,0,-1.32,z,K.dark).box(.09,.5,.09,-.6,-1.25,z*.86,K.dark).box(.09,.5,.09,.6,-1.25,z*.86,K.dark);
 q.mesh(g);const r=new T.Group(),b=batch();b.box(6,.05,.17,0,0,0,K.mid);b.mesh(r,false);r.position.set(-.2,1.5,0);g.add(r);
 const disc=new T.Mesh(new T.CircleGeometry(3,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x5d7191,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide}));disc.position.copy(r.position);g.add(disc);
 const tr=new T.Mesh(gBox(.1,1.5,.08),solid),tp=new T.Group(),tb=batch();tb.box(1.5,.1,.05,0,0,0,K.dark).box(.1,1.5,.05,0,-.75,0,K.dark);tb.mesh(tp,false);tp.position.set(-3.75,.75,.16);g.add(tp);G0.add(g);
 const s=new T.Mesh(new T.CircleGeometry(1.5,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x0b2d5b,transparent:true,opacity:.2,depthWrite:false}));s.renderOrder=3;G0.add(s);return{g,r,tp,s,p:E(-90,70,24),v:V(0,0,0),h:0,k:0};})();
/* Everyday traffic on every road of the island */
const LANES=ROADS.map(r=>{const P=r.map(p=>E(p[0],p[1])),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));return{P,L,T:L[L.length-1]};});
const cars=[car(K.white),car(K.blue),moto(K.red),car(K.red),moto(K.navy),car(K.mid)].map(f=>pool(b=>b.at(0,0,0,0,.62,f),5,G0)),TRF=[];
for(let i=0;i<30;i++){const l=LANES[[0,0,1,1,1,2,3,4,5][i%9]];TRF.push({l,o:rnd()*l.T,v:(2.4+rnd()*2.2)*(i%2?1:-1),k:i%6,j:Math.floor(i/6)});}
/* People walking between the houses and round the station */
const walk=[K.red,K.blue,K.off,K.green].map(c=>pool(b=>man(b,0,0,c,0,1),8,G0)),WK=[];
for(let i=0;i<20;i++){const c=E(...WP);WK.push({x:c.x+(i%7-3.5)*2.9+1.45,z:c.z,a:7.5-Math.abs(i%7-3)*1.1,v:.5+rnd()*.5,o:rnd()*40,s:.7});}
for(let i=0;i<12;i++){const c=hw(-6+i*1.6,0,i%2?9.8:-13.2);WK.push({x:c.x,z:c.z,a:3.2,v:.45+rnd()*.4,o:rnd()*40,s:.56,h:1});}
/* Small boats along the coast */
const boats=[[[-70,-34],[-40,-30],[-14,-44],[-2,-64],[-30,-62],[-66,-50]],[[62,-22],[84,-12],[100,6],[112,-6],[96,-30],[74,-36]],[[-60,56],[-20,66],[20,70],[50,56],[30,84],[-30,80]],[[-104,48],[-101,40],[-98,30],[-100,14],[-106,22],[-108,38]]].map((p,i)=>{const q=batch();if(i===3)q.box(5.4,.7,1.9,0,0,0,K.white,.8).box(3.2,.8,1.5,-.3,.7,0,K.off,.3).box(1.2,.5,1.3,.6,1.5,0,K.blue,.2);else q.box(2.8,.34,.6,0,0,0,[K.red,K.blue,K.white][i],.28).box(.08,2.2,.08,.1,.3,0,K.dark).box(.06,.1,2.6,.6,.28,0,K.dark).box(2.4,.1,.1,0,.02,1.2,K.white).box(2.4,.1,.1,0,.02,-1.2,K.white).g(new T.ConeGeometry(.95,1.9,3).toNonIndexed().scale(1,1,.08),.1,1.6,0,[0xf6e2a4,K.white,K.red][i]);const g=q.mesh(G0);const w=new T.Mesh(new T.PlaneGeometry(4,1).rotateX(-Math.PI/2),wake0.material);w.position.set(-3,.06,0);g.add(w);return{g,c:new T.CatmullRomCurve3(p.map(a=>E(a[0],a[1],-1.45)),true),o:i*.23,v:[.011,.013,.009,.02][i]};});
/* Waves rolling towards the beach */
const waves=[5.6,4.1,2.7,1.5].map(k=>{const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false});plate(grow(coast,k),-1.46+k*-.004,0,m);return m;});
/* Every station sends out a ring while its stock is below the line */
const puls=new T.InstancedMesh(new T.RingGeometry(.82,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}),NST+1);puls.frustumCulled=false;puls.renderOrder=3;G0.add(puls);for(let i=0;i<=NST;i++)puls.setColorAt(i,col.setHex(SCOL[2]));let plc='';
const Z0=V(1,0,0),QA=new T.Quaternion(),tg=V(0,0,0),pv=V(0,0,0);
const put=(I,j,x,y,z,ry,s)=>{OB.position.set(x,y,z);OB.rotation.set(0,ry,0);OB.scale.setScalar(s);OB.updateMatrix();I.forEach(q=>q.setMatrixAt(j,OB.matrix));};
function life(dt,t,c,half,a){const run=!calm.matches,vw=px>0&&isFinite(px)?Wd/px:0,sm=Wd<820;if(!run)dt=0;
 /* traffic: bigger from far away so that it stays visible, thinner when people wait in line */
 const far=clip((vw-60)/120),cs=.8+far*1.0;TRF.forEach(q=>{q.o+=dt*q.v*(1+far*.6);const T_=q.l.T,d=((q.o%T_)+T_)%T_,L=q.l.L;let i=Math.min(L.length-1,Math.max(1,Math.ceil(d/T_*(L.length-1))));while(i>1&&L[i-1]>d)i--;while(i<L.length-1&&L[i]<d)i++;const A=q.l.P[i-1],B=q.l.P[i],k=(d-L[i-1])/(L[i]-L[i-1]||1),s=Math.sign(q.v),dx=(B.x-A.x),dz=(B.z-A.z),n=Math.hypot(dx,dz)||1,e=Math.min(1,d/2,(T_-d)/2);put(cars[q.k],q.j,A.x+dx*k-dz/n*s*.3,.06,A.z+dz*k+dx/n*s*.3,Math.atan2(-dz*s,dx*s),Math.max(.01,e*cs));});cars.forEach(I=>I.forEach(q=>q.instanceMatrix.needsUpdate=true));
 WK.forEach((q,i)=>{const w=(t*q.v*(run?1:0)+q.o)/q.a,u=((w%2)+2)%2,f=u<1?u*2-1:3-u*2,s=Math.sin(t*9+i)*.05*(run?1:0);if(q.h)put(walk[i%4],i>>2,q.x+f*q.a,.04+Math.abs(s),q.z,0,q.s);else put(walk[i%4],i>>2,q.x,Math.abs(s),q.z+f*q.a,0,q.s);});walk.forEach(I=>I.forEach(q=>q.instanceMatrix.needsUpdate=true));
 boats.forEach((b,i)=>{b.o+=dt*b.v;const p=b.c.getPointAt(b.o%1),d=b.c.getTangentAt(b.o%1);b.g.position.copy(p);b.g.position.y+=run?Math.sin(t*1.6+i)*.08:0;b.g.rotation.set(run?Math.sin(t*1.3+i)*.06:0,Math.atan2(-d.z,d.x),0);b.g.scale.setScalar(1+far*(i===3?.5:1.3));});
 waves.forEach((m,i)=>m.opacity=(isDark()?.1:.3)*(run?Math.max(0,Math.sin(t*.95-i*.85)):.3));
 /* alarm rings */
 const low=cur.pin||0,hot=low>0||cur.load>=70,p=(t*.55)%1;puls.visible=hot&&run;if(puls.visible){const ll=cur.load?(cur.load>=100?3:cur.load>=85?2:1):low,k=ll+','+(cur.load?1:0);if(k!==plc){plc=k;for(let i=0;i<=NST;i++)puls.setColorAt(i,col.setHex(SCOL[ll]));puls.instanceColor.needsUpdate=true;}for(let i=0;i<=NST;i++){const w=poles[i],on=!cur.load||i===NST||TOWN.includes(i),s=on?(i===NST?3+p*9:1.2+p*(3+far*2.4)):1e-4;OB.position.set(w[0],.16,w[1]);OB.rotation.set(0,0,0);OB.scale.setScalar(s);OB.updateMatrix();puls.setMatrixAt(i,OB.matrix);}puls.instanceMatrix.needsUpdate=true;puls.material.opacity=(1-p)*(ll>1?.85:.55);}
 pins.position.y=hot&&run?Math.abs(Math.sin(t*3.2))*.28:0;
 /* helicopter */
 const H=heli,hv=[0,1,11,22].includes(S.i),fly=!!fl&&fl.t<.86;H.k+=((hv||fly?1:0)-H.k)*(1-Math.exp(-dt*(hv||fly?2.6:1.5)));H.g.visible=H.s.visible=H.k>.03&&lively();if(!H.g.visible&&!fly)return;
 const sc=clip(vw*(sm?.024:.0135),.4,4.2),rx=(Wd-c.x)/px,ry=c.y/px;
 if(hv&&!fly){const w=t*.2+1.2,n=S.i===1?.5:1;tg.copy(E(22+42*Math.cos(w)*n,2+25*Math.sin(w)*n,17));}else tg.copy(F).addScaledVector(RT,rx*(fly?.16:.5)).addScaledVector(UP,ry*(fly?.12:1.6)).addScaledVector(FW,-40);
 pv.copy(H.p);H.p.lerp(tg,1-Math.exp(-dt*(fly?3.4:1.3)));if(dt){pv.sub(H.p).multiplyScalar(-1/dt);H.v.lerp(pv,1-Math.exp(-dt*3));}
 if(Math.hypot(H.v.x,H.v.z)>.4){let d=Math.atan2(-H.v.z,H.v.x)-H.h;d=Math.atan2(Math.sin(d),Math.cos(d));H.h+=d*(1-Math.exp(-dt*3));H.b=(H.b||0)+(clip(d*1.6,-.5,.5)-(H.b||0))*(1-Math.exp(-dt*3));}
 H.g.position.copy(H.p);H.g.position.y+=Math.sin(t*1.7)*.25*sc;H.g.rotation.set(-(H.b||0),H.h,-.1,'YXZ');H.g.scale.setScalar(sc*Math.max(.01,H.k));H.r.rotation.y=t*31;H.tp.rotation.z=t*37;
 H.s.position.set(H.p.x+H.p.y*.5,.2,H.p.z-H.p.y*.34);H.s.scale.setScalar(sc*1.3*H.k);H.s.visible=hv&&!fly;}
