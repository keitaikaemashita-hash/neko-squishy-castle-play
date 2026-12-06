const MAX_WAIT=3500;
const RELEASE_PARAM='_neko_release';
const effectiveRevision=value=>Number.isSafeInteger(Number(value))&&Number(value)>0?Number(value):0;
export function reloadURL(from,revision,now=Date.now()) {
  const url=new URL(from);
  url.searchParams.set(RELEASE_PARAM,`${revision}.${now}`);
  return url;
}
export function canonicalURL(from) {
  const url=new URL(from);
  url.searchParams.delete(RELEASE_PARAM);
  return url;
}
// Same origin and path, so the home-screen icon, bookmark and local saves stay valid.
// Nothing reloads while a stage, shop or learning exercise is open.
export function connectReleaseCheck({landing,button,revisionBadge,safe=()=>true}) {
  const current=effectiveRevision(document.querySelector('meta[name="game-revision"]')?.content);
  if(!current||!landing||!button)return ()=>{};
  const live=new URL(location.href);
  if(live.searchParams.has(RELEASE_PARAM))history.replaceState(history.state,'',canonicalURL(live));
  if(revisionBadge)revisionBadge.textContent=`v${current}`;
  let remote=0, pending=false, lastCheck=0;
  const ready=()=>!landing.hidden&&safe()&&document.visibilityState!=='hidden';
  const refreshButton=()=>{button.hidden=remote<=current||!ready();};
  async function check(){
    refreshButton();
    const now=Date.now();
    if(!ready()||pending||now-lastCheck<15000)return;
    pending=true;lastCheck=now;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),MAX_WAIT);
    try{
      const manifest=new URL('./release.json',location.href);
      // The hosting CDN caches fixed URLs for ten minutes. Probe a fresh URL.
      manifest.searchParams.set('t',String(Math.floor(now/15000)));
      const response=await fetch(manifest,{cache:'no-store',signal:controller.signal,credentials:'same-origin'});
      if(response.ok){const json=await response.json();remote=Math.max(remote,effectiveRevision(json.revision));}
    }catch{}finally{clearTimeout(timer);pending=false;refreshButton();}
  }
  button.addEventListener('click',()=>{if(ready()&&remote>current)location.replace(reloadURL(location.href,remote));});
  window.addEventListener('pageshow',check);
  document.addEventListener('visibilitychange',check);
  window.addEventListener('focus',check);
  check();
  return check;
}
