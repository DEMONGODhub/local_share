"use strict";
/* Music Library for the side player: Home / Search / Library (Liked, Folders, Songs) over every audio file the host shares.
   The server walks the shared folders in the background (/api/songs); this file only draws it and starts playback. */
(function(){
const D=document,mp=D.querySelector("#mpan");if(!mp||!window.WS||!WS.mus)return;
const M=WS.mus,A=M.A,P={play:"M8 5v14l11-7z",pause:"M6 19h4V5H6v14zm8-14v14h4V5h-4z",prev:"M6 6h2v12H6zm3.5 6l8.5 6V6z",next:"M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z",
 note:"M12 3v10.55A4 4 0 1014 17V7h4V3h-6z",more:"M12 8a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4zm0 6a2 2 0 100 4 2 2 0 000-4z",
 home:"M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",search:"M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
 lib:"M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 5h-3v5.5a2.5 2.5 0 11-2-2.45V5h5v2z",
 heart:"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
 ref:"M17.65 6.35A7.96 7.96 0 0012 4a8 8 0 108 8h-2a6 6 0 11-1.76-4.24L13 11h7V4l-2.35 2.35z",down:"M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z",back:"M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
 shuf:"M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z",folder:"M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"};
const ic=(d,s)=>'<svg viewBox="0 0 24 24" width="'+(s||22)+'" height="'+(s||22)+'" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg>';
const h=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.innerHTML=x;return e};
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const jget=(k,d)=>{try{return JSON.parse(get(k)||"")||d}catch(e){return d}};
const base=p=>p.split("/").pop().replace(/\.[^.]+$/,""),dir=p=>p.split("/").slice(0,-1).join("/"),mb=s=>s>=1048576?(s/1048576).toFixed(1)+" MB":Math.max(1,Math.round(s/1024))+" KB";
let songs=[],done=false,scanning=false,view=get("ls_lv")||"lib",tab=get("ls_lt")||"songs",sortBy=get("ls_ls")||"name",fold=null,query="",byP={};

/* ---- shell ---- */
const lb=h("div","lb","<div class='lbh'></div><div class='lbc'></div><div class='lmini' hidden></div><nav class='lnav'></nav>");
mp.appendChild(lb);
const hd=lb.querySelector(".lbh"),ct=lb.querySelector(".lbc"),mi=lb.querySelector(".lmini"),nv=lb.querySelector(".lnav");
[["home","Home","home"],["search","Search","search"],["lib","Library","lib"]].forEach(([k,l,i])=>{const b=h("button","",'<i>'+ic(P[i],24)+'</i><span>'+l+'</span>');b.dataset.v=k;b.onclick=()=>setView(k);nv.appendChild(b)});
function setView(v){view=v;if(v!=="np")put("ls_lv",v);mp.dataset.v=v;if(v!=="np"){fold=v==="lib"?fold:null;draw()}else M.paint()}
M.np=()=>setView("np");

/* ---- scanning ---- */
async function scan(fresh){if(scanning)return;scanning=true;done=false;draw(true);
 for(let i=0;i<80;i++){let j;try{const r=await fetch("/api/songs"+(fresh&&!i?"?fresh=1":""));if(!r.ok)break;j=await r.json()}catch(e){break}
  songs=j.items.map(x=>({p:x.p,n:base(x.p),s:x.s,m:x.m,k:"audio"}));byP={};songs.forEach(x=>byP[x.p]=x);done=j.done;draw(true);if(done)break;await new Promise(r=>setTimeout(r,1500))}
 scanning=false;done=true;draw(true);if(songs.length&&get("ls_mpan")===null&&innerWidth>=900)M.toggle(true)}

/* ---- lists ---- */
const favs=()=>jget("ls_fav",[]),isFav=p=>favs().includes(p);
const toggleFav=p=>{const l=favs();put("ls_fav",JSON.stringify(l.includes(p)?l.filter(x=>x!==p):l.concat(p)))};
const sorted=l=>{const a=l.slice();if(sortBy==="new")a.sort((x,y)=>y.m-x.m);else if(sortBy==="size")a.sort((x,y)=>y.s-x.s);else a.sort((x,y)=>x.n.localeCompare(y.n,undefined,{numeric:true,sensitivity:"base"}));return a};
function play(list,p){if(list.length>3000){const f=Math.max(0,list.findIndex(x=>x.p===p)-100);list=list.slice(f,f+3000)}M.play(list,p)}
function shufflePlay(list){if(!list.length)return;A.shuf=true;play(list,list[Math.floor(Math.random()*list.length)].p)}
let menu;function popMenu(btn,x){closeMenu();menu=h("div","lmenu");
 [["Play next",()=>{const c=A.q[A.i];if(c&&c.p===x.p)return;A.q=A.q.filter(y=>y.p!==x.p);A.i=c?A.q.indexOf(c):-1;A.q.splice(A.i+1,0,x);if(A.i<0)play([x],x.p)}],["Add to queue",()=>{if(!A.q.some(y=>y.p===x.p))A.q.push(x);if(A.i<0)play(A.q,x.p)}],[isFav(x.p)?"Remove from liked":"Like",()=>{toggleFav(x.p)}]].forEach(([l,f])=>{const b=h("button","",l);b.onclick=e=>{e.stopPropagation();f();closeMenu();draw(true)};menu.appendChild(b)});
 const r=btn.getBoundingClientRect(),m=mp.getBoundingClientRect();menu.style.top=Math.min(r.bottom-m.top,m.height-150)+"px";mp.appendChild(menu)}
const closeMenu=()=>{if(menu){menu.remove();menu=null}};D.addEventListener("pointerdown",e=>{if(menu&&!e.target.closest(".lmenu,.lm"))closeMenu()},true);
function row(x,list){const b=h("div","lr"+(A.q[A.i]&&A.q[A.i].p===x.p?" on":""),"<span class='lth'>"+ic(P.note,22)+"</span><span class='lt'><b></b><small></small></span><button class='lm' aria-label='More'>"+ic(P.more,20)+"</button>");
 b.querySelector("b").textContent=x.n;b.querySelector("small").textContent=dir(x.p).split("/").pop()+" · "+mb(x.s);
 const im=new Image();im.loading="lazy";im.alt="";im.onload=()=>b.querySelector(".lth").replaceChildren(im);im.src="/api/thumb?path="+encodeURIComponent(x.p)+"&w=96";
 b.onclick=e=>{if(e.target.closest(".lm"))return;play(list,x.p)};b.querySelector(".lm").onclick=e=>{e.stopPropagation();popMenu(e.currentTarget,x)};b.tabIndex=0;b.onkeydown=e=>{if(e.key==="Enter")b.click()};return b}
function paged(box,list,mk){let n=0;const step=60,more=()=>{list.slice(n,n+step).forEach(x=>box.insertBefore(mk(x),sent));n+=step;if(n>=list.length)sent.remove()};
 const sent=h("div","lsent");box.appendChild(sent);more();if(n<list.length){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){more();if(n>=list.length)io.disconnect()}},{root:ct});io.observe(sent)}}
const empty=t=>h("p","lnone",t);

/* ---- views ---- */
function head(title,right){hd.innerHTML="";hd.appendChild(h("h2","",title));if(right)hd.appendChild(right)}
function status(){return scanning&&!done?"Scanning… "+songs.length+" found":songs.length+" songs"}
function drawLib(){
 const r=h("div","lhr");const rf=h("button","lic",ic(P.ref,22));rf.title="Scan again";rf.onclick=()=>scan(true);r.appendChild(rf);head(fold!==null?"":"Library",r);
 if(fold!==null){const bk=h("button","lback",ic(P.back,22)+"<b></b>");bk.querySelector("b").textContent=fold.split("/").pop();bk.onclick=()=>{fold=null;draw()};hd.prepend(bk)}
 const tabs=h("div","ltabs");[["liked","Liked"],["folders","Folders"],["songs","Songs"]].forEach(([k,l])=>{const b=h("button",tab===k?"on":"",l);b.onclick=()=>{tab=k;fold=null;put("ls_lt",k);draw()};tabs.appendChild(b)});
 if(fold===null)hd.appendChild(tabs);
 let list=tab==="liked"?songs.filter(x=>isFav(x.p)):songs;if(fold!==null)list=songs.filter(x=>dir(x.p)===fold);
 const bar=h("div","lbar");const sh=h("button","lshuf",ic(P.shuf,18)+"Shuffle");sh.onclick=()=>shufflePlay(sorted(list));
 const so=h("button","lic",sortBy==="name"?"A-Z":sortBy==="new"?"New":"Size");so.title="Sort";so.onclick=()=>{sortBy=sortBy==="name"?"new":sortBy==="new"?"size":"name";put("ls_ls",sortBy);draw()};
 const st=h("span","lst");st.textContent=status();bar.append(sh,st,so);ct.appendChild(bar);
 const box=h("div","lrows");ct.appendChild(box);
 if(tab==="folders"&&fold===null){const g={};songs.forEach(x=>{(g[dir(x.p)]=g[dir(x.p)]||[]).push(x)});const fs=Object.keys(g).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
  if(!fs.length)box.appendChild(empty(done?"No songs found in the shared folders.":"Looking for songs…"));
  paged(box,fs,f=>{const b=h("button","lr","<span class='lth'>"+ic(P.folder,24)+"</span><span class='lt'><b></b><small></small></span>");b.querySelector("b").textContent=f.split("/").pop()||"Shared";b.querySelector("small").textContent=g[f].length+(g[f].length===1?" song":" songs");b.onclick=()=>{fold=f;draw()};return b})}
 else{const l=sorted(list);if(!l.length)box.appendChild(empty(tab==="liked"?"Tap the heart on a song to keep it here.":done?"No songs found in the shared folders.":"Looking for songs…"));paged(box,l,x=>row(x,l))}}
function drawHome(){head("Home");const rc=jget("ls_recent",[]).map(p=>byP[p]).filter(Boolean);
 const stat=h("div","lstat","<b>"+songs.length+"</b> songs<small> · "+new Set(songs.map(x=>dir(x.p))).size+" folders</small>");ct.appendChild(stat);
 const sa=h("button","lshuf big",ic(P.shuf,18)+"Shuffle all");sa.onclick=()=>shufflePlay(songs);ct.appendChild(sa);
 ct.appendChild(h("h3","lsub","Recently played"));const box=h("div","lrows");ct.appendChild(box);
 if(!rc.length)box.appendChild(empty(songs.length?"Songs you play show up here.":"Looking for songs…"));else rc.slice(0,20).forEach(x=>box.appendChild(row(x,rc)))}
function drawSearch(){head("Search");const i=h("input","lq");i.type="search";i.placeholder="Songs and folders";i.value=query;i.autocomplete="off";ct.appendChild(i);const box=h("div","lrows");ct.appendChild(box);
 const go=()=>{query=i.value;box.innerHTML="";const q=query.trim().toLowerCase();if(!q){box.appendChild(empty("Type to search "+songs.length+" songs."));return}
  const l=songs.filter(x=>x.p.toLowerCase().includes(q));if(!l.length)box.appendChild(empty("Nothing found."));else paged(box,l.slice(0,500),x=>row(x,l))};
 let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(go,120)};go();if(!query)setTimeout(()=>{try{i.focus()}catch(e){}},50)}
function draw(keep){if(view==="np")return;const top=keep?ct.scrollTop:0,q=ct.querySelector(".lq"),fq=q&&D.activeElement===q;
 if(view==="search"&&fq)return;ct.innerHTML="";closeMenu();(view==="home"?drawHome:view==="search"?drawSearch:drawLib)();ct.scrollTop=top;
 nv.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.v===view));paintMini()}

/* ---- mini player ---- */
function paintMini(){const it=A.q[A.i];mi.hidden=!it;if(!it)return;const m=A.meta||{};
 mi.innerHTML="<span class='lth'></span><span class='lt'><b></b><small></small></span><button class='mpv'>"+ic(P.prev,22)+"</button><button class='mpl'>"+ic(A.paused?P.play:P.pause,24)+"</button><button class='mnx'>"+ic(P.next,22)+"</button>";
 mi.querySelector("b").textContent=m.title||it.n;mi.querySelector("small").textContent=m.artist||dir(it.p).split("/").pop();
 const t=mi.querySelector(".lth");if(m.cover){const im=new Image();im.alt="";im.src=m.cover;t.appendChild(im)}else t.innerHTML=ic(P.note,22);
 mi.onclick=e=>{if(!e.target.closest("button"))setView("np")};
 mi.querySelector(".mpl").onclick=()=>A.paused?A.play():A.pause();mi.querySelector(".mpv").onclick=()=>M.prev();mi.querySelector(".mnx").onclick=()=>M.next()}
["play","pause","loadedmetadata","emptied"].forEach(e=>A.addEventListener(e,()=>{if(view!=="np")paintMini();if(e==="play"){const it=A.q[A.i];if(it){const l=jget("ls_recent",[]).filter(p=>p!==it.p);l.unshift(it.p);put("ls_recent",JSON.stringify(l.slice(0,30)))}}}));
let lastCov="";setInterval(()=>{const m=A.meta||{};if(m.cover!==lastCov){lastCov=m.cover;if(view!=="np")paintMini();tint(m.cover)}else if(view!=="np"&&mp.offsetParent){const b=mi.querySelector("b");if(b&&A.q[A.i]&&b.textContent!==((A.meta&&A.meta.title)||A.q[A.i].n))paintMini()}},1000);
function tint(src){if(!src){mp.style.removeProperty("--tint");return}const im=new Image();im.onload=()=>{try{const c=D.createElement("canvas");c.width=c.height=1;const x=c.getContext("2d");x.drawImage(im,0,0,1,1);const d=x.getImageData(0,0,1,1).data;mp.style.setProperty("--tint","rgb("+d[0]+","+d[1]+","+d[2]+")")}catch(e){}};im.src=src}

/* ---- now playing top bar ---- */
const ob=new MutationObserver(()=>{const now=mp.querySelector(".mu .now");if(now&&!now.querySelector(".npb")){const b=h("div","npb","<button aria-label='Back to library'>"+ic(P.down,26)+"</button><span>Now Playing</span>");b.querySelector("button").onclick=()=>setView(get("ls_lv")&&get("ls_lv")!=="np"?get("ls_lv"):"lib");now.prepend(b)}});
ob.observe(mp,{childList:true,subtree:true});

mp.dataset.v=view==="np"?"lib":view;view=mp.dataset.v;draw();scan(false);
/* before sign-in the first scan is refused: try again until it works (or the panel is opened empty) */
let tries=0;const rt=setInterval(()=>{if(songs.length||tries++>40){clearInterval(rt);return}if(!scanning)scan(false)},3000);
new MutationObserver(()=>{if(!mp.classList.contains("hide")&&!songs.length&&!scanning)scan(false)}).observe(mp,{attributes:true,attributeFilter:["class"]});
})();
