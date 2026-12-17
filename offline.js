// Only cache public student assets. Never intercept API calls or exports.
const cacheName='ykps-shell-buddy10';
const pictures=['start','project','journal','submit'].map(name=>'/guide/'+name+'.png');
pictures.push('/buddy/ui.js','/buddy/ui.js?v=live1','/buddy/live-help.js?v=1','/buddy/guide.js','/buddy/guide.js?v=projectHints1','/buddy/pomelo.webp');
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(['/',...pictures]))
));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||event.request.method!=='GET'||(url.search&&!pictures.includes(url.pathname+url.search)))return;
  const asset=url.pathname+url.search;
  const picture=pictures.includes(asset);
  if(!picture&&!(event.request.mode==='navigate'&&url.pathname==='/'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if(picture){const saved=await cache.match(asset);if(saved)return saved;}
    try{
      const response=await fetch(event.request);
      if(response.ok&&!response.redirected)await cache.put(asset,response.clone());
      if(response.ok)return response;
      return await cache.match(asset)||response;
    }catch{return await cache.match(asset)||Response.error();}
  })());
});
