'use strict';
// Keep pixel data inside the device. No remote inference or analytics.
let net;
async function classify(pixels){
 if(!net){
  importScripts('./photo-tf.js');
  await tf.setBackend('cpu');
  await tf.ready();
  net=await tf.loadLayersModel(new URL('photo-net.json',self.location.href).href);
 }
 const prediction=tf.tidy(()=>net.predict(tf.browser.fromPixels({data:new Uint8Array(pixels.buffer),width:224,height:224}).toFloat().div(127.5).sub(1).expandDims()));
 try{return Array.from(await prediction.data()).map((p,i)=>[i,p]).sort((a,b)=>b[1]-a[1]).slice(0,10)}
 finally{prediction.dispose()}
}
self.onmessage=async({data})=>{try{self.postMessage(await classify(data))}catch(e){console.warn(e.message);self.postMessage(null)}};
