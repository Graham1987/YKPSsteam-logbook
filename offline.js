// Only cache public student assets. Never intercept API calls or exports.
const cacheName='ykps-shell-buddy3';
const pictures=['start','project','journal','submit'].map(name=>'/guide/'+name+'.png');
pictures.push('/buddy/ui.js','/buddy/guide.js','/buddy/pomelo.webp');
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(['/',...pictures]))
));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||event.request.method!=='GET'||url.search)return;
  const picture=pictures.includes(url.pathname);
  if(!picture&&!(event.request.mode==='navigate'&&url.pathname==='/'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if(picture){const saved=await cache.match(url.pathname);if(saved)return saved;}
    try{
      const response=await fetch(event.request);
      if(response.ok&&!response.redirected)await cache.put(url.pathname,response.clone());
      if(response.ok)return response;
      return await cache.match(url.pathname)||response;
    }catch{return await cache.match(url.pathname)||Response.error();}
  })());
});
