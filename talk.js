'use strict';
let convo=null, recorder=null, localAudio='', recordTimer, voiceEpoch=0;
paths.mic='M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8';
paths.stop='M6 6h12v12H6Z';
function talkCard(){
 const ready=db.cards.filter(c=>c.z&&!c.paused);
 if(!ready.length)return '';
 const due=ready.filter(c=>c.talk?.due<=day()).length;
 return space(space(space(ic('mic',24),'disc')+space('<h2>开口练</h2><div class="muted">听一句，接一句，再换个场景。'+(due?'有 '+due+' 词可再练。':'')+'</div>','grow'),'flex')+
 space([1,3,5].map(n=>btn('talk:'+n,n+' 分钟',n===1?'primary':'btn')).join(''),'talkTimes'),'glass talkStrip');
}
function talkStats(){
 const a=db.cards.filter(c=>c.talk?.n>0);
 const total=a.reduce((v,c)=>v+(Number(c.talk.n)||0),0);
 return space('<h2>开口练 · 双场景</h2><p>完成 '+total+' 组 · '+a.filter(c=>c.talk.ok>=2).length+' 词已在不同日期独立回应两次</p><p class="muted">每组包含两次回应。看过提示后完成的练习单独记为借助提示。朗读和打字均由你自评，不自动判断语法、发音或流利度。</p>'+btn('talk:1','练一组'),'glass sheet gap stack');
}
function stopAudio(){
 voiceEpoch++;clearTimeout(recordTimer);
 if(recorder){
  recorder.onstop=null;if(recorder.state==='recording')recorder.stop();
  recorder.stream.getTracks().forEach(t=>t.stop());recorder=null;
 }
 if(localAudio)URL.revokeObjectURL(localAudio);localAudio='';
 window.speechSynthesis?.cancel();
}
async function recordReply(){
 const button=$('recordBtn');
 if(recorder?.state==='recording'){recorder.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return notify('此浏览器暂不支持录音。可以直接开口或输入回复。');
 stopAudio();const epoch=voiceEpoch;button.disabled=true;
 $('micNotice').textContent='正在请求麦克风权限…';
 let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(voiceEpoch!==epoch){stream.getTracks().forEach(t=>t.stop());return}
  const rec=recorder=new MediaRecorder(stream),data=[];
  rec.ondataavailable=e=>{if(e.data.size)data.push(e.data)};
  rec.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());clearTimeout(recordTimer);
   if(epoch!==voiceEpoch)return;
   localAudio=URL.createObjectURL(new Blob(data,{type:rec.mimeType||data[0]?.type}));
   recorder=null;
   button.innerHTML=ic('mic',17)+'重录';
   $('voicePlay').src=localAudio;$('voicePlay').hidden=false;
   $('micNotice').textContent='回听时留意搭配和停顿。进入下一题后录音会删除。';
   $('replyBtn').disabled=false;
  };
  rec.start();button.innerHTML=ic('stop',17)+'停止录音';
  $('voicePlay').hidden=true;$('replyBtn').disabled=true;
  $('micNotice').textContent='正在录音，最多 30 秒。说完请点停止。';
  recordTimer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},30000);
 }catch{
  stream?.getTracks().forEach(t=>t.stop());
  if(epoch===voiceEpoch)$('micNotice').textContent='未能录音，可直接开口或输入回复。';
 }finally{button.disabled=false}
}
function talkTurns(c){
 const data=sceneBook.get(c.w);
 if(data)return {chunk:data.chunk,turns:data.turns.map(([place,line,goal,answer])=>({place,line,goal,answer}))};
 const info=detail(c);
 const entry=info.list.find(v=>v[1])||info.list[0];
 const meaning=c.z.split(/[；\n]/)[0].replace(/^[a-z.]+\.\s*/i,'').slice(0,42);
 const cue='试着用表示「'+meaning+'」的词';
 const people=[
 ['和朋友聊近况','What happened the last time you dealt with that?',cue+'，讲一件最近发生的事，交代地点和人物。'],
 ['给朋友举例','Can you give me an example from your own life?',cue+'，用你今天的经历举个例子。'],
 ['一起想办法','How would you handle that next time?',cue+'，说说下次你会怎么做。'],
 ['和同事聊经验','What did you learn from that experience?',cue+'，告诉同事你从中学到了什么。']
 ];
 const p=people[(c.seed+(c.talk?.n||0))%people.length];
 const second={place:p[0],line:p[1],goal:p[2],answer:'',personal:true};
 if(entry?.[1]&&entry[0].toLowerCase().includes(c.w)){
  return {turns:[{place:'语言交换 · 帮忙转述',line:'How would you say that in English?',goal:'朋友想用英语表达这句话，请帮忙转述。“'+entry[1]+'”',answer:entry[0],src:entry},second]};
 }
 const q=entry?.[0]||'';
 if(q){
  const blank=q.replace(new RegExp('(^|[^a-zA-Z])'+c.w.replace(/[.*+?^$()|[\]\\{}]/g,'\\$&')+'(?![a-zA-Z])','gi'),'$1______');
  const first={place:'朋友发来一条语音',line:'Sorry, I missed part of that. Could you say the whole thing again?',goal:cue+'，补全没听清的部分，整句说出来。',frame:blank.includes('______')?blank:'',answer:q,src:entry};
  return {turns:[first,second]};
 }
 return {turns:[{place:'和朋友聊天',line:'What comes to mind when you think about that?',goal:cue+'，描述脑海中一个具体的画面。',answer:'',personal:true},second]};
}
function launchTalk(size,id){
 closePop();running=null;now=day();
 const today=plan(db,now).tasks.filter(t=>t.m===2),scheduled=new Set(today.map(t=>t.id));
 const all=db.cards.map((c,i)=>({c,id:i,m:2,planned:scheduled.has(i)})).filter(t=>t.c.z&&!t.c.paused);
 const priority=t=>{
  const a=t.c.talk;
  if(a&&a.last===now)return 6;
  if(a?.due<=now&&a?.score<2)return 0;
  if(t.planned)return 1;
  if(a?.due<=now)return 2;
  if(!a)return 3;
  return 4;
 };
 const tasks=(id!=null?all.filter(t=>t.id===id):all.sort((a,b)=>priority(a)-priority(b)||(a.c.talk?.last||0)-(b.c.talk?.last||0)||a.id-b.id).slice(0,size));
 if(!tasks.length)return notify('请先导入有释义的单词，或恢复暂停的词。');
 convo={tasks,index:0,turn:0,independent:0,counted:0,words:[]};beginPair();
}
function beginPair(){
 const r=convo,t=r.tasks[r.index];r.turn=0;r.assist=false;r.lost=false;r.pair=talkTurns(t.c);r.responses=[];
 if(sceneBook.has(t.c.w)&&(t.c.talk?.n||0)%2)r.pair.turns.reverse();
 renderTurn();
}
function renderTurn(){
 stopAudio();
 const r=convo,t=r.tasks[r.index],q=r.pair.turns[r.turn];r.shown=false;$('toast').style.display='none';
 topbar.classList.add('hidden');
 const top=space(btn('quit',ic('x'),'round','退出口语练习')+'<b>开口练 · '+(r.turn?'换个场景':'听完接话')+'</b><span class="muted">'+(r.index+1)+' / '+r.tasks.length+' 组</span>','between');
 const bar='<div class="meter gap"><i style="width:'+100*(2*r.index+r.turn+1)/(r.tasks.length*2)+'%"></i></div>';
 const panel=space('<h2>'+esc(q.place)+'</h2><span class="tag">'+(t.planned?'今日任务':'加练')+' · '+(r.turn+1)+'/2</span>','between')+
 space(space(btn('talkListen',ic('wave',26)+'听对方说','listenPill')+btn('talkSlow','慢速','chip')+btn('talkLine','看原文','chip'),'flex wrap')+'<p id="lineText" class="sentence" hidden lang="en">'+esc(q.line)+'</p>','partner')+
 '<p class="intent">'+esc(q.goal)+'</p>'+(q.frame?'<p class="sentence">'+esc(q.frame)+'</p>':'')+
 space('<span class="muted">轮到你了，先说一个完整句子。</span>'+btn('talkHint','给点提示','textbtn'),'between')+
 '<div id="hintLine" hidden></div><textarea rows="2" id="voiceText" maxlength="360" placeholder="也可打字或用键盘听写回答" aria-label="你的英文回复" lang="en" spellcheck="false" autocorrect="off"></textarea>'+
 space('<button class="btn" id="recordBtn" data-act="recordTalk">'+ic('mic',17)+'录下回答</button><small id="micNotice" class="grow">录音只供本机回听，离开本题即删除。</small>','flex')+
 '<audio hidden id="voicePlay" controls></audio><button data-act="compareTalk" id="replyBtn" class="primary">说完了，核对表达</button>'+btn('talkLost','这次没想起来','textbtn');
 main.innerHTML=space(top+bar+space(panel,'glass question stack talkBox'),'practice');
 window.scrollTo(0,0);speak(q.line);
}
function compareReply(lost=false){
 const r=convo;if(!r||r.shown||recorder?.state==='recording')return;voiceEpoch++;
 const t=r.tasks[r.index],c=t.c,q=r.pair.turns[r.turn],answer=$('voiceText').value.trim();
 window.speechSynthesis?.cancel();r.shown=true;
 const target=c.w.replace(/’/g,"'").toLowerCase();
 const matched=(' '+answer.replace(/’/g,"'").toLowerCase().replace(/[^a-z'-]+/g,' ')+' ').includes(' '+target+' ');
 if(lost){r.assist=true;r.lost=true}
 r.responses[r.turn]=answer;
 const note=answer?(matched?'检测到目标词。还要检查搭配和语境。':'没有找到目标词原形。变形或同义表达请自行核对。'):'回想你刚才说的话，有没有说出完整的意思？';
 const player=$('voicePlay');
 const ref=(q.answer?space(space('<b>参考回应</b>'+speaker('talkModel','朗读参考回应'),'between')+'<p class="sentence">'+esc(q.answer)+'</p>'+(q.src?.[2]?'<small class="credit">'+link('https://tatoeba.org/en/sentences/show/'+q.src[2].match(/\d+/)?.[0],'Tatoeba')+' '+esc(q.src[2])+(q.src[2].includes('CC0')?'':' · '+link('https://creativecommons.org/licenses/by/2.0/fr/','CC BY 2.0 FR'))+(q.src[1]?' · ManyThings.org/anki':'')+'</small>':''),'box'):
 '<p class="muted">个人表达没有唯一答案。检查是否交代了具体情境、用了目标词，也回应了对方。</p>'+(detail(c).ex?example(c,t.id):''));
 const finished=r.turn===1;
 const grades=space((r.lost?['没想起']:r.assist?['没想起','靠提示']:['没想起','靠提示','独立说出']).map((s,i)=>btn('rateTalk:'+i,s,i===2?'primary':'btn')).join(''),r.lost?'stack':r.assist?'twoGrades':'grade');
 const actions=finished?'<small>按两次中较难的一次自评。'+(r.lost?'本组有一次没想起，明天再练。':r.assist?'看过提示，本组最多记为“靠提示”。':'请在两个场景都能独立回应时选“独立说出”。')+'</small>'+grades:btn('nextTalk','换个场景，再说一次','primary');
 main.querySelector('.talkBox').innerHTML=space('<h2 class="break">'+esc(c.w)+'</h2>'+speaker('word:'+t.id),'between')+'<p class="break">'+esc(c.z)+'</p>'+(r.pair.chunk?'<b>'+esc(r.pair.chunk)+'</b>':'')+
 (answer?space('<small>我的回答</small><p class="break">'+esc(answer)+'</p>','partner'):'')+'<div id="playback"></div><small>'+note+' 系统不自动评判语法或发音。</small>'+ref+
 (c.talk?.line?'<small class="break">上次的表达 · '+esc(c.talk.line)+'</small>':'')+btn('againTalk','隐藏答案，重新说','textbtn')+actions;
 if(localAudio)$('playback').append(player);
 window.scrollTo(0,0);
}
function finishTalk(n){
 const r=convo;if(!r||!r.shown||r.turn!==1)return;
 const t=r.tasks[r.index],c=t.c,a=c.talk||{},d=day();
 if(r.lost)n=0;else if(r.assist)n=Math.min(n,1);
 if(n===2)r.independent++;
 const ok=n===2?(Number(a.ok)||0)+(a.last===d&&a.score===2?0:1):0;
 c.talk={n:(Number(a.n)||0)+1,score:n,ok,last:d,due:d+(n===2?Math.min(60,3*Math.pow(2,Math.min(5,Math.max(0,ok-1)))):1),line:r.responses[1]||r.responses[0]||a.line||''};
 if(t.planned&&now===d&&c.last!==d&&count(db,d)<db.limit){
  mark(db,t,n,d);r.counted++;
 }
 r.words.push(c.w);save();stopAudio();r.index++;
 if(r.index<r.tasks.length)return beginPair();
 main.innerHTML=space(space('<h1>完成 '+r.index+' 组对话</h1><p>'+esc(r.words.join(' · '))+'</p><p>独立完成 '+r.independent+' 组 · 计入今日计划 '+r.counted+' 词</p><p class="muted">今天试着在一条真实消息或一次交谈里用出其中一个词。需要提示的词，明天会在开口练里优先出现。</p>'+btn('quit','回到首页','primary')+btn('talk:1','再来一组'),'glass question stack center'),'practice');
 convo=null;window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const [a,k]=el.dataset.act.split(':');
 if(a==='talk')return launchTalk(+k);
 if(a==='talkOne')return launchTalk(1,+k);
 if(!convo)return;
 const r=convo,q=r.pair.turns[r.turn],c=r.tasks[r.index].c;
 switch(a){
 case 'talkLine':$('lineText').hidden=!$('lineText').hidden;el.textContent=$('lineText').hidden?'看原文':'收起';break;
 case 'talkListen':case 'talkSlow':speak(q.line,a==='talkSlow');break;
 case 'recordTalk':recordReply();break;
 case 'talkHint':{
  const h=$('hintLine');r.assist=true;
  if(h.hidden){h.textContent=c.w[0]+'…　'+c.z;h.hidden=false;el.textContent='显示目标词'}
  else{h.textContent=c.w+' · '+(r.pair.chunk||c.z);el.disabled=true}break}
 case 'compareTalk':case 'talkLost':compareReply(a==='talkLost');break;
 case 'talkModel':speak(q.answer);break;
 case 'againTalk':r.assist=true;renderTurn();break;
 case 'nextTalk':r.turn=1;renderTurn();break;
 case 'rateTalk':finishTalk(+k);break;
 }
});
window.addEventListener('pagehide',stopAudio);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&recorder?.state==='recording')recorder.stop()});

