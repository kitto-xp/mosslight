// Kitto (drawn live) and the creatures (pre-drawn animation frames).
const INK='#171019';
function limb(g,p,w,fill){g.lineCap=g.lineJoin='round';for(const[c,s]of[[INK,w+7],[fill,w]]){g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(q=>g.lineTo(...q));g.stroke()}}
const bend=(x,y,a,b,l1,l2)=>{const k=[x+Math.sin(a)*l1,y+Math.cos(a)*l1];return[[x,y],k,[k[0]+Math.sin(a-b)*l2,k[1]+Math.cos(a-b)*l2]]};
const GAIT=[[28,18],[12,42],[-8,32],[-24,28],[-12,70],[14,118],[44,95],[46,34]];
function gait(p){const n=8,x=((p%1)+1)%1*n,i=x|0,t=x-i;return[0,1].map(k=>{const a=GAIT[(i+7)%n][k],b=GAIT[i][k],c=GAIT[(i+1)%n][k],d=GAIT[(i+2)%n][k];return(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))))*PI/180})}
const DARK='#070911';
// The Nameless: a black head with white eyes, wrapped in white fire
function flame(g,cx,cy,r,ang,len,t,fill,k){const ux=Math.sin(ang),uy=-Math.cos(ang),px=-uy,py=ux,wig=s=>Math.sin(t*9+s+k)*r*.14,at=(a,b)=>[cx+px*a+ux*b,cy+py*a+uy*b],base=Math.atan2(py,px);
g.beginPath();g.arc(cx,cy,r,base,base+PI);g.bezierCurveTo(...at(-r*1.05,r*.8+wig(1)),...at(-r*.2+wig(2),len*.62),...at(wig(3)*2,len));g.bezierCurveTo(...at(r*.15+wig(4),len*.66),...at(r*1.1+wig(5),r*.95),...at(r,0));g.closePath();g.fillStyle=fill;g.fill()}
function drawKitto(g,k,t,dt){if(!k.keep)g.clearRect(0,0,192,192);const{mode,speed}=k,f=clamp(speed/7),slide=mode=='slide',hurt=mode=='hurt';
const r=slide?19:25,x=100,y=slide?149:139+Math.sin(t*2.8)*2.5*(1-f);
// the fire stands tall at rest, streams back when moving and flips upward when falling
let ang=-f*1.05,len=r*(2.75-f*.1);if(mode=='jump'){ang=-.45-f*.3;len=r*3}if(mode=='fall'){ang=-f*.35;len=r*3.1}if(slide){ang=-1.5;len=r*3.4}
g.shadowColor='#cfefff';g.shadowBlur=20;flame(g,x,y,r*1.42,ang,len*1.12,t,'#d6efff99',0);g.shadowBlur=8;flame(g,x,y,r*1.22,ang,len,t,'#ffffff',2);g.shadowBlur=0;
for(let i=0;i<3;i++){const p=(t*1.3+i/3)%1,d=len*(.75+p*.55);dot(g,x+Math.sin(ang)*d+Math.sin(t*5+i*2)*5,y-Math.cos(ang)*d,3.4*(1-p),3.4*(1-p),'#ffffff')}
dot(g,x+1,y+2,r*.92,r*.88,DARK);
const shut=t%3.4<.13?.12:hurt?.28:mode=='jump'?1.15:1,s=r/25;g.shadowColor='#fff';g.shadowBlur=6;
dot(g,x-4*s,y+1,5.5*s,Math.max(1,8*s*shut),'#fff',-.12);dot(g,x+13*s,y,4.6*s,Math.max(1,7*s*shut),'#fff',.14);g.shadowBlur=0}
function frames(n,w,h,draw){return Array.from({length:n},(_,i)=>make(w,h,g=>draw(g,i/n)))}
// a gloom serpent: no legs, a rippling body of shadow with glowing spines
const serpentFrames=()=>frames(10,384,192,(g,p)=>{const wave=i=>Math.sin(p*TAU+i*.75)*(6+i*1.4);g.shadowColor='#7fffd0';g.shadowBlur=12;
for(let i=13;i>=0;i--){const x=292-i*19,y=132+wave(i)*.75-(i<3?(3-i)*9:0),r=36-i*2.1;
shape(g,`M${x-6} ${y-r*.7}Q${x-16} ${y-r-20} ${x-26} ${y-r-14}Q${x-12} ${y-r*.7} ${x+8} ${y-r*.6}Z`,'#8fffd8','#0a2a24',2);dot(g,x,y,r,r*.92,grad(g,x,y-r,x,y+r,'#3d6f6a','#15283a','#070b14'));g.strokeStyle='#8fffd855';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r*.7,.3,PI-.3);g.stroke();dot(g,x-3,y-r*.35,r*.16,r*.16,'#bfffe6')}
const y=96+wave(0)*.6;shape(g,`M268 ${y-6}C268 ${y-44} 322 ${y-52} 352 ${y-20}C376 ${y-2} 372 ${y+18} 346 ${y+20}C356 ${y+30} 340 ${y+44} 314 ${y+40}C286 ${y+40} 268 ${y+24} 268 ${y-6}Z`,grad(g,290,y-45,340,y+40,'#4f8a80','#16283a','#05080f'),'#060a12',4);
for(const d of[-1,1])shape(g,`M${296+d*8} ${y-32}Q${270+d*14} ${y-78} ${236+d*20} ${y-74}Q${270+d*8} ${y-56} ${286+d*8} ${y-28}Z`,'#c9fff0','#0a2a24',3);
g.shadowColor='#eaffff';g.shadowBlur=14;dot(g,322,y-12,9,13,'#f2fffd',.25);dot(g,348,y-8,6,10,'#f2fffd',-.2);dot(g,324,y-11,2.6,9,'#061018');dot(g,349,y-7,2,7,'#061018');
for(const x of[322,338,352])shape(g,`M${x} ${y+19}L${x+4} ${y+33}L${x+9} ${y+18}Z`,'#f2fffd','#0a1020',1.5)});
// a lantern wisp: a floating lamp-spirit with ribbon tails
const lanternFrames=()=>frames(10,256,192,(g,p)=>{const w=(k,a=8)=>Math.sin(p*TAU+k)*a;g.translate(0,w(0,5));g.lineCap='round';
for(let i=0;i<4;i++){g.strokeStyle=['#ffd98a','#ff9ec4','#c9a2ff','#ffd98a'][i];g.lineWidth=7-i;g.beginPath();g.moveTo(108+i*14,120);g.bezierCurveTo(80+i*20+w(i),145,100+i*18-w(i+1),165,70+i*30+w(i+2,14),186);g.stroke()}
g.shadowColor='#ffd98a';g.shadowBlur=26;shape(g,'M128 30C180 34 190 96 160 128C148 140 108 140 96 128C66 96 76 34 128 30Z',grad(g,100,30,160,135,'#fff6cf','#ffb45a','#8a3a5a'),'#2a1020',4);g.shadowBlur=0;
g.strokeStyle='#7a3a3a88';g.lineWidth=3;for(const x of[-30,0,30]){g.beginPath();g.moveTo(128,32);g.quadraticCurveTo(128+x*1.7,80,128+x*.7,134);g.stroke()}
shape(g,'M104 34C108 10 148 10 152 34Z','#3a1c30','#12060e',3);dot(g,112,80,9,13,'#1a0812');dot(g,146,80,9,13,'#1a0812');dot(g,115,76,3,4,'#fff');dot(g,149,76,3,4,'#fff');dot(g,129,106,7,9+w(0,2),'#1a0812')});
// a veil jelly: a glassy dome trailing long soft threads
const jellyFrames=()=>frames(10,256,192,(g,p)=>{const s=Math.sin(p*TAU),w=34+s*5;g.translate(0,s*5);g.lineCap='round';g.shadowColor='#e2a8ff';g.shadowBlur=18;
for(let i=0;i<7;i++){const x=92+i*12;g.strokeStyle=i%2?'#ffc2eebb':'#a8e8ffbb';g.lineWidth=3;g.beginPath();g.moveTo(x,100);g.bezierCurveTo(x+Math.sin(p*TAU+i)*18,130,x-Math.sin(p*TAU+i*2)*18,155,x+Math.sin(p*TAU+i)*12,184);g.stroke()}
shape(g,`M${128-w*1.7} 104C${128-w*1.6} ${16-s*6} ${128+w*1.6} ${16-s*6} ${128+w*1.7} 104Q${150} 90 ${150-w*.3} 108Q128 92 106 108Q${106-w*.3} 90 ${128-w*1.7} 104Z`,grad(g,128,30,128,108,'#ffffffee','#c49bffcc','#4a5ab0aa'),'#e8d8ff',2.5);g.shadowBlur=0;dot(g,112,72,7,10,'#1c1040');dot(g,146,72,7,10,'#1c1040');dot(g,114,69,2.5,3,'#fff');dot(g,148,69,2.5,3,'#fff');dot(g,92,54,10,5,'#ffffffaa',-.6)});
const phantomFrames=()=>frames(12,256,192,(g,p)=>{const w=(k,a=9)=>Math.sin(p*TAU+k)*a;g.translate(0,w(0,5));
// long torn shroud streaming behind, then the hood, a cracked pale mask and reaching claws
g.shadowColor='#8fd4ff';g.shadowBlur=18;
shape(g,`M118 30C74 30 66 70 72 98C50 108 40 ${128+w(1)} 8 ${126+w(2,14)}C30 ${142+w(2)} 44 140 58 134C50 152 34 ${160+w(3)} 22 ${182+w(3)}C58 ${174+w(3)} 72 156 82 148C82 166 78 ${176+w(4)} 70 ${190}C104 178 110 160 114 150C122 168 138 ${170+w(5)} 150 ${184+w(5)}C150 162 146 150 150 140C170 146 184 ${140+w(1)} 204 ${152+w(1,12)}C194 130 184 118 182 98C192 60 168 30 138 30C142 18 156 12 ${170+w(4,7)} 16C152 0 122 10 118 30Z`,grad(g,100,10,150,185,'#4a5a8c','#1c2450','#05070f'),'#a9d8ff',3);
g.shadowBlur=0;g.strokeStyle='#8fc4ff55';g.lineWidth=3;for(let i=0;i<4;i++){g.beginPath();g.moveTo(96+i*18,104);g.quadraticCurveTo(84+i*18+w(i),140,62+i*24+w(i+1),166);g.stroke()}
shape(g,'M128 40C100 40 90 62 94 88C100 104 112 108 130 106C154 108 168 94 170 76C170 54 154 40 128 40Z','#03040a','#6f9fd0',3);
g.shadowColor='#e8ffff';g.shadowBlur=12;shape(g,'M134 52C114 52 108 66 112 80C116 90 122 94 126 102L134 96L140 104L147 95C158 90 164 80 163 70C160 56 148 52 134 52Z',grad(g,112,52,160,100,'#ffffff','#9fc4d8'),'#0a1020',3);g.shadowBlur=0;
dot(g,127,73,6,10,'#05070f',.35);dot(g,151,72,5,9,'#05070f',-.35);g.strokeStyle='#33506e';g.lineWidth=2;g.beginPath();g.moveTo(141,53);g.lineTo(137,62);g.lineTo(143,68);g.stroke();dot(g,128,74,2.2,2.6,'#8ff6ff');dot(g,150,73,2,2.4,'#8ff6ff');
for(const[x,y,k]of[[180,112,0],[96,120,2]]){g.save();g.translate(x+w(k,5),y+w(k+1,4));shape(g,'M-16 -6C0 -12 14 -6 22 4C30 6 36 14 36 22C28 12 22 12 20 14C24 20 24 28 22 32C16 20 10 18 6 18C8 24 6 30 2 34C0 22 -8 14 -16 8Z',grad(g,-16,-8,34,30,'#d8ecff','#48608a'),'#0a1020',3);g.restore()}
g.shadowColor='#bff';g.shadowBlur=16;for(let i=0;i<3;i++){const q=(p+i/3)%1;dot(g,66-q*46,110+i*22+w(i,6),4*(1-q),4*(1-q),'#bfeaff')}});
