'use strict';
const LensWords=(()=>{
// Scene IDs map the local ImageNet predictions to everyday subjects.
const subjects={},classes=new Map();
function add(group,list){
 for(const row of list.trim().split('\n')){
  const [k,label,en,zh,ids='']=row.split('|');
  subjects[k]={k,label,en,zh,group};
  for(const part of ids.split(' ').filter(Boolean)){
   const [a,b=a]=part.split('-').map(Number);for(let i=a;i<=b;i++)classes.set(i,k);
  }
 }
}
add('餐桌',`meal|美食|this dish|这道菜|532 762 809 922-935 959-965
bread|面包|this bread|这块面包|415 930-932 961
fruit|水果|this fruit|这种水果|948-957
apple|苹果|this apple|这个苹果|948
banana|香蕉|this banana|这根香蕉|954
orange|橙子|this orange|这个橙子|950
strawberry|草莓|this strawberry|这颗草莓|949
pizza|披萨|this pizza|这份披萨|963
cake|甜点|this dessert|这份甜点|509 927-929 960
veg|蔬菜|this vegetable|这种蔬菜|936-947 987
drink|饮料|this drink|这杯饮料|440 441 503 572 737 898 899 901 907 966 969
coffee|咖啡|this coffee|这杯咖啡|504 505 550 967
tea|茶|this tea|这杯茶|849
cup|杯子|this cup|这个杯子|968
water|水|this water|这瓶水`);
add('相伴',`animal|动物|this animal|这只动物|0-397 676
bird|鸟|this bird|这只鸟|7-24 80-100 127-146
dog|狗|this dog|这只狗|151-268 537
cat|猫|this cat|这只猫|281-285
fish|鱼|this fish|这条鱼|0-6 389-397
rabbit|兔子|this rabbit|这只兔子|330-332
friend|朋友|my friend|我的朋友|982
family|家人|my family|我的家人`);
add('学习',`desk|书桌|this desk|这张书桌|526
book|书本|this book|这本书|446 453 454 624 917 921
note|笔记|this page|这页笔记|398 400 418 549 553 563 623 667 709 710 749 767 769 798 918
screen|屏幕|this screen|这块屏幕|664 782 851 916
phone|手机|this phone|这部手机|487 528 590 605 707
computer|电脑|this computer|这台电脑|527 592 620 662 673 681 713 742
keyboard|键盘|this keyboard|这个键盘|508 810 878
camera|相机|this camera|这台相机|622 732 759 872
clock|钟表|this clock|这个钟|409 530 531 604 826 892`);
add('出行',`street|街景|this street|这条街|468 640 704 877 919 920
building|建筑|this building|这栋建筑|406 421 424 425 437 442 449 483 497 498 500 517 538 540 562 663 668 682 698 727 743 832 853 858 873 900
bridge|桥|this bridge|这座桥|821 839 888
car|车辆|this car|这辆车|407 436 475 479 511 535 555 569 573 575 609 627 656 660 661 675 685 717 734 751 757 785 817 864 866 867
train|列车|this train|这趟列车|466 547 565 705 820 829
bus|公交车|this bus|这辆公交车|654 779 874
bike|单车|this bike|这辆自行车|444 665 670 671 870 880
plane|飞机|this plane|这架飞机|404 405 895 908
boat|船|this boat|这艘船|403 472 484 510 554 576 625 628 780 814 871 914
shop|商店|this shop|这家店|467 480 582 788 790 791 860 865 886`);
add('自然',`view|风景|this view|这片风景|460 525 536 635 649 672 703 718 915 970-980
mountain|山|this mountain|这座山|970 972 979 980
sea|海边|the sea|大海|973 976-978
lake|湖泊|the lake|这片湖|975
sky|天空|the sky|天空
tree|树|this tree|这棵树|958 988-990
flower|花|this flower|这朵花|883 984-986
plant|植物|this plant|这株植物|580 738 991-998
rain|雨天|the rain|这场雨|879`);
add('日常',`home|家居|this room|这个房间|423 431 434 435 462 463 492 493 495 516 520 539 545 548 556 559 564 598 619 648 669 721 750 753 761 765 789 793 794 799 811 831 846 861 876 882 894 896 897 904 905 999
kitchen|厨房|this kitchen|这个厨房|411 469 473 499 521 534 544 567 618 647 651 659 729 760 773 813 827 828 859 868 891 909 910
bag|包|this bag|这个包|414 636 728 748 893
clothes|衣物|this outfit|这身衣服|399 439 443 445 451 452 457 459 465 474 496 501 515 552 568 578 601 608 610 614 617 638 639 652 655 658 689 697 735 775 806 808 824 834 841 842 869 885 887 906 911
shoe|鞋|this shoe|这只鞋|502 514 630 770 774
music|音乐|the music|这段音乐|401 402 420 432 481 482 485 486 494 513 541 542 546 558 566 577 579 593 594 632 641 642 650 683 684 687 699 754 776 819 848 854 875 881 889
sport|运动|this game|这场比赛|416 422 429 430 450 522 543 560 574 602 615 702 722 736 746 747 752 768 781 795 805 852 890 981
toy|玩具|this toy|这个玩具|417 476 611 613 723 843 850
object|日用品|this item|这件物品
photo|生活瞬间|this photo|这张照片`);
function identify(pred){
 if(!pred?.length)return {k:'photo',low:true,failed:true};
 const tally={};
 for(const [id,p] of pred){const k=classes.get(id)||'object';tally[k]=(tally[k]||0)+p}
 const [k,v]=Object.entries(tally).sort((a,b)=>b[1]-a[1])[0];
 return {k:v<.12?'photo':k,low:v<.46};
}
const groups={};
function lines(keys,s){
 for(let row of s.trim().split('\n')){
  const [w,en,zh]=row.split('|');
  for(let k of keys.split(' '))(groups[k]??=[]).push({w,en,zh});
 }
}

// The star is a concrete noun phrase in both languages.
lines('餐桌',`dine|Let's dine here again tomorrow.|明天我们再来这里吃饭吧。
recommend|I'd recommend * to my friends.|我会把*推荐给朋友。
acceptable|The price of * seems acceptable.|*的价格我能接受。
plentiful|Food is plentiful here.|这里食物很充足。
appetite|Just looking at * gives me an appetite.|光是看着*我就有食欲了。
delightful|What a delightful little treat!|这份小惊喜真让人开心！
share|Would you like to share * with me?|你想和我一起分享*吗？
expensive|Is * really that expensive?|*真的有那么贵吗？
receipt|Can I get a receipt for *?|能给我开一张*的收据吗？
order|Can I order * to go?|我可以把*打包带走吗？
prefer|I prefer * to my usual order.|比起平常点的，我更喜欢*。
available|Is * available every day?|每天都有*吗？
convenient|It's convenient to pick up * on my way home.|回家路上顺手买*很方便。
afford|I can afford * today.|今天我买得起*。
delicious|* looks delicious.|*看起来很好吃。
enjoy|Let's slow down and enjoy *.|我们慢下来，好好享用*吧。
fresh|How fresh is *?|*新鲜吗？
choose|Which would you choose for lunch?|午饭你会选哪一个？
taste|Can I have a taste?|我能尝一口吗？`);
lines('coffee drink tea water cup',`relief|What a relief to sit down for a drink!|坐下来喝点东西，真让人放松！
stain|I hope * won't stain my shirt.|希望*不会弄脏我的衬衫。
cup|Would you like another cup?|你还要再来一杯吗？
sugar|I didn't add any sugar today.|今天我没加糖。
hot|Careful, it's still hot.|小心，还烫着呢。
habit|My morning drink has become a habit.|早上喝一杯成了我的习惯。
refill|Could I get a refill, please?|请问能续杯吗？
warm|I like my drink warm.|我喜欢喝温的。
refresh|A short drink break can refresh me.|歇一歇，喝点东西，我就能恢复精神。`);
lines('coffee',`coffee|Can I get my coffee without sugar?|我的咖啡可以不加糖吗？
bitter|The coffee tastes a little bitter.|这杯咖啡有点苦。
aroma|I love the aroma of fresh coffee.|我喜欢新鲜咖啡的香气。
smell|I can smell the coffee from here.|我在这儿都能闻到咖啡香。
postpone|Could we postpone our coffee date until Friday?|我们能把喝咖啡的约会推到周五吗？
hesitate|I always hesitate before ordering a second coffee.|点第二杯咖啡前，我总会犹豫一下。`);
lines('bread meal pizza veg',`starch|How much starch is in *?|*里含有多少淀粉？
portion|This portion is enough for two.|这一份够两个人吃。
lunch|Let's save some for lunch.|咱们留一点午饭吃吧。
diet|How does * fit into your diet?|你平时的饮食里怎么搭配*？`);
lines('fruit apple banana orange strawberry cake',`sweet|I wonder how sweet it is.|不知道它有多甜。
slice|Would you like a slice?|你想来一片吗？
fruit|I usually have fruit after lunch.|我一般在午饭后吃水果。`);
lines('相伴',`fellowship|A quiet walk together gives me a sense of fellowship.|一起静静散步，让我感受到陪伴的温暖。
company|I enjoy spending time in good company.|我喜欢有人陪伴的时光。
delight|Seeing * always fills me with delight.|看见*总让我满心欢喜。
affection|A gentle touch can show affection.|轻轻一碰就能表达关爱。
loneliness|Spending time together eases my loneliness.|待在一起让我不那么孤单了。
companion|What a wonderful companion!|真是个好伙伴！
grateful|I'm grateful for this time together.|我很感激能一起度过这段时间。
reluctance|I can sense a little reluctance to leave.|我能感觉到一丝不舍。
concerned|I'm concerned about *.|我有点担心*。
friendship|This is how a friendship begins.|友谊就这样开始了。
hesitate|I hesitate before getting any closer.|再靠近之前，我犹豫了一下。
trust|It takes time to earn trust.|赢得信任需要时间。`);
lines('cat dog rabbit animal',`tease|Please don't tease *.|请别逗弄*。
distress|Does * show any signs of distress?|*看起来有哪里不舒服吗？
reluctant|* seems reluctant to move.|*看起来不太愿意动。
curious|* looks curious about my camera.|*好像对我的相机很好奇。
cute|Look how cute * is!|瞧，*多可爱！
gentle|Be gentle with *.|对*温柔点。
adopt|I'd love to adopt *.|我很想领养*。
approach|Let's approach * slowly.|我们慢慢靠近*吧。
protect|How can we protect * from the heat?|我们怎么帮*避暑呢？`);
lines('cat',`cat|The cat has found a quiet spot.|猫找到了一处安静的角落。
whisker|I found a cat whisker on my sleeve.|我在袖口发现了一根猫胡须。
pounce|Watch the cat pounce on that toy!|看猫一下子扑向那个玩具！
lazy|It's a lazy afternoon for the cat.|猫咪正享受着慵懒的午后。
sleep|Where does this cat sleep at night?|这只猫晚上睡在哪里？`);
lines('dog',`hesitate|I hesitate to pet this dog without asking first.|没先问一声，我有点不敢摸这只狗。
dog|May I pet your dog?|我能摸摸你的狗吗？
chase|Does your dog like to chase a ball?|你的狗喜欢追球吗？
walk|Let's take the dog for a walk.|我们去遛狗吧。
bark|Does your dog bark at strangers?|你的狗见到陌生人会叫吗？`);
lines('bird',`flutter|I can see the bird flutter its wings.|我看到这只鸟在拍翅膀。
hop|Watch the bird hop along the path.|看那只鸟沿着小路蹦蹦跳跳。`);
lines('rabbit',`hop|I love watching this rabbit hop around.|我喜欢看这只兔子蹦来蹦去。`);
lines('学习',`painstaking|It took painstaking work to get this right.|为了把它做对，我下了很大功夫。
explanatory|I'll add an explanatory note to this photo.|我要给这张照片加一条说明。
deadline|I need to finish this before the deadline.|我得在截止日期前把这件事做完。
starting|This is my starting point for today.|今天我就从这里开始。
summarize|Can you summarize what we learned here?|你能总结一下我们在这里学了什么吗？
commitment|Studying every day takes commitment.|每天学习需要坚持投入。
progress|I use * to keep track of my progress.|我用*记录自己的进步。
concentrate|It's easier to concentrate here.|在这里更容易集中注意力。
review|Let's review today's notes together.|我们一起复习今天的笔记吧。
focus|I need a quiet place to focus.|我需要个安静的地方集中注意力。
learn|What can I learn from *?|我能从*中学到什么？
study|This is where I study after dinner.|这就是我晚饭后学习的地方。
efficient|This makes my study routine more efficient.|这样能让我平时学习更高效。
useful|I find * really useful.|我觉得*很有用。
remind|Please remind me to take a break.|记得提醒我休息一下。
prepare|I use * to prepare for class.|我用*做课前准备。
available|Is * available for me to use?|我现在可以用*吗？`);
lines('book note',`underline|I like to underline the key words.|我喜欢在关键词下面画线。
chapter|Let's read one more chapter.|我们再读一章吧。
read|Can I read this out loud?|我能把这段读出来吗？
author|Who is the author of this text?|这段文字的作者是谁？
translation|I'm checking the translation on this page.|我正在核对这一页的译文。
analogy|I like the analogy the writer uses here.|我喜欢作者在这里用的类比。
recommend|I'd recommend * to a beginner.|我会把*推荐给初学者。
borrow|Can I borrow * until Monday?|我能借*用到周一吗？
note|Let me make a note of that.|我把这点记下来吧。`);
lines('computer phone screen keyboard camera',`convenient|It's convenient to work with *.|用*工作很方便。
technical|I need some technical help with *.|用*时我需要一点技术帮助。
repair|How much would it cost to repair *?|修*要花多少钱？
charge|I forgot to charge my device last night.|昨晚我忘了给设备充电。
afford|I can't afford to replace * yet.|我暂时还没钱换*。
refund|Could I get a refund for *?|*能退给我钱吗？
device|I use this device every day.|我每天都用这台设备。`);
lines('clock',`appointment|I have an appointment in ten minutes.|再过十分钟我有个预约。
hurry|Look at the time! We'd better hurry.|看看时间！我们得快点了。`);
lines('出行',`commute|I see * on my daily commute.|我每天通勤时都会看到*。
outskirts|Is * on the outskirts of town?|*在城郊吗？
accessible|Is * accessible to wheelchair users?|坐轮椅的人能方便地使用*吗？
convenient|It's convenient to meet here.|在这里碰面很方便。
delay|I hope there's no delay today.|但愿今天不会耽搁。
appointment|Can I get to my appointment on time?|我能按时赶到约好的地方吗？
arrive|What time should we arrive here?|我们应该几点到这里？
destination|Our destination is just around the corner.|目的地就在拐角那边。
route|Is this the quickest route home?|这是回家最快的路线吗？
late|We might be late if we stop here.|如果在这里停下来，我们可能会迟到。
directions|Could you give me directions from here?|能告诉我从这里怎么走吗？
travel|I like to travel light.|我喜欢轻装旅行。
traffic|Is the traffic always this heavy here?|这里的交通总是这么拥堵吗？
shortcut|I think there's a shortcut nearby.|我记得附近有条近路。`);
lines('bus train plane boat',`ticket|Where can I buy a ticket for this trip?|这趟行程的票要去哪里买？
departure|Let's check the departure time.|我们查一下出发时间吧。
schedule|Is * running on schedule?|*按时运行吗？
passenger|Each passenger needs a ticket.|每位乘客都需要一张票。
miss|I don't want to miss *.|我可不想错过*。
available|Are there any seats available?|还有空座吗？`);
lines('street building bridge shop',`cement|The workers used cement to repair the steps.|工人用水泥修补了台阶。
advertisement|I noticed an advertisement near *.|我在*附近注意到一则广告。
architecture|I love the architecture in this area.|我喜欢这一带的建筑风格。
structural|Can you spot any structural damage?|你能看出哪里有结构性损坏吗？
impressive|* looks impressive from here.|从这里看，*很壮观。
historic|Is * a historic landmark?|*是历史地标吗？`);
lines('shop',`receipt|I kept the receipt from this shop.|我留着这家店的收据。
refund|Does this shop offer a refund?|这家店能退款吗？
budget|I'll stick to my budget in this shop.|在这家店里我会按预算花钱。`);

lines('自然',`scenery|Let's stop and enjoy the scenery.|我们停下来欣赏一下风景吧。
landscape|How does this landscape change in winter?|这里的风景到了冬天会有什么变化？
beautiful|* looks beautiful in this light.|这样的光线下，*真美。
magnificent|What a magnificent sight!|多么壮观的景色！
relief|Seeing * is such a relief after a long day.|忙了一天，看到*真让人放松。
outskirts|We found this spot on the outskirts of town.|我们在城郊找到了这里。
preservation|The preservation of this place matters to me.|我很在意这里的保护工作。
protect|What can we do to protect this place?|我们能做些什么来保护这里？
natural|I prefer taking pictures in natural light.|我更喜欢在自然光下拍照。
fresh|Let's get some fresh air here.|我们在这里呼吸一下新鲜空气吧。
peaceful|This is such a peaceful place.|这里真是个宁静的地方。
plentiful|There's plentiful light for a photo here.|这里光线充足，很适合拍照。
environment|This is a great place to learn about the environment.|在这里很适合了解自然环境。
admire|I stopped to admire *.|我停下脚步欣赏*。
recommend|I'd recommend this spot for a picnic.|我会推荐来这里野餐。`);
lines('mountain view lake sea sky',`horizon|Look at the colors on the horizon.|看地平线上的色彩。
distance|I can see * in the distance.|我能看到远处的*。
breathtaking|The view from here is breathtaking.|这里的景色美得让人屏息。
perspective|From up here, I get a new perspective on *.|从高处看*，我有了新的视角。
impressive|* looks even more impressive in person.|亲眼看到*，感觉更壮观。
destination|Let's make this our next destination.|下次我们就来这里吧。`);
lines('tree flower plant',`grow|How long does it take to grow this big?|要长到这么大得花多久？
delicate|Look at the delicate details on *.|看看*上那些精巧的细节。
water|How often should I water *?|我应该多久给*浇一次水？
sunlight|Does * need much sunlight?|*需要很多阳光吗？
exquisite|The shape of * is exquisite.|*的形状真精美。
shade|Let's move into the shade.|我们到阴凉处去吧。
growth|I take a picture each week to track its growth.|我每周拍一张照片，记录它的生长情况。`);
lines('flower',`bloom|I can't wait to see the other flowers bloom.|我迫不及待想看其他花也开放。
fragrance|I love the fragrance of this flower.|我喜欢这朵花的香气。
petal|Look at the edge of each petal.|看看每片花瓣的边缘。`);
lines('rain',`postpone|Let's postpone the picnic until the rain stops.|我们把野餐推迟到雨停以后吧。
umbrella|Can I share your umbrella?|我能和你合撑一把伞吗？
wet|My shoes are already wet.|我的鞋已经湿了。
shelter|Let's take shelter until the rain stops.|我们先避避雨，等雨停吧。
downpour|We got caught in a sudden downpour.|我们碰上了一场突如其来的大雨。`);
lines('日常',`convenient|This makes my daily routine more convenient.|这让我的日常生活更方便了。
habit|Taking a photo each day has become a habit.|每天拍张照片已经成了我的习惯。
recommend|Would you recommend * to a friend?|你会向朋友推荐*吗？
useful|I didn't expect * to be so useful.|没想到*这么有用。
impressive|What's so impressive about *?|*有什么特别出色的地方？
daily|This is part of my daily routine.|这是我日常生活的一部分。
choice|I think I made the right choice.|我觉得自己选对了。
remind|Will you remind me to bring this next time?|下次能提醒我带上这个吗？`);
lines('bag shoe clothes object toy cup computer phone keyboard camera desk',`price|What's the price of *?|*多少钱？
receipt|Do I need the receipt to return *?|退*需要收据吗？
afford|I can finally afford *.|我终于买得起*了。
cost|How much did * cost?|*花了多少钱？
refund|Can I return * for a refund?|我可以把*退掉拿回钱吗？
purchase|I'm happy with this purchase.|这次买的东西我很满意。
replace|I'd rather fix * than replace it.|比起换新的，我更想修好*。
acceptable|Is the quality of * acceptable?|*的质量过得去吗？
expensive|* was less expensive than I expected.|*比我想的便宜。
compare|Let's compare the prices before we buy.|买之前，咱们比比价格吧。
discount|Can I get a discount on *?|买*能打折吗？
return|I'd like to return *.|我想退掉*。
durable|I hope * is durable.|希望*足够耐用。
quality|I'm impressed by the quality of *.|*的质量让我印象深刻。
advertisement|I first saw * in an advertisement.|我最初是在一则广告里看到*的。`);
lines('home kitchen',`tidy|I need to tidy up before dinner.|晚饭前我得收拾一下。
comfortable|This is the most comfortable spot at home.|这是家里最舒服的地方。
maintenance|How much maintenance does this place need?|这里需要做多少维护工作？
furniture|Let's move the furniture around.|咱们把家具换个位置吧。
adorn|We could adorn the walls with family photos.|我们可以用全家福装饰墙壁。
available|Is there any space available here?|这里还有空地方吗？
dine|This is where we dine together.|我们常在这里一起吃饭。`);
lines('music',`jazz|I like to listen to jazz after work.|下班后我喜欢听爵士乐。
rhythm|Try to clap along with the rhythm.|试着跟着节奏拍手。
percussion|Can you hear the percussion in this song?|你能听出这首歌里的打击乐吗？
melody|I can't get this melody out of my head.|这段旋律一直在我脑海里回荡。`);
lines('sport',`teamwork|Winning this game takes teamwork.|要赢得这场比赛，需要团队合作。
practice|Let's practice for ten more minutes.|我们再练十分钟吧。
commitment|Training every day takes real commitment.|每天训练需要全心投入。`);
lines('tree flower plant',`plentiful|Does * need plentiful sunlight?|*需要充足的阳光吗？`);
lines('sky lake mountain sea view',`exquisite|The colors in this photo are exquisite.|这张照片里的色彩真美。`);
lines('desk clock',`deadline|I glanced at the clock and remembered my deadline.|我看了一眼钟，想起了截止时间。`);
lines('cat dog rabbit',`hesitate|I always hesitate before I pet an animal I don't know.|摸不熟悉的小动物之前，我总会犹豫。
available|Is * available for adoption?|*可以领养吗？
recommend|What food would you recommend for *?|你建议给*吃什么？
afford|Can we afford to take care of *?|我们负担得起照顾*的费用吗？`);
lines('cat dog rabbit animal',`distress|Give * some space if it shows signs of distress.|如果*显得不安，就给它留点空间。
tease|Let's play with * without trying to tease it.|咱们陪*玩吧，别故意逗它。`);
lines('餐桌',`acceptable|Would * be an acceptable substitute?|换成*可以吗？`);
lines('book note',`explanatory|I wrote a short explanatory note in the margin.|我在页边写了一小段说明。`);
lines('any',`perspective|Try looking at * from a different perspective.|试着换个角度看*。
detail|What's the first detail you notice in *?|看*时，你最先注意到的细节是什么？
photograph|I'd love to photograph * again.|真想再拍一次*。
capture|I wanted to capture this moment.|我想把这一刻拍下来。
focus|Can you bring * into focus?|你能把焦点对准*吗？
remember|This photo helps me remember that day.|这张照片让我想起那一天。
memory|One small detail brought back a happy memory.|一个小细节唤起了一段快乐的回忆。
describe|How would you describe * in one sentence?|你会怎么用一句话描述*？
description|Can you write a short description of *?|能给*写一句简短的描述吗？
notice|What do you notice about *?|关于*，你注意到了什么？
reality|In reality, * looks quite different.|现实中，*看起来很不一样。
vivid|I still have a vivid memory of *.|我对*依然记忆犹新。
share|I'd like to share this photo with a friend.|我想把这张照片分享给朋友。
picture|Can I take another picture?|我能再拍一张照片吗？
clear|Is the picture clear enough?|拍得够清楚吗？
hesitate|I always hesitate before sharing a photo.|分享照片前，我总会犹豫一下。
remind|Could you remind me to print this photo?|能提醒我把这张照片打印出来吗？
available|Is there enough light available for a photo?|现在光线够拍照吗？
acceptable|Is this photo acceptable for the album?|这张照片放进相册合适吗？
explanatory|This picture needs a short explanatory note.|这张照片需要一小段说明。
starting|Let's use this photo as a starting point.|我们就从这张照片聊起吧。
contrast|I love the contrast between light and shadow.|我喜欢这种明暗对比。
composition|Moving closer changes the composition of the photo.|走近一点，照片的构图就变了。
photo|I took this photo on my way home.|这张照片是我回家路上拍的。
choose|Which photo would you choose?|你会选哪张照片？
daily|I keep a daily photo diary.|我每天都用照片写日记。
favorite|This is my favorite photo of the day.|这是我今天最喜欢的照片。
appointment|I took this photo before my appointment.|我赴约前拍了这张照片。
deadline|I have to send this photo before the deadline.|我得在截止时间前把这张照片发出去。
opportunity|This was a great opportunity to practice photography.|这是练习摄影的好机会。
discuss|Let's discuss what we see in this photo.|咱们聊聊照片里看到了什么。
important|This moment is important to me.|这一刻对我很重要。`);
const verbs={
 '餐桌':['Would you like some %?','你想来点%吗？'],
 '自然':['Look at the % in this photo.','看看照片里的%。'],
 '相伴':['I took a photo of my %.','我给我的%拍了张照片。'],
 '学习':['I use my % every day.','我每天都用我的%。'],
 '出行':['I took a photo of the % on my way home.','回家的路上，我拍下了%。'],
 '日常':['I took a picture of the %.','我给%拍了张照片。']
};
const exact={apple:'苹果',orange:'橙子',coffee:'咖啡',cup:'杯',water:'水',train:'列车|火车',plane:'飞机',clock:'钟',flower:'花',note:'笔记',book:'书',light:'光',fruit:'水果',desk:'桌',bike:'单车|自行车',screen:'屏幕',mouse:'鼠标',watch:'手表',glass:'玻璃杯',rain:'雨',shoe:'鞋'};
const subjectNames={meal:'食物',fruit:'水果',view:'景色',note:'笔记',veg:'蔬菜',sport:'运动',photo:'照片',object:'物品'};
function matchWord(s,w){
 return new RegExp('(^|[^a-z])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z])','i').test(s);
}
function options(k,forced=''){
 const obj=subjects[k],queue=plan(db,day()).tasks,dues=new Set(queue.map(t=>t.c.w)),cards=db.cards.filter(c=>c.z&&!c.paused);
 const known=new Map(cards.map(c=>[c.w,c]));
 const out=[];
 function push(c,en,zh,score,extra={}){
  if(!c||!en||!zh||!matchWord(en,c.w))return;
  const sentence=en.replaceAll('*',obj.en).replace(/^./,v=>v.toUpperCase());
  out.push({w:c.w,z:c.z,en:sentence,cn:zh.replaceAll('*',obj.zh),due:dues.has(c.w),score:score+(dues.has(c.w)?55:0),...extra});
 }
 const name=({veg:'vegetable',note:'page',view:'view',clothes:'outfit',meal:'dish',sport:'game',object:'item'})[k]||k;
 const target=known.get(name);
 if(target&&(!exact[name]||new RegExp(exact[name]).test(target.z))){
  const [en,cn]=({
   cup:['May I use this cup?', '我能用这个杯子吗？'],
   meal:['Would you like to try this dish?', '你想尝尝这道菜吗？'],
   veg:['How do you cook this vegetable?', '这种蔬菜怎么做？'],
   drink:['Would you like a drink?', '你想喝点什么吗？'],
   apple:['Would you like an apple?', '你想吃个苹果吗？'],
   orange:['Would you like an orange?', '你想吃个橙子吗？'],
   banana:['Would you like a banana?', '你想吃根香蕉吗？'],
   strawberry:['Would you like a strawberry?', '你想吃颗草莓吗？'],
   music:['I love listening to music.', '我喜欢听音乐。'],
   note:['Can we turn to the next page?', '我们能翻到下一页吗？'],
   photo:['I took this photo on my way home.', '这张照片是我回家路上拍的。']
  })[k]||verbs[obj.group];
  push(target,en.replace('%',name),cn.replace('%',subjectNames[k]||obj.label),120);
 }
 for(const [g,base] of [[k,88],[obj.group,67],['any',10]]){
  for(const line of groups[g]||[]){
   if(g==='餐桌'&&['cup','tea','drink','water','coffee'].includes(k)&&['delicious','enjoy','dine','diet','appetite','plentiful'].includes(line.w))continue;
   if(g==='学习'&&['clock','screen'].includes(k)&&['progress','prepare','available'].includes(line.w))continue;
   if(k==='music'&&['remind','recommend','useful'].includes(line.w))continue;
   if(k==='photo'&&line.en.includes('*'))continue;
   const c=known.get(line.w);if(!c)continue;
   if(line.w==='available'&&!/空|可|供|有/.test(c.z))continue;
   if(g==='出行'&&line.w==='outskirts'&&!['street','building','bridge','shop'].includes(k))continue;
   const concrete=line.en.includes('*')||matchWord(line.en,name);
   push(c,line.en,line.zh,base+(concrete?12:0));
  }
 }
 const consider=forced?[known.get(forced)]:queue.map(t=>t.c);
 for(const c of consider){
  if(!c)continue;
  const example=detail(c).list.filter(([e,z])=>z&&e.length<=97&&matchWord(e,c.w)).sort((a,b)=>a[0].length-b[0].length);
  const linked=example.find(([e])=>matchWord(e,name));
  if(linked||forced||!out.length){
   const [en,cn,by]=linked||example[0]||[];
   if(en)push(c,en,cn,linked?80:-50,{by:by||'',reference:!linked});
  }
 }
 out.sort((a,b)=>b.score-a.score);
 const used=new Set();
 return out.filter(t=>{if(used.has(t.en))return false;used.add(t.en);return !forced||t.w===forced});
}
function caption(k){
 const obj=subjects[k];
 return {w:'',z:'',en:'I took a picture of '+obj.en+'.',cn:'我拍下了'+obj.zh+'。',unmatched:true};
}
return {subjects,identify,options,caption,matchWord};
})();
