'use strict';
const PhotoWall=(()=>{
 const {subjects,identify,options,caption,matchWord}=LensWords;
 let photos=[],books=[],picked=[],selecting=false,busy=false,phase='',category='',text='',more=24,showBooks=false,opened='',latest=0,stream=null,cameraRun=0,worker=null,shutdown,fullURL,loaded=false,failed=false;
 const id=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),v=>v.toString(36)).join('');
 const stamp=t=>new Date(t).toLocaleDateString('zh-CN',{month:'short',day:'numeric'});
 const subject=p=>subjects[p.k]||subjects.photo;
 const getPhoto=x=>photos.find(p=>p.id===x);
 const getBook=x=>books.find(p=>p.id===x);
 const wordIndex=p=>db.cards.findIndex(c=>c.w===p.w);
 const localDB=new Promise((ok,no)=>{
  const r=indexedDB.open('echo.camera.roll',1);
  r.onupgradeneeded=()=>{for(const n of ['roll','images','books'])r.result.createObjectStore(n)};
  r.onblocked=()=>no(Error('blocked'));
  r.onerror=()=>no(r.error);
  r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};
 });
 async function store(names,op,write=false){
  const base=await localDB;
  return new Promise((resolve,reject)=>{
   const tx=base.transaction(names,write?'readwrite':'readonly');
   const req=op(name=>tx.objectStore(name));
   tx.oncomplete=()=>resolve(req?.result);tx.onabort=tx.onerror=e=>reject(tx.error||e.target.error||Error('storage'));
  });
 }
 const put=(storeName,row)=>store([storeName],t=>t(storeName).put(row,row.id),true);
 const init=Promise.all(['roll','books'].map(n=>store([n],t=>t(n).getAll()))).then(([p,b])=>{
  photos=p.sort((a,b)=>b.time-a.time);books=b.sort((a,b)=>b.time-a.time);
  loaded=true;refresh();
 }).catch(()=>{failed=loaded=true;refresh()});
 function refresh(){
  if($('photoWall'))paint();
  if($('photoCount'))$('photoCount').textContent=photos.length?photos.length+' 张照片 · '+books.length+' 篇短文':'用今天的词，记住眼前这一刻';
 }
 function homeCard(){
  return space('<button class="pmBrand" data-act="go:4">'+ic('photo',24)+'<span><b>我的照片墙</b><small id="photoCount">'+(photos.length?photos.length+' 张照片 · '+books.length+' 篇短文':'用今天的词，记住眼前这一刻')+'</small></span></button>'+btn('pmShot',ic('cam',18)+'拍照造句','primary'),'glass pmHome');
 }
 function page(){
  return '<section id="photoWall"><div class="glass pmHero"><div><h2>拍下生活，用英语说出来</h2><p>照片留在本机。首次识别需联网加载约 6 MB。</p></div><div class="pmButtons">'+btn('pmShot',ic('cam',18)+'拍照造句','primary')+btn('pmAlbum',ic('photo',18)+'从相册选')+'</div></div>'+
  '<div id="pmStatus" role="status"></div><div class="pmTools"><div class="tabs" id="pmTabs"></div><div id="pmTools"></div></div>'+
  '<div class="pmFilters"><input type="search" id="pmQuery" aria-label="搜索照片" value="'+esc(text)+'" placeholder="找单词、场景或句子"><select id="pmGroup" aria-label="场景筛选">'+['','餐桌','相伴','学习','自然','出行','日常'].map(s=>'<option value="'+s+'" '+(category===s?'selected':'')+'>'+(s||'所有场景')+'</option>').join('')+'</select></div>'+
  '<div id="pmGrid"></div><div id="pmFooter"></div><p class="pmTip">照片和短文独立保存在本机，不包括在词库备份中。清除网站数据前，请保留原照片。</p></section>';
 }
 function mount(){
  $('pmQuery').oninput=e=>{text=e.target.value;more=24;paint()};
  $('pmGroup').onchange=e=>{category=e.target.value;more=24;paint()};
  paint();
 }
 function emphasis(s,w){
  if(!w)return esc(s);
  let i=s.toLowerCase().indexOf(w.toLowerCase());
  if(i<0)return esc(s);
  return esc(s.slice(0,i))+'<strong>'+esc(s.slice(i,i+w.length))+'</strong>'+esc(s.slice(i+w.length));
 }
 function cut(p){
  return '<img loading="lazy" src="'+p.thumb+'" alt="'+esc(subject(p).label)+'">';
 }
 function related(p,q){return subject(p).group===subject(q).group||!!p.w&&p.w===q.w}
 function paint(){
  if(!$('pmGrid'))return;
  $('pmStatus').textContent=failed?'本机无法打开照片存储。请使用普通浏览窗口，检查剩余空间。':phase;
  $('pmTabs').innerHTML=btn('pmTab:p','照片 '+photos.length,showBooks?'':'sel')+btn('pmTab:b','短文 '+books.length,showBooks?'sel':'');
  $('pmTools').innerHTML=selecting?btn('pmSelect','取消','chip')+btn('pmCompose','成文 · '+picked.length,'primary'):photos.length>=2?btn('pmSelect','选照片成文','btn'):'';
  const list=(showBooks?books:photos).filter(p=>(!category||(showBooks?p.groups.includes(category):subject(p).group===category))&&[p.en,p.cn,p.title,p.w,p.z,showBooks?'':subject(p).label].join(' ').toLowerCase().includes(text.toLowerCase().trim()));
  const empty=!loaded?'正在打开照片墙…':category||text?'没有符合条件的内容':showBooks?'选取 2 到 8 张照片，把相关短句写成一篇双语短文。':'拍一张照片试试。这里会保留照片、英文短句和中文意思。';
  $('pmGrid').className=list.length?'pmGrid':'pmEmpty glass';
  $('pmGrid').innerHTML=!list.length?ic(showBooks?'book':'photo',30)+'<p>'+empty+'</p>':list.slice(0,more).map(p=>{
   if(showBooks)return '<button class="pmTile glass" data-act="pmRead:'+p.id+'"><span class="pmMontage">'+p.ids.map(getPhoto).filter(Boolean).slice(0,3).map(cut).join('')+'</span><b>'+esc(p.title)+'</b><span class="pmClip">'+esc(p.en)+'</span><small>'+stamp(p.time)+' · '+p.ids.length+' 张照片</small></button>';
   const num=picked.indexOf(p.id)+1;
   return '<button class="pmTile glass '+(num?'chosen':'')+'" data-act="pmOpen:'+p.id+'"><span class="pmPic">'+cut(p)+(selecting?'<i>'+ (num||'')+'</i>':'')+'<small>'+subject(p).label+'</small></span><b>'+esc(p.w||'生活瞬间')+'</b><span lang="en">'+emphasis(p.en,p.w)+'</span><small>'+esc(p.cn)+'</small></button>';
  }).join('');
  $('pmFooter').innerHTML=list.length>more?btn('pmMore','查看更多','more'):'';
  if(selecting)$('pmStatus').textContent='按希望的叙述顺序选择 2 到 8 张照片。';
 }
 function busyText(s){phase=s;if($('pmStatus'))$('pmStatus').textContent=s}
 function stopVideo(){
  cameraRun++;stream?.getTracks().forEach(t=>t.stop());stream=null;
 }
 function clearURL(){if(fullURL)URL.revokeObjectURL(fullURL);fullURL=null}
 function close(){stopVideo();clearURL();opened=''}
 function leave(){close();selecting=false;picked=[];latest++}
 function chooser(camera){
  const input=document.createElement('input');input.type='file';input.accept='image/*';
  if(camera)input.setAttribute('capture','environment');else input.multiple=true;
  $('pmInput')?.remove();
  input.id='pmInput';input.hidden=true;document.body.append(input);
  input.oncancel=()=>input.remove();
  input.onchange=()=>{const files=Array.from(input.files);input.remove();if(files.length)processBatch(files)};
  input.click();
 }
 async function shot(){
  if(busy)return notify('上一张照片还在处理中。');
  if(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform))return chooser(true);
  stopVideo();const token=cameraRun;
  popup('拍照造句','<video id="pmCamera" autoplay muted playsinline></video><small id="cameraHint">正在打开摄像头…</small>'+btn('pmCapture','拍下这一刻','primary')+btn('pmAlbum','改用本地照片'));
  try{
   const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(!modal.open||!$('pmCamera')||token!==cameraRun){s.getTracks().forEach(t=>t.stop());return}
   stream=s;$('pmCamera').srcObject=s;$('cameraHint').textContent='拍下后将在本机生成短句，自动存入照片墙。';
  }catch{if($('cameraHint')){$('cameraHint').textContent='暂时无法访问摄像头，请检查权限或选择本地照片。';$('pmCapture').hidden=true;$('pmCamera').hidden=true}}
 }
 function snap(){
  const v=$('pmCamera');if(!v?.videoWidth)return notify('摄像头还没准备好。');
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
  c.getContext('2d').drawImage(v,0,0);closePop();c.toBlob(b=>b?processBatch([b]):notify('拍照失败，请重试。'),'image/jpeg',.93);
 }
 function classify(pixels){
  return new Promise(resolve=>{
   clearTimeout(shutdown);
   const timeout=setTimeout(()=>finish(null),25000);
   function finish(result){
    clearTimeout(timeout);
    if(!result){worker?.terminate();worker=null}
    else shutdown=setTimeout(()=>{worker?.terminate();worker=null},60000);
    resolve(result);
   }
   try{
    worker??=new Worker('./photo-worker.js');
    worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish(null);
    worker.postMessage(pixels,[pixels.buffer]);
   }catch{finish(null)}
  });
 }
 async function prepare(file){
  if(!file||file.size>35000000)throw Error('图片超过 35 MB，请选用小一些的照片。');
  const url=URL.createObjectURL(file),img=new Image();
  try{
   img.src=url;await img.decode();
   function resize(n,crop=false){
    const c=document.createElement('canvas'),w=img.naturalWidth,h=img.naturalHeight;
    const ratio=Math.min(1,n/Math.max(w,h)),side=Math.min(w,h);
    c.width=crop?n:Math.max(1,Math.round(w*ratio));c.height=crop?n:Math.max(1,Math.round(h*ratio));
    const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
    if(crop)g.drawImage(img,(w-side)/2,(h-side)/2,side,side,0,0,n,n);
    else g.drawImage(img,0,0,c.width,c.height);
    return c;
   }
   const thumb=resize(384).toDataURL('image/jpeg',.79);
   const pixels=resize(224,true).getContext('2d').getImageData(0,0,224,224).data;
   const blob=await new Promise(r=>resize(1440).toBlob(r,'image/jpeg',.85));
   if(!blob)throw Error();
   return {thumb,pixels,blob};
  }finally{URL.revokeObjectURL(url)}
 }
 function choose(k){
  const choices=options(k);
  const recent=photos.slice(0,15);
  const fresh=choices.find(v=>!recent.some(p=>p.w===v.w)&&v.score>=choices[0].score-29&&!v.reference);
  if(fresh)return fresh;
  return choices.find(v=>!recent.some(p=>p.en===v.en)&&v.score>=choices[0].score-24)||choices[0]||caption(k);
 }
 async function processBatch(files){
  if(busy)return notify('请等当前照片处理完。');
  if(files.length>20)return notify('一次最多选择 20 张照片。');
  busy=true;closePop();category=text='';showBooks=false;more=24;go(4);const token=latest;
  let last,number=0,errors=[],low=0;
  try{
   await init;
   if(failed)throw Error('无法保存照片，请检查浏览器存储权限。');
   for(let i=0;i<files.length;i++){
    try{
     busyText('正在识别第 '+(i+1)+' / '+files.length+' 张照片，匹配复习词…');
     const {thumb,pixels,blob}=await prepare(files[i]);
     const result=identify(await classify(pixels));
     if(result.low)low++;
     const p={id:id(),time:Date.now(),thumb,...result,...choose(result.k)};
     const bytes=await blob.arrayBuffer();
     await store(['images','roll'],t=>{t('images').put(bytes,p.id);t('roll').put(p,p.id)},true);
     photos.unshift(p);number++;last=p;refresh();
    }catch(e){errors.push(e?.name==='QuotaExceededError'?'存储空间不足':e?.message?.includes('35 MB')?e.message:'请检查图片格式和存储空间')}
   }
  }catch(e){errors.push(e.message)}
  finally{busy=false}
  const message='已保存 '+number+' 张'+(errors.length?'，'+errors.length+' 张失败。'+errors[0]:'')+(low?'。场景不确定时，点开照片即可修正。':'');
  busyText(message);refresh();
  if(screen===4&&latest===token&&last&&files.length===1&&!modal.open)showPhoto(last.id);
  else notify(message);
 }

 function credit(p){
  const num=p.by?.match(/\d+/)?.[0];
  return num?'<small>'+link('https://tatoeba.org/en/sentences/show/'+num,'Tatoeba')+' '+esc(p.by)+(p.by.includes('CC0')?'':' · '+link('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR'))+' · ManyThings.org/anki</small>':'';
 }
 function context(p){
  const obj=subject(p);
  return p.reference?'词库例句 · 这张照片暂时没有直接匹配的短句，可换词或改写。':p.unmatched?'还没匹配到复习词，可以选择场景或手动关联一个词。':p.custom?'我的句子':p.due?'来自拍照当天的复习计划':'来自词库 · 额外练习';
 }
 async function showPhoto(x){
  const p=getPhoto(x);if(!p)return;
  clearURL();opened=x;
  const neighbours=photos.filter(q=>q!==p&&related(p,q)),idx=wordIndex(p);
  popup('照片里的英语','<div class="pmDisplay"><img id="pmFull" src="'+p.thumb+'" alt="'+subject(p).label+'"><span>'+stamp(p.time)+'</span></div>'+
   '<div class="between"><div class="grow"><b class="pmWord">'+esc(p.w||subject(p).label)+'</b><p class="small">'+esc(p.z)+'</p></div>'+btn('pmSpeak:'+p.id,ic('speaker',20),'round','听英文短句')+'</div>'+
   '<div class="pmLine" id="pmLine" lang="en">'+emphasis(p.en,p.w)+'</div><p class="pmCN">'+esc(p.cn)+'</p>'+credit(p)+
   '<small>'+esc(context(p))+'</small><label>'+(p.failed?'识别组件未能加载，请选场景':p.low?'场景待确认，选对后自动重写':'照片场景 · 可修正')+
   '<select id="pmScene">'+Object.values(subjects).map(o=>'<option value="'+o.k+'" '+(o.k===p.k?'selected':'')+'>'+o.group+' · '+o.label+'</option>').join('')+'</select></label>'+
   '<div class="pmButtons">'+btn('pmOther:'+p.id,'换词或改写')+(idx>=0&&!db.cards[idx].paused?btn('pmTest:'+p.id,'看图回想','primary'):'')+'</div>'+
   (neighbours.length?btn('pmRelated:'+p.id,ic('book',18)+'和关联照片组成短文','btn'):'')+
   space(btn('pmRemove:'+p.id,'删除照片','textbtn danger')+btn('go:4','查看照片墙','textbtn'),'between'));
  $('pmScene').onchange=async e=>{
   const k=e.target.value;e.target.disabled=true;
   const fresh={id:p.id,time:p.time,thumb:p.thumb,k,...choose(k)};
   try{await replace(p,fresh)}catch{showPhoto(x);notify("保存失败，请检查存储空间。")}
  };
  try{
   const b=await store(['images'],t=>t('images').get(x));
   if(b&&opened===x&&$('pmFull')){clearURL();fullURL=URL.createObjectURL(b instanceof Blob?b:new Blob([b],{type:'image/jpeg'}));$('pmFull').src=fullURL}
  }catch{}
 }
 async function replace(old,p){
  await put('roll',p);
  const i=photos.indexOf(old);if(i!==-1)photos[i]=p;
  refresh();if(modal.open&&opened===old.id)showPhoto(p.id);
 }
 function editPhoto(p){
  clearURL();
  popup('换词或改写','<div class="pmEditPic">'+cut(p)+'<span>'+subject(p).label+'<small>换词会生成新的参考句。你也可以直接改写。</small></span></div>'+
   '<label>从复习词库里找<input id="pmFind" type="search" placeholder="输入单词或中文意思"></label><div class="pmTags" id="pmChoices"></div><p id="pmChosen"></p><label>英文短句<textarea id="pmEN" maxlength="600" rows="2"></textarea></label><label>中文意思<textarea id="pmCN" maxlength="600" rows="2"></textarea></label><small id="pmExplain"></small>'+btn('pmSave','保存改写','primary')+btn('pmOpen:'+p.id,'返回照片'));
  let selected=p,choices=options(p.k),shown=[];
  function fill(line){
   selected=line;$('pmEN').value=line.en;$('pmCN').value=line.cn;
   $('pmChosen').textContent=line.w+'  '+line.z;
   $('pmExplain').textContent=line.en?context(line):'没有贴合的例句，请用选中的词写一句英文并填写译文。';
  }
  function renderWords(){
   const term=$('pmFind').value.trim().toLowerCase();
   shown=term?db.cards.filter(c=>!c.paused&&c.z&&(c.w.includes(term)||c.z.includes(term))).sort((a,b)=>Number(b.w===term)-Number(a.w===term)).slice(0,12):choices.slice(0,20);
   $('pmChoices').innerHTML=shown.map((c,i)=>'<button type="button" class="chip" data-option="'+i+'">'+esc(c.w)+'</button>').join('')||'<small>没有找到匹配的词。</small>';
  }
  fill(p);renderWords();$('pmFind').oninput=renderWords;
  $('pmChoices').onclick=e=>{
   const n=e.target.dataset.option;if(n==null)return;
   const choice=shown[+n];
   fill(choice.en?choice:options(p.k,choice.w)[0]||{w:choice.w,z:choice.z,en:'',cn:''});
  };
  modal.querySelector('[data-act="pmSave"]').onclick=async()=>{
   const en=$('pmEN').value.trim(),cn=$('pmCN').value.trim();
   if(!en||!cn||selected.w&&!matchWord(en,selected.w))return notify('请保留所选英文词，并填写中英两句。');
   const item={id:p.id,k:p.k,thumb:p.thumb,time:p.time,w:selected.w,z:selected.z,en,cn,by:selected.by||'',due:selected.due,reference:selected.reference,custom:selected.en!==en||selected.cn!==cn||selected.custom};
   if(item.custom)item.reference=false;
   try{await replace(p,item)}catch{notify('保存失败，请检查存储空间。')}
  };
 }
 function test(p){
  popup('看图回想','<div class="pmDisplay">'+cut(p)+'</div><p>'+esc(p.cn)+'</p><div class="pmLine" lang="en">'+esc(p.en.replace(new RegExp('(^|[^a-z])'+p.w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z])','ig'),'$1______'))+'</div><small>先说完整句，再揭晓原句。此练习不改变今日进度。</small>'+btn('pmAnswer:'+p.id,'听原句并核对','primary')+btn('pmFree:'+p.id,'进入单词练习'));
 }
 const bridges={
  餐桌:['餐桌上的小发现','I took a few photos at the table today.','今天，我在餐桌旁拍了几张照片。','Next time, I want to share a meal like this with a friend.','下次我想约个朋友，一起吃顿这样的饭。'],
  相伴:['陪伴的时光','I put my favorite moments together in a little album.','我把喜欢的相处瞬间放进了一本小相册。','Looking back, I am glad we had this time together.','回头看，很庆幸我们有这段相伴的时间。'],
  自然:['散步时的风景','I put my phone in my pocket and went for a walk.','我把手机放进口袋，出去走了走。','On the way back, I decided to take this walk more often.','回去的路上，我决定以后常来走走。'],
  学习:['学习间隙','I took a few pictures while I was studying.','学习间隙，我随手拍了几张照片。','Before I finished, I wrote down what I wanted to try next.','结束前，我记下了下一步想尝试的事。'],
  出行:['一路上的见闻','I left early so I could take my time on the way.','我提前出发，想一路慢慢走。','By the time I got home, I had a whole trip in pictures.','到家时，整段行程都已经留在照片里了。'],
  日常:['平凡的一天','I tried to notice the little things in my day.','我试着留意日常生活里的小事。','It turns out an ordinary day is worth remembering.','原来平凡的一天也值得记住。'],
  mix:['我的照片日记','Tonight I looked through my photos and remembered the words I used.','今晚我翻看照片，想起了当时说过的话。','I closed the album and tried to tell the whole story in English.','合上相册，我试着用英语讲完整个故事。']
 };
 function story(ids){
  const items=ids.map(getPhoto).filter(Boolean),groups=[...new Set(items.map(p=>subject(p).group))];
  const pets=items.every(p=>['cat','dog','rabbit','animal'].includes(p.k));
  const [title,a,b,c,d]=pets?['和小动物做朋友','My little brother and I visited an animal shelter.','我和弟弟去了动物收容所。','We sat still and let the animals come to us.','我们静静地坐着，等小动物自己走过来。']:bridges[groups.length===1?groups[0]:'mix'];
  const links={
   餐桌:['While we waited for our order, I pointed to the next photo.','等上菜时，我指了指下一张照片。'],
   自然:['A little farther down the path, I stopped again.','沿着小路又走了一段，我再一次停下脚步。'],
   出行:['Around the corner, something else caught my eye.','转过街角，又有一样东西吸引了我的目光。'],
   学习:['After a short break, I went back to my desk.','短暂休息后，我回到了书桌前。'],
   相伴:['I turned the page and smiled.','我翻过一页，笑了起来。'],
   日常:['Later that day, I took another picture.','那天晚些时候，我又拍了一张照片。']
  };
  const en=[a],cn=[b],seen=new Set(),credits=[];
  items.forEach((p,i)=>{
   if(seen.has(p.en)){
    const obj=subject(p);
    en.push('I felt the same way about '+obj.en+'.');cn.push('看到'+obj.zh+'时，我也有同样的感受。');
    return;
   }
   seen.add(p.en);
   if(i&&groups.length>1&&subject(items[i-1]).group!==subject(p).group){
    const obj=subject(p);
    en.push('The next photo brought me back to '+obj.en+'.');cn.push('下一张照片又让我想起了'+obj.zh+'。');
   }
   if(p.by)credits.push(p.by);
   if(pets){
    const animal=subject(p).en.replace('this ','');
    const zh=subject(p).zh.replace('这只','');
    const lead=i===0?['My brother reached out to pet a '+animal+'.','弟弟伸手想摸摸一只'+zh+'。']:['Then we spotted '+(animal===subject(items[i-1]).k?'another ':animal==='animal'?'an ':'a ')+animal+'.','接着，我们又看见了一只'+zh+'。'];
    if(i<3){en.push(lead[0].replace('a animal','an animal'));cn.push(lead[1])}
    const ask=p.en.endsWith('?');
    en.push((ask?'He asked, ':i%2?'I added, ':'I said, ')+'“'+p.en+'”');
    cn.push((ask?'他问':i%2?'我补充说':'我说')+'，“'+p.cn+'”');
   }else{
    if(i===1&&groups.length===1){const [u,v]=links[groups[0]];en.push(u);cn.push(v)}
    if(/^(Please |Let's |Would |May |Can |Do |Is |Could |How |What |Where |Which |Does |Give |Try |Look |Watch |Be )/.test(p.en)||p.en.endsWith('?')){
     en.push((p.en.endsWith('?')?'I asked, ':'I said, ')+'“'+p.en+'”');cn.push((p.en.endsWith('?')?'我问，':'我说，')+'“'+p.cn+'”');
    }else{en.push(p.en);cn.push(p.cn)}
   }
  });
  en.push(c);cn.push(d);
  return {id:id(),time:Date.now(),groups,ids:items.map(p=>p.id),title,en:en.join(' '),cn:cn.join(''),credits};
 }
 function showStory(s,saved){
  clearURL();
  popup(esc(s.title),'<div class="pmStrip">'+s.ids.map(getPhoto).filter(Boolean).map(cut).join('')+'</div>'+
   '<div class="between"><b>'+s.ids.length+' 张照片 · '+stamp(s.time)+'</b>'+btn('pmNarrate',ic('speaker',16)+'听短文','chip')+'</div>'+
   '<p class="pmStory" lang="en">'+esc(s.en)+'</p><details open><summary>中文翻译</summary><p class="pmCN">'+esc(s.cn)+'</p></details>'+
   s.credits.map(by=>credit({by})).join('')+
   (saved?btn('pmDropBook:'+s.id,'删除短文','btn danger'):btn('pmKeep','保存到照片墙','primary'))+btn('go:4','返回照片墙'));
  modal.querySelector('[data-act="pmNarrate"]').onclick=()=>speak(s.en);
  if(!saved)modal.querySelector('[data-act="pmKeep"]').onclick=async e=>{
   const button=e.currentTarget;button.disabled=true;
   try{await put('books',s);books.unshift(s);showBooks=true;text=category='';go(4);notify('短文已保存')}catch{button.disabled=false;notify('未保存，请检查设备存储空间。')}
  };
 }
 async function remove(x,book){
  if(book){
   await store(['books'],t=>t('books').delete(x),true);books=books.filter(s=>s.id!==x);
  }else{
   await store(['roll','images'],t=>{t('images').delete(x);t('roll').delete(x)},true);
   photos=photos.filter(p=>p.id!==x);picked=picked.filter(i=>i!==x);
  }
  closePop();refresh();notify('已删除');
 }
 async function click(a,x){
  const p=getPhoto(x);
  switch(a){
   case 'pmShot':return shot();
   case 'pmAlbum':if(busy)return notify('请等当前照片处理完。');if($('pmCamera'))closePop();return chooser(false);
   case 'pmCapture':return snap();
   case 'pmTab':showBooks=x==='b';selecting=false;picked=[];more=24;category=text='';$('pmGroup').value=$('pmQuery').value='';break;
   case 'pmMore':more+=24;break;
   case 'pmOpen':
    if(!selecting||modal.open)return showPhoto(x);
    if(picked.includes(x))picked=picked.filter(i=>i!==x);
    else if(picked.length<8)picked.push(x);else return notify('最多选 8 张。');
    break;
   case 'pmTest':return test(p);
   case 'pmFree':if(wordIndex(p)>=0)start(-1,wordIndex(p));return;
   case 'pmAnswer':showPhoto(x);speak(p.en);return;
   case 'pmOther':return editPhoto(p);
   case 'pmSpeak':return speak(p.en);
   case 'pmSelect':selecting=!selecting;showBooks=false;picked=[];break;
   case 'pmRelated':return showStory(story([p,...photos.filter(q=>q!==p&&related(p,q)).slice(0,4)].sort((a,b)=>a.time-b.time).map(t=>t.id)),false);
   case 'pmCompose':if(picked.length<2)return notify('至少选择两张照片。');return showStory(story(picked),false);
   case 'pmRead':return showStory(getBook(x),true);
   case 'pmRemove':case 'pmDropBook':{
    const book=a==='pmDropBook';
    return popup(book?'删除这篇短文？':'删除照片和短句？','<p>'+(book?'原照片会保留。':'已保存的短文文字和词库进度会保留。')+'</p>'+btn((book?'pmDeleteBook:':'pmDelete:')+x,'确认删除','btn danger')+btn('close','取消'));
   }
   case 'pmDelete':case 'pmDeleteBook':return remove(x,a==='pmDeleteBook');
   default:return;
  }paint();
 }
 document.addEventListener('click',e=>{
  const [a,x]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
  if(a.startsWith('pm'))click(a,x).catch(()=>notify('操作未完成，请重试。'));
 });
 window.addEventListener('pagehide',stopVideo);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){stopVideo();if($('pmCamera'))closePop()}});
 function linked(c){
  const items=photos.filter(p=>p.w&&p.w===c.w);
  return items.length?items[c.skill[2].n%items.length]:null;
 }
 function memory(c){
  const p=linked(c);if(!p)return '';
  return '<div class="pmMemory">'+cut(p)+'<div><b>照片记忆</b><p lang="en">'+emphasis(p.en,p.w)+'</p><p class="small">'+esc(p.cn)+'</p>'+credit(p)+btn('pmSpeak:'+p.id,ic('speaker',15)+'听短句','chip')+'</div></div>';
 }
 return {homeCard,page,mount,close,leave,linked,memory,cut};
})();
