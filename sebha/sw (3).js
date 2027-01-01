var CACHE='app-v1';
var ASSETS=['./','./index.html','./icon.png','./manifest.webmanifest'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  e.respondWith(caches.match(e.request).then(function(r){
    if(r) return r;
    return fetch(e.request).then(function(res){
      var cp=res.clone();
      caches.open(CACHE).then(function(c){ c.put(e.request,cp); });
      return res;
    }).catch(function(){ return caches.match('./index.html'); });
  }));
});
