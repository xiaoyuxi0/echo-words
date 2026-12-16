'use strict';
// A small, deterministic cel renderer. Logical camera is 960 by 540.
const EchoArt=(()=>{
let g,t,p;
const {sin,cos,PI,abs,pow,floor,min,max,sqrt}=Math,TAU=2*PI;
const ink='#24253e',night='#191d36',red='#df4149',rose='#fa695a',paper='#fff5db',skin='#ffe0c7',gold='#ffbd55',blue='#415379';
const clamp=v=>min(1,max(0,v)),lerp=(a,b,x)=>a+(b-a)*x,ease=x=>clamp(x)**2*(3-2*clamp(x)),ramp=(a,b,v=p)=>ease((v-a)/(b-a)),pulse=(a,b,v=p)=>sin(PI*clamp((v-a)/(b-a))),rnd=i=>{const x=sin(i*131.92+47.23)*18451.17;return x-floor(x)};
function at(x,y,s,angle,fn,sy=s){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,sy);fn();g.restore()}
function alpha(a,f){g.save();g.globalAlpha*=clamp(a);f();g.restore()}
const shapes=new Map();
function paint(v,c,l,w=2){if(c){g.fillStyle=c;g.fill(v)}if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(v)}}
function d(s,c,l,w){let v=shapes.get(s);if(!v){v=new Path2D(s);if(shapes.size<500)shapes.set(s,v)}paint(v,c,l,w)}
function line(a,c,w=2,fill=null){g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);if(fill){g.fillStyle=fill;g.fill()}if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke()}}
function box(x,y,w,h,c,r=0,l=null,z=2){if(!l&&!r){g.fillStyle=c;g.fillRect(x,y,w,h);return}let v=new Path2D();if(v.roundRect)v.roundRect(x,y,w,h,r);else v.rect(x,y,w,h);paint(v,c,l,z)}
function oval(x,y,w,h,c,l,z=2){g.beginPath();g.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,TAU);if(c){g.fillStyle=c;g.fill()}if(l){g.strokeStyle=l;g.lineWidth=z;g.stroke()}}
function grad(y1,y2,...colors){let v=g.createLinearGradient(0,y1,0,y2);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v}
function glow(x,y,r,c){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'rgba(255,235,169,0)');oval(x,y,r,r,f)}
function txt(s,x,y,size,c=ink,align='center',font='Arial',weight=700){g.textAlign=align;g.textBaseline='middle';g.font=weight+' '+size+'px '+font;g.fillStyle=c;g.fillText(s,x,y)}
function shine(x,y,s,c='#fff7cc'){at(x,y,s,0,()=>d('M0 -13Q1 -1 9 0Q1 1 0 13Q-1 1 -9 0Q-1 -1 0 -13',c))}
function burst(x,y,amount=1){if(amount<=.001)return;for(let i=0;i<9;i++){const q=TAU*i/9+t*.3;shine(x+cos(q)*amount*(60+12*(i%3)),y+sin(q)*amount*60,amount*(.7+(i%3)*.35),i%2?paper:gold)}}
function face(mood,talk,wind){
 const happy=mood==='happy',shock=mood==='shock',sad=mood==='sad',focus=mood==='focus',sw=sin(t*3.3),blink=happy?.9:pow(max(0,cos(2.42*t+1.4)),120);
 const hair=grad(-93,68,'#323653','#242843','#2f314f');
 at(-48,-34,1,.15+sw*.08+wind*.23,()=>{
 d('M10 0 Q-28 -50 -65 -15 Q-102 14 -128 -12 Q-115 9 -100 9 Q-125 18 -140 8 Q-117 49 -73 20 Q-50 5 -47 24 Q-29 28 0 3',hair,ink,2.5);
 d('M-25 -20 Q-60 -25 -76 4 Q-64 -10 -47 -9 L-60 -3 Q-30 -12 -25 -20','#585b7d');
 d('M-33 -3 Q-97 73 -143 22',null,ink,1.6);
 oval(-9,-5,9,14,red,ink);
 });
 d('M-69 18C-86 -29 -66 -78 -15 -83Q55 -91 68 -37Q85 -7 65 37L79 68Q37 64 34 47L-19 72Q-48 84 -75 53Q-55 56 -64 27',hair,night,2);
 d('M-50 -30 Q-38 -73 33 -52Q64 -37 58 6Q57 20 61 28Q50 50 18 62Q7 65 -18 53Q-52 35 -50 -30',skin,'#633c4b',1.9);
 d('M-49 2 Q-56 -12 -64 -3 Q-75 13 -54 27L-43 24',skin,'#663d49',1.8);
 d('M-60 7Q-58 -3 -53 11L-59 13','#eb9c88');
 d('M-46 14Q-24 -14 -16 -28L-20 -8Q3 -9 12 -30L11 -17Q33 -18 37 -35L52 -8L60 -20L52 -52L-37 -55Z','#eeb29e');
 for(const side of [-1,1]){
 const xx=side===1?43:-11;
 at(xx,9,side===1?.79:1,side===1?.04:-.04,()=>{
 oval(-4,21,14,5,'#f8aa98a8');
 for(let j=0;j<3;j++)line([-12+j*5,24,-9+j*5,18],'#db827d',1);
 const lift=shock?-6:focus?3:0;
 at(0,-21+lift,1,side*(sad?.31:focus?-.25:0),()=>d('M-14 0Q-2 -6 11 -3',null,'#5a3745',2.6));
 if(blink>.79){d('M-14 5 Q-2 -6 14 3',null,ink,4);return}
 at(0,0,1,0,()=>{
 d('M-16 -5Q-8 -17 4 -14Q15 -13 16 -1Q13 16 -3 15Q-17 14 -16 -5','#fffaf2');
 oval(3,0,shock?8:11,shock?11:14,grad(-10,14,'#141933','#5d5675','#d88664'),ink,1.7);
 oval(3,-2,5.8,9.5,night);
 oval(-1,-7,4.3,4.5,'white');oval(9,5,2.1,2.2,'white');
 d('M-18 1Q-16 -20 2 -17Q16 -16 18 0Q9 -19 -10 -9L-18 -1L-23 -8L-17 -6Z',night);
 d('M-12 12Q-5 16 4 15',null,'#94646a',1.4);
 },(shock?1.14:1)*(1-blink));
 });
 }
 d('M23 20L26 23L22 24','#e6a78e');
 const open=talk?2.5+abs(sin(t*14))*6:shock?6:0;
 if(open){oval(19,40,shock?5:9,open,'#7a3d50','#632e40',1.4);oval(19,40+open*.4,shock?3:6,open*.42,'#f39187')}
 else d(happy?'M7 37Q19 50 32 35':sad?'M12 41Q19 36 26 41':focus?'M12 40L27 38':'M10 38Q19 44 29 37',null,'#8c4850',2);
 d('M-63 16Q-91 -70 -13 -84Q53 -92 68 -36L75 -4Q56 -14 40 -43Q44 -29 53 -22Q22 -22 14 -47Q16 -22 2 -15L6 -33Q-6 -14 -28 -9L-17 -30Q-39 -16 -40 14L-52 31Q-46 0 -58 -3Z',hair,night,2);
 d('M-69 -15Q-65 -51 -35 -65L-45 -52Q-23 -67 6 -63L-3 -58Q22 -62 40 -51L46 -39L23 -46L27 -41L0 -47L-31 -41L-24 -47Z','#505577');
 d('M-65 -20Q-62 -38 -50 -43M-28 -56L-18 -58M31 -51L41 -46',null,'#8387a7',2.3);
 d('M-17 -81Q-35 -106 -69 -90Q-44 -108 -12 -82',ink);
 at(-46,-16,1,.02*sw+wind*.09,()=>{
 d('M-7 0Q-4 57 -33 68Q-6 68 -1 41Q-2 57 -13 66Q9 55 9 -5',hair,ink,1.7);
 d('M-3 7Q0 31 -12 48',null,'#666584',1.5);
 });
 at(-43,-23,1,-.35,()=>{
 box(-11,-1,25,5,gold,3,ink,1);
 shine(-10,1,.8,paper);box(-10,7,19,3,'#ed8e6c',2);
 });
 if(shock)at(52,29,1,.24,()=>d('M0 -5Q-8 9 0 9Q7 8 0 -5','#f0faff','#588093',1));
}
function arm(x,y,a,b,scale=1){
 at(x,y,scale,a,()=>{
 box(-13,-12,26,80,paper,12,ink,2.8);
 box(-10,-1,6,55,'#e1b8aa',3);
 at(0,59,1,b,()=>{
 oval(0,59,11,17,skin,ink,2);
 box(-13,-4,26,62,paper,10,ink,2.4);
 box(-13,40,26,17,blue,3,ink,2);
 box(-12,46,24,3,'#f7d8b4');
 });
 });
}
function leg(x,a,b){
 at(x,198,1,a,()=>{
 box(-13,0,26,94,skin,13,ink,2);
 at(0,82,1,b,()=>{
 box(-11,-2,22,89,'#29304c',10,ink,2);
 box(-11,-2,22,12,'#495274',3,ink,1.7);
 d('M-10 76L10 76L32 88Q38 95 31 99H-12Z',ink,night,2);
 box(-12,94,46,6,paper,2,ink,2);line([10,82,20,84],rose,3);
 });
 });
}
function girl(x,y,s,mode='normal',talk=false,run=0,flip=false,tilt=0,reach=0){
 const phase=t*12.3,step=sin(phase),w=run*.8+.22;
 at(x,y,s*(flip?-1:1),tilt,()=>{
 const swing=step*.83*run;
 leg(-15,.09+swing-.23*run,.08+run*(.55+.65*sin(phase+.93)));
 leg(15,-.08-swing-.23*run,.08+run*(.55-.65*sin(phase+.93)));
 arm(28,88,-.1-run*.95*step,-.18-run*.97);
 d('M-35 83L-53 170Q-20 186 38 167L46 108Q40 75 12 72L-12 71Z',paper,ink,2.4);
 d('M-39 96L-36 148L18 171L-42 171Z','#e7bcae');
 d('M-42 85L3 133L42 83L33 76H-33Z',blue,ink,2);
 d('M-33 92L3 125L35 86',null,'#fef0cd',2);
 d('M-43 161L38 161L54 221Q4 234 -65 214Z',blue,ink,3);
 for(let i=-2;i<3;i++)line([i*13,166,i*20-5,217],'#252e51',3);
 d('M-61 208Q-10 225 53 214',null,'#c2c6d2',2);
 box(-14,39,35,45,skin,6,ink,2);
 box(-65,88,35,81,'#95504e',13,ink,3);
 arm(-32,92,.16+run*step*.86-reach*.85,-.2-run*1.1-reach*.9);
 for(let i=0;i<2;i++)at(-25,67,1,.05*sin(t*4+i)-i*.17,()=>{
  let q=sin(t*4+i)*12;
  g.beginPath();g.moveTo(0,1);g.bezierCurveTo(-55,-20+q,-99,32+q,-150-55*w,3+q);g.lineTo(-137-55*w,29+q);g.bezierCurveTo(-122,31+q,-49,6+q,0,25);g.closePath();g.fillStyle=i?red:'#ab2e4b';g.fill();g.strokeStyle=ink;g.lineWidth=1.9;g.stroke();
 },.85);
 d('M-49 55Q-9 70 33 51L41 78Q10 104 -44 83Z',red,ink,2.4);d('M-37 65Q-5 80 29 63',null,'#ff8e74',3);
 at(0,sin(t*3)*1.6+run*abs(cos(phase))*4,1,.03*sin(t*2.4)+run*.05*step,()=>face(mode,talk,w));
 },s)
}
function cat(x,y,s,mode='sit',obj=false,flip=false){
 const a=t*16,b=sin(a),running=mode==='run',jump=mode==='jump',happy=mode==='happy';
 at(x,y+(running?abs(b)*-6:sin(t*3)*1.4),flip?-s:s,jump?-.19:0,()=>{
 at(-19,-22,1,sin(t*3)*.3,()=>d('M0 7Q-53 12 -65 -28Q-69 -48 -56 -47Q-51 -45 -49 -32Q-44 -12 -18 -13L0 -8Z','#48516c',ink,3));
 if(running||jump){
  oval(-9,-34,45,24,'#fff5dc',ink,3);
  for(const j of [-1,1])for(const k of [-1,1])at(j*26-5,-28,1,j*(jump?-1.15:b*k*.84),()=>box(-7,-5,15,37,k>0?paper:'#d6c7ba',8,ink,2));
 }else{
  oval(-8,-34,35,38,paper,ink,3);oval(-24,-17,20,15,'#495370',ink,2);
  for(let k=0;k<2;k++)box(1+k*15,-33,14,34,paper,7,ink,2);
 }
 at(running||jump?32:7,running||jump?-56:-72,1,.09*sin(t*2.4),()=>{
 box(-23,16,47,13,red,6,ink,2);oval(4,30,7,7,gold,ink,1.8);
 d('M-40 -7L-37 -48Q-20 -41 -10 -32L12 -32Q27 -48 35 -48L39 -9Q53 24 4 24Q-46 26 -40 -7',paper,ink,3);
 d('M-39 -10L-36 -46L-9 -32L0 -32Q-1 -9 -10 -6L-17 -8L-25 0L-39 1Z','#454e6c');
 d('M-32 -20L-32 -39L-18 -30M19 -29L31 -40L32 -21','#f99e94');
 for(const q of [-1,1]){
 const xx=q*18+5;
 if(happy||sin(t*3)>.974)d(q===1?'M17 0Q23 -9 30 0':'M-20 0Q-13 -10 -7 0',null,ink,3);
 else{oval(xx,-1,5.5,7.5,ink);oval(xx+1,-4,2,2,'white')}
 oval(xx,8,6,2.6,'#f6a295');
 line([q*33,3,q*52,-1],ink,1.6);line([q*33,8,q*50,10],ink,1.6)
 }
 d('M0 4L8 4L4 8Z',ink);d('M-3 10Q0 14 4 8Q7 14 11 10',null,ink,1.8);
 if(obj)ticket(6,25,.36,.12);
 });
 },s);
}
function ticket(x,y,s=1,a=0){
 at(x,y,s,a,()=>{
 box(-80,-35,160,70,paper,7,ink,3);box(-79,-31,158,11,red,2);
 for(let i=-30;i<32;i+=10)line([43,i,43,i+5],ink,2);
 for(let i=0;i<7;i++)box(49+i*3,-12,1+(i%2),38,ink);
 txt('CINEMA',-18,-2,20);txt('17:00   ★   A-12',-18,20,12,red);
 });
}

function cloud(x,y,s,c){
 at(x,y,s,0,()=>{d('M-154 6Q-123 -4 -103 -3Q-85 -24 -45 -19Q-19 -75 14 -51Q40 -76 77 -28Q100 -33 105 -6Q166 -13 178 5Z',c);line([-190,12,98,12],c,3);line([-60,22,35,22],c,2)});
}
function sky(kind='day',pan=0){
 const rainy=kind==='rain',evening=kind==='dusk',sun=evening?['#514f91','#ff968a','#ffe499']:rainy?['#546b92','#92a8bd','#d8dee5']:['#378cc0','#80ceec','#fff1cb'];
 box(-100,-100,1160,700,grad(0,205, ...sun.slice(0,2)));
 box(-100,200,1160,440,grad(200,358,sun[1],sun[2]));
 for(let i=0;i<9;i++){
 const x=((i*366+t*7+pan*.11+1850)%1500)-220;
 cloud(x,58+rnd(i+5)*237,.52+rnd(i)*.7,rainy?'#afc0d577':evening?'#ffa8938f':'#fffdf2ab');
 }
 if(!rainy){
 glow(720+pan*.11,evening?259:102,260,'#ffe39add');
 oval(720+pan*.11,evening?259:102,evening?46:31,evening?46:31,'#fffbd5');
 }
 for(let j=0;j<3;j++){
  const a=[-120,430];for(let i=0;i<=32;i++)a.push(-120+i*41,288+j*23+sin(i*.52+j*2+pan*.002)*26-16*rnd(i+j*13));
  a.push(1200,420,-120,420);
  line(a,null,1,(rainy?['#9aaec0','#8198b1','#657b95']:evening?['#dd8d94','#aa7997','#746995']:['#a6c8c4','#7ea8b1','#527e98'])[j]);
 }
 box(-10,334,990,160,grad(334,452,evening?'#cf91a6':'#7ac2d0',evening?'#736c99':'#377fa2'));
 for(let i=0;i<70;i++){let x=(rnd(i)*1050-pan*.3+sin(t+i)*8+3000)%1050-45;box(x,335+rnd(i+90)*78,9+23*rnd(i*3),1+rnd(i),i%4?'#fff6d58c':'#54548066')}
 if(!rainy)for(let i=0;i<22;i++)box(697+sin(i*24+t*4)*(30+i*3),335+i*3,14+22*rnd(i),2,'#fff6b5d1');
 for(let i=0;i<3;i++)at(((95+i*79+t*37+pan*.23)%1350+1350)%1350-170,134+sin(t*.95+i)*19+i*27,.62+.18*i,0,()=>{let v=sin(t*4.8+i)*9;line([-14,v,-6,v/2,0,1,7,v/2,15,v-2],rainy?blue:paper,2.4)});
}
function town(pan,rainy=false){
 for(let i=0;i<17;i++){
  const x=((i*84+pan*.52)%1428+1428)%1428-210,y=270+rnd(i+42)*75;
  if(i%17>=7&&i%17<=10)continue;
  box(x,y,80,154,i%2?'#eed8bd':'#a6bac1',0,blue,1);
  box(x+60,y,20,150,'#72849b');
  box(x-4,y,86,7,'#475377');
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
   box(x+6+k*18,y+12+j*25,12,16,k===j?'#ffdb91':'#4c667e');
   box(x+6+k*18,y+12+j*25,12,3,'#324763');
  }
  if(i%2)line([x+37,y,x+37,y-32,x+54,y-32],blue,2);
 }
 box(0,412,960,160,grad(412,538,rainy?'#697893':'#c0bec1',rainy?'#94afb9':'#fbe1bd'));
 for(let j=-2;j<=9;j++){
 const x=((j*140+pan)%1680+1680)%1680-300;
 line([x,417,x+70,555],'#72739488',2);
 box(x-3,355,7,68,'#384769');
 }
 for(let j=0;j<3;j++)box(0,355+j*23,960,j?3:6,'#475074');
 box(0,418,960,5,'#525777');box(0,435,960,4,'#fff4cf');box(0,510,960,8,'#fff6d578');
 for(let i=0;i<4;i++){
  let x=((i*520+pan*.82)%2080+2080)%2080-340;
  box(x,0,15,413,'#45455e');box(x-17,66,53,7,'#444359');box(x,0,4,380,'#ffe2b177');
  for(let j=0;j<3;j++){g.beginPath();g.moveTo(x-520,22+17*j);g.quadraticCurveTo(x-245,105+j*31,x,22+j*17);g.strokeStyle='#2b334c';g.lineWidth=1.6;g.stroke()}
 }
 if(rainy)for(let j=0;j<16;j++)oval(rnd(j+98)*970,442+rnd(j+256)*110,21*((t+rnd(j))%1),3*((t+rnd(j))%1),null,'#ccedf6a8',1.7);
}
function railway(u){
 sky('day',-t*8);
 box(0,384,960,170,'#728495');
 for(let j=0;j<2;j++)box(0,400+35*j,960,7,ink);
 const x=-2390+2290*(1-(1-u)**2);
 at(x,0,1,0,()=>{
 box(-500,126,2780,288,'#354864',28,ink,3);
 box(-500,137,2780,247,'#fbefd4',26,ink,3);
 box(-500,297,2780,26,red);box(-500,330,2780,8,'#ec9562');
 for(let i=-2;i<8;i++){
 let k=i*283+26;
 box(k,162,145,115,grad(165,271,'#314763','#6796ac'),12,ink,3);box(k-1,179,145,6,'#252945');
 line([k+12,270,k+66,187,k+95,187,k+43,270],null,1,'#d4fcff40');
 for(let sign of [-1,1]){
 let l=k+203+(sign<0?-50:0)+sign*ramp(.72,1,u)*43;
 box(l,151,51,224,'#b6c7c8',4,ink,2);box(l+6,167,39,114,blue,6,ink);box(l+1,298,49,24,red);
 }
 }
 });
 box(0,438,960,115,'#ddd0bb');box(0,451,960,14,'#f1b741');
 for(let x=0;x<1000;x+=22)box(x,451,4,14,'#b17c55');
}
function rain(){
 for(let i=0;i<183;i++){
 let x=(rnd(2*i+2)*1100-t*136+2e4)%1100,y=(rnd(i+400)*640+t*(650+150*rnd(i)))%630-50;
 line([x,y,x-4,y+21],i%4?'#e4f5ff88':'#f0ffffb8',i%3?1:2)
 }
}
function petals(speed=1){
 for(let i=0;i<22;i++){
 let x=((rnd(i+16)*1220+t*speed*125)%1200+1200)%1200-120;
 let y=(i*64+t*40+50*sin(i*3+t))%610-40;
 at(x,y,.25+rnd(i),t*2+i,()=>d('M-10 0Q-2 -8 9 0Q3 8 -10 0','#ffe9cfee'));
 }
}
function shop(){
 box(0,0,960,540,grad(0,400,'#f5dec0','#ffeec6'));
 for(let i=0;i<6;i++){let x=i*198-90;box(x,20,176,277,grad(20,260,'#82b1c5','#fff9d3'),3,'#744b4e',7);line([x+35,288,x+150,22,x+171,22,x+60,288],null,1,'#fffbdd77');box(x,120,176,7,'#805556')}
 box(0,270,960,200,'#83605c');for(let i=0;i<32;i++)box(i*37-18,271,4,193,'#503b4b');
 for(let i=0;i<11;i++)box(i*96-24,0,96,61,i%2?'#fff3d9':'#bf5853',22);
 for(const x of [130,815]){
 line([x,0,x,65],ink,4);oval(x,85,35,24,'#524355');box(x-41,83,82,11,'#e0aa70',5,ink);glow(x,99,92,'#fee49adb');
 }
 box(0,397,960,150,grad(397,532,'#efba82','#b9795e'));box(0,391,960,7,'#583e53');
 for(let i=0;i<16;i++)box(rnd(22+i)*980-90,412+rnd(i)*118,50+i*9,2,'#854e5055');
}
function alarm(x,y,h,m,s=1){
 at(x,y,s,0,()=>{
 oval(3,7,110,110,'#161e3833');oval(0,0,105,105,blue,ink,4);oval(0,0,94,94,paper,ink,3);
 for(let j=0;j<12;j++){let a=j*PI/6;line([cos(a)*80,sin(a)*80,cos(a)*88,sin(a)*88],ink,4)}
 for(let j=3;j<=12;j+=3)txt(String(j),sin(j*PI/6)*63,-cos(j*PI/6)*63,18);
 for(const [a,l,c] of [[h*PI/6,49,ink],[m*PI/30,76,red]])line([0,0,sin(a)*l,-cos(a)*l],c,6);
 oval(0,0,7,7,ink)
 });
}
function camera(x,y,s,r=0,broken=false){
 at(x,y,s,r,()=>{
 box(-49,-64,87,33,ink,7);box(-80,-55,37,21,'#757387',4,ink);
 box(-99,-44,198,105,grad(-46,57,'#c9cbd4','#676a82'),12,ink,4);box(-99,-19,198,63,'#34334b',5,ink);
 box(-86,-35,18,9,broken?red:gold,3);
 oval(7,6,53,53,'#8a8794',ink,4);oval(7,6,45,45,'#29273e',ink,3);oval(7,6,35,35,grad(-34,43,'#181943','#4e7496','#81b6c4'),ink,4);
 oval(-5,-7,11,8,'#ecfdf699');oval(20,16,4,4,'#ffedd4');
 if(broken)line([-13,-21,10,-4,-3,6,27,32],'#fff7df',3);
 });
}
function money(x,y,s,value){
 at(x,y,s,0,()=>{
 box(-74,-36,148,72,'#9ab68c',5,ink,3);box(-65,-27,130,54,'#bed1a3',3,'#59796f',2);
 oval(0,0,35,27,'#e1e6bb','#607f72',2);txt('$'+value,0,2,23,'#32594f');
 });
}
function hand(x,y,s,flip=false){
 at(x,y,flip?-s:s,0,()=>{
 d('M-311 2L-87 -6L-51 -37Q-14 -56 -6 -46Q5 -39 -26 -20L43 -28Q58 -27 50 -12Q74 -12 58 6L44 20L-26 37L-83 30L-310 62Z',skin,'#603c45',3);
 d('M-310 -12L-90 -8L-72 47L-310 85',flip?'#344563':paper,ink,4);
 line([-109,-8,-91,47],red,7);
 },s)
}
function umbrella(x,y,s){
 at(x,y,s,0,()=>{
 line([0,-15,0,186],blue,5);
 d('M0 180Q-2 213 20 207Q34 204 30 189',null,ink,7);
 d('M-219 25Q-174 -100 1 -107Q168 -102 219 25Q177 -1 126 24Q80 -5 0 24Q-68 -5 -126 24Q-183 -1 -219 25',red,ink,3);
 d('M-126 23Q-103 -77 0 -106Q-43 -54 0 23Q-67 -7 -126 23M126 23Q107 -77 0 -106Q185 -74 219 24Q173 0 126 23','#fd7464',ink,1.6);
 line([0,-107,0,-119],ink,5);d('M-171 -18Q-123 -85 -31 -91',null,'#ffb18e',5);
 });
}
function raincoat(x,y,u){
 girl(x,y,1,'sad',false,0,false,-.05,.94);
 umbrella(x+65,y-118,1.08*u+.02);
}
function paperSlip(x,y,s=1){
 at(x,y,s,-.09,()=>{box(-65,-107,130,205,'#fff9e8',3,ink,2);txt('PHOTO',0,-82,22);for(let i=0;i<5;i++)box(-47,-56+17*i,72+14*(i%3),4,'#655a67');txt('$40',23,40,26,red);for(let i=0;i<22;i++)box(-48+4*i,64,i%3+1,15,ink)});
}
function clockPanel(mode){
 const u=ramp(.16,.8);
 box(0,0,960,540,grad(0,540,'#593d50','#e69a66'));
 for(let j=0;j<30;j++)box(j*70-30,0,3,550,'#73405444');
 at(480,265,1.05+p*.05,-.025,()=>{
 box(-338,-191,684,404,'#25233d55',26);box(-343,-204,686,404,paper,23,ink,4);
 box(-343,-204,686,88,'#dd4a4d',22,ink,3);box(-342,-147,684,32,'#dd4a4d');
 for(let i=-270;i<=270;i+=90)box(i-6,-220,13,44,ink,7);
 txt('MAY',-303,-155,31,paper,'left');txt('16:00',305,-155,35,paper,'right');
 for(let i=-1;i<=1;i++){let x=i*217;box(x-98,-101,196,280,'#f7e7ce',14);txt(['WED','THU','FRI'][i+1],x,-66,21,blue);txt([14,15,16][i+1],x,-10,64)}
 const c=mode==='postpone'?u:mode==='free'?1:0;
 if(c>.05)at(-217,100,ramp(.08,.6,c),0,()=>{box(-87,-43,174,86,'#a8d4be',10);txt('FREE',0,3,32,'#215951')});
 at(-217+c*434,102-111*sin(c*PI),1+.14*sin(c*PI),.04+.22*sin(c*TAU),()=>{
 box(-88,-47,176,100,'#663c4555',9);box(-88,-55,176,99,'#334f76',9,ink,2);
 txt('DENTIST',0,-24,22,paper);txt('4 PM',0,12,31,'#ffdc97');
 });
 if(mode==='free')burst(-217,101,pulse(.05,.91)*1.28);
 });
}

function drawShot(id,talk,which){
 const u=ramp(.08,.9),b=sin(t*3),walk=abs(cos(t*12.3));
 switch(id){
 case 'invite':{
 sky('dusk',-p*51);town(-p*60);
 girl(230,213,1.9,'happy',talk,0,false,.05,.96);
 at(678,270,1.05+.1*u,-.13+.17*u,()=>{
 box(-179,-184,358,368,paper,14,ink,5);box(-159,-165,318,227,grad(-165,68,'#67519a','#fc9b78'),6);cat(-8,46,1.64,'happy');
 txt('CAT FILM FEST',0,100,32,red);txt('★   17:00   ★',0,147,26,ink);
 });burst(701,244,pulse(.15,.99)*2.7);petals();break}
 case 'screen':{
 box(0,0,960,540,grad(0,540,'#10112b','#64405b'));glow(480,199,510,'#eba4ae85');
 at(480,196,.87+.13*u,0,()=>{
 box(-327,-177,654,354,paper,4);box(-317,-167,634,334,'#f7bd8a');cat(1,147,2.33,'happy');
 for(let k=0;k<9;k++)shine(-272+68*k,125*cos(k*1.55),1+.4*sin(t*4+k),paper);
 });
 for(let k=0;k<11;k++){const x=k*105-37;oval(x,473+34*sin(k),51,64,night);box(x-56,491+32*sin(k),112,127,'#552440',22,night,4)}
 girl(287,451-27*u,1.69,'happy',talk,0,false,.16);cat(659,572-21*u,1.7,'happy',false,true);break}
 case 'befriend':{
 sky('day',-p*43);town(0);girl(325+u*34,214,1.84,u>.4?'happy':'normal',talk,0,false,.11,.91);
 cat(771-u*247,488-92*sin(u*PI),1.55,u>.9?'happy':'jump',false,true);
 at(578,164-40*u,ramp(.43,.8)*1.24,.08,()=>d('M0 38C-88 -11 -22 -57 0 -19C26 -59 89 -9 0 38',red,ink,3));
 petals();break}
 case 'vanish':{
 sky('day',-p*180);town(-p*90);ticket(324+695*u,316-190*u,.99-u*.93,u*15);petals(4);break}
 case 'arrive':case 'sun':case 'thanks':case 'cinema':{
 const nightshow=id==='cinema';
 sky(nightshow?'dusk':'day',-p*130);
 if(nightshow){
  for(let j=0;j<4;j++){
   const phase=(p*1.9+j*.27)%1,rr=phase*120;
   alpha(1-phase,()=>{for(let i=0;i<28;i++){
    const x=122+227*j+cos(i*TAU/28)*rr,y=82+100*(j%2)+sin(i*TAU/28)*rr+phase**2*95;
    line([x-12*cos(i*TAU/28),y-12*sin(i*TAU/28),x,y],j%2?'#ffcc76':paper,3);oval(x,y,3,3,paper);
   }});
  }
 }
 town(-p*40);
 if(nightshow){box(0,0,960,540,'#44336539');box(610,180,391,250,'#393550');box(632,204,297,149,'#fff0ca',6);txt('★  CINEMA  ★',780,237,31,red);for(let j=0;j<9;j++)oval(647+j*33,329,5,5,gold);txt('17:00',780,287,50,ink);glow(764,290,231,'#ffd69c88')}
 const gx=nightshow?270+u*62:350+u*74;
 const f=id==='arrive'?1.74:1.8;
 girl(gx,210+b*3,f,id==='arrive'?'normal':'happy',talk,0,false,id==='thanks'?.16:.02,nightshow?.8:.36);
 cat(nightshow?555:726,515,1.9+sin(t*3)*.015,id==='arrive'?'sit':'happy',false,true);
 if(nightshow)ticket(gx+111,460,.84,.3+b*.14);
 if(id!=='arrive')burst(700,336,pulse(.05,.77)*1.2);petals(1.2);
 break}
 case 'clock':case 'hurry':case 'alarm':case 'late':{
 sky('day',0);town(0);
 girl(303-u*29,245+sin(t*4)*5,2.43,id==='alarm'?'normal':p>.37?'shock':'focus',talk,0,false,-.065+u*.09,.2);
 const f=id==='late'?59:id==='alarm'?30:45;
 const x=703+4*sin(42*t)*pulse(.18,.58);
 alarm(x,235,4+(f+u)/60,f+u*.5,1.43);
 box(569,396,270,61,ink,14);txt('16:'+String(f),704,426,36,paper);
 if(id==='alarm'){box(599,53,208,49,red,10);txt('LEAVE NOW',703,78,23,paper)}
 if(id==='late'){box(541,44,324,49,red,10);txt('ENTRY CLOSES 17:00',703,69,23,paper)}
 if(p>.28)burst(710,234,pulse(.28,.57)*2.4);
 break}
 case 'confirm':{
 clockPanel('free');at(764,344,u,-.1,()=>{oval(0,0,55,55,'#327863',paper,4);line([-26,-4,-8,20,29,-26],paper,11)});break}
 case 'booking':case 'postpone':case 'free':clockPanel(id);break;
 case 'route':{
 railway(1);
 box(53,50,855,347,'#fff5dd',18,ink,5);
 txt('SEA LINE   /   MON — FRI',480,108,31,blue);
 line([148,227,796,227],'#8eb6bd',17);line([148,227,148+648*u,227],red,12);
 ['HOME','CINEMA','WORK'].forEach((v,i)=>{
 let x=148+324*i;oval(x,227,16,16,paper,ink,5);txt(v,x,297,26);
 });at(148+648*u,200,1,0,()=>{box(-52,-46,104,61,blue,12,ink,4);box(-38,-39,76,30,'#83e0f9',6);box(-51,-4,103,7,red);oval(-32,13,6,6,ink);oval(32,13,6,6,ink);});
 break}
 case 'stop':{
 railway(1);box(488,103,472,306,'#41324d');box(509,132,431,115,paper,4);txt('★  CINEMA  ★',720,189,50,red);
 for(let k=0;k<2;k++)box(607+k*117,276,113,142,blue,4,ink,4);
 girl(231+u*265,205,.79,'happy',talk,.65,false,.09);cat(110+u*282,491,.95,'run');break}
 case 'train':case 'ride':{
 if(id==='train'){
 railway(u);girl(209+u*195,203+4*b,.79,'focus',talk,.75,false,.08);cat(96+u*172,472,.91,'run');
 box(724,25,218,76,ink,7);txt('3   SEA LINE',833,63,27,paper);
 }else{
 const offset=-t*255;
 sky('day',offset*.2);town(offset);
 box(0,0,960,39,'#30344d');box(0,362,960,178,'#556783');box(0,352,960,14,ink);
 box(682,0,36,352,blue);box(701,0,5,352,paper);
 line([0,206,173,32,265,32,0,309],null,2,'#fffbe236');line([706,150,805,39,855,39,706,220],null,2,'#fffbe236');
 girl(310+u*52,217+5*b,1.85,'normal',talk,0,false,.04,.62);
 cat(716,484,1.5,'sit',false,true);
 }
 break}
 case 'gust':case 'fly':case 'lost':{
 sky('day',-p*172);town(-p*90);
 if(id==='lost'){girl(323,235+8*b,2.2,'sad',talk,0,false,.16,.34);at(704,349,1,-.19,()=>{hand(-56,14,1);box(-96,-33,204,105,'#b45f46',16,ink,4);box(-97,-24,206,36,'#4f3242',9,ink,3);line([-91,-26,-70,-76,80,-73,108,-28],ink,3,'#d1835c');oval(52,51,8,8,gold);txt('$0',0,-42,33,paper)});break}
 if(id==='gust'){
 girl(226-u*76,206+4*b,1.55,u>.12?'shock':'normal',talk,0,false,.15,1.1);
 ticket(412+u*473,335-203*u-107*sin(PI*u),.94-.48*u,-.14+u*7);
 }else ticket(196+u*584,215+74*sin(p*TAU),1.58-1.01*u,p*6.7);
 for(let i=0;i<24;i++){const x=(i*249+t*900)%1220-134,y=10+515*rnd(i);line([x,y,x+154,y-12],'#fff6e78a',i%3+1)}
 petals(3.8);break}
 case 'pause':case 'resolve':{
 sky('day');town(0);
 let shift=id==='pause'?sin(4*PI*p)*31:154*u;
 girl(388+shift,235+8*sin(t*3),2.5,id==='pause'?'sad':'focus',talk,0,false,.06+shift*.0008);
 if(id==='pause')for(let j=0;j<3;j++)alpha(ramp(j*.2,.23+j*.2),()=>oval(657+j*41,150,8,8,ink));
 else for(let j=0;j<17;j++){const x=800*rnd(j);line([x,j*34,x+105,j*34],'#fff9de77',3)}
 petals();break}
 case 'sprint':case 'shortcut':case 'follow':{
 sky('day',-t*8);town(-t*300);
 let xx=240+u*160;
 oval(xx,471,111,11,'#34324e52');girl(xx,152+13*walk,.92,'focus',talk,1,false,.19);
 cat(497+u*134,467,1.03,'run');ticket(762+70*sin(t*2),159+91*sin(t*3),.65,t*3);
 if(id==='shortcut'){
 let x=829-777*u;box(x-6,72,12,39,blue);
 line([x-118,11,x+74,11,x+138,51,x+74,90,x-118,90,x-118,11],ink,4,'#39627d');
 txt('CINEMA',x-13,51,25,paper);
 }
 petals(-4);break}
 case 'leap':case 'caught':{
 sky('day',-t*9);town(-t*71);
 let q=id==='caught'?1:ramp(.02,.98),x=155+638*q,y=456-270*sin(PI*q);
 oval(x,461,100-50*sin(PI*q),13,'#34324e4d');
 const grabbed=q>=.54;
 cat(x,y,1.65,q>.06&&q<.91?'jump':q>.91?'happy':'run',grabbed);
 if(!grabbed)ticket(753-207*ramp(0,.54,q),88+48*ramp(0,.54,q),.73,q*6);
 if(id==='caught'){girl(318,208,1.74,'happy',talk,0,false,.13,.94);burst(x+10,y-88,pulse(.1,.8))}
 else burst(x+44,y-65,pulse(.48,.8,q)*1.7);
 petals(-1.7);break}
 case 'exchange':{
 shop();hand(220,320,1.23);hand(743,320,1.23,true);
 camera(242+474*u,230-87*sin(PI*u),1.22,0,true);
 camera(721-474*u,241+127*sin(PI*u),1.2);burst(255,219,pulse(.68,1)*1.8);break}
 case 'compare':case 'haggle':{
 shop();money(480,119,1.12,40);
 for(let j=0;j<2;j++){const x=262+j*436;camera(x,288,1.4);box(x-85,417,170,64,paper,7,ink);txt(j?'$80':id==='haggle'&&u<.5?'$35':'$30',x,450,38,j?red:ink)}
 if(id==='compare'){at(260+u*436,290,1,0,()=>{oval(0,0,111,111,'#bdf8ff44',blue,11);line([77,83,168,174],ink,26)})}
 else {at(411,357-50*u,ramp(.31,.64),-.14,()=>{box(-67,-31,134,62,red,12);txt('− $5',0,0,37,paper)});burst(260,320,pulse(.48,.98)*2)}
 break}
 case 'cash':case 'cost':{
 shop();girl(270,220,1.95,id==='cash'?'happy':'sad',talk);if(id==='cash'){money(681,300-64*u,1.81,40);burst(681,215,pulse(.15,.95)*2)}else{camera(700,289,1.7);box(620,407,160,67,paper,8,ink,3);txt('$80',700,440,40,red)}break}
 case 'counter':case 'camera':case 'crack':case 'choice':case 'price':case 'new':case 'snap':{
 shop();
 if(id==='counter'||id==='snap'){
 girl(345+u*24,221,1.95,id==='snap'?'happy':'normal',talk,0,false,.04,1+u*.3);
 cat(760,461,1.87,'sit',false,true);camera(454+11*u,408-134*(id==='snap'?u:0),1.27);
 if(id==='snap'){alpha(pulse(.61,.73),()=>box(0,0,960,540,'#fff'));alpha(ramp(.72,.87),()=>at(480,266,1,-.1,()=>{box(-159,-176,318,372,'white',1,ink,3);box(-135,-157,270,273,'#f7bd8a');cat(0,91,1.76,'happy');txt('★',0,157,35,red)}))}
 }else if(id==='choice'||id==='price'||id==='new'){
 for(let j=0;j<2;j++){let x=275+j*407;camera(x,293,1.4+.15*j);
 box(x-74,417,148,64,paper,7,ink);txt(j?'$80':'$30',x,450,38,j?red:ink)}
 if(id==='price'){at(685,297,u*1.6+.01,0,()=>{line([-52,-52,52,52],red,11);line([-52,52,52,-52],red,11)});money(249,122,.98,40)}
 else {burst(268,283,pulse(.03,.94)*2.25);hand(113+u*129,365,1);if(id==='new')money(647,140-45*u,1,30)}
 }else{
 camera(490,252,2.45+.15*u,id==='crack'?.04*sin(t*37):0,id==='crack');
 if(id==='crack'){for(let k=0;k<3;k++){let x=630+45*k,y=75+k*28;line([x,y+39,x+24,y],red,6)}}
 }
 break}
 case 'slip':case 'refund':case 'return':case 'pay':{
 shop();const pay=id==='pay';
 hand(263,311,1.36);hand(706,311,1.36,true);
 if(id==='slip'){paperSlip(692-402*u,219,1.48);burst(319,225,pulse(.58,1)*2.3)}
 else{
 let a=ramp(.05,.52),m=ramp(.47,.92);
 camera(lerp(pay?682:280,pay?280:682,a),221-84*sin(PI*a),1.27,-.04,!pay);
 if(id!=='return')money(lerp(pay?309:693,pay?693:309,m),355-51*sin(m*PI),1.25,40);
 if(id==='refund'||pay)burst(pay?680:300,358,pulse(.74,1)*1.4);
 }
 break}
 case 'rain':case 'cold':case 'shelter':case 'open':case 'meet':case 'wet':case 'dash':{
 sky('rain',0);town(id==='dash'?-180*t:0);
 if(id==='cold'||id==='wet'){
 at(480,361,2.6,0,()=>{oval(0,7,116,10,'#45577962');cat(2*sin(t*52),24,1.14,'sit');});
 for(let j=0;j<4;j++)line([280+j*119,130,269+j*119,151,281+j*119,169,270+j*119,200],'#e9feff',4);
 }else if(id==='dash'){
 girl(288+u*202,160+walk*8,.91,'focus',talk,1,false,.16);cat(641-u*137,465,1.04,'run',false,true);
 }else{
 const q=id==='shelter'?1:id==='open'?u:0;
 girl(243+q*111,230,1.12,q>.5?'happy':'sad',talk,0,false,.03,.47+.62*q);
 cat(776-188*q,475,1.46,q>.9?'happy':'sit',false,true);
 if(q>.01){
 const handleX=271+145*q,handleY=410-57*q;
 at(handleX,handleY,1,.02,()=>{line([0,-9,0,-257*q],ink,6);umbrella(0,-257*q,1.3*q);oval(0,0,13,11,skin,ink,2)});
 }
 }
 g.save();if(id==='shelter'||id==='open'){g.beginPath();g.rect(0,0,960,540);const r=id==='open'?u:1;g.rect(271+145*r-268*r,410-314*r,536*r,460);g.clip('evenodd')}rain();g.restore();if(id==='shelter')burst(655,280,pulse(.04,.9)*.75);break}
 case 'milk':case 'warm':case 'cafe':case 'drink':{
 shop();
 girl(265,190,1.57,'happy',talk,0,false,.185,1);
 box(0,390,960,160,'#c9916a');cat(738,436,2,'happy',false,true);
 const x=id==='milk'?310+u*294:575;
 at(x,386,1,0,()=>{
 if(id==='milk'||id==='warm'){
 d('M-90 0Q-78 62 -43 63H43Q78 62 90 0Z','#5a7c8b',ink,4);oval(0,0,90,17,paper,ink,3);
 }else{oval(0,56,114,15,paper,ink,3);oval(71,5,39,32,null,ink,10);d('M-66 -36Q-65 49 -27 56H27Q65 49 66 -36Z',paper,ink,3);oval(0,-36,66,16,'#884333',ink,3);oval(0,-35,42,9,'#dfb378')}
 for(let i=0;i<3;i++){const a=t*3+i*2;g.beginPath();g.moveTo(-30+i*31,-58);g.bezierCurveTo(-45+i*33+sin(a)*25,-86,-20+i*32,-100,-32+i*35+sin(a)*17,-135);g.strokeStyle='#fff7dcab';g.lineWidth=5;g.stroke()}
 });
 break}
 default: garden(id,talk);
 }
}

function garden(id,talk){
 const u=ramp(.1,.85),bloom=id==='bloom'?u:id==='flower'||id==='gift'?1:0;
 const wilt=id==='wilt'?u:id==='rescue'?1:id==='recover'?1-u:0;
 sky('day',-t*12);town(-32);girl(229,234,1.88,bloom>.33?'happy':'normal',talk,0,false,.06,.81);
 box(0,442,960,110,'#946861');box(0,442,960,9,'#f7bc81');
 at(660,342,1,0,()=>{
 d('M-88 0 L-67 99 Q0 119 66 99 L89 0Z','#ce6653',ink,4);box(-99,-15,198,38,'#fb9864',9,ink,4);oval(0,-10,94,12,'#714342',ink,3);
 if(id==='waitseed'){alarm(0,-163,1+t*3,t*33,.94)}
 if(id==='seed'){oval(0,-185+175*u,11,8,'#ffe8a1',ink,2);hand(62,-188-55*u,1,true)}
 if(id==='week'){
 box(-222,-274,439,94,paper,11,ink,3);
 for(let k=0;k<7;k++){
 let x=-185+k*61;txt(['M','T','W','T','F','S','S'][k],x,-245,24,blue);
 if(k<=u*7)line([x-14,-213,x-4,-201,x+15,-222],'#288464',6)}
 }
 if(id==='water'||id==='rescue'){
 at(133,-174,1,-u*.57,()=>{box(-52,-62,104,124,'#8fcade',8,ink,3);d('M-51 11L-115 -52L-135 -48L-52 53Z','#8fcade',ink,3);oval(70,0,21,45,null,ink,6)});
 alpha(pulse(.01,1)*2,()=>{for(let j=0;j<16;j++){let a=(j*.172+t*1.92)%1;oval(8+sin(j)*18,-155+131*a,3,8,'#81d8fa','white',1)}})}
 if(id==='progress'){
 box(123,-242,20,235,paper,4,ink);
 for(let k=0;k<13;k++)line([123,-15-k*18,k%2?132:141,-15-k*18],ink,2);
 line([101,-22,101,-22-172*u],red,7);line([89,-5-172*u,101,-22-172*u,113,-5-172*u],red,5);
 }
 if(id==='gift'){at(0,29,.92,0,()=>{box(-86,-10,173,27,red,3);at(0,0,u,0,()=>{d('M0 0Q-96 -74 -75 4Q-74 42 0 0Q80 48 78 0Q90 -71 0 0',rose,ink,3);oval(0,0,16,16,red,ink,2)})})}
 const h=id==='grow'?u:id==='taller'?.61+.39*u:['wilt','rescue','recover'].includes(id)?.61:id==='bloom'||id==='flower'||id==='gift'||id==='progress'?1:0;
 if(h>.01)at(0,-12,h,.06*sin(t*3)+wilt*1.07,()=>{
 d('M0 0 Q24 -76 0 -170',null,'#245e52',10);
 d('M10 -54Q-64 -54 -81 -116Q-17 -124 10 -54 M10 -92Q78 -94 92 -158Q16 -148 10 -92',wilt>.55?'#b7a44b':'#63ae63','#25554f',4);
 oval(0,-175,15,25,'#6ab759',ink,3);
 if(bloom>.01)at(0,-170,bloom,t*.2,()=>{
 for(let j=0;j<12;j++)at(0,0,1,TAU*j/12,()=>oval(0,-47,16,39,'#ffcf4b','#a25238',2));oval(0,0,38,38,'#804436',ink,3);
 for(let j=0;j<21;j++)oval(sin(j*2.4)*sqrt(j)*6,cos(j*2.4)*sqrt(j)*6,3,3,'#edac53');
 });
 });if(bloom>.8)burst(0,-185,1.6);
 });petals(1);
}
function draw(canvas,id,progress,seconds,talk=false,which=0){
 g=canvas.getContext('2d');g.save();g.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);g.lineCap='round';g.lineJoin='round';t=seconds;p=clamp(progress);
 if(id==='delay'){
 railway(0);girl(232,252,2,'sad',talk);
 box(469,76,436,237,ink,13);txt('SEA LINE   /   03',687,123,26,paper);
 txt('16:36',585,210,49,paper);line([505,207,505+160*ramp(.1,.4),207],red,6);
 alpha(ramp(.35,.56),()=>{txt('16:48',796,210,49,gold);txt('+12 min',796,270,26,gold)});
 }else drawShot(id,talk,which);
 const v=g.createRadialGradient(480,257,220,480,257,609);
 v.addColorStop(0,'rgba(25,19,60,0)');v.addColorStop(1,'rgba(25,19,60,.21)');box(0,0,960,540,v);g.restore();
}
return {draw};
})();

