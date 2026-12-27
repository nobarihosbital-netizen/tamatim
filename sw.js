const V='83';
const C='tamatim-'+V;
const HTMLKEY='__html__';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  try{const ks=await caches.keys();await Promise.all(ks.map(k=>k!==C?caches.delete(k):Promise.resolve()));}catch(err){}
  try{await self.clients.claim();}catch(err){}
 })());
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 let url;try{url=new URL(req.url);}catch(err){return;}
 if(url.origin!==location.origin)return;
 const accept=req.headers.get('accept')||'';
 const isHTML=req.mode==='navigate'||accept.indexOf('text/html')>=0;
 if(isHTML){
  e.respondWith((async()=>{
   try{
    const r=await fetch(req,{cache:'no-store'});
    try{const c=await caches.open(C);c.put(HTMLKEY,r.clone());}catch(err){}
    return r;
   }catch(err){
    try{const c=await caches.open(C);const hit=await c.match(HTMLKEY);if(hit)return hit;}catch(e2){}
    return new Response('التطبيق محتاج نت أول مرة',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 e.respondWith((async()=>{
  try{
   const c=await caches.open(C);
   const hit=await c.match(req);
   if(hit)return hit;
   const r=await fetch(req);
   try{c.put(req,r.clone());}catch(err){}
   return r;
  }catch(err){
   try{const c=await caches.open(C);const hit2=await c.match(req);if(hit2)return hit2;}catch(e2){}
   return Response.error();
  }
 })());
});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting();});
