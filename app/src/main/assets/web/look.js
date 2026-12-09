/* Personal display settings of this browser: Dark / Light / Auto (follows the device), interface size and reduced motion.
   Runs before the page paints so there is no flash. Saved in this browser only; the host's theme colours are ignored in Light. */
(()=>{
const g=k=>{try{return localStorage.getItem(k)}catch(e){return null}},s=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},d=document.documentElement,mq=matchMedia("(prefers-color-scheme:light)");
function apply(){
  const m=g("ls_mode")||"dark",light=m==="light"||(m==="auto"&&mq.matches),z=+g("ls_zoom")||100;
  if(light)d.dataset.mode="light";else delete d.dataset.mode;
  d.style.colorScheme=light?"light":"dark";
  d.style.setProperty("--z",z/100);   // applied to body in ux.css: zoom on the root itself misplaces fixed dialogs
  if(g("ls_rm")==="1")d.dataset.rm="1";else delete d.dataset.rm;
  const t=document.querySelector('meta[name="theme-color"]');if(t)t.content=light?"#F6F5F1":"#000000";
}
window.look={get:()=>({mode:g("ls_mode")||"dark",zoom:+g("ls_zoom")||100,rm:g("ls_rm")==="1"}),
  set(k,v){s("ls_"+k,v);apply()}};
mq.addEventListener&&mq.addEventListener("change",apply);apply();
addEventListener("DOMContentLoaded",apply);
})();
