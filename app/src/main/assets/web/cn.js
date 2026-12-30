/* Constellation backdrop: drifting accent-coloured stars joined by faint lines, one ring node follows the pointer (same look as the author's site). */
(()=>{
const d=document.documentElement;
if(window.__cn)return;window.__cn=1;
const c=document.createElement("canvas");c.id="cn";c.setAttribute("aria-hidden","true");document.body.prepend(c);
const g=c.getContext("2d");let W=0,H=0,P=[],col="255,214,10",px=-1e3,py=-1e3,hx=0,hy=0,last=0,raf=0,n=0;
const rm=()=>d.dataset.rm==="1"||matchMedia("(prefers-reduced-motion:reduce)").matches;
function tone(){const v=getComputedStyle(d).getPropertyValue("--primary").trim();let m=/^#([0-9a-f]{6})$/i.exec(v);if(m){const h=m[1];col=parseInt(h.slice(0,2),16)+","+parseInt(h.slice(2,4),16)+","+parseInt(h.slice(4,6),16)}}
function size(){const r=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;c.width=W*r;c.height=H*r;g.setTransform(r,0,0,r,0,0);
  const k=Math.round(Math.min(W<700?50:92,Math.max(36,W*H/15000)));while(P.length<k)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,r:.8+Math.random()*1.2});P.length=k;if(!hx){hx=W*.7;hy=H*.3}draw(0)}
function draw(mv){
  g.clearRect(0,0,W,H);const still=!mv;
  const tx=px>-1e2?px:W*.7+Math.sin(n/400)*W*.12,ty=px>-1e2?py:H*.3+Math.cos(n/500)*H*.1;hx+=(tx-hx)*.06;hy+=(ty-hy)*.06;
  for(const p of P){if(!still){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}}
  g.lineWidth=1;
  for(let i=0;i<P.length;i++){const a=P[i];
    for(let j=i+1;j<P.length;j++){const b=P[j],dx=a.x-b.x,dy=a.y-b.y,q=dx*dx+dy*dy;if(q<19600){g.strokeStyle="rgba("+col+","+(.26*(1-q/19600))+")";g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()}}
    const dx=a.x-hx,dy=a.y-hy,q=dx*dx+dy*dy;if(q<44100){g.strokeStyle="rgba("+col+","+(.7*(1-q/44100))+")";g.beginPath();g.moveTo(a.x,a.y);g.lineTo(hx,hy);g.stroke()}
    g.fillStyle="rgba("+col+",.8)";g.beginPath();g.arc(a.x,a.y,a.r,0,6.3);g.fill()}
  g.strokeStyle="rgba("+col+",.75)";g.beginPath();g.arc(hx,hy,13,0,6.3);g.stroke();g.fillStyle="rgb("+col+")";g.beginPath();g.arc(hx,hy,3,0,6.3);g.fill()}
function loop(t){raf=requestAnimationFrame(loop);if(document.hidden||t-last<33)return;last=t;n++;if(n%90===1)tone();draw(1)}
function go(){cancelAnimationFrame(raf);tone();size();if(!rm()&&!document.body.classList.contains("lowram"))raf=requestAnimationFrame(loop)}
addEventListener("resize",size);addEventListener("pointermove",e=>{px=e.clientX;py=e.clientY},{passive:true});addEventListener("pointerleave",()=>{px=-1e3});
/* ring that trails the pointer and grows over cards, buttons and links (mouse only, not with Reduced animations) */
if(matchMedia("(hover:hover) and (pointer:fine)").matches){const r=document.createElement("div");r.id="cur";document.body.appendChild(r);let rx=0,ry=0,tx=0,ty=0,on=0;
  addEventListener("pointermove",e=>{tx=e.clientX;ty=e.clientY;if(!on&&!rm()){on=1;r.classList.add("on");rx=tx;ry=ty;(function f(){rx+=(tx-rx)*.2;ry+=(ty-ry)*.2;r.style.transform="translate("+rx+"px,"+ry+"px)";if(on)requestAnimationFrame(f)})()}
    r.classList.toggle("big",!!(e.target.closest&&e.target.closest("a,button,.tile,.card,.lvc,.gc,.cr,.hcard,.sbi,[role=button]")))},{passive:true});
  document.addEventListener("pointerleave",()=>{on=0;r.classList.remove("on")})}
new MutationObserver(go).observe(d,{attributes:true,attributeFilter:["data-rm"]});new MutationObserver(tone).observe(d,{attributes:true,attributeFilter:["style","data-th"]});go();
})();
