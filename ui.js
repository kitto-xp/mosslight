// Screens, story, input, saving and the main loop.
const HOURS=[['Dawn',[1.05,.9,.88]],['Day',[1.04,1.05,1]],['Dusk',[1.08,.76,.74]],['Night',[.5,.66,.95]]];
const TALE=['Oh. You can see me. It has been so long since anyone looked that I had begun to feel like the space between two candles.','I had a name once. My mother folded it into me on the night I woke, warm as bread, and whenever someone said it I knew exactly where my own feet were.','The Eldest took it. The one who taught me to walk, who counted the stars with me and saved me the last one. They grew afraid of being forgotten, and a stolen name is a very good lantern.','Now I am a little fire with nobody inside it. I cannot choose. I cannot go. I flicker where I am left, and the moths feel sorry for me.','But you have hands. Will you lend them? Not to fight them. Only to walk me far enough that I can ask why, and hear myself called again.'];
// lands change by the clock (3 to 5 minutes, the bridge far shorter) and weather holds for 18 to 30 seconds
let landLeft=200,veilT=0,swapped=false,skyLeft=24;
const stay=i=>BIOMES[i].kind=='bridge'?60+R()*30:180+R()*120;
const pickLand=()=>{const o=BIOMES.map((_,i)=>i).filter(i=>i!=land);return o[R()*o.length|0]};
function pickWeather(){const list=BIOMES[land].wx.filter(w=>w!=weather);weather=list[R()*list.length|0];skyLeft=18+R()*12;bolt=1.5}
function lands(dt){if((landLeft-=dt)<0&&!veilT){veilT=.001;swapped=false;W.calm=true}
if(!veilT)return 0;veilT+=dt;if(veilT>=6&&!swapped){swapped=true;land=pickLand();landLeft=stay(land);if(!BIOMES[land].wx.includes(weather))pickWeather();relay()}
if(veilT>=12){veilT=0;W.calm=false;W.runIn=6;return 0}
return veilT<5?smooth(veilT/5):veilT<7?1:smooth((12-veilT)/5)}
let lastStart=-1;
function newLands(i,left){if(i===undefined){do i=R()*BIOMES.length|0;while(i===lastStart);lastStart=i}land=i;landLeft=left??stay(i);veilT=0;weather=0;skyLeft=20}
let state='menu',clock=0,prev=0,weather=0,hour=1,flash=0,bolt=4,line=0,typed=0,typing,save=null,best=0;
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
save=read('kitto-run');best=read('kitto-best')||0;const set=read('kitto-set')||{};
for(const id of['mv','sv','br','se']){if(set[id]!==undefined)$(id).value=set[id];$(id).oninput=()=>{set[id]=$(id).value;store('kitto-set',set);volumes()}}
function title(h){$('head').innerHTML=h.split('<br>').map(w=>[...w].map(c=>c==' '?' ':`<i>${c}</i>`).join('')).join('<br>')}
function menu(h,msg){title(h);$('msg').textContent=msg;$('menu').hidden=false;$('talk').hidden=true;$('resume').hidden=state!='pause';$('cont').hidden=state!='menu'||!save;$('home').hidden=state=='menu';$('new').hidden=false;$('opt').hidden=false;$('pause').hidden=$('pad').hidden=$('warn').hidden=true}
function play(){audioStart();state='play';$('menu').hidden=$('talk').hidden=$('set').hidden=true;$('pause').hidden=$('pad').hidden=false;document.activeElement.blur()}
function pause(){if(state!='play'||W.die)return;state='pause';W.dir=0;W.hold=false;held.l=held.r=false;save={x:W.x,time:W.time,bonus:W.bonus,land,landLeft};store('kitto-run',save);menu('Paused',`Saved. ${score()} so far.`)}
function over(){state='over';const s=score(),record=s>best;best=Math.max(best,s);store('kitto-best',best);save=null;store('kitto-run',null);menu('You faded',`${W.why} You scored ${s}. ${record?'A new best.':'Best '+best+'.'}`)}
function say(){clearInterval(typing);typed=0;typing=setInterval(()=>{typed++;$('line').textContent=TALE[line].slice(0,typed);if(typed%3==0)SFX.blip();if(typed>=TALE[line].length)clearInterval(typing)},28)}
// phones: go full screen and hold landscape where the browser allows it
function wide(){if(!matchMedia('(pointer:coarse)').matches)return;try{const f=document.documentElement.requestFullscreen;if(f)f.call(document.documentElement).then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function startRun(){clearInterval(typing);newLands();freshWorld();play()}
$('new').onclick=()=>{wide();audioStart();newLands();freshWorld();state='talk';$('menu').hidden=true;$('talk').hidden=false;line=0;say()};
$('next').onclick=()=>{SFX.ui();if(typed<TALE[line].length){clearInterval(typing);typed=TALE[line].length;$('line').textContent=TALE[line]}else if(++line<TALE.length)say();else startRun()};
$('skip').onclick=startRun;
$('cont').onclick=()=>{let x=save.x;newLands(save.land||0,save.landLeft);freshWorld(x,save.time,save.bonus);W.far=x;W.why='';play()};
$('home').onclick=()=>{state='menu';newLands();freshWorld();menu('Mosslight','A nameless one is waiting for your hands.')};$('resume').onclick=play;$('pause').onclick=pause;$('opt').onclick=()=>{$('menu').hidden=true;$('set').hidden=false};$('back').onclick=()=>{$('set').hidden=true;$('menu').hidden=false};
const KEY={KeyW:'j',ArrowUp:'j',Space:'j',KeyS:'s',ArrowDown:'s',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'},held={l:false,r:false};
function press(k,on){if(state!='play')return;if(k=='j'){if(on)jump()}else if(k=='s')slide(on);else{held[k]=on;W.dir=on?(k=='r'?1:-1):held.r?1:held.l?-1:0}}
addEventListener('keydown',e=>{if(e.code=='Escape'){state=='pause'?play():pause();return}const k=KEY[e.code];if(!k||state!='play')return;e.preventDefault();if(!e.repeat)press(k,true)});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)press(k,false)});
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.k,true)};b.onpointerup=b.onpointercancel=()=>press(b.dataset.k,false)});
const swipeAt=e=>turned?-e.clientX:e.clientY;let swipe=null;canvas.onpointerdown=e=>swipe=swipeAt(e);canvas.onpointerup=e=>{if(swipe===null)return;const d=swipeAt(e)-swipe;swipe=null;if(d>40/$('se').value){press('s',true);press('s',false)}else press('j',true)};
document.querySelectorAll('button').forEach(b=>{b.addEventListener('pointerenter',()=>SFX.hover());b.addEventListener('click',()=>{audioStart();SFX.ui()})});addEventListener('pointerdown',()=>audioStart(),{once:true});
addEventListener('blur',()=>{held.l=held.r=false;W.dir=0;W.hold=false});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
const faceG=$('face').getContext('2d');$('face').width=$('face').height=768;
function drawFace(t,dt){faceG.setTransform(1,0,0,1,0,0);faceG.clearRect(0,0,768,768);faceG.setTransform(5.4,0,0,5.4,384-100*5.4,384-112*5.4);drawKitto(faceG,{mode:'idle',ph:0,speed:0,jumps:0,keep:true},t,dt)}
function loop(ms){requestAnimationFrame(loop);const dt=Math.min(.033,(ms-prev)/1000||0);prev=ms;if(state!='pause')clock+=dt;const live=state=='pause'?0:dt;
const storm=weather==3||weather==4;if(state=='play'){update(dt,storm);if(W.die<0)over()}
const veil=state=='play'||state=='pause'?lands(live):0;
const t=W.time,i=Math.floor(t/40+1)%4,f=smooth(clamp((t/40%1-.6)/.4)),a=HOURS[i][1],b=HOURS[(i+1)%4][1];
if(state=='play'&&(skyLeft-=dt)<0)pickWeather();
if(weather==3&&state=='play'&&(bolt-=dt)<0){bolt=5+R()*7;flash=.6;SFX.thunder()}flash*=Math.exp(-dt*6);
const dim=[1,.95,.86,.72,.9][weather];post.uniforms.tint.value.set(...a.map((v,k)=>lerp(v,b[k],f)*dim));
const titleShot=state=='menu'||state=='talk';
animateHero(titleShot?'idle':heroMode(),clock,live);placeHero(clock,live);
const lead=titleShot?0:W.face*3;W.camX=lerp(W.camX,W.x+lead,Math.min(1,live*2.5));W.camY=lerp(W.camY,CAMY+Math.max(0,W.y)*.6,Math.min(1,live*3));
const shake=W.shake>0?W.shake*.5:0;frame(W.camX+(R()-.5)*shake,W.camY+(R()-.5)*shake);
backdrop(camera.position.x,camera.position.y);particles(W.camX,clock,weather,live);
const u=post.uniforms,p=hero.position.clone().project(camera);u.hero.value.set(p.x*.5+.5,p.y*.5+.5);u.blur.value=state=='play'&&!W.die?clamp(Math.abs(W.vx)-2,0,8)*.0027:0;u.flash.value=flash;u.br.value=+$('br').value;u.time.value=clock%60;u.veil.value=veil*.99;u.mist.value=lerp(u.mist.value,weather==4?.45:0,Math.min(1,live*1.5));
present();
if(state=='talk')drawFace(clock,live);
// painted title screen with drifting fireflies
const cover=$('cover');cover.hidden=state!='menu';if(!cover.hidden){const g=cover.getContext('2d');g.drawImage(COVER,0,0);for(let i=0;i<60;i++){const x=(i*277+Math.sin(clock*.4+i)*60+1600)%1600,y=(i*149%760)+80+Math.sin(clock*.7+i*2)*30,r=3+Math.sin(clock*2+i)*2;g.globalAlpha=.85;g.fillStyle='#e4ff9a';g.shadowColor='#d8ff8a';g.shadowBlur=18;g.beginPath();g.arc(x,y,Math.max(1,r),0,TAU);g.fill()}g.globalAlpha=1;g.shadowBlur=0}
const run=state=='play'&&W.obs.find(o=>o.run&&o.wait>0);$('warn').hidden=!run;if(run)$('warn').style[run.run<0?'left':'right']='20px',$('warn').style[run.run<0?'right':'left']='auto';
$('score').textContent=titleShot?'':score();$('sub').textContent=titleShot?'':`Best ${Math.max(best,score())}\n${BIOMES[land].name}\n${HOURS[i][0]}, ${WEATHER[weather].toLowerCase()}`;
soundscape(live,{playing:state=='play',weather,night:i==3})}
const COVER=coverArt();freshWorld();menu('Mosslight','A nameless one is waiting for your hands.');requestAnimationFrame(loop);
