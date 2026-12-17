const assets=["./photo-lines.js","./photo-wall.js","./photo-worker.js","./photo-wall.css","./film-art.js","./film-story.js","./film.js","./film.css","./scenes.js","./talk.js","./talk.css","./imports.css","./imports.js","./fflate.min.js","./", "./index.html", "./engine.js", "./app.js", "./style.css", "./manifest.json", "./icon.png", "./ECDICT-LICENSE.txt", "./words0.json", "./words1.json", "./words2.json", "./words3.json", "./words4.json", "./words5.json", "./words6.json", "./words7.json"];
const version='echo-public-v5';
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim().then(()=>Promise.all(["echo-public-v1","echo-public-v2","echo-public-v3","echo-public-v4"].map(n=>caches.delete(n))))));
const lazy=['photo-tf.js','photo-net.json','photo-net.bin','tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js','eng.traineddata.gz'].map(n=>'./'+n);
self.addEventListener('fetch',e=>{
 const match=n=>new URL(n,self.registration.scope).href===e.request.url;
 if(e.request.method!=='GET'||(!assets.some(match)&&!lazy.some(match)))return;
 e.respondWith((async()=>{
  const cache=await caches.open(version);
  const cached=await cache.match(e.request);if(cached)return cached;
  const response=await fetch(e.request);
  if(response.ok)await cache.put(e.request,response.clone()).catch(()=>{});
  return response;
 })());
});
