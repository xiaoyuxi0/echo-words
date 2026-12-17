'use strict';
const $=id=>document.getElementById(id), main=$('main'), modal=$('modal'),topbar=$('top');
const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 library:'M4 4v16M8 4v16M12 6v14M16 4l5 15',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M4 10h16M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',
 stats:'M4 20v-7m5 7V4m5 16V9m5 11V6',
 plus:'M5 12h14M12 5v14',x:'M6 6l12 12M6 18 18 6',next:'m9 6 6 6-6 6',clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M12 6v6l4 2',
 settings:'m9.4 4 .6-2h4l.6 2 2 .9 2-.9 2.5 3-1.2 2 .6 1.8 1.5.8v3.2l-2 .8-.8 1.6.7 2-3 2.2-2-1-1.7.4L12.5 22H9l-.6-2-1.9-.9-2 .5-2-3 .9-1.8-.5-1.7L1.7 12l.5-3.5 2-.4 1-1.6-.3-1.9 2.7-1.9ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0',
 phones:'M3 15v-3a9 9 0 0 1 18 0v4M3 13h3q2 0 2 2v4q0 2-2 2H5q-2 0-2-2ZM21 13h-3q-2 0-2 2v4q0 2 2 2h1q2 0 2-2Z',
 chat:'M21 11.5a9 8.5 0 0 1-9 8.5q-2 0-4-.7L3 21l1.5-5Q3 14 3 11.5a9 8.5 0 0 1 18 0M8 10h8m-8 4h5',
 speaker:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 sliders:'M3 6h7m4 0h7M3 12h2m4 0h12M3 18h12m4 0h2M14 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M9 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M19 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 check:'m5 12 5 5L20 6',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.2',
 wave:'M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4',upload:'M12 16V3m-5 5 5-5 5 5M4 14v5q0 2 2 2h12q2 0 2-2v-5',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 hide:'M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q5 8 13 6'
};
function ic(name,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'}
const esc=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const btn=(a,t,cl='btn',hint='')=>'<button type="button" class="'+cl+'" data-act="'+a+'" '+(hint?'aria-label="'+hint+'" title="'+hint+'"':'')+'>'+t+'</button>';
const space=(s,cls='stack')=>'<div class="'+cls+'">'+s+'</div>',link=(url,t)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+t+'</a>';
const speaker=(a='say',t='播放发音')=>btn(a,ic('speaker',18),'round',t);
const fmt=(d,week=false)=>{const n=new Date(d*864e5);return (n.getUTCMonth()+1)+'月'+n.getUTCDate()+'日'+(week?'  星期'+'日一二三四五六'[n.getUTCDay()]:'')};
let retryTasks=[];
const key='echo.state.1';let db,dict={},dictStatus=0,screen=0,hide=false,filter=0,shown=30,query='',selDay=0,running=null,notice='',timer,draft='',preview,now=day();
try{db=JSON.parse(localStorage.getItem(key))||fresh()}catch{db=fresh();notice='无法读取本地进度，请检查浏览器权限。'}
function save(){try{localStorage.setItem(key,JSON.stringify(db));notice='';return true}catch{notice='进度未保存，请先在设置导出备份，检查设备存储空间。';notify(notice);return false}}
function clearNotice(){clearTimeout(timer);$('toast').style.display='none'}
function notify(t){let b=$('toast');(modal.open?modal:document.body).append(b);b.style.display='block';b.textContent=t;clearTimeout(timer);timer=setTimeout(()=>{b.style.display='none'},3500)}
async function loadDict(){
 try{
 const parts=await Promise.all(["words0.json", "words1.json", "words2.json", "words3.json", "words4.json", "words5.json", "words6.json", "words7.json"].map(async name=>{
 let res=await fetch('./'+name);
 if(!res.ok)throw Error('dictionary unavailable');
 return await res.json();
 }));
 dict=Object.assign(Object.create(null),...parts);
 for(const [w,z] of Object.entries({free:'有空的',alarm:'闹钟',relief:'宽慰',reschedule:'重新安排，改期'})){
  if(dict[w]&&!dict[w][0].includes(z))dict[w][0]+='；'+z;
 }
 dictStatus=1;if(!inPractice()&&!modal.open&&screen===1)fillList();
 if($('dic'))$('dic').textContent='已连接内置词典，可自动匹配中文和例句。';
 }catch{dictStatus=-1;if(screen===1&&!inPractice())fillList();if($('dic'))$('dic').textContent='词典载入失败，请使用新版浏览器或自带释义。'}
}
function entry(c){return Object.hasOwn(dict,c.w)?dict[c.w]:null}
function detail(c){
 const s=samples.find(x=>x[0]===c.w),e=entry(c),arr=e?.[2]||[];
 const own=c.ex?[c.ex,c.cn||'','']:s?[s[2],s[3],'']:null;
 const list=own?[own,...arr.filter(x=>x[0]!==own[0])]:arr;
 const i=c.ex?0:c.skill[2].n%Math.max(1,list.length);
 const [ex,cn,by]=list[i]||[];
 return {ex,cn,by,h:c.h||s?.[4],p:c.p||s?.[5]||e?.[1],list}
}
function popup(title,content){
 clearNotice();
 if(modal.contains($('toast')))document.body.append($('toast'));
 modal.setAttribute('aria-label',title);
 modal.innerHTML=space(space('<h2>'+title+'</h2>'+btn('close',ic('x'),'round close','关闭'),'between')+content);
 if(!modal.open)modal.showModal();modal.querySelector('.close').focus({preventScroll:true});modal.scrollTop=0;
}
function closePop(){if(modal.open)window.speechSynthesis?.cancel();PhotoWall.close();if(typeof stopImport==="function")stopImport();if(modal.contains($('toast')))document.body.append($('toast'));modal.close();modal.innerHTML=''}
modal.addEventListener('click',e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePop()}});
modal.oncancel=e=>{e.preventDefault();closePop()};
function draw(){
 const canvas=$('art');if(!canvas)return;
 const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio||1,3);
 canvas.width=w*r;canvas.height=h*r;
 const g=canvas.getContext('2d');g.scale(r,r);
 const size=Math.min(w/1.32,h*.92);
 g.translate(w*.5,h*.5);g.scale(size/330,size/367);g.rotate(-.34);
 for(let j=0;j<122;j++){
 const u=j/121,phase=u*2*Math.PI;
 g.beginPath();
 for(let k=0;k<=480;k++){
 const a=k/480*2*Math.PI;
 const R=100+46*Math.cos(phase);const x=1.23*R*Math.cos(a);const y=0.77*R*Math.sin(a)+42*Math.sin(3*a+.25)+27*Math.sin(phase);if(k)g.lineTo(x,y);else g.moveTo(x,y);
 }
 g.closePath();g.strokeStyle='rgba(12,13,17,'+(.39+.26*Math.cos(phase))+')';g.lineWidth=.89;g.stroke();
 }
}
window.addEventListener('resize',draw);
Object.assign(paths,{
 cinema:'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 9h18M8 4l3 5m3-5 3 5m-7 3 4 2.5L10 17Z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
 back:'M20 12H4m7-7-7 7 7 7'
});
let homeRows=6,originScroll=0,interrupt=null,dictReady;
const inPractice=()=>topbar.classList.contains('hidden');
const overview=()=>screen===2||screen===3;
try{hide=localStorage.getItem('echo.hide')==='1'}catch{}
const hideButton=()=>btn('hide',ic(hide?'eye':'hide',17)+(hide?'显示释义':'隐藏释义'),'chip plain muted');
function render(){
 now=day();
 const nav=[[0,'今日','home'],[1,'词库','library'],[4,'照片墙','photo'],[2,'进度','stats']].map(([i,n,k])=>btn('go:'+i,ic(k,21)+n,(i===2?overview():screen===i)?'sel':'')).join('');
 const logo='<svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"><path d="M4 18v5M12 11v18M20 4v32M28 10v19M36 17v6"/></svg>Echo';
 topbar.innerHTML=space(btn('go:0',logo,'brand','Echo 首页')+'<nav class="nav" aria-label="主导航">'+nav+'</nav>'+space(btn('import',ic('plus',18)+'导入单词','btn importBtn')+btn('settings',ic('settings',21),'round plain','设置'),'actions'),'bar');
 topbar.querySelector('.sel').setAttribute('aria-current','page');
 const title=['今日复习','我的词库','学习进度','学习进度','照片墙'][screen];
 const action=[btn('settings',ic('sliders',16)+'每日 '+db.limit+' 词','chip plain muted'),hideButton(),'', '',''][screen];
 const toggle=overview()?space(btn('go:2','计划',screen===2?'sel':'')+btn('go:3','统计',screen===3?'sel':''),'tabs overview'):'';
 const heading=space('<h1>'+title+'</h1>'+(action||toggle),'between title');
 main.dataset.page=screen;
 main.innerHTML=(notice?space(esc(notice),'box'):'')+heading+[home,library,calendar,stats,PhotoWall.page][screen]();
 if(screen===0)draw();
 if(screen===1)fillList();
 if(screen===4)PhotoWall.mount();
}
function home(){
 const p=plan(db,now),n=p.tasks.length,total=p.done+n;
 const mins=Math.ceil(p.tasks.reduce((s,t)=>s+[24,16,44][t.m],0)/60);
 const hasWords=db.cards.some(c=>c.z&&!c.paused);
 const missing=db.cards.filter(c=>!c.z).length;
 const status=n?'待复习':total?'今日已完成':!db.cards.length?'还没有单词':hasWords?'今天没有待复习的词':'暂无可练习的词';
 const date=fmt(now,true).replace('星期','周');
 const count=n?'<div class="num">'+n+'<span>词待复习</span></div>':'<h2 class="dayDone">'+status+'</h2>';
 const line=n?'约 '+mins+' 分钟'+(p.done?' · 已完成 '+p.done+' 词':''):total?'今天已完成 '+total+' 词':!db.cards.length?'导入你背过的单词，安排每日复习。':hasWords?'可以自由练习，或查看下次安排。':missing?'先给单词补充释义。':'可以去词库恢复已暂停的词。';
 const primary=n?btn('start',ic('play',15)+(p.done?'继续复习':'开始复习'),'primary'):hasWords?btn('go:2','查看计划','primary'):!db.cards.length?btn('import','导入单词','primary'):btn(missing?'missing':'go:1',missing?'补充释义':'管理词库','primary');
 const actions=space(primary+(n>5?btn('quick','快练 5 词','btn'):''),'flex quick');
 const meta='<div class="dailyDate">'+date+'</div>'+count+'<div class="dailyTime">'+line+'</div>';
 const art='<canvas id="art" aria-hidden="true"></canvas>';
 const modes=n?space(labels.map((l,i)=>{
  const k=p.tasks.filter(t=>t.m===i).length;
  const content=ic(modeIcons[i],19)+'<span>'+l+'</span><b>'+k+'</b>';
  return k?btn('mode:'+i,content,'part'):'<span class="part off">'+content+'</span>';
 }).join(''),'parts'):'';
 const hero=space(space(art+space(meta+actions,'heroInfo'),'hero'+(n>99?' crowded':'')+(n?'':' done'))+modes,'daily glass');
 const tools=space(filmCard(p)+talkCard()+btn('pmShot',ic('cam',22)+'拍照造句','tool'),'toolRow');
 const alert=(missing?space('<span>'+missing+' 词还没有释义</span>'+btn('missing','去补充','textbtn'),'between tip'):'');
 const heading=space(space('<h2>今日词单</h2>'+(db.demo?'<small>示例</small>':''),'flex')+hideButton(),'between paneltop');
 const words=n?space(heading+p.tasks.slice(0,homeRows).map(t=>row(t.id,t.m)).join('')+(n>homeRows?btn('more','再看 '+Math.min(30,n-homeRows)+' 词','more'):''),'panel'):'';
 const pending=p.queued?space('<span>'+p.queued+' 词顺延至后续计划</span>'+btn('go:2','查看安排','textbtn'),'between tip'):'';
 return hero+tools+alert+words+pending;
}
function row(id,m=-1){
 const c=db.cards[id],{p}=detail(c);
 const blind=m===0,masked=m===2&&hide;
 const title=blind?'听音题':masked?'情境题':esc(c.w);
 const text=blind?'播放后回想词义':masked?'点开查看单词':hide?'':esc(c.z||'请补充释义');
 const tag=m>=0?labels[m]:c.paused?'已暂停':!c.z?'缺释义':stable(c)?'已巩固':!c.last?'待开始':c.last===now?'今日完成':'复习中';
 const phon=!blind&&!masked&&p?'<span class="phon ellipsis">/'+esc(p)+'/</span>':'';
 const name='<span class="word">'+title+'</span>'+phon;
 const copy='<span class="wordStack">'+name+'</span>'+(text?'<span class="gloss ellipsis">'+text+'</span>':'');
 return space(speaker('word:'+id,'播放发音')+btn('card:'+id,copy+'<span class="tag">'+tag+'</span>'+ic('next',15),'rowLink'),'wordRow');
}
function library(){
 const field='<label class="finder">'+ic('search',19)+'<input type="search" id="search" placeholder="搜索英文或中文释义" aria-label="搜索词库" value="'+esc(query)+'"></label>';
 const tabs=['全部','待补充','易忘','已暂停','已巩固'].map((x,i)=>btn('filter:'+i,x,filter===i?'sel':'')).join('');
 return space(field+space(tabs,'tabs filters')+'<div id="results"></div>','library stack');
}
function fillList(){
 if(!$('results'))return;
 const term=query.trim().toLowerCase().replace(/’/g,"'");
 const items=db.cards.map((c,i)=>[c,i]).filter(([c])=>(c.w.toLowerCase().replace(/’/g,"'").includes(term)||c.z.toLowerCase().includes(term))&&[true,!c.z,c.skill.some(s=>s.bad&&s.ok<2),c.paused,stable(c)][filter]);
 if(term){
  const rank=c=>c.w===term?0:c.w.startsWith(term)?1:2;
  items.sort(([a],[b])=>rank(a)-rank(b));
 }
 const reset=term||filter?btn('resetSearch','重置筛选','textbtn'):'';
 const fix=filter===1&&items.some(([c])=>entry(c)?.[0])?btn('fillMissing','匹配缺少的释义','chip'):filter===1&&dictStatus<0?btn('retryDict','重试加载词典','chip'):'';
 const body=items.length?items.slice(0,shown).map(([,i])=>row(i)).join(''):space(db.cards.length?'没有符合条件的单词':'还没有单词。'+btn('import','导入单词','textbtn'),'empty');
 $('results').innerHTML=space('<span>'+(db.demo?'示例词库 · ':'')+'共 '+items.length+' 词</span>'+reset,'between muted listInfo')+fix+body+(shown<items.length?btn('more','显示更多','more'):'');
}
function calendar(){
 const forecast=week(db,now),p=forecast[selDay];
 const days=forecast.map((a,i)=>btn('day:'+i,'<small>'+(i?'周'+'日一二三四五六'[new Date(a.date*864e5).getUTCDay()]:'今天')+'</small><span class="track"><i style="height:'+Math.min(100,100*a.tasks.length/db.limit)+'%"></i></span><b>'+a.tasks.length+'</b><small>'+fmt(a.date).replace('月','/').replace('日','')+'</small>','day '+(i===selDay?'sel':''))).join('');
 const subtitle=selDay?'预计':'剩余';
 const metrics=space(labels.map((l,i)=>space('<small>'+l+'</small><b>'+p.nums[i]+'</b>','dayNum')).join(''),'dayNums');
 const nextStep=selDay===0&&p.tasks.length?btn('start','开始复习','primary'):'';
 const line=p.queued?'顺延 '+p.queued+' 词'+(p.late?'，其中 '+p.late+' 词已开始练习':'')+'。':'没有顺延的单词。';
 return space(space('<h2>未来七天</h2>'+btn('settings',ic('sliders',17)+'每日上限 '+db.limit+' 词','chip plain muted'),'between')+space(days,'week')+space('<h3>'+fmt(p.date)+' · '+subtitle+' '+p.tasks.length+' 词</h3>'+metrics+'<p class="muted">'+line+'</p>','dayPanel stack')+nextStep,'glass sheet stack')+space('<details><summary>计划是怎样安排的？</summary><p>每天优先复习到期词，少量安排未练过的词。超出上限的词会顺延。每个词每天最多计入一次，听音、认词和运用分开练习。</p><p>预测假定每天完成计划且都能熟练回忆，没有新增词。实际安排随答题变化。</p>'+btn('science','查看研究依据','textbtn')+'</details>','gap');
}


function stats(){
 const totals=labels.map((_,m)=>[0,1,2].map(i=>Object.values(db.logs).reduce((s,l)=>s+l[m][i],0)));
 let days=0;while(count(db,now-days-(count(db,now)?0:1)))days++;
 const nums=[['连续练习',days+' 天'],['已巩固',db.cards.filter(stable).length+' 词'],['累计练习',totals.flat().reduce((a,b)=>a+b,0)+' 次']];
 return space(nums.map(([l,v])=>space('<p class="muted">'+l+'</p><div class="big">'+v+'</div>','glass sheet')).join(''),'cols')+talkStats()+space('<h2>各项回忆表现</h2>'+totals.map((a,m)=>{
 const n=a[0]+a[1]+a[2],rate=n?Math.round(a[2]*100/n):0;
 return space(space(space(ic(modeIcons[m])+labels[m],'flex')+(n?'熟练 '+rate+'%':'未练习'),'between')+'<div class="meter"><i style="width:'+rate+'%"></i></div><div class="muted">忘记 '+a[0]+'　模糊 '+a[1]+'　熟练 '+a[2]+'</div>','legend')
 }).join('')+'<small>听、认、用各连续两次自评熟练，且各自间隔至少 7 天才计入已巩固。</small>'+btn('weak','查看易忘词'),'glass sheet gap stack');
}


let talking;
function speak(text,slow=false){
 if(!('speechSynthesis' in window))return notify('此浏览器不支持朗读，请换用 Safari 或 Edge。');
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);talking=u;u.rate=slow?.65:db.pace;u.lang=db.accent;
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-')===db.accent);
 const voice=voices.find(v=>v.localService)||voices[0];if(voice)u.voice=voice;
 u.onerror=e=>{if(talking===u&&!['interrupted','canceled'].includes(e.error))notify('朗读失败，请检查系统英语语音或切换浏览器。')};
 speechSynthesis.speak(u);
}
function example(c,id,info=detail(c)){
 const {ex,cn,by,h}=info;
 return PhotoWall.memory(c)+(ex?space(space('<h3>例句</h3>'+speaker('example:'+id,'朗读例句'),'between')+'<p lang="en">'+esc(ex)+'</p>'+(cn?'<p class="muted">'+esc(cn)+'</p>':'')+(h?'<p>常用搭配 · '+esc(h)+'</p>':'')+(by?'<p class="credit">'+link('https://tatoeba.org/en/sentences/show/'+by.match(/\d+/)?.[0],'Tatoeba')+' '+esc(by)+' '+(!by.includes('(CC0)')?link('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR'):'')+(cn?' · ManyThings.org/anki':'')+'</p>':''),'box'):space('没有匹配到例句。想一件今天发生的事，用这个词说一句英文。','box'));
}
function card(id){
 const c=db.cards[id],{p}=detail(c);
 popup('单词详情',space('<div class="grow"><h2 class="break">'+esc(c.w)+'</h2><div class="phon">'+(p?'/'+esc(p)+'/':'')+'</div></div>'+speaker('word:'+id),'between')+'<p class="break">'+esc(c.z||'尚未添加释义')+'</p>'+example(c,id)+'<details><summary>复习记录</summary>'+space(c.skill.map((s,i)=>space(labels[i]+'<small>'+(s.n?'已练 '+s.n+' 次 · '+(s.due<=now?'到期':fmt(s.due)+' 到期'):'尚未练习')+'</small>','between')).join(''),'stack gap')+'</details>'+(c.note?space('我的例句 · '+esc(c.note),'box'):'')+(c.talk?.line?space('我的对话 · '+esc(c.talk.line),'box'):'')+(c.z&&!c.paused?btn('talkOne:'+id,ic('mic',18)+'用这个词开口练'):'')+(c.z?btn('free:'+id,'自由练习 · 不计进度','primary'):'')+space(btn('edit:'+id,'编辑')+btn('pause:'+id,c.paused?'恢复':'暂停')+btn('delete:'+id,'删除','btn danger'),'between'));
}
function edit(id){
 const c=db.cards[id];
 popup('编辑单词','<h2 class="break">'+esc(c.w)+'</h2><label>中文释义<textarea id="z" maxlength="400" rows="2">'+esc(c.z)+'</textarea></label><label>自定义英文例句<textarea id="ex" rows="2" maxlength="600" placeholder="留空时使用内置例句">'+esc(c.ex)+'</textarea></label><label>例句翻译<input id="cn" maxlength="600" value="'+esc(c.cn)+'"></label><label>我的造句<textarea id="note" maxlength="600">'+esc(c.note)+'</textarea></label>'+btn('saveEdit:'+id,'保存','primary'));
}
function leavePractice(){
 const top=originScroll;interrupt=null;retryTasks=[];
 stopAudio();convo=null;running=null;closePop();topbar.classList.remove('hidden');
 render();window.scrollTo(0,top);
}
function exitPractice(){
 if(interrupt){
  stopAudio();convo=null;running=interrupt;interrupt=null;const typed=running.typed;question();
  if(typed)$('guess').value=typed;
  return
 }
 leavePractice();
}
function start(m=-1,free=-1,limit=0){
 clearNotice();
 if(day()!==now){now=day();render()}
 const tasks=free>=0?[0,1,2].map(m=>({c:db.cards[free],id:free,m})):plan(db,now).tasks.filter(t=>m===-1||t.m===m);
 if(!tasks.length)return notify('这项练习今天已完成。可在词库自由练习。');
 if(limit>0)tasks.splice(limit);
 if(!inPractice())originScroll=scrollY;
 retryTasks=[];running={tasks,i:0,free:free>=0,ratings:[0,0,0],date:now};closePop();question();
}
function question(){
 const r=running;r.typed='';const {c,id,m}=r.tasks[r.i],info=detail(c);r.info=info;r.revealed=false;r.played=false;
 topbar.classList.add('hidden');window.scrollTo(0,0);
 const qtop=space(btn('quit',ic('back'),'round plain','返回')+'<b>'+(r.free?'自由练习 · ':'')+labels[m]+'</b><span class="muted">'+(r.i+1)+' / '+r.tasks.length+'</span>','between')+'<div class="meter gap"><i style="width:'+100*r.i/r.tasks.length+'%"></i></div>';
 let q='';
 if(m===0)q='<h2>听到的词是什么意思？</h2>'+btn('playAudio',ic('wave',47),'sound','重播单词')+space(btn('slow','慢速播放','chip')+(info.ex?btn('listenLine','听整句','chip'):''),'flex center')+'<p class="muted">先说出意思，也可以写下听到的词。</p>';
 if(m===1)q='<p class="muted">先回想中文，再说出一个使用场景。</p><div class="prompt" lang="en">'+esc(c.w)+'</div>';
 if(m===2){
 const photo=PhotoWall.linked(c);const blank=(photo?.en||info.ex)?.replace(new RegExp('(^|[^a-zA-Z])'+c.w.replace(/[.*+?^$()|[\]\\{}]/g,'\\$&')+'(?![a-zA-Z])','gi'),'$1______');
 q=(photo?'<div class="pmHint">'+PhotoWall.cut(photo)+'</div>':'')+'<h2>'+(blank?.includes('______')?'补全这句话':'从意思想起英文')+'</h2>'+(blank?.includes('______')?'<p class="sentence">'+esc(blank)+'</p>':'')+'<p class="break">'+esc(photo?.cn||info.cn||c.z)+'</p><p class="muted">回想目标词，再试着用它说一句自己的话。</p>';
 }
 main.innerHTML=space(qtop+space(q+'<input id="guess" aria-label="我的回答" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+['可选，输入听到的英文','可选，写下你想到的意思','可选，输入目标词'][m]+'">'+btn('reveal','查看答案','primary w100')+(m===2&&!r.free?btn('talkOne:'+id,ic('mic',16)+'用对话完成这题','btn'):'')+(m===0?btn('skip','无法播放，暂时跳过','textbtn'):'') ,'glass question center stack')+'<div id="answer"></div>','practice');
 if(m===0){speak(c.w);r.played=true}
}
function reveal(){
 const r=running;if(r.revealed)return;
 const {c,m,id}=r.tasks[r.i],{p,ex}=r.info,guess=$('guess').value.trim();
 window.speechSynthesis?.cancel();const wrong=guess&&m!==1&&guess.toLowerCase()!==c.w.toLowerCase();r.revealed=true;
 const feedback=guess?space((m===1?'你的理解':wrong?'与目标词不同，请对照词义':'拼写正确')+' · '+esc(guess),'box'):'';
 const prompt=['想想今天发生的一件事，用这个词告诉朋友。','把例句换个时间、地点或人物，改成你会说的话。','试着用这个词向朋友提一个问题。','用这个词写一句和明天计划有关的话。'][(id+c.skill[2].n)%4];
 const grade=[0,1,2].map(i=>btn('grade:'+i,['忘记','模糊','熟练'][i]+'<small>'+(r.free?'自由练习':(next(c.skill[m],i)===1?'明天':next(c.skill[m],i)+' 天后'))+'</small>',i===2?'primary':'btn')).join('');
 main.querySelector('.question').innerHTML=feedback+space(space('<div class="prompt">'+esc(c.w)+'</div>'+(p?'<span class="phon">/'+esc(p)+'/</span>':''),'grow')+speaker('word:'+id),'between')+'<p class="break">'+esc(c.z)+'</p>'+example(c,id,r.info)+(m===2?(c.note?space('上次造句 · '+esc(c.note),'box'):'')+'<label>'+prompt+'<textarea id="my" maxlength="600" rows="2" placeholder="可选，保存在单词详情中"></textarea></label><small>对照例句检查搭配和语境，系统不自动评判语法。</small>':'')+'<p class="muted">'+['听到就能想到意思，才选熟练。','不看提示就能回忆词义，才选熟练。','能独立想起这个词并造句，才选熟练。'][m]+'</p>'+space(grade,'grade');
 main.querySelector('.question').classList.remove('center');main.querySelector('.question').classList.add('answered');window.scrollTo(0,0);
}
function advance(n,counted=false){
 const r=running;if(!r||n>=0&&!r.revealed)return;
 const task=r.tasks[r.i];window.speechSynthesis?.cancel();
 if(n>=0){
 if(day()!==r.date){go(0);return notify('已跨天，今天的复习计划已更新。')}
 const oldNote=task.c.note,oldSkill={...task.c.skill[task.m]},oldLast=task.c.last;
 const logs=db.logs[now]?.map(a=>a.slice());
 if(!counted&&$('my')?.value.trim())task.c.note=$('my').value.trim();
 if(!r.free&&!counted)mark(db,task,n,now);
 if(!counted&&!save()){
  task.c.note=oldNote;task.c.skill[task.m]=oldSkill;task.c.last=oldLast;
  if(logs)db.logs[now]=logs;else delete db.logs[now];
  return;
 }
 r.ratings[n]++;if(!r.free&&!n)retryTasks.push(task);
 }
 r.i++;if(r.i<r.tasks.length)return question();
 const total=r.ratings.reduce((a,b)=>a+b,0),left=plan(db,now).tasks.length;
 const skipped=r.tasks.length-total;
 main.innerHTML=space(space('<div class="disc" style="margin:auto">'+ic('check',24)+'</div><h1>'+(total?'完成 '+total+' 次练习':'这轮已跳过')+'</h1><p>忘记 '+r.ratings[0]+'　模糊 '+r.ratings[1]+'　熟练 '+r.ratings[2]+(skipped?'　跳过 '+skipped:'')+'</p><p class="muted">'+(r.free?'自由练习不会改变排期。':left?'今天还有 '+left+' 词。已完成的进度会保留。':'今天的任务已完成，明天再来。')+'</p>'+(retryTasks.length?btn('retry','再练遗忘的 '+retryTasks.length+' 词 · 不计进度'):'')+(!r.free&&left?btn('continue','继续复习剩余 '+left+' 词','primary'):'')+btn('quit',screen===0?'回到今日':'返回上一页',!r.free&&left?'btn':'primary'),'glass question stack center'),'practice');
 running=null;window.scrollTo(0,0);
}
async function review(){
 draft=$('paste').value;preview=parseRows(draft,db.demo?[]:db.cards,dict);
 const {rows,dup,invalid}=preview;
 if(!dictStatus&&rows.some(c=>!c.z)){
  const submit=modal.querySelector('[data-act=preview]');
  submit.disabled=true;submit.textContent='正在匹配释义…';
  await dictReady;
  if(submit.isConnected&&modal.open){submit.disabled=false;submit.textContent='预览并检查';return review()}
  return;
 }
 if(!rows.length)return notify('没有可新增的单词，重复 '+dup+' 条，格式异常 '+invalid+' 条。');
 if(rows.length>5000)return notify('单次最多导入 5000 词，请分批导入。');
 const miss=rows.filter(x=>!x.z),fit=rows.filter(x=>x.matched).length;
 popup('导入预览','<h2>新增 '+rows.length+' 词</h2><p class="muted">重复 '+dup+' 条 · 格式异常 '+invalid+' 条 · 有例句 '+fit+' 词</p>'+space(rows.slice(0,5).map(x=>'<p class="ellipsis"><b>'+esc(x.w)+'</b>　'+esc(x.z||'待补充')+'</p>').join(''),'box')+(miss.length?'<p class="muted">'+miss.length+' 个词没有释义，补充后才会排进计划。'+esc(miss.slice(0,4).map(x=>x.w).join('、'))+'</p>':'')+'<p class="muted">每天最多 '+db.limit+' 词，优先安排到期任务。'+(db.demo?'本次将替换示例和示例进度。':'保留原词和原进度。')+'</p>'+btn('confirmImport','确认导入并制定计划','primary')+btn('import','返回修改'));
}
function commit(){
 const old=db;
 let updated=db.demo?{...db,demo:false,cards:[],logs:{}}:{...db,cards:[...db.cards]};
 const start=updated.cards.length;
 updated.cards.push(...preview.rows.map(({w,z,ex,cn},i)=>make(w,z,ex,cn,start+i,day())));
 db=updated;if(!save()){db=old;return}
 draft='';go(0);notify('已导入 '+preview.rows.length+' 词');
}


function settings(){
 popup('学习设置','<label>每日上限（1–200 词）<input id="limit" type="number" min="1" max="200" inputmode="numeric" value="'+db.limit+'"></label><label>英语口音<select id="accent"><option value="en-US">美式英语</option><option value="en-GB">英式英语</option></select></label><label>发音速度 <span id="rate">'+db.pace+' ×</span><input type="range" id="pace" min=".6" max="1.2" step=".1" value="'+db.pace+'"></label>'+btn('saveSettings','保存设置','primary')+'<small>进度备份含词库和记录，不含本机照片墙。</small>'+space(btn('export','导出进度','btn grow')+btn('restore','恢复备份','btn grow'),'flex')+'<input id="restoreFile" type="file" accept="application/json,.json" class="hidden"><small>换设备时，请先导出进度，在新设备上恢复。</small>'+btn('science',ic('info',16)+'学习原理和资料来源'));
 $('accent').value=db.accent;$('pace').oninput=e=>$('rate').textContent=e.target.value+' ×';
 $('restoreFile').onchange=async e=>{
 const f=e.target.files[0],field=e.target;if(!f)return;field.value='';
 try{const data=JSON.parse((await f.text()).replace(/^\uFEFF/,''));if(!field.isConnected)return;
 if(data.v!==1||typeof data.demo!=='boolean'||!Number.isFinite(data.pace)||data.pace<.6||data.pace>1.2||Array.isArray(data.logs)||!Array.isArray(data.cards)||!Number.isInteger(data.limit)||data.limit<1||data.limit>200||typeof data.pace!=='number'||!['en-US','en-GB'].includes(data.accent)||!data.logs||typeof data.logs!=='object'||!Object.values(data.logs).every(l=>l.length===3&&l.every(a=>a.length===3&&a.every(n=>Number.isSafeInteger(n)&&n>=0)))||data.cards.some(c=>typeof c.w!=='string'||!c.w.trim()||c.seed<0||c.seed>2||c.talk!=null&&(!Number.isInteger(c.talk.n)||c.talk.n<0||typeof c.talk.line!=='string'||!Number.isSafeInteger(c.talk.due))||typeof c.z!=='string'||!Number.isInteger(c.seed)||!Number.isInteger(c.last)||!['ex','cn','note','p','h'].every(k=>c[k]==null||typeof c[k]==='string')||!Array.isArray(c.skill)||c.skill.length!==3||!c.skill.every(s=>['iv','n','ok','due','bad'].every(k=>Number.isSafeInteger(s[k])))))throw Error();
 if(data.cards.some(c=>c.skill.some(t=>t.n<0||t.iv<0||t.ok<0||t.bad<0))||new Set(data.cards.map(c=>c.w.toLowerCase())).size!==data.cards.length)throw Error();
 preview=data;popup('恢复备份','<p>备份含 '+data.cards.length+' 词。恢复将覆盖此浏览器当前的词表和进度。</p>'+btn('confirmRestore','覆盖并恢复','primary')+btn('close','取消'));
 }catch{notify('无法识别这个备份，请选择 Echo 导出的 JSON 文件。')}
 };
}
function science(){
 popup('为什么这样复习？',space('<h3>间隔复习</h3><p>'+link('https://onlinelibrary.wiley.com/doi/10.1111/lang.12479','Kim 与 Webb（2022）')+' 汇总二语学习研究，分散练习有益于记忆，等距和递增间隔的总体差异不显著。没有人人通用的最佳天数。</p><h3>主动提取</h3><p>'+link('https://pubmed.ncbi.nlm.nih.gov/18276894/','Karpicke 与 Roediger（2008）')+' 的词汇实验发现，答对后继续做回忆练习有助于延迟测验表现。因此先回想，再核对和自评。</p><h3>听懂和用出分开练</h3><p>'+link('https://doi.org/10.1080/15434303.2026.2761864','书面与听觉词汇对照研究')+' 表明两种测量有差异。'+link('https://doi.org/10.20806/katejournal.30.0_139','Yanagisawa（2016）')+' 的小样本实验提示，要能提取词形，需要专门练习输出。</p><h3>听完接话，再换个场景</h3><p>'+link('https://doi.org/10.1111/j.1467-9922.2010.00620.x','de Jong 与 Perfetti（2011）')+' 探讨重复口头表达与流利度。'+link('https://doi.org/10.1371/journal.pone.0179004','多语境词汇学习研究')+' 考察了在不同文本中接触新词的作用。开口练把这些思路转化为短对话，时长是建议值，尚未验证能自动迁移到真实交谈。先听、尝试回应，再对照，最后换场景说一次。未独立完成的词次日优先，独立完成后从 3 天开始延长，最长 60 天。只有今日情境任务计入每日计划，其他为自选加练。</p><h3>软件如何安排</h3><p>三项首次到期日依次错开一天。忘记后次日再到期，模糊缩短到上次间隔约 65%（1 至 5 天），熟练从 3 天起，按约 2.2 倍递增，最长 180 天。到期冲突时按逾期程度和遗忘情况选一项。间隔和每日上限是产品设定，未经独立效果验证。</p><h3>词典和语料</h3><p>'+link('https://github.com/skywind3000/ECDICT','ECDICT')+' 节选及修订（'+link('ECDICT-LICENSE.txt','MIT')+'）。英文及双语例句选自 '+link('https://tatoeba.org/en/downloads','Tatoeba')+' 与 '+link('https://www.manythings.org/anki/','ManyThings')+'，作者和许可见例句，挖空仅供练习。来源可能有误或对应其他词义，可在词库编辑。示例词库首条例句为原创。</p>','info'));
}
function go(i){
 clearNotice();
 interrupt=null;homeRows=6;originScroll=0;retryTasks=[];
 PhotoWall.leave();
 stopFilm();
 stopAudio();convo=null;
 window.speechSynthesis?.cancel();running=null;closePop();topbar.classList.remove('hidden');screen=i;shown=30;filter=0;query='';selDay=0;render();window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const [a,x]=el.dataset.act.split(':'),i=Number(x),c=db.cards[i];
 switch(a){
 case 'go':go(i);break;
 case 'settings':settings();break;
 case 'saveSettings':{const n=Number($('limit').value);if(!Number.isInteger(n)||n<1||n>200)return notify('请输入 1 到 200 的整数');const before={...db};db.limit=n;db.pace=Number($('pace').value);db.accent=$('accent').value;if(!save()){db=before;break}closePop();render();break}
 case 'close':closePop();break;
 case 'import':imports();break;
 case 'pick':$('file').click();break;
 case 'preview':review();break;
 case 'confirmImport':commit();break;
 case 'start':case 'continue':start();break;
 case 'quick':start(-1,-1,5);break;
 case 'talkMenu':popup('开口练习','<p>听一句，接一句，再换个场景。每组练一个词，约一分钟。</p>'+space([1,3,5].map(n=>btn('talk:'+n,n+' 组',n===1?'primary':'btn')).join(''),'talkTimes')+'<small>今日情境词会计入计划，其他词作为加练。</small>');break;
 case 'fillMissing':{
  const pending=db.cards.filter(c=>!c.z&&entry(c)?.[0]);
  if(!pending.length)return notify('没有可自动匹配的释义。');
  popup('补充释义','<p>为词库中 '+pending.length+' 个缺少释义的词填入词典释义，已有释义和练习记录保持不变。</p>'+btn('confirmFill','确认补充','primary')+btn('close','取消'));break;
 }
 case 'confirmFill':{
  const pending=db.cards.filter(c=>!c.z&&entry(c)?.[0]);
  for(const c of pending)c.z=entry(c)[0].slice(0,400);
  if(!save()){for(const c of pending)c.z='';break}
  closePop();render();notify('已补充 '+pending.length+' 词');break;
 }
 case 'retryDict':{
  if(dictStatus===0)break;
  dictStatus=0;el.disabled=true;el.textContent='正在载入…';
  dictReady=loadDict().then(()=>{if(screen===1&&!inPractice())fillList();if(el.isConnected)el.disabled=false;if(dictStatus<0)notify('暂时无法加载词典，请检查网络。')});break;
 }
 case 'resetSearch':query='';filter=0;shown=30;render();$('search').focus();break;
 case 'mode':start(i);break;
 case 'free':start(-1,i);break;
 case 'retry':running={tasks:retryTasks.slice().reverse(),i:0,free:true,ratings:[0,0,0],date:now};retryTasks=[];question();break;
 case 'quit':exitPractice();break;
 case 'listenLine':speak(running.info.ex);break;
 case 'playAudio':case 'slow':speak(running.tasks[running.i].c.w,a==='slow');break;
 case 'skip':advance(-1);break;
 case 'reveal':reveal();break;
 case 'grade':advance(i);break;
 case 'hide':hide=!hide;try{localStorage.setItem('echo.hide',hide?'1':'0')}catch{}render();break;
 case 'card':card(i);break;
 case 'word':speak(c.w);break;
 case 'example':speak(detail(c).ex);break;
 case 'edit':edit(i);break;
 case 'saveEdit':{const before={...c};Object.assign(c,{z:$('z').value.trim(),ex:$('ex').value.trim(),cn:$('cn').value.trim(),note:$('note').value.trim()});if(!save()){Object.assign(c,before);break}render();card(i);break};
 case 'pause':c.paused=!c.paused;if(!save()){c.paused=!c.paused;break}closePop();render();break;
 case 'delete':popup('删除单词','<p class="break">确认删除 '+esc(c.w)+' 和它的排期？历史练习次数会保留。</p>'+btn('erase:'+i,'确认删除','btn danger')+btn('close','取消'));break;
 case 'erase':db.cards.splice(i,1);if(!save()){db.cards.splice(i,0,c);break}closePop();render();break;
 case 'missing':case 'weak':go(1);filter=a==='weak'?2:1;render();break;
 case 'filter':filter=i;shown=30;render();window.scrollTo(0,0);break;
 case 'more':if(screen===1){shown+=30;fillList()}else{homeRows+=30;render()}break;
 case 'day':selDay=i;render();break;
 case 'science':science();break;
 case 'export':{const k=document.createElement('a');k.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));k.download='Echo-'+fmt(day())+'.json';document.body.append(k);k.click();k.remove();setTimeout(()=>URL.revokeObjectURL(k.href),30000);break}
 case 'restore':$('restoreFile').click();break;
 case 'confirmRestore':{const old=db;db=preview;if(!save()){db=old;return}go(0);notify('已恢复备份');break}
 }
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;shown=30;fillList()}});
document.addEventListener('keydown',e=>{if(e.isComposing||modal.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&inPractice()&&!movie){e.preventDefault();exitPractice();return}
 if(e.key==='Enter'&&e.target.id==='guess'){e.preventDefault();reveal();return}
 if(e.target.matches('input,textarea,select,[contenteditable]')||!running)return;
 if(e.key==='Enter'&&!running.revealed&&e.target===document.body){e.preventDefault();reveal()}
 if(running.revealed&&/^[123]$/.test(e.key)){e.preventDefault();advance(+e.key-1)}
 if(e.code==='Space'&&e.target===document.body&&!running.revealed&&running.tasks[running.i].m===0){e.preventDefault();speak(running.tasks[running.i].c.w)}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!inPractice()&&!modal.open&&day()!==now)render()});
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){db=JSON.parse(e.newValue);go(0);notify('已载入另一窗口的进度')}});
window.addEventListener('DOMContentLoaded',()=>{render();dictReady=loadDict()});
if('serviceWorker' in navigator&&location.protocol==='https:'){
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
