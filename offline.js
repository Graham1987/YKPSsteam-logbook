// Cache only the public application shell. Never intercept API or export requests.
const cacheName = "ykps-shell-v1";
self.addEventListener("install", event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.add("/"))
));
self.addEventListener("fetch", event => {
  if (event.request.mode !== "navigate" || event.request.url !== self.location.origin+"/") return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try {
      const response=await fetch(event.request);
      if(response.ok && !response.redirected)await cache.put("/",response.clone());
      if(response.ok)return response;
      return await cache.match("/") || response;
    }catch{return cache.match("/");}
  })());
});
