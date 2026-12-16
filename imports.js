'use strict';
Object.assign(paths,{
 cam:'M3 7h4l2-3h6l2 3h4q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 photo:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3ZM3 17l5-5 4 4 5-6 4 5M11 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 doc:'M6 2h8l5 5v15H5V2ZM14 2v6h5M9 12h6m-6 4h6'
});
let importJob=null;
function stopImport(){
 const j=importJob;if(!j)return;
 j.stopped=true;j.worker?.terminate();j.cancel?.();importJob=null;
}
function imports(){
 stopImport();
 const types=btn('camera',ic('cam',25)+'拍照识词','impOption')+btn('photos',ic('photo',25)+'相册图片','impOption')+btn('pick',ic('doc',25)+'导入文件','impOption');
 popup('导入单词',space(types,'impOptions')+
 '<input id="cameraIn" class="hidden" type="file" accept="image/*" capture="environment"><input id="photoIn" class="hidden" type="file" multiple accept="image/*"><input id="file" class="hidden" type="file" multiple accept=".txt,.csv,.tsv,.xlsx,.docx,image/*">'+
 '<div class="dropHint">支持多张照片、截图、TXT、CSV、TSV、Excel (.xlsx) 和 Word (.docx)。也可拖放文件或粘贴截图。</div>'+
 space('<b>粘贴或输入</b>'+btn('extract','从段落提词','chip'),'between')+
 '<textarea rows="5" id="paste" aria-label="粘贴单词" placeholder="每行一个单词或短语，也可粘贴表格&#10;opportunity&#10;negotiate,协商&#10;take care of,照顾">'+esc(draft)+'</textarea>'+
 '<div class="importHelp"><small id="dic">'+(dictStatus===1?'本机自动匹配中文和例句。':dictStatus===-1?'词典未载入，请检查网络或自带释义。':'正在加载内置词典…')+'</small><small>图片在设备上识别，不会上传。首次使用需联网下载英文识别模型。</small>'+
 '<details><summary>文件格式和导入说明</summary><p>按英文、中文、英文例句、例句翻译的顺序分列。只有英文一列也可以。Excel 读取首张工作表，Word 读取段落和表格。每次最多 6 个文件，建议拍摄清晰、摆正的印刷体英文。</p></details></div>'+
 (db.demo?'<small>首次确认导入会替换示例词和示例练习记录。</small>':'')+btn('preview','预览并检查','primary'));
 for(const id of ['cameraIn','photoIn','file'])$(id).onchange=e=>readImports(Array.from(e.target.files));
 $('paste').oninput=e=>draft=e.target.value;
}
function parseXML(raw){
 const text=new TextDecoder().decode(raw);
 if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('暂不支持此文档结构。');
 const doc=new DOMParser().parseFromString(text,'application/xml');
 if(doc.querySelector('parsererror'))throw Error('文档格式有误。');
 return doc;
}
function nodes(el,name){return Array.from(el.getElementsByTagNameNS('*',name))}
function xmlText(el){return nodes(el,'t').map(t=>t.textContent).join('').replace(/[\t\r\n]+/g,' ').trim()}
function office(buffer,isWord){
 let bytes=0;
 const data=fflate.unzipSync(new Uint8Array(buffer),{filter:f=>{
  if(!/^(word\/document\.xml|xl\/(sharedStrings\.xml|worksheets\/sheet\d+\.xml|workbook\.xml|_rels\/workbook\.xml\.rels))$/.test(f.name))return false;
  bytes+=f.originalSize;if(bytes>16000000)throw Error('文档内容过大，请拆分后导入。');return true;
 }});
 if(isWord){
  const body=nodes(parseXML(data['word/document.xml']),'body')[0];
  const lines=[];
  for(const item of body.children){
   if(item.localName==='p')lines.push(xmlText(item));
   if(item.localName==='tbl')for(const tr of nodes(item,'tr'))lines.push(nodes(tr,'tc').slice(0,4).map(xmlText).join('\t'));
  }return lines.join('\n');
 }
 let sheet=Object.keys(data).find(x=>x.startsWith('xl/worksheets/sheet'));
 if(data['xl/workbook.xml']&&data['xl/_rels/workbook.xml.rels']){
  const first=nodes(parseXML(data['xl/workbook.xml']),'sheet')[0];
  const rel=nodes(parseXML(data['xl/_rels/workbook.xml.rels']),'Relationship').find(r=>r.getAttribute('Id')===first?.getAttribute('r:id'));
  if(rel){const target=rel.getAttribute('Target');const name=target.startsWith('/')?target.slice(1):'xl/'+target;if(data[name])sheet=name}
 }
 if(!sheet)throw Error('没有找到工作表，请另存为 CSV 后导入。');
 const shared=data['xl/sharedStrings.xml']?nodes(parseXML(data['xl/sharedStrings.xml']),'si').map(xmlText):[];
 return nodes(parseXML(data[sheet]),'row').map(row=>{
  const cols=['','','',''];
  for(const c of nodes(row,'c')){
   const ref=c.getAttribute('r');if(!/^[A-D]\d+$/.test(ref))continue;
   const type=c.getAttribute('t'),v=nodes(c,'v')[0]?.textContent||'';
   cols[ref.charCodeAt(0)-65]=type==='s'?shared[+v]||'':type==='inlineStr'?xmlText(c):v;
  }return cols[0]?cols.join('\t'):'';
 }).join('\n');
}
async function fileText(f){
 if(f.size>6000000)throw Error('单份文档请小于 6 MB。');
 if(/\.(xlsx|docx)$/i.test(f.name))return office(await f.arrayBuffer(),/\.docx$/i.test(f.name));
 if(!/\.(csv|tsv|txt)$/i.test(f.name))throw Error('请选择图片、TXT、CSV、TSV、XLSX 或 DOCX 文件。');
 const buf=await f.arrayBuffer(),bytes=new Uint8Array(buf);
 if(bytes[0]===255&&bytes[1]===254)return new TextDecoder('utf-16le').decode(buf);
 const text=new TextDecoder().decode(buf);
 return text.includes('\ufffd')?new TextDecoder('gb18030').decode(buf):text;
}
async function prepareImage(file){
 if(file.size>24000000)throw Error('单张图片请小于 24 MB。');
 const url=URL.createObjectURL(file),im=new Image();
 try{
  im.src=url;await im.decode();
  const w=im.naturalWidth,h=im.naturalHeight;
  const ratio=Math.min(2.5,2500/Math.max(w,h),Math.sqrt(3800000/(w*h)));
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);
  g.drawImage(im,0,0,canvas.width,canvas.height);
  const pixels=g.getImageData(0,0,canvas.width,canvas.height),a=pixels.data;
  let sum=0;
  for(let i=0;i<a.length;i+=4){a[i]=.299*a[i]+.587*a[i+1]+.114*a[i+2];sum+=a[i]}
  const dark=sum/(a.length/4)<110;
  for(let i=0;i<a.length;i+=4){const v=dark?255-a[i]:a[i];a[i]=a[i+1]=a[i+2]=(v-128)*1.25+128}
  g.putImageData(pixels,0,0);
  return canvas;
 }finally{URL.revokeObjectURL(url)}
}
function loadScript(src){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=()=>reject(Error('识别组件下载失败，请联网重试。'));document.head.append(el);
 });
}
async function scanImage(job,file){
 const status=t=>{if(!job.stopped&&$('phase'))$('phase').textContent=t};
 if(!job.worker){
  status('正在准备英文识别模型…');
  if(!window.Tesseract)await loadScript('./tesseract.min.js');
  if(job.stopped)return '';
  const base=new URL('./',location.href).href;
  const worker=await Tesseract.createWorker('eng',1,{
   workerPath:base+'worker.min.js',corePath:base,langPath:base,workerBlobURL:false,
   logger:m=>{if(m.status==='recognizing text'){
    status('正在识别英文 · '+Math.round(100*m.progress)+'%');
    if(!job.stopped&&$('recognition'))$('recognition').value=m.progress;
   }},
   errorHandler:()=>job.fail?.(Error('英文识别组件加载失败，请检查网络后重试。'))
  });
  if(job.stopped){worker.terminate();return ''}
  job.worker=worker;await worker.setParameters({tessedit_pageseg_mode:'6',user_defined_dpi:'250',preserve_interword_spaces:'1'});
 }
 const canvas=await prepareImage(file);
 try{
  if(job.stopped)return '';
  if($('scanView')){
   const thumb=$('scanView'),scale=Math.min(1,440/canvas.width,190/canvas.height);
   thumb.width=Math.round(canvas.width*scale);thumb.height=Math.round(canvas.height*scale);
   thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);thumb.hidden=false;
  }
  status('正在识别英文…');
  let result=await job.worker.recognize(canvas,{},{text:true,tsv:true});
  if(!/[a-z]{2}/i.test(result.data.text)&&!job.stopped)result=await job.worker.recognize(canvas,{tessedit_pageseg_mode:'11'},{text:true,tsv:true});
  for(const row of (result.data.tsv||'').split('\n')){
   const a=row.split('\t');if(a[0]!=='5')continue;
   for(const part of (a[11]||'').toLowerCase().match(/[a-z]+(?:['-][a-z]+)*/g)||[]){
    job.scores.set(part,Math.max(job.scores.get(part)||0,Number(a[10])||0));
   }
  }
  return result.data.text;
 }finally{canvas.width=canvas.height=1}
}
async function readImports(files){
 if(!files.length||importJob||!$('paste'))return;
 if(files.length>6)return notify('一次最多选择 6 个文件。');
 draft=$('paste').value;
 const job=importJob={stopped:false,scores:new Map()};
 popup('读取内容','<canvas hidden id="scanView"></canvas><strong id="fileInfo" class="break"></strong><progress id="recognition" max="1"></progress><p class="muted" id="phase" role="status">正在读取文件…</p>'+btn('stopScan','取消并返回'));
 const texts=[],scans=[],errors=[];
 for(let i=0;i<files.length&&!job.stopped;i++){
  const f=files[i],image=f.type.startsWith('image/')||/\.(jpe?g|png|webp|gif|heic|heif|bmp)$/i.test(f.name);
  $('fileInfo').textContent=(i+1)+' / '+files.length+'　'+f.name;$('recognition').removeAttribute('value');
  let timeout;
  try{
   const gate=new Promise((_,reject)=>{
    job.fail=reject;job.cancel=()=>reject(Error('已取消'));
    timeout=setTimeout(()=>reject(Error('识别超时，请缩小图片或检查网络。')),100000);
   });
   const s=await Promise.race([gate,image?scanImage(job,f):fileText(f)]);
   if(!s.trim())throw Error('未读到文字，请换清晰图片或检查文件。');
   (image?scans:texts).push(s);
  }catch(e){
   errors.push(f.name+' · '+(e.message?.match(/[\u4e00-\u9fff]/)?e.message:'读取失败，请使用清晰的 JPG、PNG 图片或标准文档。'));
   if(image){job.worker?.terminate();job.worker=null}
  }finally{clearTimeout(timeout)}
 }
 if(job.stopped)return;
 stopImport();
 draft=[draft,...texts].filter(s=>s.trim()).join('\n');
 if(scans.length)chooseWords(scans.join('\n'),true,job.scores);
 else imports();
 if(errors.length)showImportProblem(errors.join('；'));
}
function showImportProblem(message){
 const el=document.createElement('p');el.className='box break';el.textContent=message;
 modal.firstElementChild.children[0].after(el);
}
const functionWords=new Set('a an the i we him her he she they me them our it its you your my their his us that these to at in of on and or but if by from for were was will has have be been am is are as do does did not with so this there then than here those which who what how where why when about can would could should shall may might must all any also just out over under some more into up now very such'.split(' '));
const noise=new Set('n v vi vt adj adv num prep pron conj aux det interj pl abbr adjv sb sth word words vocabulary page unit lesson english meaning examples example list noun verb adjective adverb wordlist'.split(' '));
let picks=[],pickPage=0,pickOriginal='',fromImage=false;
function chooseWords(text,image,scores=new Map()){
 const first=new Set(text.toLowerCase().split(/\r?\n/).map(l=>l.match(/[a-z]+(?:['-][a-z]+)*/)?.[0]));
 if(!text.trim())return notify('先在输入框粘贴英文段落。');
 const seen=new Set(),existing=new Set(db.demo?[]:db.cards.map(c=>c.w.toLowerCase()));
 const tokens=text.normalize('NFKC').replace(/[’‘]/g,"'").replace(/https?:\/\/\S+/g,' ').replace(/\/[^/\n]{1,60}\//g,' ').match(/[a-zA-Z]+(?:['-][a-zA-Z]+)*/g)||[];
 let duplicates=0;
 picks=[];
 for(let w of tokens){
  w=w.toLowerCase();
  if(w.length>60||w.length===1&&!['i','a'].includes(w))continue;
  if(seen.has(w)||existing.has(w)){duplicates++;continue}
  seen.add(w);
  const hit=Object.hasOwn(dict,w);
  const common=functionWords.has(w)||noise.has(w)||/^([ivx]+|[a-z]{1,2})$/.test(w);
  const weak=image&&scores.has(w)&&scores.get(w)<60;
  picks.push({w,on:!common&&!weak&&(hit||dictStatus!==1),hit,common,weak,first:first.has(w)});
  if(picks.length>=3000)break;
 }
 if(!picks.length){
  imports();showImportProblem(duplicates?'可识别的词已经在词库里了。':'未提取到英文，请换一张清晰图片或手动输入。');return;
 }
 picks.sort((a,b)=>Number(a.weak)-Number(b.weak));pickPage=0;pickOriginal=text;fromImage=image;
 const panel='<p class="muted">提取 '+picks.length+' 词，排除重复 '+duplicates+' 次。可点选或取消，下一步可改拼写。'+(image?'识别把握较低的词用虚线标出，默认不选。':'')+''+(picks.length===3000?'已达到单次 3000 词上限。':'')+'</p>'+
 space(btn('selectHit','推荐','chip')+btn('firstCol','每行首词','chip')+btn('selectAll','全选','chip')+btn('selectNone','清空','chip'),'flex')+
 '<div id="picks" class="choicegrid"></div><div id="turns" class="between"></div>'+
 '<details><summary>查看原文</summary><div class="rawText">'+esc(text.slice(0,14000))+'</div></details>'+
 btn('usePicks','继续','primary')+btn('backPicks','返回输入','textbtn');
 popup(image?'核对图片单词':'从段落提词',panel);paintWords();
}
function paintWords(){
 const lo=pickPage*40;
 $('picks').innerHTML=picks.slice(lo,lo+40).map((p,i)=>'<button type="button" data-act="toggleWord:'+(lo+i)+'" class="wordPick'+(p.weak?' weakPick':'')+'" aria-pressed="'+p.on+'">'+(p.on?ic('check',15):ic('plus',15))+esc(p.w)+'</button>').join('');
 $('turns').innerHTML=picks.length>40?(pickPage?btn('prevWords','上一页','chip'):'<span></span>')+'<small>'+(pickPage+1)+' / '+Math.ceil(picks.length/40)+'</small>'+(lo+40<picks.length?btn('nextWords','下一页','chip'):'<span></span>'):'';
 $('turns').hidden=picks.length<=40;
 const n=picks.filter(p=>p.on).length,ok=modal.querySelector('[data-act=usePicks]');
 ok.textContent='校对 '+n+' 个选中词';ok.disabled=!n;
}
modal.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const [key,n]=el.dataset.act.split(':');
 switch(key){
 case 'photos':$('photoIn').click();break;
 case 'camera':$('cameraIn').click();break;
 case 'extract':draft=$('paste').value;chooseWords(draft,false);break;
 case 'stopScan':stopImport();imports();break;
 case 'toggleWord':picks[n].on=!picks[n].on;paintWords();break;
 case 'firstCol':for(const p of picks)p.on=p.first;paintWords();break;
 case 'selectAll':case 'selectNone':case 'selectHit':for(const p of picks)p.on=key==='selectAll'||(key==='selectHit'&&Object.hasOwn(dict,p.w)&&!p.common&&!p.weak);paintWords();break;
 case 'prevWords':pickPage--;paintWords();$('picks').scrollTop=0;break;
 case 'nextWords':pickPage++;paintWords();$('picks').scrollTop=0;break;
 case 'backPicks':imports();break;
 case 'usePicks':draft=[fromImage?draft:'',...picks.filter(p=>p.on).map(p=>p.w)].filter(Boolean).join('\n');imports();break;
 }
});
document.addEventListener('paste',e=>{
 if(!e.clipboardData?.files.length||running||convo||modal.open&&!$('paste'))return;
 if(!modal.open)imports();
 e.preventDefault();readImports([...e.clipboardData.files]);
});
for(const event of ['dragover','drop'])modal.addEventListener(event,e=>{
 if(!$('paste')||!e.dataTransfer?.types.includes('Files'))return;
 e.preventDefault();if(event==='drop')readImports([...e.dataTransfer.files]);
});

