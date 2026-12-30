/* Lottie slots. Drop a Lottie file named lot-<slot>.json next to this file (slots: loading, success, empty) and it plays in that spot.
   No file = the CSS animation stays. The player (lottie.min.js, 168 KB) loads only when a file exists, and never with Reduced animations. */
(()=>{
const S={loading:"#boot",success:".upp.done .uph",empty:".empty"},have={},lib={p:0};
const off=()=>document.documentElement.dataset.rm==="1"||matchMedia("(prefers-reduced-motion:reduce)").matches;
const player=()=>lib.p||(lib.p=new Promise((ok,no)=>{const s=document.createElement("script");s.src="/static/lottie.min.js?v=1";s.onload=()=>ok(window.lottie);s.onerror=no;document.head.appendChild(s)}));
async function data(n){if(n in have)return have[n];try{const r=await fetch("/static/lot-"+n+".json");have[n]=r.ok&&/json/.test(r.headers.get("content-type")||"")?await r.json():null}catch(e){have[n]=null}return have[n]}
async function fill(n,host){if(off()||host.querySelector(":scope>.lot"))return;const j=await data(n);if(!j)return;const L=await player().catch(()=>0);if(!L||host.querySelector(":scope>.lot"))return;
  const d=document.createElement("span");d.className="lot lot-"+n;host.prepend(d);host.classList.add("haslot");L.loadAnimation({container:d,renderer:"svg",loop:n!=="success",autoplay:true,animationData:j})}
const scan=()=>{for(const n in S)document.querySelectorAll(S[n]).forEach(h=>fill(n,h))};
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan();
})();
