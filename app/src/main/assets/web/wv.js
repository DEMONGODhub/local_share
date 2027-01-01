/* Fixes for pages opened over plain http or inside the phone app's built-in web view:
   1) navigator.clipboard only exists on https, so "Copy link" / "Copy text" failed; give it a working copy.
   2) the built-in web view cannot pick a whole folder; mark it so the folder buttons can be hidden. */
(()=>{
const d=document.documentElement;
if(/; wv\)/.test(navigator.userAgent))d.classList.add("wv");
if(!(navigator.clipboard&&navigator.clipboard.writeText)){
  try{Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:t=>new Promise((ok,no)=>{
    const a=document.createElement("textarea");a.value=String(t);a.setAttribute("readonly","");a.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(a);a.select();a.setSelectionRange(0,a.value.length);
    let r=false;try{r=document.execCommand("copy")}catch(e){}a.remove();r?ok():no(new Error("copy blocked"))})}})}catch(e){}
}
})();
