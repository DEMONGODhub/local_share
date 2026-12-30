/* Backdrop that matches the theme. Onyx and unknown themes: constellation (stars joined by faint lines, ring node follows the pointer, like the author's site).
   Galaxy: twinkling stars and shooting stars. Aurora: waving light ribbons. Amethyst: floating bokeh orbs. Ruby: rising embers. Iris: drifting haze.
   Everything is drawn in the theme's accent colour; one canvas, about 30 fps, paused when hidden, still when Reduced animations is on. */
(()=>{
const d=document.documentElement;
if(window.__cn)return;window.__cn=1;
const c=document.createElement("canvas");c.id="cn";c.setAttribute("aria-hidden","true");document.body.prepend(c);
const g=c.getContext("2d");let W=0,H=0,P=[],M="",col="255,214,10",px=-1e3,py=-1e3,hx=0,hy=0,last=0,raf=0,n=0,shoot=null;
const rm=()=>d.dataset.rm==="1"||matchMedia("(prefers-reduced-motion:reduce)").matches;
const rnd=(a,b)=>a+Math.random()*(b-a),mode=()=>({galaxy:1,aurora:1,amethyst:1,ruby:1,iris:1})[d.dataset.th]?d.dataset.th:"onyx";
function tone(){const v=getComputedStyle(d).getPropertyValue("--primary").trim();const m=/^#([0-9a-f]{6})$/i.exec(v);if(m){const h=m[1];col=parseInt(h.slice(0,2),16)+","+parseInt(h.slice(2,4),16)+","+parseInt(h.slice(4,6),16)}}
function fill(){M=mode();const small=W<700,k=Math.round(Math.min(small?50:92,Math.max(36,W*H/15000)));P=[];
  const cnt=M==="onyx"?k:M==="galaxy"?(small?70:150):M==="aurora"?(small?20:40):M==="iris"?5:M==="amethyst"?(small?14:26):(small?24:44);
  for(let i=0;i<cnt;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:rnd(-.12,.12),vy:rnd(-.12,.12),r:rnd(.8,2),a:Math.random()*6.3,s:rnd(.01,.04),z:rnd(.4,1)});
  if(M==="amethyst")P.forEach(p=>{p.r=rnd(10,42);p.vy=-rnd(.12,.4);p.vx=rnd(-.1,.1)});
  if(M==="ruby")P.forEach(p=>{p.r=rnd(.8,2.2);p.vy=-rnd(.4,1.3);p.vx=rnd(-.2,.2)});
  if(M==="iris")P.forEach(p=>{p.r=rnd(W*.22,W*.4);p.vx=rnd(-.25,.25);p.vy=rnd(-.15,.15)});
  if(M==="galaxy")P.forEach(p=>{p.vx=p.vy=0});
  if(!hx){hx=W*.7;hy=H*.3}}
function size(){const r=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*r;c.height=H*r;g.setTransform(r,0,0,r,0,0);fill();draw(0)}
const rgba=(a,x)=>"rgba("+(x||col)+","+a+")";
function dot(x,y,r,a,x2){g.fillStyle=rgba(a,x2);g.beginPath();g.arc(x,y,r,0,6.3);g.fill()}
function drawCon(mv){
  const tx=px>-1e2?px:W*.7+Math.sin(n/400)*W*.12,ty=px>-1e2?py:H*.3+Math.cos(n/500)*H*.1;hx+=(tx-hx)*.06;hy+=(ty-hy)*.06;
  for(const p of P){if(mv){p.x+=p.vx*2;p.y+=p.vy*2;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}}
  g.lineWidth=1;
  for(let i=0;i<P.length;i++){const a=P[i];
    for(let j=i+1;j<P.length;j++){const b=P[j],dx=a.x-b.x,dy=a.y-b.y,q=dx*dx+dy*dy;if(q<19600){g.strokeStyle=rgba(.26*(1-q/19600));g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
    const dx=a.x-hx,dy=a.y-hy,q=dx*dx+dy*dy;if(q<44100){g.strokeStyle=rgba(.7*(1-q/44100));g.beginPath();g.moveTo(a.x,a.y);g.lineTo(hx,hy);g.stroke()}
    dot(a.x,a.y,a.r,.8)}
  g.strokeStyle=rgba(.75);g.beginPath();g.arc(hx,hy,13,0,6.3);g.stroke();dot(hx,hy,3,1)}
function drawGalaxy(mv){
  for(const p of P){p.a+=mv?p.s:0;dot(p.x,p.y,p.r*p.z,.25+.65*Math.abs(Math.sin(p.a)),p.z>.8?"255,255,255":col)}
  if(mv&&!shoot&&Math.random()<.012)shoot={x:rnd(W*.2,W),y:rnd(0,H*.4),l:0};
  if(shoot){const s=shoot;s.x-=14;s.y+=6;s.l++;const gr=g.createLinearGradient(s.x,s.y,s.x+110,s.y-46);gr.addColorStop(0,"rgba(255,255,255,.9)");gr.addColorStop(1,"rgba(255,255,255,0)");g.strokeStyle=gr;g.lineWidth=1.5;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x+110,s.y-46);g.stroke();if(s.l>60||s.x<-120)shoot=null}}
function drawAurora(mv){
  g.globalCompositeOperation="lighter";const t=n/60;
  [[.28,.20,"29,233,182"],[.40,.16,col],[.52,.12,"120,255,160"]].forEach((r,i)=>{const gr=g.createLinearGradient(0,H*r[0]-90,0,H*r[0]+190);gr.addColorStop(0,"rgba("+r[2]+",0)");gr.addColorStop(.35,"rgba("+r[2]+","+(.22)+")");gr.addColorStop(1,"rgba("+r[2]+",0)");
    g.fillStyle=gr;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=24){g.lineTo(x,H*r[0]+Math.sin(x/(180+i*60)+t*(.6+i*.25))*60+Math.sin(x/90+t*.9)*18)}g.lineTo(W,H);g.closePath();g.fill()});
  g.globalCompositeOperation="source-over";for(const p of P){p.a+=mv?p.s:0;dot(p.x,p.y*.7,p.r*.8,.2+.5*Math.abs(Math.sin(p.a)),"230,255,250")}}
function drawBokeh(mv){
  for(const p of P){if(mv){p.x+=p.vx;p.y+=p.vy;if(p.y<-p.r){p.y=H+p.r;p.x=Math.random()*W}}
    const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);gr.addColorStop(0,rgba(.20));gr.addColorStop(.7,rgba(.07));gr.addColorStop(1,rgba(0));g.fillStyle=gr;g.beginPath();g.arc(p.x,p.y,p.r,0,6.3);g.fill()}}
function drawEmbers(mv){
  for(const p of P){if(mv){p.x+=p.vx+Math.sin(p.y/40+p.a)*.3;p.y+=p.vy;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}}
    const f=Math.max(0,Math.min(1,p.y/H));dot(p.x,p.y,p.r*3.2,.08*f,"255,120,60");dot(p.x,p.y,p.r,.35+.6*f,f>.6?"255,150,70":col)}}
function drawHaze(mv){
  g.globalCompositeOperation="lighter";
  for(const p of P){if(mv){p.x+=p.vx;p.y+=p.vy;if(p.x<-p.r)p.x=W+p.r;if(p.x>W+p.r)p.x=-p.r;if(p.y<-p.r)p.y=H+p.r;if(p.y>H+p.r)p.y=-p.r}
    const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);gr.addColorStop(0,rgba(.10));gr.addColorStop(1,rgba(0));g.fillStyle=gr;g.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
  g.globalCompositeOperation="source-over"}
function draw(mv){if(mode()!==M)fill();g.clearRect(0,0,W,H);
  ({onyx:drawCon,galaxy:drawGalaxy,aurora:drawAurora,amethyst:drawBokeh,ruby:drawEmbers,iris:drawHaze})[M](mv)}
function loop(t){raf=requestAnimationFrame(loop);if(document.hidden||t-last<33)return;last=t;n++;if(n%90===1)tone();draw(1)}
function go(){cancelAnimationFrame(raf);tone();size();if(!rm()&&!document.body.classList.contains("lowram"))raf=requestAnimationFrame(loop)}
addEventListener("resize",size);addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY},{passive:true});addEventListener("pointerleave",()=>{px=-1e3});
/* ring that trails the pointer and grows over cards, buttons and links (mouse only, not with Reduced animations) */
if(matchMedia("(hover:hover) and (pointer:fine)").matches){const r=document.createElement("div");r.id="cur";document.body.appendChild(r);let rx=0,ry=0,tx=0,ty=0,on=0;
  addEventListener("pointermove",e=>{tx=e.clientX;ty=e.clientY;if(!on&&!rm()){on=1;r.classList.add("on");rx=tx;ry=ty;(function f(){rx+=(tx-rx)*.2;ry+=(ty-ry)*.2;r.style.transform="translate("+rx+"px,"+ry+"px)";if(on)requestAnimationFrame(f)})()}
    r.classList.toggle("big",!!(e.target.closest&&e.target.closest("a,button,.tile,.card,.lvc,.gc,.cr,.hcard,.sbi,[role=button]")))},{passive:true});
  document.addEventListener("pointerleave",()=>{on=0;r.classList.remove("on")})}
new MutationObserver(go).observe(d,{attributes:true,attributeFilter:["data-rm"]});new MutationObserver(()=>{tone();if(rm())draw(0)}).observe(d,{attributes:true,attributeFilter:["style","data-th"]});go();
})();
