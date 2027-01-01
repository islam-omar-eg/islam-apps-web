/* عامل الخدمة: التطبيق يشتغل أوفلاين، وأي تحديث بيوصل على طول.
   الصفحة بتتجاب من الشبكة الأول (عشان ما تعلقش على نسخة قديمة)،
   وباقي الملفات من الكاش. */
var CACHE='masareefi-v2';
var ASSETS=['./','./index.html','./icon.png','./manifest.webmanifest'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(ASSETS.map(function(u){ return c.add(u).catch(function(){}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var req=e.request;
  var accept=req.headers.get('accept')||'';
  var isPage=(req.mode==='navigate')||accept.indexOf('text/html')>=0;
  if(isPage){
    e.respondWith(fetch(req).then(function(res){
      var cp=res.clone();
      caches.open(CACHE).then(function(c){ c.put(req,cp); });
      return res;
    }).catch(function(){
      return caches.match(req,{ignoreSearch:true}).then(function(r){ return r||caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function(r){
    if(r) return r;
    return fetch(req).then(function(res){
      var cp=res.clone();
      caches.open(CACHE).then(function(c){ c.put(req,cp); });
      return res;
    }).catch(function(){ return caches.match(req,{ignoreSearch:true}); });
  }));
});
