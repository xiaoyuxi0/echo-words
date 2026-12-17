const assets=["./calm.css","./photo-lines.js","./photo-wall.js","./photo-worker.js","./photo-wall.css","./film-art.js","./film-story.js","./film.js","./film.css","./scenes.js","./talk.js","./talk.css","./imports.css","./imports.js","./fflate.min.js","./", "./index.html", "./engine.js", "./app.js", "./style.css", "./manifest.json", "./icon.png", "./ECDICT-LICENSE.txt", "./words0.json", "./words1.json", "./words2.json", "./words3.json", "./words4.json", "./words5.json", "./words6.json", "./words7.json"];
const version='echo-public-v6';
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const current=await caches.open(version);
 const existing=await caches.keys();
 for(const name of ['echo-public-v5','echo-public-v4','echo-public-v3','echo-public-v2','echo-public-v1']){
  if(!existing.includes(name))continue;
  const previous=await caches.open(name);
  // Keep already downloaded photo and OCR assets for users who study offline.
  for(const asset of lazy){
   try{
    if(await current.match(asset))continue;
    const response=await previous.match(asset);
    if(response?.ok)await current.put(asset,response);
   }catch{}
  }
  await caches.delete(name);
 }
 await self.clients.claim();
})()));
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
