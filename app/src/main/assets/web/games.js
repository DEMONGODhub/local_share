"use strict";
/* More arcade games on the same room relay (party.js): Turbo Race, Parkour Rush, Gun Arena.
   Racing and Gun Arena are run by the first player in the room (host); Parkour runs on each phone and only shares positions. */
(function(){
const A=window.ARC;if(!A||!A.reg)return;
const {el,esc,isHost,seat,nameOf,bc,to,players}=A.h;
const hue=id=>{let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%360;return h};
const col=(id,l)=>`hsl(${hue(id)} 80% ${l||58}%)`;
const holdBtn=(txt,aria,on)=>{const b=el("button","hb",txt);b.setAttribute("aria-label",aria);const dn=e=>{e.preventDefault();on(1)},up=e=>{e.preventDefault();on(0)};b.onpointerdown=dn;b.onpointerup=up;b.onpointerleave=up;b.onpointercancel=up;b.oncontextmenu=e=>e.preventDefault();return b};
const sec=ms=>(ms/1000).toFixed(1)+"s";

/* ---------- Turbo Race (top-down, 3 laps) ---------- */
function race(){
 const W=640,H=400,CX=320,CY=200,LAPS=3,OX=290,OY=175,IX=165,IY=60,Q=Math.PI/2;
 let S=null,cars={},ins={},cv,ctx,msg,pl,startB,my={s:0,b:0},sent="",fl=0;
 const fresh=()=>({ph:"lobby",gl:0,t:0,fin:[],c:{}});
 const onTrack=(x,y)=>{const dx=x-CX,dy=y-CY;return dx*dx/(OX*OX)+dy*dy/(OY*OY)<=1&&dx*dx/(IX*IX)+dy*dy/(IY*IY)>=1};
 const sector=(x,y)=>{let t=Math.atan2(y-CY,x-CX);if(t<0)t+=2*Math.PI;return Math.floor(t/Q)&3};
 const frac=(x,y)=>{let t=Math.atan2(y-CY,x-CX);if(t<0)t+=2*Math.PI;return (t%Q)/Q};
 function begin(){
  cars={};ins={};S.fin=[];S.ph="count";S.go=Date.now()+3200;S.t0=0;
  A.ps.forEach((p,i)=>{cars[p.id]={x:CX-20-16*(i>>1),y:CY+(i&1?-90:-145),a:0,v:0,cp:0,nx:3}});
  pub();
 }
 function pub(){
  const c={};for(const id in cars){const k=cars[id];c[id]=[Math.round(k.x*10)/10,Math.round(k.y*10)/10,Math.round(k.a*100)/100,Math.round(k.v*10)/10,k.cp]}
  S.c=c;S.gl=S.ph==="count"?Math.max(0,S.go-Date.now()):0;S.t=S.ph==="race"?Date.now()-S.t0:S.t;
  bc({k:"s",s:S});
 }
 function step(){
  const now=Date.now();
  if(S.ph==="count"&&now>=S.go){S.ph="race";S.t0=now}
  if(S.ph==="race"){
   const ids=Object.keys(cars);
   for(const id of ids){
    const c=cars[id],i=ins[id]||{s:0,b:0},done=S.fin.some(f=>f[0]===id);
    const vm=done?0:onTrack(c.x,c.y)?6:2.6;
    if(i.b||done)c.v-=.45;else c.v+=.16;
    if(c.v>vm)c.v=Math.max(vm,c.v-.3);if(c.v<0)c.v=0;
    if(c.v>.2&&!done)c.a+=i.s*.065*(.4+.6*c.v/6);
    c.x=Math.max(8,Math.min(W-8,c.x+Math.cos(c.a)*c.v));c.y=Math.max(8,Math.min(H-8,c.y+Math.sin(c.a)*c.v));
    const sc=sector(c.x,c.y);
    if(!done&&sc===c.nx){c.cp++;c.nx=(c.nx+1)&3;if(c.cp>=4*LAPS+1)S.fin.push([id,now-S.t0])}
   }
   for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){const p=cars[ids[a]],q=cars[ids[b]];let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
    if(d>0&&d<18){const o=(18-d)/2;dx/=d;dy/=d;p.x-=dx*o;p.y-=dy*o;q.x+=dx*o;q.y+=dy*o;p.v*=.97;q.v*=.97}}
   const left=ids.filter(id=>!S.fin.some(f=>f[0]===id)&&seat(id)>=0);
   if(!left.length||(S.fin.length&&now-S.t0-S.fin[0][1]>25000))S.ph="over";
  }
  pub();draw();
 }
 function rank(){
  const ids=Object.keys(S.c),f=S.fin.map(x=>x[0]);
  const v=id=>{const c=S.c[id];return f.includes(id)?1e6-f.indexOf(id):c[4]+frac(c[0],c[1])};
  return ids.sort((a,b)=>v(b)-v(a));
 }
 function draw(){
  if(!S||!ctx)return;
  ctx.fillStyle="#12301a";ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#2c2c33";ctx.beginPath();ctx.ellipse(CX,CY,OX,OY,0,0,7);ctx.fill();
  ctx.fillStyle="#12301a";ctx.beginPath();ctx.ellipse(CX,CY,IX,IY,0,0,7);ctx.fill();
  ctx.lineWidth=4;ctx.strokeStyle="#e8e8e0";ctx.setLineDash([14,10]);ctx.beginPath();ctx.ellipse(CX,CY,OX,OY,0,0,7);ctx.stroke();ctx.beginPath();ctx.ellipse(CX,CY,IX,IY,0,0,7);ctx.stroke();ctx.setLineDash([]);
  for(let y=CY-OY+2;y<CY-IY-2;y+=12){ctx.fillStyle=((y/12)|0)%2?"#fff":"#111";ctx.fillRect(CX,y,6,12)}
  const ids=rank();
  for(const id of Object.keys(S.c)){const c=S.c[id];ctx.save();ctx.translate(c[0],c[1]);ctx.rotate(c[2]);
   ctx.fillStyle=col(id,id===A.me?60:48);ctx.fillRect(-10,-5.5,20,11);ctx.fillStyle="#111";ctx.fillRect(1,-4,5,8);ctx.restore();
   ctx.fillStyle="#f2f2f0";ctx.font="11px system-ui";ctx.textAlign="center";ctx.fillText(nameOf(id).slice(0,10),c[0],c[1]-12)}
  const mine=S.c[A.me],pos=ids.indexOf(A.me)+1;
  ctx.textAlign="left";ctx.fillStyle="#f2f2f0";ctx.font="bold 15px system-ui";
  if(mine){const done=S.fin.find(f=>f[0]===A.me);ctx.fillText(done?"Finished · P"+pos+" · "+sec(done[1]):"Lap "+Math.min(LAPS,Math.floor(Math.max(0,mine[4]-1)/4)+1)+"/"+LAPS+" · P"+pos+"/"+ids.length+(S.ph==="race"?" · "+sec(S.t):""),12,22)}
  if(S.ph==="count"){const n=Math.ceil(Math.max(0,(S.gl||0))/1000);ctx.textAlign="center";ctx.font="bold 72px system-ui";ctx.fillStyle="#FFD60A";ctx.fillText(n>0?n:"GO!",CX,CY+22)}
  const sc=S.ph==="over"?"Results: "+S.fin.map((f,i)=>(i+1)+". "+nameOf(f[0])+" "+sec(f[1])).join(" · "):"";
  msg.textContent=S.ph==="lobby"?(A.ps.length<1?"":isHost()?"Press Start when everyone is here (works alone too).":"Waiting for the host to start…"):S.ph==="over"?sc||"Race over":"Hold ◀ ▶ to steer, ⛔ to brake. Keys: ← → ↓ or A D S";
  startB.classList.toggle("hide",!(isHost()&&(S.ph==="lobby"||S.ph==="over")));
 }
 function setIn(){
  const k=my.s+","+my.b;if(k===sent)return;sent=k;
  if(isHost())ins[A.me]={s:my.s,b:my.b};else to(A.host,{k:"i",s:my.s,b:my.b});
 }
 return{start(b){
   msg=el("div","msg","");cv=el("canvas");cv.width=W;cv.height=H;cv.style.width="min(680px,100%)";ctx=cv.getContext("2d");pl=el("div");
   const row=el("div","ctl");
   row.append(holdBtn("◀","Steer left",v=>{my.s=v?-1:(my.s===-1?0:my.s);setIn()}),holdBtn("⛔","Brake",v=>{my.b=v;setIn()}),holdBtn("▶","Steer right",v=>{my.s=v?1:(my.s===1?0:my.s);setIn()}));
   startB=el("button","pri hide","Start race");startB.onclick=()=>{if(isHost())begin()};
   b.append(msg,cv,row,startB,pl);
   A.tick=setInterval(()=>{if(isHost()&&S)step();else draw()},33)},
  key(e){const v=e.type==="keydown"?1:0,k=e.key;
   if(k==="ArrowLeft"||k==="a")my.s=v?-1:(my.s===-1?0:my.s);else if(k==="ArrowRight"||k==="d")my.s=v?1:(my.s===1?0:my.s);else if(k==="ArrowDown"||k==="s")my.b=v;else return;
   e.preventDefault();setIn()},
  room(hc){pl.replaceWith(pl=players());
   if(isHost()){if(!S||hc)S=fresh();for(const id in cars)if(seat(id)<0)delete cars[id];pub();draw()}else if(hc)S=null},
  msg(f,d){if(d.k==="s"&&!isHost()){S=d.s;draw()}else if(d.k==="i"&&isHost())ins[f]={s:Math.max(-1,Math.min(1,+d.s||0)),b:d.b?1:0}}};
}

/* ---------- Parkour Rush (everyone runs the same course; first to the flag wins) ---------- */
function parkour(){
 const W=640,H=360,LEN=6400,PW=16,PH=24;
 let S=null,cv,ctx,msg,pl,startB,plat=[],spk=[],P=null,others={},keys={l:0,r:0},jp=0,lastSend=0,endLocal=0,seedNow=0,last=0,acc=0;
 const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 function level(seed){
  const r=rnd(seed);plat=[];spk=[];let x=0,y=300;plat.push({x:0,y:y,w:420,i:0});x=420;let i=1;
  while(x<LEN){
   const gap=70+r()*60;x+=gap;const up=r()*70-45;y=Math.max(190,Math.min(320,y-up));const w=110+r()*170;
   plat.push({x,y,w,i:i++});if(w>170&&r()<.45)spk.push({x:x+w/2-14,y:y-12,w:28});x+=w;
  }
  plat.push({x:LEN,y:300,w:300,i:i});seedNow=seed;
 }
 const reset=()=>{P={x:30,y:276,vx:0,vy:0,on:false,j:0,cx:30,cy:276,t0:0,fin:0,coy:0}};
 function respawn(){P.x=P.cx;P.y=P.cy;P.vx=P.vy=0}
 const running=()=>P&&S&&!P.fin&&(S.ph==="lobby"||(S.ph==="race"&&Date.now()>=endLocal)||(S.ph==="count"&&false));
 function phys(){
  const ax=keys.r-keys.l;P.vx=ax*3.4;if(jp){jp=0;if(P.on||P.coy>0){P.vy=-10;P.j=1;P.coy=0}else if(P.j<2){P.vy=-8.6;P.j=2}}
  P.vy=Math.min(12,P.vy+.5);const pb=P.y+PH;P.x=Math.max(0,P.x+P.vx);P.y+=P.vy;P.on=false;
  if(P.vy>=0)for(const p of plat){if(P.x+PW>p.x&&P.x<p.x+p.w&&pb<=p.y+3&&P.y+PH>=p.y){P.y=p.y-PH;P.vy=0;P.on=true;P.j=0;P.coy=6;if(p.i%3===0){P.cx=p.x+20;P.cy=p.y-PH}break}}
  if(!P.on&&P.coy>0)P.coy--;
  for(const s of spk)if(P.x+PW-3>s.x&&P.x+3<s.x+s.w&&P.y+PH>s.y+3&&P.y<s.y+12)respawn();
  if(P.y>H+80)respawn();
  if(S.ph==="race"&&P.x>=LEN&&!P.fin){P.fin=Date.now()-P.t0;bc({k:"f",t:P.fin});onFin(A.me,P.fin)}
 }
 function onFin(id,t){if(!S||S.fin.some(f=>f[0]===id))return;S.fin.push([id,t]);if(isHost()&&S.fin.length>=A.ps.length){S.ph="over";bc({k:"s",s:S})}}
 function frame(ts){
  A.raf=requestAnimationFrame(frame);if(!S||!P)return;
  const dt=Math.min(100,ts-(last||ts));last=ts;acc+=dt;
  if(S.ph==="count"&&Date.now()>=endLocal){S.ph="race";P.t0=Date.now()}if(S.ph==="race"&&!P.t0)P.t0=Date.now();
  while(acc>=16.67){acc-=16.67;if(running())phys();else if(P.fin||S.ph!=="lobby"&&S.ph!=="race")jp=0}
  if(Date.now()-lastSend>66){lastSend=Date.now();bc({k:"p",x:Math.round(P.x),y:Math.round(P.y)})}
  draw();
 }
 function draw(){
  const cx=Math.max(0,Math.min(LEN+300-W,P.x-200));
  ctx.fillStyle="#0e1020";ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#1a1d36";for(let i=0;i<8;i++){const x=((i*260-cx*.4)%(W+260)+W+260)%(W+260)-130;ctx.fillRect(x,180+((i*37)%90),90,180)}
  ctx.save();ctx.translate(-cx,0);
  for(const p of plat){if(p.x>cx+W||p.x+p.w<cx)continue;ctx.fillStyle="#3a3a44";ctx.fillRect(p.x,p.y,p.w,H);ctx.fillStyle=p.x>=LEN?"#3FB655":(p.i%3===0?"#FFD60A":"#6b6b78");ctx.fillRect(p.x,p.y,p.w,6)}
  ctx.fillStyle="#F0745F";for(const s of spk){for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(s.x+k*9.3,s.y+12);ctx.lineTo(s.x+k*9.3+4.7,s.y);ctx.lineTo(s.x+k*9.3+9.3,s.y+12);ctx.fill()}}
  ctx.fillStyle="#fff";ctx.fillRect(LEN+120,plat[plat.length-1].y-70,4,70);ctx.fillStyle="#3FB655";ctx.fillRect(LEN+124,plat[plat.length-1].y-70,34,22);
  const now=Date.now();
  for(const id in others){const o=others[id];if(now-o.t>3000||seat(id)<0)continue;ctx.globalAlpha=.55;ctx.fillStyle=col(id);ctx.fillRect(o.x,o.y,PW,PH);ctx.globalAlpha=1;ctx.fillStyle="#f2f2f0";ctx.font="10px system-ui";ctx.textAlign="center";ctx.fillText(nameOf(id).slice(0,9),o.x+PW/2,o.y-4)}
  ctx.fillStyle=col(A.me,62);ctx.fillRect(P.x,P.y,PW,PH);ctx.fillStyle="#111";ctx.fillRect(P.x+(keys.l&&!keys.r?3:9),P.y+6,4,4);
  ctx.restore();
  ctx.fillStyle="#f2f2f0";ctx.font="bold 15px system-ui";ctx.textAlign="left";
  const prog=Math.min(100,Math.round(P.x/LEN*100));
  ctx.fillText(P.fin?"Finished · "+sec(P.fin):S.ph==="race"?sec(now-P.t0)+" · "+prog+"%":prog+"%",12,22);
  if(S.ph==="count"){const n=Math.ceil((endLocal-now)/1000);ctx.textAlign="center";ctx.font="bold 72px system-ui";ctx.fillStyle="#FFD60A";ctx.fillText(n>0?n:"GO!",W/2,H/2+20)}
  const fin=S.fin.map((f,i)=>(i+1)+". "+nameOf(f[0])+" "+sec(f[1])).join(" · ");
  msg.textContent=S.ph==="lobby"?(isHost()?"Practice the course, then press Start for a race.":"Practice the course. The host starts the race.")+" ◀ ▶ run, ⤒ jump (twice for a double jump)":fin?"🏁 "+fin:"Race to the green flag! Falling sends you to the last yellow checkpoint.";
  startB.classList.toggle("hide",!(isHost()&&(S.ph==="lobby"||S.ph==="over")));
 }
 function begin(){S.ph="count";S.fin=[];S.seed=1+Math.floor(Math.random()*1e6);pub()}
 function pub(){bc({k:"s",s:{ph:S.ph,fin:S.fin,seed:S.seed,gl:S.ph==="count"?3200:0}});apply(S)}
 function apply(s){ // everyone, when the phase changes
  if(s.ph==="count"||s.ph==="lobby"){if(s.seed&&s.seed!==seedNow)level(s.seed);if(s.ph==="count"){reset();endLocal=Date.now()+(s.gl||3200)}}
 }
 return{start(b){
   level(1);reset();msg=el("div","msg","");cv=el("canvas");cv.width=W;cv.height=H;cv.style.width="min(680px,100%)";ctx=cv.getContext("2d");pl=el("div");
   const row=el("div","ctl");
   row.append(holdBtn("◀","Run left",v=>keys.l=v),holdBtn("⤒","Jump",v=>{if(v)jp=1}),holdBtn("▶","Run right",v=>keys.r=v));
   startB=el("button","pri hide","Start race");startB.onclick=()=>{if(isHost())begin()};
   b.append(msg,cv,row,startB,pl);last=0;acc=0;A.raf=requestAnimationFrame(frame)},
  stop(){},
  key(e){const v=e.type==="keydown"?1:0,k=e.key;
   if(k==="ArrowLeft"||k==="a")keys.l=v;else if(k==="ArrowRight"||k==="d")keys.r=v;else if(k==="ArrowUp"||k==="w"||k===" "){if(v&&!e.repeat)jp=1}else return;e.preventDefault()},
  room(hc){pl.replaceWith(pl=players());
   if(isHost()){if(!S||hc){S={ph:"lobby",fin:[],seed:0}}pub()}else if(hc){S=S||{ph:"lobby",fin:[]}}
   if(!S)S={ph:"lobby",fin:[]}},
  msg(f,d){
   if(d.k==="s"&&!isHost()){const was=S?S.ph:"";S={ph:d.ph,fin:d.fin||[],seed:d.seed};if(d.ph!==was||d.ph==="count")apply({ph:d.ph,seed:d.seed,gl:d.gl})}
   else if(d.k==="p"){others[f]={x:+d.x||0,y:+d.y||0,t:Date.now()}}
   else if(d.k==="f"&&S)onFin(f,+d.t||0)}};
}

/* ---------- Gun Arena (top-down shooter, first to 10 kills) ---------- */
function gun(){
 const W=640,H=400,R=11,KILLS=10;
 const WALLS=[[110,80,18,120],[512,200,18,120],[270,150,100,16],[270,234,100,16],[40,300,90,16],[510,84,90,16],[300,20,16,70],[300,310,16,70]];
 const SPAWN=[[40,40],[600,40],[40,360],[600,360],[320,200],[200,330],[440,70]];
 let S=null,pl_={},bul=[],ins={},cv,ctx,msg,pl,again,k={u:0,d:0,l:0,r:0},aim=0,fire=0,mv=[0,0],sent="",sticks={},mouse=false;
 const fresh=()=>({ph:"play",p:{},b:[]});
 const hit=(x,y,r)=>WALLS.some(w=>x+r>w[0]&&x-r<w[0]+w[2]&&y+r>w[1]&&y-r<w[1]+w[3]);
 function spawnAt(){let best=SPAWN[0],bd=-1;for(const s of SPAWN){let d=1e9;for(const id in pl_){const p=pl_[id];if(p.hp>0)d=Math.min(d,Math.hypot(p.x-s[0],p.y-s[1]))}if(d>bd||(d===bd&&Math.random()<.5)){bd=d;best=s}}return best}
 function add(id){const s=spawnAt();pl_[id]={x:s[0],y:s[1],a:0,hp:100,sc:0,cd:0,rs:0}}
 function step(){
  if(S.ph==="play"){
   for(const id in pl_){const p=pl_[id],i=ins[id]||{mx:0,my:0,a:0,f:0};
    if(p.hp<=0){if(--p.rs<=0){const s=spawnAt();p.x=s[0];p.y=s[1];p.hp=100}continue}
    let mx=+i.mx||0,my=+i.my||0;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
    let nx=p.x+mx*3.4;if(!hit(nx,p.y,R)&&nx>R&&nx<W-R)p.x=nx;let ny=p.y+my*3.4;if(!hit(p.x,ny,R)&&ny>R&&ny<H-R)p.y=ny;
    p.a=+i.a||0;if(p.cd>0)p.cd--;
    if(i.f&&p.cd<=0&&bul.length<80){bul.push({x:p.x+Math.cos(p.a)*14,y:p.y+Math.sin(p.a)*14,vx:Math.cos(p.a)*11,vy:Math.sin(p.a)*11,o:id,l:45});p.cd=8}}
   for(let n=bul.length-1;n>=0;n--){const b=bul[n];b.x+=b.vx;b.y+=b.vy;b.l--;let dead=b.l<=0||b.x<0||b.y<0||b.x>W||b.y>H||hit(b.x,b.y,1);
    if(!dead)for(const id in pl_){const p=pl_[id];if(id===b.o||p.hp<=0)continue;if(Math.hypot(p.x-b.x,p.y-b.y)<R+2){p.hp-=25;dead=true;if(p.hp<=0){p.rs=60;const o=pl_[b.o];if(o){o.sc++;if(o.sc>=KILLS){S.ph="over";S.w=b.o}}}break}}
    if(dead)bul.splice(n,1)}
  }
  const o={};for(const id in pl_){const p=pl_[id];o[id]=[Math.round(p.x),Math.round(p.y),Math.round(p.a*100)/100,Math.max(0,p.hp),p.sc]}
  S.p=o;S.b=bul.map(b=>[Math.round(b.x),Math.round(b.y)]);bc({k:"s",s:S});draw();
 }
 function draw(){
  if(!S||!ctx)return;
  ctx.fillStyle="#15151a";ctx.fillRect(0,0,W,H);ctx.strokeStyle="#22222a";ctx.lineWidth=1;for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
  ctx.fillStyle="#4a4a56";for(const w of WALLS)ctx.fillRect(w[0],w[1],w[2],w[3]);
  ctx.fillStyle="#FFD60A";for(const b of S.b){ctx.beginPath();ctx.arc(b[0],b[1],3,0,7);ctx.fill()}
  const rows=[];
  for(const id in S.p){const p=S.p[id];rows.push([id,p[4]]);
   if(p[3]<=0){ctx.globalAlpha=.25;ctx.fillStyle=col(id);ctx.beginPath();ctx.arc(p[0],p[1],R,0,7);ctx.fill();ctx.globalAlpha=1;continue}
   ctx.fillStyle=col(id,id===A.me?62:48);ctx.beginPath();ctx.arc(p[0],p[1],R,0,7);ctx.fill();
   ctx.strokeStyle="#111";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+Math.cos(p[2])*17,p[1]+Math.sin(p[2])*17);ctx.stroke();
   if(id===A.me){ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],R+3,0,7);ctx.stroke()}
   ctx.fillStyle="#333";ctx.fillRect(p[0]-12,p[1]-21,24,4);ctx.fillStyle=p[3]>50?"#3FB655":"#F0745F";ctx.fillRect(p[0]-12,p[1]-21,24*p[3]/100,4);
   ctx.fillStyle="#f2f2f0";ctx.font="10px system-ui";ctx.textAlign="center";ctx.fillText(nameOf(id).slice(0,9),p[0],p[1]-25)}
  rows.sort((a,b)=>b[1]-a[1]);
  msg.innerHTML=S.ph==="over"?`<b>${esc(nameOf(S.w))} wins! 🏆</b> · `+rows.map(r=>esc(nameOf(r[0]))+" "+r[1]).join(" · "):"First to "+KILLS+" kills · "+(rows.map(r=>`<span style="color:${col(r[0],62)}">${esc(nameOf(r[0]))}${r[0]===A.me?" (you)":""} ${r[1]}</span>`).join(" · ")||"Waiting…");
  again.classList.toggle("hide",!(isHost()&&S.ph==="over"));
 }
 function push(){
  const mx=k.r-k.l+mv[0],my=k.d-k.u+mv[1];const o={mx:Math.round(mx*100)/100,my:Math.round(my*100)/100,a:Math.round(aim*100)/100,f:fire};
  const key=JSON.stringify(o);if(key===sent&&!fire)return;sent=key;
  if(isHost())ins[A.me]=o;else to(A.host,Object.assign({k:"i"},o));
 }
 const toWorld=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
 return{start(b){
   msg=el("div","msg","");cv=el("canvas");cv.width=W;cv.height=H;cv.style.width="min(680px,100%)";ctx=cv.getContext("2d");pl=el("div");
   again=el("button","pri hide","Play again");again.onclick=()=>{if(isHost()){for(const id in pl_)pl_[id].sc=0;bul=[];S.ph="play"}};
   const help=el("div","msg","Desktop: W A S D move · mouse aim · click to shoot.  Phone: drag on the left half to move, on the right half to aim and shoot.");
   b.append(msg,cv,help,again,pl);
   cv.oncontextmenu=e=>e.preventDefault();
   cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);
    if(e.pointerType==="mouse"){mouse=true;fire=1;const w=toWorld(e),m=S&&S.p[A.me];if(m)aim=Math.atan2(w[1]-m[1],w[0]-m[0])}
    else{const w=toWorld(e),side=w[0]<W/2?"l":"r";sticks[e.pointerId]={side,x:w[0],y:w[1]};if(side==="r")fire=1}push()};
   cv.onpointermove=e=>{
    if(e.pointerType==="mouse"){const w=toWorld(e),m=S&&S.p[A.me];if(m)aim=Math.atan2(w[1]-m[1],w[0]-m[0]);return}
    const s=sticks[e.pointerId];if(!s)return;const w=toWorld(e),dx=w[0]-s.x,dy=w[1]-s.y,l=Math.hypot(dx,dy);
    if(s.side==="l")mv=l>6?[dx/Math.max(l,30),dy/Math.max(l,30)]:[0,0];else if(l>6)aim=Math.atan2(dy,dx)};
   const up=e=>{if(e.pointerType==="mouse"){fire=0;return}const s=sticks[e.pointerId];if(!s)return;delete sticks[e.pointerId];if(s.side==="l")mv=[0,0];else fire=0;push()};
   cv.onpointerup=up;cv.onpointercancel=up;
   A.tick=setInterval(()=>{push();if(isHost()&&S)step();else draw()},33)},
  key(e){const v=e.type==="keydown"?1:0,c=e.key;
   if(c==="w"||c==="ArrowUp")k.u=v;else if(c==="s"||c==="ArrowDown")k.d=v;else if(c==="a"||c==="ArrowLeft")k.l=v;else if(c==="d"||c==="ArrowRight")k.r=v;else return;e.preventDefault()},
  room(hc){pl.replaceWith(pl=players());
   if(isHost()){if(!S||hc){S=fresh();pl_={};bul=[];ins={}}for(const id in pl_)if(seat(id)<0)delete pl_[id];for(const p of A.ps)if(!pl_[p.id])add(p.id)}else if(hc)S=null},
  msg(f,d){if(d.k==="s"&&!isHost()){S=d.s;draw()}else if(d.k==="i"&&isHost())ins[f]={mx:+d.mx||0,my:+d.my||0,a:+d.a||0,f:d.f?1:0}}};
}

/* ---------- HexGL live ghost race (the bundled open-source game, in a room) ---------- */
function hexgl(){
 let f,pl,msg,startB,againB,board,ready={},fin={},go0=false,onm;
 const post=m=>{try{f.contentWindow.postMessage(m,"*")}catch(e){}};
 const ms=t=>{const m=Math.floor(t/60000),s=Math.floor(t/1000)%60,c=t%1000;return m+"'"+String(s).padStart(2,"0")+"''"+String(c).padStart(3,"0")};
 const drawBoard=()=>{const rows=Object.entries(fin).sort((a,b)=>(a[1]<0)-(b[1]<0)||a[1]-b[1]);board.innerHTML=rows.map(([id,t],i)=>"<div>"+(i+1)+". "+esc(nameOf(id))+(id===A.me?" (you)":"")+" — "+(t<0?"crashed":ms(t))+"</div>").join("");board.classList.toggle("hide",!rows.length)};
 const upd=()=>{const n=A.ps.length,r=A.ps.filter(p=>ready[p.id]).length;
  startB.classList.toggle("hide",!isHost()||go0);startB.disabled=r<n;
  startB.textContent=r<n?"Waiting for everyone to press START in the game ("+r+"/"+n+")":"Start the race for everyone";
  msg.textContent=go0?"Race on! Other players show up as coloured ghost ships (you pass through each other).":(isHost()?"Pick your options and press START in the game. The host starts the race when everyone is ready.":"Press START in the game, then wait for the host to start the race.");
  againB.classList.toggle("hide",!(isHost()&&go0&&Object.keys(fin).length>0))};
 const begin=()=>{go0=true;fin={};drawBoard();post({mp:"go"});upd()};
 const reload=()=>{go0=false;fin={};ready={};drawBoard();f.src="/play/hexgl/index.html?mp=1&r="+Date.now();upd()};
 return{start(b){
   msg=el("div","msg","");pl=el("div");startB=el("button","pri hide","");board=el("div","chat hide");againB=el("button","pri hide","Race again");
   f=el("iframe");f.src="/play/hexgl/index.html?mp=1";f.allow="fullscreen";f.style.cssText="width:min(1100px,100%);height:calc(100vh - 260px);min-height:300px;border:0;border-radius:10px;background:#000";
   f.onload=()=>{try{f.contentWindow.focus()}catch(e){}};
   startB.onclick=()=>{if(!isHost())return;bc({k:"go"});begin()};
   againB.onclick=()=>{if(!isHost())return;bc({k:"again"});reload()};
   onm=ev=>{if(!f||ev.source!==f.contentWindow)return;const d=ev.data;if(!d||!d.mp)return;
    if(d.mp==="ready"){ready[A.me]=true;bc({k:"r"});upd()}
    else if(d.mp==="pos")bc({k:"p",m:d.m,lap:d.lap});
    else if(d.mp==="fin"){fin[A.me]=d.ms;bc({k:"f",ms:d.ms});drawBoard();upd()}};
   addEventListener("message",onm);
   b.append(msg,pl,startB,f,board,againB);upd()},
  room(hc){pl.replaceWith(pl=players());for(const id in ready)if(seat(id)<0)delete ready[id];for(const id in fin)if(seat(id)<0)delete fin[id];
   post({mp:"keep",ids:A.ps.map(p=>p.id)});if(isHost()&&A.ps.length)bc({k:"r?"});upd();drawBoard()},
  msg(from,d){
   if(d.k==="go")begin();
   else if(d.k==="again")reload();
   else if(d.k==="r"){ready[from]=true;upd()}
   else if(d.k==="r?"){if(ready[A.me])bc({k:"r"})}
   else if(d.k==="p"&&Array.isArray(d.m))post({mp:"p",id:from,m:d.m,lap:d.lap});
   else if(d.k==="f"){fin[from]=+d.ms;drawBoard();upd()}},
  key(e){},
  stop(){removeEventListener("message",onm);f=null}};
}

A.reg({id:"race",n:"Turbo Race",d:"1–12 players · 3 laps · steer, brake, beat your friends",ic:"🏎️",c:"racing",p:"1–12"},race);
A.reg({id:"parkour",n:"Parkour Rush",d:"1–12 players · run, double-jump, dodge spikes, reach the flag",ic:"🏃",c:"parkour",p:"1–12"},parkour);
A.reg({id:"hexgl",n:"HexGL Race",d:"3D hover-racer · race friends live, ghost ships · MIT · BKcore",ic:"🚀",c:"racing",p:"1–12"},hexgl);
A.reg({id:"gunarena",n:"Gun Arena",d:"1–12 players · top-down shooter · first to 10 kills",ic:"🔫",c:"shoot",p:"2–12"},gun);
})();
