/* Control Room widgets: share live from my device, send a copy to a person, and what others shared with me. */
(()=>{
const box=document.querySelector("#snd"),grid=box&&box.querySelector(".crg");if(!grid)return;
const H={"Content-Type":"application/x-www-form-urlencoded"};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const fmtB=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(0)+" KB":n<1073741824?(n/1048576).toFixed(1)+" MB":(n/1073741824).toFixed(2)+" GB";
const card=(id,title,html)=>{const s=el("section","cr");s.id=id;const h=el("h4","",title);s.appendChild(h);const b=el("div","crb");b.innerHTML=html;s.appendChild(b);return s};
const live=card("crl","Share from my device",'<small class="hint">The files stay on your device. Others download them through the host while this page is open.</small><input id="lvl" maxlength="80" placeholder="Name (optional)"><div class="psb"><label class="btn">Choose folder<input type="file" id="lvd" webkitdirectory hidden></label><label class="btn">Choose files<input type="file" id="lvf" multiple hidden></label></div><div id="lvn" class="hint"></div><button class="btn pri" id="lvg" disabled>Start sharing</button><div id="lvs" aria-live="polite"></div><div id="lvm"></div>');
const copy=card("crc","Send a copy to a person",'<small class="hint">Uploads a copy to the host for one person. It stays until deleted or the time you set ends.</small><select id="pst" aria-label="Who gets it"></select><input id="psl" maxlength="80" placeholder="Name this share (optional)"><select id="pse" aria-label="Keep for"><option value="0">Keep until deleted</option><option value="1">Keep 1 hour</option><option value="24">Keep 1 day</option><option value="168">Keep 7 days</option></select><div class="psb"><label class="btn">Choose files<input type="file" id="psf" multiple hidden></label><label class="btn">Choose folder<input type="file" id="psd" webkitdirectory hidden></label></div><div id="psn" class="hint"></div><button class="btn pri" id="psg" disabled>Send</button><div id="pss" aria-live="polite"></div>');
const inb=card("cri","Shared with you",'<div id="psi"></div>');
const txt=grid.querySelector("#crt");[live,copy,inb].forEach(c=>grid.insertBefore(c,txt));
const Q=s=>box.querySelector(s);
/* ---- live share (owner side) ---- */
let LP=[],mine=new Map();   // picked files; my running shares: id -> {map,stop}
const pickLive=l=>{LP=[...l];Q("#lvn").textContent=LP.length?LP.length+" file"+(LP.length>1?"s":"")+", "+fmtB(LP.reduce((a,f)=>a+f.size,0)):"";Q("#lvg").disabled=!LP.length};
Q("#lvd").onchange=e=>pickLive(e.target.files);Q("#lvf").onchange=e=>pickLive(e.target.files);
Q("#lvg").onclick=async()=>{
  const st=Q("#lvs"),map=new Map();LP.forEach(f=>map.set(f.webkitRelativePath||f.name,f));
  const lab=Q("#lvl").value.trim()||(LP[0].webkitRelativePath?LP[0].webkitRelativePath.split("/")[0]:LP.length===1?LP[0].name:LP.length+" files");
  const body=[...map].map(([k,f])=>k+"\t"+f.size).join("\n");
  const r=await fetch("/api/live/reg?label="+encodeURIComponent(lab),{method:"POST",body});let d={};try{d=await r.json()}catch(e){}
  if(!r.ok||!d.id){st.textContent=d.error||"Could not start sharing";return}
  const sh={map,label:lab,on:true};mine.set(d.id,sh);LP=[];Q("#lvd").value="";Q("#lvf").value="";pickLive([]);st.textContent="Sharing. Keep this page open.";paintMine();serve(d.id,sh)
};
async function serve(id,sh){   // wait for someone to ask, then send that file's bytes
  let bad=0;
  while(sh.on){
    try{
      const r=await fetch("/api/live/poll?id="+id);if(r.status===404){break}if(!r.ok)throw 0;bad=0;
      (await r.json()).reqs.forEach(q=>{const f=sh.map.get(q.rel);if(f&&f.size===q.size)fetch("/api/live/feed?req="+q.r,{method:"POST",body:f}).catch(()=>{})})
    }catch(e){if(++bad>5)break;await new Promise(r=>setTimeout(r,1500))}
  }
  sh.on=false;mine.delete(id);paintMine()
}
function paintMine(){
  const w=Q("#lvm");w.textContent="";
  mine.forEach((sh,id)=>{const d=el("div","psc"),h=el("div","pst2");h.appendChild(el("b","",sh.label));h.appendChild(el("small","",sh.map.size+" file"+(sh.map.size===1?"":"s")+" · live from this device"));d.appendChild(h);
    const x=el("button","btn","Stop sharing");x.onclick=async()=>{sh.on=false;await fetch("/api/live/stop",{method:"POST",headers:H,body:"id="+id});mine.delete(id);paintMine()};const a=el("div","psa");a.appendChild(x);d.appendChild(a);w.appendChild(d)})
}
/* ---- copy to a person ---- */
let picked=[],busy=false,me="";
function pick(l){picked=[...l];Q("#psn").textContent=picked.length?picked.length+" file"+(picked.length>1?"s":"")+", "+fmtB(picked.reduce((a,f)=>a+f.size,0)):"";Q("#psg").disabled=!picked.length||!Q("#pst").value}
Q("#psf").onchange=e=>pick(e.target.files);Q("#psd").onchange=e=>pick(e.target.files);Q("#pst").onchange=()=>pick(picked);
async function people(){
  const r=await J("/api/people");if(!r.ok)return;me=r.d.me;const s=Q("#pst"),keep=s.value;s.innerHTML="";
  const add=(u,away)=>{if(u.uid===me)return;const o=el("option","",u.name+(u.host?" (host)":"")+(away?" - away, gets it later":""));o.value=u.uid;s.appendChild(o)};
  if(!r.d.people.concat(r.d.away).some(u=>u.uid!==me)){const o=el("option","","No one else is connected");o.value="";s.appendChild(o)}
  r.d.people.forEach(u=>add(u,0));r.d.away.forEach(u=>add(u,1));if(keep)s.value=keep;pick(picked)
}
Q("#psg").onclick=async()=>{
  if(busy||!picked.length)return;busy=true;const st=Q("#pss");Q("#psg").disabled=true;
  try{
    const lab=Q("#psl").value.trim()||(picked[0].webkitRelativePath?picked[0].webkitRelativePath.split("/")[0]:picked.length===1?picked[0].name:picked.length+" files");
    const n=await J("/api/pshare/new",{method:"POST",headers:H,body:"to="+encodeURIComponent(Q("#pst").value)+"&hours="+Q("#pse").value+"&label="+encodeURIComponent(lab)});
    if(!n.ok)throw new Error("Could not start");
    for(let i=0;i<picked.length;i++){
      const f=picked[i],rel=f.webkitRelativePath||f.name;st.textContent="Sending "+(i+1)+" of "+picked.length+": "+f.name;
      const r=await fetch("/api/pshare/put?id="+n.d.id+"&rel="+encodeURIComponent(rel).replace(/%2F/g,"/"),{method:"POST",body:f});
      if(!r.ok)throw new Error(r.status===507?"The host phone is almost full":"Could not send "+f.name)
    }
    st.textContent="Sent.";picked=[];Q("#psf").value="";Q("#psd").value="";pick([]);list()
  }catch(e){st.textContent=e.message||"Could not send"}
  busy=false;pick(picked)
};
/* ---- what others shared with me / what I sent ---- */
const dl=(s,id,kind,note)=>{const d=el("div","psc"),h=el("div","pst2");h.appendChild(el("b","",s.label));h.appendChild(el("small","",note));d.appendChild(h);return d};
const links=(d,base,files)=>{const ul=el("div","psf2");files.slice(0,50).forEach(f=>{const a=el("a","",f[0]+"  ("+fmtB(f[1])+")");a.href=base+encodeURIComponent(f[0]).replace(/%2F/g,"/");a.setAttribute("download","");ul.appendChild(a)});if(files.length>50)ul.appendChild(el("small","hint","and "+(files.length-50)+" more"));d.appendChild(ul)};
async function list(){
  const [a,b]=await Promise.all([J("/api/live/list"),J("/api/pshare/list")]);const w=Q("#psi");w.textContent="";let n=0;
  if(a.ok)a.d.shares.filter(s=>!s.mine).forEach(s=>{n++;const d=dl(s,s.id,"live","From "+s.owner+" · live, "+s.files.length+" file"+(s.files.length===1?"":"s")+", "+fmtB(s.size));links(d,"/api/live/file?id="+s.id+"&rel=",s.files);w.appendChild(d)});
  if(b.ok)b.d.shares.sort((x,y)=>y.created-x.created).forEach(s=>{n++;
    const d=dl(s,s.id,"copy",(s.mine?"You → "+s.to:s.from+" → you")+" · copy on host · "+s.files.length+" file"+(s.files.length===1?"":"s")+", "+fmtB(s.size)+(s.exp?" · until "+new Date(s.exp).toLocaleString([],{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):""));
    const act=el("div","psa"),z=el("a","btn","Download ZIP");z.href="/api/pshare/zip?id="+s.id;z.setAttribute("download","");act.appendChild(z);
    const x=el("button","btn","Delete");x.onclick=async()=>{if(!confirm("Delete \""+s.label+"\" for both of you?"))return;await J("/api/pshare/del",{method:"POST",headers:H,body:"id="+s.id});list()};act.appendChild(x);d.appendChild(act);
    links(d,"/api/pshare/file?id="+s.id+"&rel=",s.files);w.appendChild(d)});
  if(!n)w.appendChild(el("small","hint","Nothing shared yet."))
}
const lk=el("button","","Live");lk.id="lvlink";lk.style.display="none";document.body.appendChild(lk);   // the sidebar "Live" row clicks this: open the Control Room at the live widgets
lk.onclick=()=>{if(box.classList.contains("hide")){const b=document.querySelector("#snb");if(b)b.click()}setTimeout(()=>{const w=document.querySelector("#cri");if(w)w.scrollIntoView({behavior:"smooth",block:"start"})},350)};
let tm=0;const tick=()=>{if(box.classList.contains("hide")){clearInterval(tm);tm=0;return}people();list()};
new MutationObserver(()=>{if(!box.classList.contains("hide")&&!tm){tick();tm=setInterval(tick,4000)}}).observe(box,{attributes:true,attributeFilter:["class"]});
})();
