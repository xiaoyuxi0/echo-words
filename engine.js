'use strict';
const labels=['听音辨义','看词回忆','情境运用'], modeIcons=['phones','book','chat'];
const samples=[
['postpone','v. 推迟，延期','Could we postpone our meeting until Friday?','我们能把会议推迟到周五吗？','postpone a meeting','pəʊstˈpəʊn'],
['available','adj. 有空的，可用的','Are you available for a quick call this afternoon?','你今天下午有空接个简短的电话吗？','be available for','əˈveɪləbl'],
['receipt','n. 收据，小票','Can I get a receipt for this, please?','能给我开张小票吗？','get a receipt','rɪˈsiːt'],
['commute','n. 上下班路程；v. 通勤','My daily commute takes about forty minutes.','我每天上班路上大约要花四十分钟。','daily commute','kəˈmjuːt'],
['afford','v. 负担得起','I can’t afford to rent this apartment on my own.','我一个人租不起这套公寓。','afford to do something','əˈfɔːrd'],
['recommend','v. 推荐，建议','Can you recommend a quiet café nearby?','你能推荐一家附近安静的咖啡馆吗？','recommend a place','ˌrekəˈmend'],
['hesitate','v. 犹豫，迟疑','Please don’t hesitate to ask for help.','需要帮助时请尽管开口。','hesitate to ask','ˈhezɪteɪt'],
['convenient','adj. 方便的，便利的','Would Saturday morning be convenient for you?','你周六上午方便吗？','be convenient for','kənˈviːniənt'],
['refund','n. 退款；v. 退还','I’d like a refund for this broken charger.','这个充电器坏了，我想退款。','ask for a refund','ˈriːfʌnd'],
['deadline','n. 截止时间','Is there any way to extend the deadline?','有没有办法延长截止时间？','extend the deadline','ˈdedlaɪn'],
['appointment','n. 预约，约会','I need to make a dentist’s appointment.','我得预约看牙医。','make an appointment','əˈpɔɪntmənt'],
['remind','v. 提醒，使想起','Could you remind me to buy milk tonight?','你能提醒我今晚买牛奶吗？','remind someone to do something','rɪˈmaɪnd']
];
const day=()=>{const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/86400000};
function make(w,z,ex,cn,n,d,extras={}){
 return {w,z,ex,cn,seed:n%3,added:d,last:0,skill:[0,1,2].map(i=>({due:d+(i+3-n%3)%3,iv:0,n:0,bad:0,ok:0})),...extras};
}
function fresh(d=day()){return {v:1,demo:true,limit:30,pace:0.9,accent:'en-US',logs:{},cards:samples.map(([w,z,e,c,h,p],i)=>make(w,z,e,c,i,d,{h,p}))}}
function count(state,d){return state.logs[d]?.reduce((t,s)=>t+s.reduce((a,b)=>a+b,0),0)||0}
function stable(c){return c.skill.every(s=>s.iv>=7 && s.ok>=2)}
function plan(state,d){
 const active=[],waiting=[],done=count(state,d),room=Math.max(0,state.limit-done);
 state.cards.forEach((c,id)=>{
 if(c.last>=d||!c.z||c.paused)return;
 let pick=-1,priority=-Infinity;
 c.skill.forEach((s,i)=>{
 if(s.due>d)return;
 const p=d-s.due+(s.n&&s.ok===0?2:0)+(s.iv===1?0.5:0)+(3-((i+3-c.seed)%3))*.01;
 if(p>priority){pick=i;priority=p}
 });
 if(pick<0)return;
 const task={c,id,m:pick,priority};
 (c.last?active:waiting).push(task);
 });
 active.sort((a,b)=>b.priority-a.priority||a.c.last-b.c.last||a.id-b.id);
 // Reserve new slots against the daily limit, even after a pause or a mode switch.
 const began=state.cards.reduce((n,c)=>n+Number(c.last===d&&c.skill[0].n+c.skill[1].n+c.skill[2].n===1),0);
 const reserved=Math.min(room,waiting.length,Math.max(0,Math.floor(state.limit/6)-began));
 const take=Math.min(active.length,room-reserved);
 const tasks=active.slice(0,take).concat(waiting.slice(0,room-take));
 return {tasks,done,queued:active.length+waiting.length-tasks.length,newCount:waiting.length,late:active.length-take};
}
function next(s,r){
 if(!r)return 1;
 if(r===1)return Math.max(1,Math.min(5,Math.round(s.iv*.65)));
 return Math.min(180,Math.max(3,Math.round(s.iv*2.2)));
}
function mark(state,{c,m},r,d){
 const s=c.skill[m];
 s.iv=next(s,r);s.due=d+s.iv;s.n++;s.bad+=+!r;s.ok=r===2?s.ok+1:0;
 c.last=d;
 const a=state.logs[d]??=[[0,0,0],[0,0,0],[0,0,0]]; a[m][r]++;
}
function week(state,d){
 let s={limit:state.limit,logs:JSON.parse(JSON.stringify(state.logs)),cards:state.cards.map(c=>({...c,skill:c.skill.map(l=>({...l}))}))};
 return Array.from({length:7},(_,i)=>{
 const p=plan(s,d+i),nums=labels.map((_,m)=>p.tasks.filter(t=>t.m===m).length);
 for(const t of p.tasks)mark(s,t,2,d+i);
 return {...p,nums,date:d+i};
 });
}
function parseRows(raw,existing,dict){
 const known=new Set(existing.map(c=>c.w.toLowerCase().replace(/’/g,"'"))),rows=[];let dup=0,invalid=0;
 function push(parts){
 let [w,z='',ex='',cn='']=parts.map(x=>x.trim());
 w=w.replace(/[‘’]/g,"'").replace(/^[\d.\-、)）\s]+/,'').replace(/\s+/g,' ').toLowerCase();
 if(!w||/^(word|english|单词|英文|单词拼写)$/i.test(w)&&/中文|释义|词义|含义|meaning|definition|translation/i.test(z))return;
 if(!/^[a-z][a-z'’ .-]{0,79}$/i.test(w)){invalid++;return}
 if(known.has(w)){dup++;return}

 const src=samples.find(x=>x[0]===w),entry=Object.hasOwn(dict,w)?dict[w]:null;
 const gloss=z||src?.[1]||entry?.[0]||'';
 if(gloss.length>400||ex.length>600||cn.length>600){invalid++;return}
 known.add(w);rows.push({w,z:gloss,ex,cn,matched:!!(ex||src||entry?.[2]?.length)});
 }
 for(let l of raw.replace(/^\uFEFF/,'').split(/\r?\n/)){
 l=l.trim();if(!l)continue;
 if(/^(?:(?:序号|no\.?|#)[\t,，])?(?:英文|单词|word|english)[\t,，](?:中文|释义|词义|含义|meaning|definition|translation)/i.test(l))continue;
 l=l.replace(/^\d+[.)、）]\s*(?=[a-z])/i,'');
 if(/^[a-z'’-]+(?:[;；、]\s*[a-z'’-]+)+$/i.test(l)){l.split(/[;；、]/).forEach(w=>push([w]));continue}
 if(l.includes('\t')){const fields=l.split('\t');if(/^\d+$/.test(fields[0]))fields.shift();push(fields);continue}
 if(l.includes(',')||l.includes('，')){
 let cols=[],part='',quote=false;
 const ascii=l.includes(',');
 for(let j=0;j<l.length;j++){
 const x=l[j];
 if(x==='"'){if(quote&&l[j+1]==='"'){part+='"';j++}else quote=!quote}
 else if(!quote&&x===(ascii?',':'，')){cols.push(part);part=''}else part+=x;
 }if(quote){invalid++;continue}cols.push(part);
 if(/^\d+$/.test(cols[0]))cols.shift();
 if(cols.length===1){push(cols);continue}
 if(cols.every(k=>/^[a-zA-Z'’-]{1,80}$/.test(k.trim()))&&!/^word$/i.test(cols[0].trim()))cols.forEach(k=>push([k]));
 else if(/[\u4e00-\u9fff]/.test(cols[0])){const m=l.match(/^([a-zA-Z '’.-]+?)\s*[:：]?\s*([\u4e00-\u9fff].*)$/);if(m)push(m.slice(1));else invalid++}
 else if(cols.length>2&&/[\u4e00-\u9fff]/.test(cols[2])&&!/[a-zA-Z]/.test(cols[2]))push([cols[0],cols.slice(1).join('，')]);else push(cols);
 }else{
 const m=l.match(/^([a-zA-Z '’.-]+?)\s*(?:[:：=]| +[-—] +|\s*(?=[\u4e00-\u9fff]))\s*(.+)$/);
 if(m)push(m.slice(1));else push([l]);
 }
 }
 return {rows,dup,invalid};
}

