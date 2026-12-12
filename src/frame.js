/* ---------- Landscape frame. Whenever the screen is wider than it is tall (any phone turned sideways, a tablet,
   a desktop window), the whole presentation is laid out once at 1280×720 and scaled to fit, letterboxed, so every
   device shows the same 16:9 composition. Upright phones keep the responsive portrait layout.
   The build scopes the page's narrow-screen media queries to portrait (html:not(.fx)) and turns vw/vh into
   var(--vw)/var(--vh), which follow the frame, so CSS sees a 1280×720 screen inside the frame. ---------- */
const FX={on:false,s:1,x:0,y:0,W:1280,H:720};
const frameEl=document.createElement('div');frameEl.id='frame';
[...document.body.childNodes].forEach(n=>{if(n.nodeName!=='SCRIPT')frameEl.appendChild(n);});document.body.prepend(frameEl);
function fit(){const W=innerWidth,H=innerHeight,on=W>H;FX.on=on;document.documentElement.classList.toggle('fx',on);
  if(!on){FX.s=1;FX.x=FX.y=0;frameEl.removeAttribute('style');return;}
  FX.s=Math.min(W/FX.W,H/FX.H);FX.x=Math.round((W-FX.W*FX.s)/2);FX.y=Math.round((H-FX.H*FX.s)/2);
  frameEl.style.cssText=`left:${FX.x}px;top:${FX.y}px;transform:scale(${FX.s})`;}
fit();addEventListener('resize',fit);   /* registered first, so every later resize handler measures the new frame */
/* the screen width the page's own layout sees, and a pointer position in layout pixels */
const layW=()=>FX.on?FX.W:innerWidth;
const lx=e=>FX.on?(e.clientX-FX.x)/FX.s:e.clientX,ly=e=>FX.on?(e.clientY-FX.y)/FX.s:e.clientY;
/* render the 3D world at the pixel density it actually shows at on screen */
const fpr=()=>Math.min(2,(devicePixelRatio||1)*(FX.on?FX.s:1));
