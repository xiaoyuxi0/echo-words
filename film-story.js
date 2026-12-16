'use strict';
// Words are eligible only when a gloss supports the sense enacted in the shot.
const EchoWriter=(()=>{
 const senses={
 schedule:'日程|时间表|行程|安排',reschedule:'重新安排|改期|另订|重订|改动时间',confirm:'确认|确定|证实',station:'车站|站台|火车站',wallet:'钱包|钱夹|皮夹',reluctant:'不愿|勉强|迟疑|犹豫',relieved:'如释重负|松了一口气|放心|宽慰',worried:'担心|发愁|忧虑|担忧',grateful:'感激|感谢',proud:'自豪|骄傲|得意',teamwork:'协同作业|协力|团队合作|协作|合作|配合',budget:'预算',cash:'现金|现款',compare:'比较|对比',prefer:'更喜欢|较喜欢|宁可|偏爱',affordable:'买得起|负担得起|实惠|价格合理',replace:'更换|替换|换掉|代替|取代',discount:'折扣|打折|减价',negotiate:'协商|谈判|商议|洽谈',purchase:'买|购',cost:'价格|价钱|费用|花费|付出',lonely:'孤独|寂寞|孤单',scared:'害怕|惊恐|受惊',friend:'朋友|友人',friendship:'友谊|友情',adopt:'收养|领养',sunshine:'阳光|日光',progress:'进展|进步|发展',wilt:'枯萎|萎蔫|凋谢',recover:'恢复|复原|康复',dry:'干的|干燥|干旱|干涸',gift:'礼物|赠品|礼品',day:'天|日子|白天',week:'周|星期|礼拜',care:'照顾|照料|关心|护理',habit:'习惯',disappear:'消失|不见',arrive:'到达|抵达',available:'有空|空闲|闲暇|可赴约',appointment:'预约|约会|约见',dentist:'牙医|牙科',postpone:'推迟|延期|延后|往后推',friday:'星期五|周五|礼拜五',free:'空闲|有空|闲暇',remind:'提醒|使想起',leave:'离开|出发|动身',alarm:'闹钟|闹铃',delay:'晚点|延误|延迟|耽搁|推迟',wait:'等候|等待',commute:'通勤|上下班',train:'火车|列车|电车',convenient:'便利|方便',cinema:'电影院|影院',movie:'电影|影片',wind:'风力|刮风|气流|^风$|[.，、；; ]风[，、；;。 ]|[.，、；; ]风$',ticket:'票|入场券',blow:'吹|刮',away:'远离|离去|离开|向远处',lose:'丢|失去|遗失',hesitate:'犹豫|迟疑|踌躇',chase:'追逐|追赶|追捕|追着',run:'奔跑|跑步|跑动|^跑$|[.，、；; ]跑[，、；;。 ]|[.，、；; ]跑$',fast:'快速|迅速|飞快|快的|快地',shortcut:'捷径|近路|抄近',jump:'跳|跃',catch:'抓住|接住|捉住|接到|抓到|捕捉',save:'挽救|救下|保住|拯救',deadline:'截止|最后期限|限期',hurry:'赶紧|匆忙|急忙|快点',relief:'宽慰|如释重负|安心|松了口气',time:'时间|时刻',together:'一起|一同',
 camera:'照相机|相机|摄影机',buy:'购买|买',pay:'支付|付款|付钱',receipt:'收据|小票|收条|购物凭证',keep:'保留|保管|保存',lens:'镜头|镜片|透镜',broken:'坏|破碎|破损',crack:'裂纹|裂痕|裂缝|裂口',return:'归还|退回|退还|退货|返品',refund:'退款|退还|退钱|偿还|退费',money:'钱|货币|金钱',price:'价格|价钱|售价',afford:'买得起|负担得起|付得起|承担得起|支付得起|有能力支付',expensive:'昂贵|价高|贵的',recommend:'推荐|建议|推介',choose:'选择|挑选|选中',cheap:'便宜|廉价',photo:'照片|相片',picture:'照片|相片|图片|图像',smile:'微笑|笑容',instead:'代替|取而代之|改为|转而|替代',
 rain:'雨',wet:'湿|淋',cold:'寒冷|冷的|冰冷|^冷$',shiver:'颤抖|打颤|哆嗦|发抖',cat:'小猫|猫咪|家猫|^猫$|[.，、；; ]猫[，、；;。 ]|[.，、；; ]猫$',kitten:'小猫|幼猫',alone:'独自|单独|孤独',help:'帮助|帮忙|援助',umbrella:'伞',share:'分享|共用|共享|合用',open:'撑开|打开|张开',protect:'保护|防护|庇护',shelter:'避雨|躲雨|遮蔽|庇护|遮挡|掩蔽',cafe:'咖啡|小餐馆',coffee:'咖啡',hot:'热的|烫|^热$',warm:'温暖|暖和|暖的',sun:'太阳|阳光|日光',safe:'安全|平安',
 plant:'种植|栽种|栽培|种下',seed:'种子|籽',pot:'花盆|盆栽|^盆$|[. ]盆[，、；;。 ]',soil:'土壤|泥土',water:'浇|水',grow:'生长|长大|成长|长高',leaf:'叶',bloom:'开花|绽放|盛开',flower:'花朵|鲜花|^花$|[.，、；; ]花[，、；;。 ]|[.，、；; ]花$',sunflower:'向日葵|葵花',patient:'耐心|耐性',finally:'终于|最终|最后'
 };
 const sample='ticket hesitate chase catch deadline'.split(' ').map(w=>({w,z:({ticket:'票',hesitate:'犹豫',chase:'追赶',catch:'接住',deadline:'截止'})[w]}));
 function write(cards){
  const cast=new Map(),films=[];
  for(const c of cards){
   const w=c.w.trim().toLowerCase();
   if(Object.hasOwn(senses,w)&&new RegExp(senses[w]).test(c.z.trim()))cast.set(w,c);
  }
  const has=str=>str.split(' ').some(w=>cast.has(w));
  let shots=[],seen=new Map(),duration=0;
  function cut(id,en,cn,sec=0){
   const words=[...new Set(en.toLowerCase().match(/[a-z]+/g)||[])].filter(w=>cast.has(w)&&!(w==='time'&&id!=='cinema')&&!(w==='wait'&&id!=='delay'||w==='day'&&id!=='week'||w==='friend'&&id!=='befriend'||w==='buy'&&id==='lost'||w==='jump'&&id==='pause'));
   for(const w of words)if(!seen.has(w))seen.set(w,shots.length);
   const length=sec||Math.max(2.5,1.22+en.split(' ').length*.423);
   shots.push({id,en,cn,words,length,start:duration});duration+=length;
  }
  function finish(title,poster,cue,question){
   if(seen.size){
    const cueShot=shots.find(s=>s.id===cue&&s.words.length)||shots.find(s=>s.words.length);
    const cueIndex=shots.indexOf(cueShot);
    if(cueShot.id!==cue){cue=cueShot.id;question='试着替角色说出此刻的想法。需要提示时，点「听原句」。'}
    films.push({title,poster,cue,cueIndex,question,shots,duration,targets:[...seen].map(([w,i])=>({w,i}))});
   }
   shots=[];seen=new Map();duration=0;
  }
  if(has('lonely scared friend friendship adopt sunshine rain wet cold shiver cat kitten alone help umbrella share open protect shelter cafe coffee hot warm sun safe')){
   cut('rain','Oh, here comes the rain!','哎呀，下雨了！');
   if(has('cat')&&has('kitten'))cut('meet','I hear a cat!','我听到猫叫了！');
   if(has('alone kitten cat'))cut('meet',has('cat')&&!has('kitten')?'Is that cat all alone?':'Is that kitten all alone?','那只小猫怎么孤零零的？');
   if(has('lonely scared'))cut('wet','You look so lonely. Are you scared?','你看起来好孤单呀。是不是害怕了？');
   cut('cold','You’re soaking wet! Are you cold?','你浑身湿透了！冷不冷？');
   if(has('shiver'))cut('wet','Look at you shiver!','瞧你，抖成这样！');
   if(has('help'))cut('dash','Hang on! I’ll help you!','等等！我来帮你！');
   cut('open',has('open')?'Let me open my umbrella.':'Here, we can share my umbrella.','来，'+(has('open')?'我把伞撑开。':'咱们一起打伞。'));
   if(has('protect'))cut('shelter','This should protect you from the rain.','这下就淋不到你了。');
   if(has('open')&&has('share'))cut('shelter','There’s room to share!','咱俩一起，正好！');
   if(has('cafe shelter coffee hot warm')) {
    cut('shelter','Let’s take shelter in that cafe.','我们去那家咖啡馆躲雨吧。');
    if(has('coffee hot'))cut('drink','One hot coffee for me, please.','请给我一杯热咖啡。');
    cut('warm','There. Nice and warm now?','这下暖和了吧？');
   }
   cut('sun','The sun’s out! You’re safe now.','太阳出来啦！你安全了。');
   if(has('sunshine'))cut('thanks','Back in the sunshine!','又晒到太阳啦！');
   if(has('friend adopt friendship')){cut('befriend','Can I adopt you, little friend?','小家伙，跟我回家好不好？');if(has('friendship'))cut('thanks','The start of a beautiful friendship!','真好，我们成了新朋友！')}
   finish('同一把红伞','shelter','open','有人没带伞，你会怎么邀请对方一起走？');
  }
  if(has('schedule reschedule confirm station wallet reluctant relieved worried grateful proud teamwork disappear available appointment dentist postpone friday free remind leave alarm delay wait commute train convenient cinema movie wind ticket blow away lose hesitate chase run fast shortcut jump catch save deadline hurry relief time together arrive')){
   cut('arrive','Mugi, let’s see a movie together!','麦穗，一起去看电影吧！');
   if(has('available appointment dentist postpone friday free schedule reschedule confirm')){
    if(has('schedule'))cut('booking','Let me check my schedule.','我看看日程。');
    cut('booking','Oh! My dentist’s appointment is at four.','糟了，我约了四点看牙。');
    if(has('reschedule')&&!has('postpone'))cut('postpone','Could we reschedule for Friday?','能改到周五吗？',3.95);
    else cut('postpone','Could we postpone it until Friday?','能改到周五吗？',3.95);
    if(has('confirm')||has('reschedule')&&has('postpone'))cut('confirm',has('reschedule')?'Just to confirm, we can reschedule?':'Can you confirm Friday at four?',has('reschedule')?'再确认一下，可以改时间对吧？':'请确认是周五四点，好吗？');
    cut('free',has('free')?'I’m free now! Are you available too?':'Great! I’m available after all.',has('free')?'我有空了！你也有空吗？':'太好了！这下我有空了。');
   }
   if(has('remind leave alarm'))cut('alarm','That’s my alarm to remind me to leave!','提醒我出门的闹钟响了！');
   if(has('train commute convenient delay wait cinema station')){
    if(has('commute'))cut('route','I take this line on my daily commute.','我每天上下班都坐这条线。');
    if(has('delay wait'))cut('delay','A delay? We have to wait twelve minutes!','晚点了？还得等十二分钟！');
    cut('train',has('station')?'Our train is pulling into the station!':'Here comes our train!',has('station')?'我们的车进站了！':'我们的车来了！');
    cut('ride','Next stop, Seaside Park.','下一站，海滨公园。',2.8);
    if(has('convenient cinema'))cut('stop','How convenient! The cinema’s right here.','真方便！下车就是电影院。');
   }
   cut('gust','Hey! My ticket!','哎！我的票！',2.42);
   if(has('wind blow away lose'))cut('fly',has('lose')?'I can’t lose it!':'Don’t let the wind blow it away!',has('lose')?'可千万不能弄丢啊！':'别让风把它吹走了！');
   if(has('lose')&&has('wind blow away'))cut('fly','The wind will blow it away!','风要把它吹走啦！');
   if(has('disappear'))cut('vanish','Don’t let it disappear!','别让它飞没影了！');
   if(has('wallet'))cut('lost','My wallet’s empty! I can’t buy another!','钱包空了！再买一张可没钱了！');
   if(has('reluctant worried'))cut('pause','I’m worried. Mugi looks reluctant to jump.','糟了，麦穗好像不太敢跳。');
   if(has('hesitate')){cut('pause','Should I go after it?','要不要追过去？',2.65);cut('resolve','No time to hesitate!','没时间犹豫了！',2.1)}
   cut('sprint',has('fast')?'Run as fast as you can!':'Run, Mugi! Chase it!',has('fast')?'快，使劲跑！':'麦穗，快跑！追上它！',2.66);
   if(has('fast')&&has('chase'))cut('follow','Chase it, Mugi!','麦穗，追上它！',1.96);
   if(has('shortcut'))cut('shortcut','Take the shortcut!','抄近路！',2.25);
   cut('leap','Jump! Catch it!','跳起来！接住！',2.26);
   cut('caught',has('save')?'You really did save the day!':'What a relief! You got it!',has('save')?'你可真是救星！':'好险！接住了！',3.1);
   if(has('relief')&&has('save'))cut('thanks','What a relief!','总算松了口气！');
   if(has('relieved'))cut('thanks','I’m so relieved!','总算能松口气了！');
   if(has('proud')&&has('grateful'))cut('caught','I’m proud of you!','我为你骄傲！');
   if(has('proud grateful'))cut('thanks',has('grateful')?'I’m so grateful, Mugi!':'I’m proud of you, Mugi!',has('grateful')?'太感谢你啦，麦穗！':'麦穗，我为你骄傲！');
   if(has('teamwork'))cut('befriend','Now that’s teamwork!','咱们配合得真好！');
   if(has('deadline hurry'))cut('late','Hurry! Five is the deadline for entry.','快！五点就停止入场了。');
   cut('cinema',has('arrive')?'We always arrive just in time!':'Just in time for the movie!',has('arrive')?'我们每次都刚好赶上！':'刚好赶上开场！',3.7);
   finish('被风偷走的电影票','sprint','leap','票就在眼前，你会怎么喊麦穗接住它？');
  }
  if(has('budget cash compare prefer affordable replace discount negotiate purchase cost camera buy pay receipt keep lens broken crack return refund money price afford expensive recommend choose cheap photo picture smile instead')){
   cut('counter','Mugi, let’s buy a camera!','麦穗，我们买台相机吧！');
   if(has('cash purchase replace pay receipt keep lens broken crack return refund money')){
    cut('pay','I’ll pay the forty dollars in cash.','这四十美元我付现金。');
    if(has('receipt keep refund return purchase'))cut('slip',has('purchase')?'I’ll keep this receipt as proof of purchase.':'Thanks. I’ll keep the receipt.',has('purchase')?'小票我留着，作购买凭证。':'谢谢，小票我收好。');
    cut('crack','A crack in the lens? It’s broken!','镜头上有道裂纹？这台坏了！');
    if(has('replace')&&!has('refund return money budget compare prefer affordable discount negotiate cost price afford expensive recommend choose cheap instead'))cut('exchange','Could you replace it, please?','能麻烦你换一台吗？',3.9);
    else cut('refund','Can I return this for a refund?','我能退货退款吗？',3.9);
    if(has('money'))cut('cash','I got my money back!','钱退回来了！');
   }
   const exchangeOnly=has('replace')&&!has('refund return money budget compare prefer affordable discount negotiate cost price afford expensive recommend choose cheap instead');
   if(!exchangeOnly){
   if(has('budget compare cost'))cut('compare','My budget is forty. Let’s compare the total cost.','预算四十，先比比总价吧。');
   if(has('discount negotiate'))cut('haggle','Can we negotiate a discount?','能商量一下，打个折吗？');
   cut('price',has('price')?'At that price? I can’t afford it!':'Eighty dollars? I can’t afford that one!',has('price')?'这个价？我买不起啊！':'八十美元？这台我买不起！');
   if(has('expensive'))cut('cost','That’s too expensive.','太贵了。');
   if(has('recommend'))cut('choice','Which one would you recommend?','你会推荐哪一台呢？');
   if(has('replace'))cut('choice','I’ll replace the broken one with this.','就用这台替换坏的那台吧。');
   if(has('prefer affordable'))cut('choice','I prefer this one. It’s more affordable.','我更喜欢这台，价钱更合适。');
   cut('new',has('cheap')?'Let’s choose the cheap one instead.':'I’ll choose the thirty-dollar one instead.',has('cheap')?'咱们换那台便宜的吧。':'我还是选三十美元那台吧。');
   }
   if(has('photo')&&has('picture'))cut('counter','Ready for your photo?','准备好拍照了吗？');
   cut('snap',has('picture')?'Smile for the picture, Mugi!':'Smile for your first photo, Mugi!','麦穗，拍照啦，笑一个！',3.8);
   finish('麦穗的第一张照片','counter','refund','新相机坏了，你会怎么向店员提出退款？');
  }
  if(has('progress wilt recover dry gift day week care habit plant seed pot soil water grow leaf bloom flower sunflower patient finally')){
   cut('seed','Let’s plant this seed in the pot.','把这颗种子种在花盆里吧。');
   if(has('dry wilt recover'))cut('wilt','The soil is dry. It’s starting to wilt!','土都干了，小苗要蔫了！');
   const thirsty=has('dry wilt recover');
   cut(thirsty?'rescue':'water','A little water for the soil.','给土浇点水。');
   if(has('habit day week care'))cut('week','A new habit! A little care every day this week.','养成新习惯！这周每天都照料一下。');
   if(has('patient'))cut('waitseed','Be patient, Mugi. It takes time.','麦穗，耐心点，要等一阵子呢。');
   if(thirsty)cut('recover','Will it recover?','它能缓过来吗？');
   cut(thirsty?'taller':'grow','Look at that little leaf grow!','看那片小叶子长起来啦！',3.8);
   if(has('progress'))cut('progress','Look at the progress we’ve made!','快看，已经长这么高了！');
   cut('bloom','Our flower is finally starting to bloom!','我们的花终于要开啦！',4.1);
   cut('flower','A sunflower, just for you!','送你一朵向日葵！');if(has('gift'))cut('gift','A gift for my best friend!','送给我最好的朋友！');
   finish('窗台上的太阳','flower','bloom','花苞刚刚绽开，你会怎样叫朋友来看？');
  }
  return films.sort((a,b)=>b.targets.length-a.targets.length);
 }
 // Stitched reels share a cause across chapters. Each line retains its own local seek point.
 function join(parts){
  if(parts.length<2)return parts;
  const order=['shelter','flower','counter','sprint'];
  const chapters=[...parts].sort((a,b)=>order.indexOf(a.poster)-order.indexOf(b.poster));
  const has=key=>chapters.some(f=>f.poster===key);
  const shots=[],targets=[],cues=[];
  let duration=0;
  function append(s){shots.push({...s,start:duration});duration+=s.length}
  const bridge=(id,en,cn,length=4)=>append({id,en,cn,length,words:[]});
  chapters.forEach((f,n)=>{
   if(n&&f.poster==='flower')bridge('befriend','Mugi, let’s grow something together.','麦穗，咱们一起种点什么吧。');
   if(n&&f.poster==='counter')bridge('thanks','I wish I had a photo of this moment!','真想把这一刻拍下来！');
   if(n&&f.poster==='sprint'){
    if(has('counter'))bridge('invite','They picked your photo for the big screen!','你的照片入选了，要上大银幕啦！',4.6);
    else bridge('invite','A pass for tonight’s cat film festival!','这是今晚猫咪电影节的通行票！',4.2);
   }
   const offset=shots.length;
   for(const a of f.targets)if(!targets.some(x=>x.w===a.w))targets.push({w:a.w,i:offset+a.i});
   cues.push({i:offset+f.cueIndex,q:f.question});
   f.shots.forEach(append);
  });
  if(has('sprint')&&has('counter'))bridge('screen','Look, Mugi! That’s you!','快看，麦穗！是你呀！',4.4);
  else if(has('flower')&&!has('sprint')&&!has('counter'))bridge('befriend','You like it too?','你也喜欢吗？',3);
  const title=has('sprint')&&has('counter')?'麦穗的银幕首秀':has('sprint')?'麦穗的电影之夜':has('counter')?'想把今天拍下来':'送给新朋友的花';
  return [{title,poster:has('sprint')?'sprint':chapters[0].poster,shots,targets,cues,duration},...chapters];
 }
 return {write,join,sample,senses};
})();
