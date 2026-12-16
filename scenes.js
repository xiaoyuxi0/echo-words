'use strict';
// word | useful chunk | situation | other speaker | intention | example response | second situation | other speaker | intention | example response
const sceneBook=new Map(`postpone|postpone + 名词 / doing|办公室 · 临时冲突|Are we still meeting at two?|你要去接孩子，想把会议推到周五。|Could we postpone the meeting until Friday? I need to pick up my son.|周末 · 下雨了|Should I pack for our camping trip?|建议把露营推迟一周，等天气好转。|Let's postpone our camping trip for a week until the weather improves.
available|be available + 时间 / for|同事来电|When can we talk about the project?|告诉对方，下午三点后你有空。|I'm available after three this afternoon.|餐厅门口|We have a table inside. Is that okay?|你想问露台有没有空桌。|Is there a table available on the patio?
receipt|get / keep a receipt|便利店 · 结账|That's twelve dollars. Anything else?|你要回公司报销，向店员要一张小票。|Could I get a receipt, please? It's for work.|商场 · 退货|Can you show me proof of purchase?|告诉店员你有邮件里的电子收据。|I have the receipt in my email. Can I show it to you on my phone?
commute|a long commute / commute by|第一天上班|How far away do you live?|说你每天通勤大概要四十分钟。|My commute takes about forty minutes each way.|看房|Why do you want to move closer to the station?|你想坐火车上下班，省点油钱。|I'd like to commute by train and save money on gas.
afford|can't afford to do / afford + 名词|看房|Do you want to rent this place on your own?|单独租负担不起，打算找室友。|I can't afford to rent it alone. I'll need a roommate.|朋友约旅行|Should we book the expensive hotel?|你只住得起两晚，提议换一家。|I can only afford two nights there. Can we find a cheaper place?
recommend|recommend + 名词 / doing|陌生街区|What kind of food are you looking for?|想吃面，请对方推荐一家附近的店。|Could you recommend a good noodle place nearby?|朋友来访|What should I do on my first day here?|推荐傍晚沿河散步。|I'd recommend taking a walk by the river at sunset.
hesitate|hesitate to do|带新同事|What if I get stuck on my first day?|鼓励对方有疑问尽管找你。|Don't hesitate to ask me for help.|朋友聊天|Why didn't you take the offer right away?|解释说换城市这么大的事，让你有些犹豫。|A big move like that would make anyone hesitate.
convenient|be convenient for someone|预约上门|Would Tuesday morning work for you?|上午不方便，询问下午是否合适。|Would Tuesday afternoon be more convenient for you?|选住处|Why did you pick this neighborhood?|解释离地铁近，上班方便。|It's really convenient for work because the subway is nearby.
refund|get a refund for|商场 · 耳机坏了|Would you like a replacement?|拒绝换货，礼貌要求退款。|I'd prefer a refund, please. I already bought another pair.|车站 · 列车取消|The next train leaves in four hours.|赶不上安排了，询问能否全额退款。|Can I get a full refund? I'll have to take a bus.
deadline|meet / extend a deadline|团队会议|Can you send me the draft tomorrow?|资料还没齐，问能否把截止时间延至周五。|Could we extend the deadline to Friday? I'm waiting for the figures.|选课咨询|Are you thinking about applying?|想报名，问最晚什么时候提交。|Yes. What's the deadline for applications?
appointment|make / reschedule an appointment|牙科前台|How can I help you today?|想预约下周一洗牙。|I'd like to make an appointment for a cleaning next Monday.|理发店|Are you here for a walk-in haircut?|说你和 Sam 约了三点。|Actually, I have an appointment with Sam at three.
remind|remind someone to do|室友出门|Do we need anything from the store?|你晚上才去，请对方提醒你买牛奶。|Could you remind me to buy milk tonight?|准备面试|What can I do to help tomorrow?|请对方提醒你带作品集。|Please remind me to bring my portfolio.
opportunity|an opportunity to do|面试|Why did you apply for this role?|想有机会和海外客户合作。|I'd love the opportunity to work with international clients.|社团招新|Why should I join the hiking club?|告诉朋友这是个认识新朋友的好机会。|It's a great opportunity to meet new people.
negotiate|negotiate a price / with|二手市场|I'm asking two hundred for the bike.|问价格能不能商量。|Could we negotiate the price a little?|入职前|Is there anything you'd like to discuss?|希望商量入职日期。|I'd like to negotiate my start date if possible.
accommodate|accommodate + 人数 / 请求|家庭聚餐|How many people are coming?|问包间能不能坐下十二个人。|Can the private room accommodate twelve people?|工作排班|I need to leave early on Thursdays.|告诉同事你可以满足这个请求。|We can accommodate that request if you start earlier.
sustainable|a sustainable way to|超市门口|Why do you bring your own bags?|说明重复使用袋子更环保、更可持续。|I think reusing bags is more sustainable.|学习计划|Can you study four hours every night?|直说这种节奏长期坚持不了。|I don't think that pace is sustainable for me.
affordable|an affordable option|租房中介|What kind of place do you need?|要一套价格实惠、靠近地铁的公寓。|I'm looking for an affordable apartment near the subway.|午饭|Is this restaurant too expensive?|告诉同事这里有实惠的午餐套餐。|The lunch special is actually quite affordable.
abandon|abandon a plan|爬山遇雨|Do you still want to reach the top?|出于安全考虑，决定放弃原计划。|Let's abandon the plan and head back before dark.|项目受阻|Should we give up on this idea?|说现在放弃还太早。|It's too early to abandon the idea. Let's try once more.
environment|a quiet environment|选自习室|Why do you study at the library?|你需要安静的学习环境。|I need a quiet environment to concentrate.|咖啡店|Why do you always bring that cup?|告诉朋友少用一次性杯子对环境有好处。|Using fewer disposable cups is better for the environment.
efficient|a more efficient way to|同事求助|Why did you make a spreadsheet?|解释这样追踪订单更高效。|It's a more efficient way to track orders.|周末做饭|Why cook so much at once?|你觉得一次备齐一周的饭更省事。|It's more efficient to prepare meals for the week.
progress|make progress in / on|英语课|How's your listening these days?|说你在进步，已经能听懂播客的一部分了。|I'm making progress. I can follow parts of a podcast now.|装修|Is the kitchen nearly ready?|有进展，但还要一周。|We've made good progress, but we need another week.
improve|improve + 技能|语言交换|Why are you here tonight?|你想提高口语，也愿意教对方中文。|I want to improve my spoken English. I can help you with Chinese.|餐厅调查|How was the service today?|建议改善等位流程。|You could improve the way you manage the waiting list.
confirm|confirm a booking / that|酒店电话|What are you calling about?|想确认明晚的预订。|I'm calling to confirm my reservation for tomorrow night.|快递|I'll send it to the address on file.|让对方先确认门牌号。|Could you confirm the house number before you send it?
reschedule|reschedule for + 时间|视频会议|Can we talk in ten minutes?|正堵在路上，想改约下午四点。|I'm stuck in traffic. Can we reschedule for four?|医院前台|Are you still coming in today?|有急事，想改约到周一。|Something came up. Could I reschedule my visit for Monday?
flexible|be flexible about|面试|When could you start?|入职时间可以商量。|I'm flexible about the start date.|约饭|Does it have to be Friday?|告诉朋友你这周时间很灵活。|My schedule is flexible this week. Any evening works.
budget|within / over budget|买电脑|How much are you planning to spend?|你的预算上限是八百美元。|My budget is eight hundred dollars.|旅行订房|Why don't we stay by the beach?|海景房超预算了，建议住市中心。|That hotel is over our budget. Let's stay downtown.
reliable|a reliable + 人或物|挑二手车|What matters most to you in a car?|要一辆可靠的车，能每天开去上班。|I need a reliable car for my daily commute.|推荐同事|Can I trust her with the keys?|肯定地说她很可靠。|Absolutely. She's the most reliable person on our team.
reluctant|be reluctant to do|朋友聊天|Why haven't you signed the lease?|你不太愿意一次交一年的租金。|I'm reluctant to pay a whole year's rent in advance.|团队决策|Why is everyone so quiet?|大家不太愿意第一个发言。|People are reluctant to speak first.
prefer|prefer A to B|咖啡店|Would you like tea or coffee?|你更喜欢茶，想要不加糖的。|I prefer tea, without sugar please.|出行|Should we drive or take the train?|告诉朋友比起开车你更喜欢坐火车。|I prefer taking the train to driving.
borrow|borrow something from someone|教室|Did you forget your pen again?|向同桌借支笔，用完就还。|Can I borrow a pen? I'll give it back after class.|邻里|What do you need to fix the shelf?|向邻居借一把锤子。|Could I borrow your hammer for an hour?
delay|a delay / delay doing|机场|Why are you still at the gate?|告诉家人航班延误两小时。|There's a two-hour delay because of the weather.|公司|Should we send the order now?|要求等到明天再发货。|Could we delay shipping it until tomorrow?
reservation|a reservation for|餐厅门口|Do you have a table booked?|说你以林的名字订了四人桌。|I have a reservation for four under Lin.|酒店前台|What would you like to change?|你想把预订再延长一晚。|I'd like to extend my reservation by one night.
suggest|suggest doing|朋友聚会|What should we do after dinner?|建议去河边散步。|I'd suggest taking a walk by the river.|同事讨论|How can we save time?|建议改用一个共享文档。|I suggest using one shared document.
apologize|apologize for doing|迟到|We've been waiting for half an hour.|为迟到道歉并解释堵车。|I apologize for being late. I got stuck in traffic.|回邮件|Did you get my message last week?|为没有早点回复而道歉。|I apologize for not replying sooner.
purchase|make a purchase|商店售后|When did you buy this jacket?|说是上周六买的。|I made the purchase last Saturday.|售票处|Do you want to pay now?|问能否在网上购票。|Can I purchase tickets online instead?
habit|get into the habit of|晨跑|How do you get up so early?|说你养成了早睡的习惯。|I got into the habit of going to bed early.|学习|Why do you read on the train?|想把每天阅读变成习惯。|I'm trying to make reading a daily habit.
apple|an apple / apple pie|早餐|What would you like with your toast?|想要一个苹果和一杯牛奶。|I'd like an apple and a glass of milk.|甜点店|Which pie should we share?|你想尝尝苹果派。|Let's try the apple pie.
analyze|analyze the results|小组作业|What should we do with the survey data?|提议一起分析调查结果。|Let's analyze the results together.|运动训练|Why did you film the match?|想分析自己的动作。|I want to analyze my technique.
difficult|find it difficult to|问路|Did you find the office easily?|说入口有点难找。|It was a little difficult to find the entrance.|语言交换|What do you struggle with most?|你觉得听懂快语速有困难。|I find it difficult to follow fast conversations.
motivate|motivate someone to do|健身房|Why do you train with friends?|朋友能激励你坚持下去。|My friends motivate me to keep going.|团队会议|How can we get everyone involved?|说清晰的目标能激励团队。|Clear goals can motivate the whole team.
situation|in this situation|朋友求助|My train was canceled. What would you do?|说你在这种情况下会先打电话。|In this situation, I'd call the hotel first.|工作交接|Do you need help with the customer?|说自己可以处理这个情况。|Thanks, but I can handle the situation.
discover|discover a place|旅行相册|How did you find this little beach?|说是散步时偶然发现的。|I happened to discover it on a walk.|音乐分享|Why do you listen to this station?|你喜欢借此发现新音乐。|It helps me discover new music.
benefit|benefit from|学校活动|Who should take this course?|说初学者能从中受益。|Beginners would benefit from this course.|邻居聊天|Why are you asking for a new park?|解释孩子们能从中获益。|The kids in our neighborhood would benefit from it.
schedule|schedule a call|客户来电|When can we talk again?|提议安排周二通话。|Can we schedule a call for Tuesday?|出差|Why can't you stay longer?|你的日程排得很满。|I have a really tight schedule this week.
avoid|avoid doing|路上|Why are we leaving so early?|想避开高峰期堵车。|I want to avoid getting stuck in traffic.|购物|Why do you bring a list?|避免买不需要的东西。|I try to avoid buying things I don't need.
explain|explain something to someone|课堂|Does everyone understand the last step?|请求老师再解释一遍。|Could you explain the last step again?|客户服务|Why is there an extra charge?|告诉顾客你会说明费用。|Let me explain the extra charge to you.
take care of|take care of someone|邻居出差|Can you help while I'm away?|答应替对方照顾猫。|I can take care of your cat this weekend.|家庭分工|Who's going to handle dinner?|告诉家人你负责做晚饭。|I'll take care of dinner tonight.
`.trim().split('\n').map(line=>{const [word,chunk,...data]=line.split('|');return [word,{chunk,turns:[data.slice(0,4),data.slice(4)]}]}));


// Each family supplies two different speaking goals. Meanings here are sense-specific.
function family(vocabulary,chunk,turns){
 for(const item of vocabulary.split(' ')){
  const [word,zh]=item.split('=');
  if(!word||!zh||sceneBook.has(word))continue;
  const fill=x=>x.replaceAll('~',word).replaceAll('@',zh);
  sceneBook.set(word,{chunk:fill(chunk),turns:turns.map(row=>row.map(fill))});
 }
}
family('rice=米饭 bread=面包 cheese=奶酪 yogurt=酸奶 chicken=鸡肉 beef=牛肉 pork=猪肉 fish=鱼肉 fruit=水果 salad=沙拉 pasta=意面 soup=汤 chocolate=巧克力 butter=黄油 cereal=麦片 honey=蜂蜜 jam=果酱 tofu=豆腐 seafood=海鲜 pizza=披萨 cake=蛋糕 sugar=糖 salt=盐 pepper=胡椒 sauce=酱汁 garlic=大蒜 meat=肉 broccoli=西兰花 salmon=三文鱼 toast=吐司 corn=玉米 ham=火腿 cream=奶油 lettuce=生菜 spinach=菠菜 dessert=甜点 bacon=培根','some ~',[
 ['朋友家 · 吃饭','Is there anything else you’d like?','礼貌地再要一些@。','Could I have some more ~, please?'],
 ['超市 · 打电话','What are we out of at home?','告诉家人家里没有@了，问要不要买。','We’re out of ~. Should I get some?']]);
family('coffee=咖啡 tea=茶 milk=牛奶 juice=果汁 water=水 soda=汽水 lemonade=柠檬水 latte=拿铁 espresso=浓缩咖啡 cola=可乐 cocoa=可可','some ~',[
 ['餐馆点单','What would you like to drink?','你想喝@，礼貌地告诉服务员。','Could I have some ~, please?'],
 ['野餐 · 分工','What should I bring on Saturday?','请对方带@，你会准备杯子。','Could you bring some ~? I’ll bring the cups.']]);
family('wallet=钱包 phone=手机 key=钥匙 keys=钥匙串 pen=钢笔 pencil=铅笔 notebook=笔记本 charger=充电器 suitcase=行李箱 luggage=行李 ticket=票 passport=护照 camera=相机 umbrella=雨伞 glasses=眼镜 backpack=双肩包 headphones=耳机 watch=手表 laptop=笔记本电脑 dictionary=词典 bag=包 purse=手提包 coat=外套 jacket=夹克 scarf=围巾 gloves=手套 hat=帽子 shoes=鞋子 sweater=毛衣 shirt=衬衫 ring=戒指 book=书 bottle=水瓶 card=卡片 tablet=平板电脑 brush=刷子 towel=毛巾 mirror=镜子 toothbrush=牙刷 badge=工牌 uniform=制服 bicycle=自行车 helmet=头盔 skateboard=滑板','my ~',[
 ['出门前 · 找东西','Why are you still here?','找不到自己的@，问对方见过没有。','I can’t find my ~. Could you help me look?'],
 ['酒店 · 退房后','What did you leave behind?','告诉前台你把@落在房间里了。','I left my ~ in the room. Could you check for me?']]);
family('station=车站 airport=机场 park=公园 school=学校 hospital=医院 museum=博物馆 cinema=电影院 theater=剧院 theatre=剧院 gallery=美术馆 hotel=酒店 supermarket=超市 restaurant=餐厅 bank=银行 gym=健身房 beach=海滩 library=图书馆 pharmacy=药店 market=市场 university=大学 stadium=体育场 mall=商场 cafe=咖啡馆 zoo=动物园 bakery=面包店 factory=工厂 store=商店 campus=校园 pool=游泳池 bridge=桥 plaza=广场 harbor=港口 centre=中心 center=中心 entrance=入口 exit=出口 office=办公室 kitchen=厨房 garden=花园 playground=操场 garage=车库 warehouse=仓库 clinic=诊所 bookstore=书店 elevator=电梯 lift=电梯 subway=地铁站','near the ~',[
 ['初到陌生地方','You look a bit lost. Can I help?','你想去@，向对方问路。','Yes, please. How do I get to the ~ from here?'],
 ['周末 · 碰头','Where should we meet tomorrow?','提议十点在@旁边见面。','Let’s meet near the ~ at ten.']]);
family('doctor=医生 dentist=牙医 teacher=老师 manager=经理 lawyer=律师 nurse=护士 driver=司机 engineer=工程师 photographer=摄影师 designer=设计师 chef=厨师 architect=建筑师 artist=艺术家 actor=演员 musician=音乐家 writer=作家 pilot=飞行员 scientist=科学家 reporter=记者 accountant=会计师 programmer=程序员 director=导演 journalist=记者 coach=教练 singer=歌手 student=学生 colleague=同事 neighbor=邻居 neighbour=邻居 customer=顾客 assistant=助理 expert=专家 translator=翻译 interpreter=口译员 mechanic=维修工 electrician=电工 plumber=水管工 professor=教授 receptionist=接待员','the ~',[
 ['认识新朋友','Who told you about this place?','向对方说明，是昨天认识的那位@推荐的。','The ~ I met yesterday recommended it.'],
 ['活动现场 · 找人','Who are you looking for?','告诉志愿者你在找刚刚发过言的@。','I’m looking for the ~ who just spoke.']]);
family('bus=公交车 train=火车 plane=飞机 ferry=渡轮 tram=有轨电车 boat=船 shuttle=接驳车','take the ~',[
 ['旅行 · 出发前','How are we getting there?','提议这次坐@去。','Let’s take the ~ this time.'],
 ['旅行 · 发定位','Where are you right now?','说你刚下@，已经快到了。','I just got off the ~. I’m almost there.']]);
family('anxious=焦虑 nervous=紧张 worried=担忧 excited=兴奋 tired=累 exhausted=筋疲力尽 sleepy=困倦 sad=难过 embarrassed=尴尬 happy=开心 disappointed=失望 frustrated=沮丧 confused=困惑 lonely=孤独 stressed=压力很大 upset=心烦 scared=害怕 afraid=害怕 proud=自豪 surprised=惊讶 relieved=如释重负 uncomfortable=不自在 calm=平静 curious=好奇 confident=自信 homesick=想家 guilty=内疚 grateful=感激 angry=生气 hopeful=有希望 overwhelmed=不堪重负','feel ~',[
 ['下班路上','You’ve been quiet. How are you feeling?','说你现在感到@，再补充一个理由。','I feel ~ after everything that happened today.'],
 ['回忆第一天','How did you feel on your first day?','说你当时特别@，后来跟朋友聊了聊。','I felt really ~ at first, so I called a friend.']]);
family('check=检查 review=审阅 revise=修改 finish=完成 complete=完成 prepare=准备 print=打印 edit=编辑 submit=提交 update=更新 translate=翻译 discuss=讨论 share=分享 read=阅读 cancel=取消 sign=签署 deliver=交付 organize=整理 organise=整理 collect=收集 send=发送 compare=比较 copy=复制 upload=上传 download=下载 delete=删除 replace=更换 repair=修理 fix=修好 arrange=安排 test=测试 return=归还 clean=清理 move=移动 pack=打包 find=找到 choose=挑选 buy=买 sell=卖 order=订购 install=安装 design=设计 build=建造 accept=接受 consider=考虑 evaluate=评估 solve=解决 handle=处理 change=改变 reduce=减少 manage=管理 explain=解释 remember=记住 understand=理解 describe=描述','need to ~',[
 ['和同事分工','Is there anything I can help you with?','请对方帮你@手上的东西，补充一个理由。','Could you help me ~ this? I’m running short on time.'],
 ['朋友打电话','Can you come out for lunch now?','说你得先@眼前的事，让朋友等一下。','I need to ~ this first. Can you give me a minute?']]);
family('travel=旅行 exercise=运动 swim=游泳 run=跑步 cook=做饭 study=学习 dance=跳舞 relax=放松 walk=散步 practice=练习 practise=练习 sing=唱歌 paint=画画 write=写作 volunteer=做志愿者 meditate=冥想 sleep=睡觉 rest=休息 skate=滑冰 ski=滑雪 cycle=骑车 hike=徒步 work=工作 listen=倾听 learn=学习 explore=探索 communicate=交流','time to ~',[
 ['朋友聊天','What do you wish you had more time for?','说你想有更多时间@。','I wish I had more time to ~.'],
 ['谈下个月的打算','What’s one thing you want to do more often?','计划下个月多@，邀请对方加入。','I want to ~ more often next month. Want to join me?']]);
family('education=教育 technology=科技 science=科学 history=历史 health=健康 transport=交通 transportation=交通 tourism=旅游 agriculture=农业 pollution=污染 climate=气候 energy=能源 culture=文化 communication=沟通 research=研究 recycling=回收利用 privacy=隐私 safety=安全 fashion=时尚 music=音乐 art=艺术 architecture=建筑 design=设计 psychology=心理学 economics=经济学 language=语言 literature=文学 biology=生物学 chemistry=化学 math=数学 mathematics=数学 physics=物理学 employment=就业 unemployment=失业 housing=住房 nutrition=营养 advertising=广告 marketing=营销 management=管理 leadership=领导力 business=商业 finance=金融 traffic=交通状况 poverty=贫困 equality=平等 diversity=多样性 creativity=创造力 teamwork=团队合作 wildlife=野生动物 security=安全保障 sustainability=可持续性 inflation=通货膨胀 anxiety=焦虑 happiness=幸福 memory=记忆力 friendship=友谊 success=成功 stress=压力 motivation=动力 globalization=全球化 innovation=创新 development=发展 population=人口','talk about ~',[
 ['小组作业 · 选题','What topic should we pick for the presentation?','提议围绕@做一次展示。','How about a presentation on ~? We could use real examples.'],
 ['午饭聊天','What were you reading on the train?','刚看了一篇关于@的文章，想发给对方。','I was reading an article about ~. I’ll send it to you.']]);

