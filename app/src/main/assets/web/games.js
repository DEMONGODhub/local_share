"use strict";
/* Room games on the party relay (party.js): bundled open-source games shown in a frame, with a thin room layer.
   - Chess: host-run, uses chess.js + chessboard.js.   - HexGL / Retro Racer / Platformer 3D: everyone races on their own device and sees the others as ghosts. */
(function(){
const A=window.ARC;if(!A||!A.reg)return;
const {el,esc,isHost,seat,nameOf,bc,to,players}=A.h;

/* ---------- Chess (chess.js + chessboard.js from GitHub, room glue only) ---------- */
function chess(){
 let f,pl,onm,ready=false;
 const post=m=>{try{f.contentWindow.postMessage(m,"*")}catch(e){}};
 const sendRoom=()=>{if(ready)post({mp:"room",me:A.me,host:A.host,ps:A.ps.map(p=>({id:p.id,n:p.n}))})};
 return{start(b){
   pl=el("div");f=el("iframe");f.src="/play/chess/index.html?mp=1";
   f.style.cssText="width:min(720px,100%);height:calc(100vh - 150px);min-height:480px;border:0;border-radius:10px;background:#0d0d0f";
   onm=ev=>{if(!f||ev.source!==f.contentWindow)return;const d=ev.data;if(!d||!d.mp)return;
    if(d.mp==="ready"){ready=true;sendRoom()}
    else if(d.mp==="send"){if(d.toHost){if(isHost())post({mp:"msg",from:A.me,d:d.d});else to(A.host,{k:"c",d:d.d})}else bc({k:"c",d:d.d})}};
   addEventListener("message",onm);b.append(f)},
  room(){sendRoom()},
  msg(from,d){if(d.k==="c")post({mp:"msg",from,d:d.d})},
  key(){},stop(){removeEventListener("message",onm);f=null}};
}
/* ---------- HexGL live ghost race (the bundled open-source game, in a room) ---------- */
function raceRoom(cfg){
 let f,pl,msg,startB,againB,board,ready={},fin={},go0=false,onm;
 const post=m=>{try{f.contentWindow.postMessage(m,"*")}catch(e){}};
 const ms=cfg.fmt||(t=>{const m=Math.floor(t/60000),s=Math.floor(t/1000)%60,c=t%1000;return m+"'"+String(s).padStart(2,"0")+"''"+String(c).padStart(3,"0")});
 const drawBoard=()=>{const rows=Object.entries(fin).sort((a,b)=>(a[1]<0)-(b[1]<0)||(cfg.high?b[1]-a[1]:a[1]-b[1]));board.innerHTML=rows.map(([id,t],i)=>"<div>"+(i+1)+". "+esc(nameOf(id))+(id===A.me?" (you)":"")+" — "+(t<0?"out":ms(t))+"</div>").join("");board.classList.toggle("hide",!rows.length)};
 const upd=()=>{const n=A.ps.length,r=A.ps.filter(p=>ready[p.id]).length;
  startB.classList.toggle("hide",!isHost()||go0);startB.disabled=r<n;
  startB.textContent=r<n?(cfg.auto?"Waiting for everyone to load (":"Waiting for everyone to press START in the game (")+r+"/"+n+")":"Start the race for everyone";
  msg.textContent=go0?"Race on! Other players show up as ghosts (you pass through each other).":cfg.auto?(isHost()?"The host starts the race once everyone has loaded.":"Waiting for the host to start the race."):(isHost()?"Pick your options and press START in the game. The host starts the race when everyone is ready.":"Press START in the game, then wait for the host to start the race.");
  againB.classList.toggle("hide",!(isHost()&&go0&&Object.keys(fin).length>0))};
 const begin=()=>{go0=true;fin={};drawBoard();post({mp:"go"});try{f.contentWindow.focus()}catch(e){}upd()};
 const reload=()=>{go0=false;fin={};ready={};drawBoard();f.src=cfg.url+"?mp=1&r="+Date.now();upd()};
 return{start(b){
   msg=el("div","msg","");pl=el("div");startB=el("button","pri hide","");board=el("div","chat hide");againB=el("button","pri hide","Race again");
   f=el("iframe");f.src=cfg.url+"?mp=1";f.allow="fullscreen";f.style.cssText="width:min(1100px,100%);height:calc(100vh - 260px);min-height:300px;border:0;border-radius:10px;background:#000";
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

A.reg({id:"chess",n:"Chess",d:"2 play, others watch · chess.js + chessboard.js",ic:"♟️",c:"room",p:"2+"},chess);
A.reg({id:"hexgl",u:"/play/hexgl/index.html",n:"HexGL Race",d:"3D hover-racer · live race, ghost ships · MIT · BKcore",ic:"🚀",c:"room",p:"1–12"},()=>raceRoom({url:"/play/hexgl/index.html"}));
A.reg({id:"racer",u:"/play/racer/index.html",n:"Retro Racer",d:"Pseudo-3D arcade · 3 laps, ghost cars · MIT · Jake Gordon",ic:"🏎️",c:"room",p:"1–12"},()=>raceRoom({url:"/play/racer/index.html",auto:1}));
A.reg({id:"plat3d",u:"/play/platformer/index.html",n:"Platformer 3D",d:"Climb the same level · highest height wins · MIT · M. Schütz",ic:"🧗",c:"room",p:"1–12"},()=>raceRoom({url:"/play/platformer/index.html",auto:1,high:1,fmt:t=>t+" m"}));
})();
