'use strict';
let movie=null,filmList=[],filmDemo=false;
const stampFilm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function filmCard(p){
 const cards=p.tasks.map(t=>t.c).concat(db.cards.filter(c=>c.last===now&&!c.paused&&c.z));
 filmList=EchoWriter.join(EchoWriter.write(cards));filmDemo=!filmList.length;
 if(filmDemo)filmList=EchoWriter.write(EchoWriter.sample);
 const first=filmList[0],count=new Set(filmList.flatMap(f=>f.targets.map(t=>t.w))).size;
 const note=filmDemo?(cards.length?'今天的词义还没有匹配的分镜，先看样片。':'暂无今日词，先看样片。'):'今日 '+cards.length+' 词中有 '+count+' 词入戏'+(first.cues?' · 连播':'');
 return '<button type="button" class="glass filmcard" data-act="film:0"><canvas width="640" height="360" id="filmCover" aria-hidden="true"></canvas><span class="filmCopy"><small>今日动画  /  '+(filmDemo?'样片':stampFilm(first.duration))+'</small><b>'+first.title+'</b><span>'+note+'</span></span><span class="watch">'+ic('play',18)+'<span>播放</span></span></button>';
}
function filmPoster(){
 const c=$('filmCover'),f=filmList[0];if(c&&f)EchoArt.draw(c,f.poster,.56,2.24);
}
function stopFilm(){
 if(!movie)return;
 cancelAnimationFrame(movie.raf);window.speechSynthesis?.cancel();movie=null;
}
function openFilm(n=0){
 const cc=movie?.cc??0,voice=movie?.voice??!!window.speechSynthesis;
 stopFilm();stopAudio();topbar.classList.add('hidden');
 const f=filmList[n];movie={f,n,cc,voice,playing:false,idx:-1,time:0,raf:null,role:false};
 const eps=filmList.map((a,i)=>btn('film:'+i,a.cues?'完整故事':'0'+i+'　'+a.title,i===n?'active':'')).join('');
 const tags=f.targets.map(({w,i})=>btn('jumpFilm:'+i,esc(w),'fTag')).join('');
 main.innerHTML='<section class="theater">'+
 space(btn('go:0','‹　今日','plain')+'<b>'+f.title+'</b><small>'+(filmDemo?'样片':f.cues?'连播':filmList.length===1?'单集':n+' / '+(filmList.length-1))+'</small>','between filmhead')+
 '<div class="projector"><button class="movieStage" data-act="playFilm" aria-label="播放或暂停"><canvas id="filmStage" width="960" height="540"></canvas></button><div id="filmText"></div>'+
 '<div class="filmBar"><input id="scrubFilm" type="range" aria-label="动画进度" min="0" max="'+f.duration+'" step="0.01" value="0">'+
 '<div class="filmTools">'+btn('prevFilm','↶','ft','重听上一句')+'<button class="ft" id="moviePlay" data-act="playFilm">暂停</button>'+btn('nextFilm','↷','ft','下一句')+
 '<small id="filmClock"></small><button id="filmVoice" data-act="voiceFilm"></button><button id="filmCC" data-act="ccFilm"></button></div></div></div>'+
 '<div class="roll" '+(filmList.length===1?'hidden':'')+'>'+eps+'</div>'+
 space('<div class="between"><h2>轮到你说</h2>'+btn('roleFilm','看动作，接台词','btn')+'</div><p id="filmPrompt" class="small">任选一个词，回到它出现的那一刻。</p><div class="fTags">'+tags+'</div><div id="fPractice"></div><small>看动画不计入复习进度。'+(filmDemo?'本集使用示例词。':'没入戏的词仍保留在原计划里。')+'</small>','filmPractice glass')+'</section>';
 $('scrubFilm').oninput=e=>seekFilm(+e.target.value,false);
 $('scrubFilm').onchange=e=>seekFilm(+e.target.value,true);
 window.scrollTo(0,0);seekFilm(0,true);
}
function filmCaption(){
 const m=movie,s=m.f.shots[m.idx];
 const en=esc(s.en).replace(/[a-z]+/gi,w=>s.words.includes(w.toLowerCase())?'<em>'+w+'</em>':w);
 $('filmText').innerHTML=m.role?'<small>看画面，用英语接住这一句。</small>':m.cc===2?'':'<b lang="en">'+en+'</b>'+(m.cc===0?'<small>'+esc(s.cn)+'</small>':'');
 $('filmText').hidden=!m.role&&m.cc===2;
 $('filmVoice').textContent=m.voice?'有声':'静音';$('filmCC').textContent=['双语','英文','无字幕'][m.cc];
 $('moviePlay').textContent=m.playing?'暂停':m.time>=m.f.duration?'重播':'播放';
 $('filmPrompt').textContent=m.role?(m.question||m.f.question):'任选一个词，回到它出现的那一刻。';
 $('fPractice').innerHTML=m.role?btn('answerFilm','听原句','primary'):!filmDemo&&s.words.length?s.words.map(w=>btn('practiceFilm:'+db.cards.findIndex(c=>c.w.toLowerCase()===w),'换个场景练 '+esc(w),'textbtn')).join(''):'';
 document.querySelectorAll('.fTag').forEach((el,j)=>el.classList.toggle('live',!m.role&&s.words.includes(m.f.targets[j].w)));
 document.querySelector('.fTags').hidden=m.role;
}
function filmFrame(){
 const m=movie,s=m.f.shots[m.idx],pos=(m.time-s.start)/s.length;
 EchoArt.draw($('filmStage'),s.id,pos,m.time,!m.role&&pos>.035&&pos<.76);
 $('filmClock').textContent=stampFilm(m.time)+' / '+stampFilm(m.f.duration);
 $('scrubFilm').value=m.time;
}
function filmSpeak(){
 if(!movie.voice||movie.role||!window.speechSynthesis)return;
 const m=movie;
 speak(m.f.shots[m.idx].en);
 // A slow system voice can take longer than the planned shot.
 m.speaking=talking;
 const spoken=talking;if(spoken)spoken.onend=()=>{if(m.speaking===spoken)m.speaking=null};
}
function seekFilm(sec,play=true,role=false){
 const m=movie;cancelAnimationFrame(m.raf);window.speechSynthesis?.cancel();
 m.time=Math.max(0,Math.min(sec,m.f.duration));m.idx=0;
 while(m.idx+1<m.f.shots.length&&m.f.shots[m.idx+1].start<=m.time)m.idx++;
 m.hold=0;m.role=role;m.playing=play;m.tick=performance.now();m.last=0;
 filmCaption();filmFrame();
 if(play){filmSpeak();m.raf=requestAnimationFrame(stepFilm)}
}
function pauseFilm(){
 if(!movie)return;
 movie.playing=false;cancelAnimationFrame(movie.raf);window.speechSynthesis?.cancel();filmCaption();
}
function stepFilm(nowMs){
 const m=movie;if(!m?.playing)return;
 if(nowMs-m.last>=32){
  m.time+=Math.max(0,Math.min(.2,(nowMs-m.tick)/1000));m.tick=m.last=nowMs;
  const s=m.f.shots[m.idx],end=s.start+s.length;
  if(m.time>=end){
   m.time=end;
   if(!m.role&&m.voice&&m.speaking&&window.speechSynthesis?.speaking){
    m.hold=m.hold||nowMs;
    if(nowMs-m.hold<2500){filmFrame();m.raf=requestAnimationFrame(stepFilm);return}
   }
   m.hold=0;
   if(m.role||m.idx===m.f.shots.length-1){filmFrame();pauseFilm();return}
   m.idx++;filmSpeak();filmCaption();
  }
  filmFrame();
 }
 m.raf=requestAnimationFrame(stepFilm);
}
document.addEventListener('click',e=>{
 const [act,x]=(e.target.closest('[data-act]')?.dataset.act||'').split(':');
 if(act==='film')return openFilm(+x);
 const m=movie;if(!m)return;
 const ss=m.f.shots,cur=ss[m.idx];
 switch(act){
 case 'playFilm':
  if(m.playing)pauseFilm();
  else if(m.role)seekFilm(cur.start,true,true);
  else seekFilm(m.time>=m.f.duration?0:m.voice?cur.start:m.time);break;
 case 'voiceFilm':m.voice=!m.voice;window.speechSynthesis?.cancel();if(m.voice&&m.playing)filmSpeak();filmCaption();break;
 case 'ccFilm':m.cc=(m.cc+1)%3;filmCaption();break;
 case 'jumpFilm':seekFilm(ss[+x].start);break;
 case 'prevFilm':seekFilm(ss[Math.max(0,m.idx-1)].start);break;
 case 'nextFilm':seekFilm(ss[Math.min(ss.length-1,m.idx+1)].start);break;
 case 'roleFilm':{
  const cue=m.f.cues?.filter(c=>c.i<=m.idx).pop()||m.f.cues?.[0];
  m.question=cue?.q||m.f.question;
  seekFilm(ss[cue?.i??m.f.cueIndex].start,true,true);break
 }
 case 'answerFilm':m.cc=0;m.voice=!!window.speechSynthesis;seekFilm(cur.start);break;
 case 'practiceFilm':stopFilm();launchTalk(1,+x);break;
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&movie)pauseFilm()});
window.addEventListener('pagehide',pauseFilm);
document.addEventListener('keydown',e=>{
 if(!movie)return;
 if(e.key==='Escape')go(0);
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('moviePlay').click()}
});
