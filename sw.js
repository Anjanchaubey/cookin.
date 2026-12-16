const CACHE='cookin-shell-v2-todoist-restore';
const sdk=['app','auth','firestore'].map(name=>'https://www.gstatic.com/firebasejs/10.12.2/firebase-'+name+'.js');
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(['./','./manifest.webmanifest','./icon.png','./icon.png?v=7ADABAE680','./icon-192.png','./icon-512.png',...sdk]);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('cookin-shell-')&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET')return;
 const page=u.origin===location.origin&&['/','/index.html'].includes(u.pathname)&&req.mode==='navigate';
 if(!page&&!sdk.includes(req.url)&&!(u.origin===location.origin&&['/icon.png','/icon-192.png','/icon-512.png','/manifest.webmanifest'].includes(u.pathname)))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(!page)return await cache.match(req)||fetch(req);
  try{
   const response=await fetch(req,{signal:AbortSignal.timeout(3500)});
   if(response.ok&&response.headers.get('content-type')?.includes('text/html')){
    await cache.put('./',response.clone());return response
   }
  }catch{}
  return cache.match('./')
 })())
});
