/* Personal share: send files or a folder to one person; both of you control it from the Control Room. */
(()=>{
const box=document.querySelector("#snd");if(!box)return;
const sec=document.createElement("div");sec.id="psh";
sec.innerHTML='<h4>Send to a person</h4><select id="pst" aria-label="Who gets it"></select><input id="psl" maxlength="80" placeholder="Name this share (optional)"><select id="pse" aria-label="Keep for"><option value="0">Keep until deleted</option><option value="1">Keep 1 hour</option><option value="24">Keep 1 day</option><option value="168">Keep 7 days</option></select><div class="psb"><label class="btn">Choose files<input type="file" id="psf" multiple hidden></label><label class="btn">Choose folder<input type="file" id="psd" webkitdirectory hidden></label></div><div id="psn" class="hint"></div><button class="btn pri" id="psg" disabled>Send</button><div id="pss" aria-live="polite"></div><h4>Shared with you and by you</h4><div id="psi"></div>';
const anchor=[...box.querySelectorAll("h4")].find(h=>h.textContent==="Shared text");box.insertBefore(sec,anchor||null);
const $$=s=>sec.querySelector(s);let picked=[],busy=false,me="";
const fmtB=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(0)+" KB":n<1073741824?(n/1048576).toFixed(1)+" MB":(n/1073741824).toFixed(2)+" GB";
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function pick(list){picked=[...list];$$("#psn").textContent=picked.length?picked.length+" file"+(picked.length>1?"s":"")+", "+fmtB(picked.reduce((a,f)=>a+f.size,0)):"";$$("#psg").disabled=!picked.length||!$$("#pst").value}
$$("#psf").onchange=e=>pick(e.target.files);$$("#psd").onchange=e=>pick(e.target.files);$$("#pst").onchange=()=>pick(picked);
async function people(){
  const r=await J("/api/people");if(!r.ok)return;me=r.d.me;const s=$$("#pst"),keep=s.value;s.innerHTML="";
  const add=(u,away)=>{if(u.uid===me)return;const o=el("option","",u.name+(u.host?" (host)":"")+(away?" - away, gets it later":""));o.value=u.uid;s.appendChild(o)};
  if(!r.d.people.concat(r.d.away).some(u=>u.uid!==me)){const o=el("option","","No one else is connected");o.value="";s.appendChild(o)}
  r.d.people.forEach(u=>add(u,0));r.d.away.forEach(u=>add(u,1));if(keep)s.value=keep;pick(picked)
}
$$("#psg").onclick=async()=>{
  if(busy||!picked.length)return;busy=true;const st=$$("#pss"),g=$$("#psg");g.disabled=true;
  try{
    const lab=$$("#psl").value.trim()||(picked[0].webkitRelativePath?picked[0].webkitRelativePath.split("/")[0]:picked.length===1?picked[0].name:picked.length+" files");
    const n=await J("/api/pshare/new",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"to="+encodeURIComponent($$("#pst").value)+"&hours="+$$("#pse").value+"&label="+encodeURIComponent(lab)});
    if(!n.ok)throw new Error("Could not start");
    for(let i=0;i<picked.length;i++){
      const f=picked[i],rel=(f.webkitRelativePath||f.name);st.textContent="Sending "+(i+1)+" of "+picked.length+": "+f.name;
      const r=await fetch("/api/pshare/put?id="+n.d.id+"&rel="+encodeURIComponent(rel).replace(/%2F/g,"/"),{method:"POST",body:f});
      if(!r.ok)throw new Error(r.status===507?"The host phone is almost full":"Could not send "+f.name);
    }
    st.textContent="Sent.";picked=[];$$("#psf").value="";$$("#psd").value="";pick([]);list()
  }catch(e){st.textContent=e.message||"Could not send"}
  busy=false;pick(picked)
};
async function list(){
  const r=await J("/api/pshare/list");if(!r.ok)return;const w=$$("#psi");w.textContent="";
  if(!r.d.shares.length){w.appendChild(el("small","hint","Nothing shared yet."));return}
  r.d.shares.sort((a,b)=>b.created-a.created).forEach(s=>{
    const d=el("div","psc"),h=el("div","pst2");h.appendChild(el("b","",s.label));
    h.appendChild(el("small","",(s.mine?"You → "+s.to:s.from+" → you")+" · "+s.files.length+" file"+(s.files.length===1?"":"s")+", "+fmtB(s.size)+(s.exp?" · until "+new Date(s.exp).toLocaleString([], {day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"")));d.appendChild(h);
    const act=el("div","psa");
    const z=el("a","btn","Download");z.href="/api/pshare/zip?id="+s.id;z.setAttribute("download","");act.appendChild(z);
    const x=el("button","btn","Delete");x.onclick=async()=>{if(!confirm("Delete \""+s.label+"\" for both of you?"))return;await J("/api/pshare/del",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"id="+s.id});list()};act.appendChild(x);d.appendChild(act);
    const ul=el("div","psf2");s.files.slice(0,50).forEach(f=>{const a=el("a","",f[0]+"  ("+fmtB(f[1])+")");a.href="/api/pshare/file?id="+s.id+"&rel="+encodeURIComponent(f[0]).replace(/%2F/g,"/");a.setAttribute("download","");ul.appendChild(a)});
    if(s.files.length>50)ul.appendChild(el("small","hint","and "+(s.files.length-50)+" more in the ZIP"));
    d.appendChild(ul);w.appendChild(d)});
}
let tm=0;const tick=()=>{if(box.classList.contains("hide")){clearInterval(tm);tm=0;return}people();list()};
new MutationObserver(()=>{if(!box.classList.contains("hide")&&!tm){tick();tm=setInterval(tick,4000)}}).observe(box,{attributes:true,attributeFilter:["class"]});
})();
