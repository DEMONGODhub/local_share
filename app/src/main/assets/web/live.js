/* Live now: who is connected, with their pictures, and what you can do with each person. */
(()=>{
const box=document.querySelector("#lvp"),body=box&&box.querySelector("#lvb");if(!box)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const Hh={"Content-Type":"application/x-www-form-urlencoded"};
let tm=0,data=null,openInv=null;
const pic=u=>{const i=el("img","lvav");i.alt="";i.loading="lazy";
  if(u.host){i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="48" r="48" fill="#ffd60a"/><text x="48" y="64" font-size="46" text-anchor="middle">📱</text></svg>')}
  else i.src=window.avSrc?window.avSrc(u.av,u.id):"";
  return i};
const act=(label,fn,cls)=>{const b=el("button","btn"+(cls?" "+cls:""),label);b.onclick=fn;return b};
const go=sel=>{const b=document.querySelector(sel);if(b)b.click()};
function inviteRow(u){
  const r=el("div","lvinv"),s=el("select"),gs=window.arcGames?window.arcGames():[];
  gs.forEach(g=>{const o=el("option","",g.ic+" "+g.n);o.value=g.id;s.appendChild(o)});
  if(!gs.length){r.appendChild(el("small","hint","No room games are turned on."));return r}
  const code=()=>Math.random().toString(36).slice(2,7).toUpperCase();
  const b=act("Invite",async()=>{const c=code(),res=await J("/api/invite",{method:"POST",headers:Hh,body:"to="+encodeURIComponent(u.uid)+"&game="+s.value+"&code="+c});
    if(res.ok){toast("Invite sent to "+u.name);if(window.arcPlay)window.arcPlay(s.value,c)}else toast(res.d&&res.d.error||"Could not send the invite")},"pri");
  r.append(s,b);return r}
function personCard(u,me){
  const c=el("div","lvc"+(u.uid===me?" me":""));
  const top=el("div","lvt");top.appendChild(pic(u));const id=el("div","lvn");id.appendChild(el("b","",u.name));
  id.appendChild(el("small","",u.uid===me?"You":u.host?"Host":(u.doing||"Online")));
  const lq=u.rtt?(u.rtt<200?["Good","g"]:u.rtt<500?["Fair","f"]:["Weak","w"]):null;
  if(lq&&!u.host){const q=el("span","lvq "+lq[1],lq[0]);q.title=u.rtt+" ms";id.appendChild(q)}
  top.append(id);top.appendChild(el("i","lvd"));c.appendChild(top);
  const a=el("div","lva");
  if(u.uid===me){
    a.appendChild(act("Share my files",()=>go("#snb")));a.appendChild(act("Play games",()=>go("#fab")))
  }else{
    a.appendChild(act("Send files",()=>{window.psTo=u.uid;go("#snb")}));
    a.appendChild(act("Chat",()=>{go("#chb");setTimeout(()=>{const i=document.querySelector("#chi");if(i){if(!i.value)i.value="@"+u.name+" ";i.focus()}},400)}));
    a.appendChild(act("Invite to a game",()=>{if(openInv===u.uid){openInv=null}else openInv=u.uid;paint()},"pri"));
  }
  c.appendChild(a);if(openInv===u.uid&&u.uid!==me)c.appendChild(inviteRow(u));return c}
function paint(){
  if(!data)return;const {me,people}=data;body.textContent="";
  const sum=el("section","cr lvs");const n=people.length,h=el("div","lvh");h.appendChild(el("b","",String(n)));h.appendChild(el("span","",n===1?"person live now":"people live now"));sum.appendChild(h);
  const st=el("div","lvst");people.slice(0,8).forEach(u=>st.appendChild(pic(u)));sum.appendChild(st);
  const q=el("div","lva");q.appendChild(act("Play games",()=>go("#fab"),"pri"));q.appendChild(act("Control Room",()=>go("#snb")));q.appendChild(act("Chat",()=>go("#chb")));sum.appendChild(q);body.appendChild(sum);
  const up=Math.floor((data.up||0)/60000),upt=up<60?up+" min":Math.floor(up/60)+" h "+up%60+" min";
  const sb=el("div","lvbar");sb.append(el("span","lvo","● Running"),el("span","",location.host),el("span","","up "+upt));sum.insertBefore(sb,sum.firstChild);
  const seenN=new Set(people.map(u=>u.name.toLowerCase())),aw=(data.away||[]).filter(x=>x.name&&!seenN.has(x.name.toLowerCase())&&seenN.add(x.name.toLowerCase())).slice(0,6);
  if(aw.length){const w=el("div","lvaw");w.appendChild(el("small","","Earlier"));aw.forEach(x=>w.appendChild(el("span","lvchip",x.name)));sum.appendChild(w)}
  const g=el("div","lvg");people.forEach(u=>g.appendChild(personCard(u,me)));body.appendChild(g);
  if((data.act||[]).length){const s2=el("section","cr lvs"),ul=el("ul","lvact");s2.appendChild(el("b","","Recent activity"));
    const say={join:"joined",receive:"uploaded",share:"shared files",offer:"offered files",live:"started a Live share"};
    data.act.forEach(a=>{const mins=Math.max(0,Math.round((Date.now()-a.t)/60000)),li=el("li","");
      li.append(el("b","",a.who||"Someone"),el("span","",say[a.k]+(a.k==="receive"||a.k==="share"?" "+a.d:"")),el("small","",mins<1?"now":mins+" min ago"));ul.appendChild(li)});
    s2.appendChild(ul);body.appendChild(s2)}}
async function load(){const r=await J("/api/people");if(r.ok){data=r.d;data.people=r.d.people.map(u=>u);paint()}}
const tick=()=>{if(box.classList.contains("hide")){clearInterval(tm);tm=0;return}load()};
new MutationObserver(()=>{if(!box.classList.contains("hide")&&!tm){tick();tm=setInterval(tick,4000)}}).observe(box,{attributes:true,attributeFilter:["class"]});
/* the Live button opens and closes the panel; the workspace code moves it into a tab */
const lk=document.querySelector("#lvlink");lk.onclick=()=>box.classList.toggle("hide");box.querySelector("#lvx").onclick=()=>box.classList.add("hide");
/* invitations from other people */
let seen=new Set();
async function inv(){
  if(typeof ME==="undefined"||!ME||!ME.name||document.hidden)return;
  const r=await J("/api/invites");if(!r.ok)return;
  r.d.invites.forEach(i=>{const k=i.t+i.code;if(seen.has(k))return;seen.add(k);
    const c=el("div","lvtoast");c.setAttribute("role","alert");c.appendChild(el("b","",i.from+" invites you to play"));
    const g=(window.arcGames?window.arcGames():[]).find(x=>x.id===i.game);c.appendChild(el("span","",(g?g.ic+" "+g.n:i.game)+" · room "+i.code));
    const row=el("div","lva");row.appendChild(act("Join",()=>{c.remove();if(window.arcPlay)window.arcPlay(i.game,i.code)},"pri"));row.appendChild(act("Not now",()=>c.remove()));c.appendChild(row);
    document.body.appendChild(c);setTimeout(()=>c.remove(),90000)})
}
setInterval(inv,3000);
/* spotlight: the card glow follows the pointer */
document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".lvc,#arc .gg .gc,#arc .gc,.tile,.cr,.hcard,.panel,.upp,.card .thumb");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--mx",e.clientX-r.left+"px");c.style.setProperty("--my",e.clientY-r.top+"px")},{passive:true});
})();
