// Player physics, endless terraced terrain, hazards, runners and collisions.
const GRAV=34,JUMP=12.8,WALK=6.4,STEP=1.6;
const OBS=obstacleArt(),OM={};for(const k in OBS)OM[k]=material(tex(OBS[k]));
const serpentMats=serpentFrames().map(c=>material(tex(c))),GHOSTS=[phantomFrames,lanternFrames,jellyFrames].map(f=>f().map(c=>material(tex(c))));
const heroCanvas=make(384,384,()=>{}),heroG=heroCanvas.getContext('2d');heroG.setTransform(2,0,0,2,0,0);const heroTex=tex(heroCanvas);
const HS=2.3,hero=sprite(material(heroTex),HS,HS,0,1,25),shade=sprite(material(glow,{color:0,opacity:.55}),1.2,.3,0,.05,19);
const stars=[0,1,2,3].map(()=>sprite(material(glow,{color:0xffe25a}),.34,.34,0,0,26));
const bit=new THREE.CircleGeometry(.07,12);let bits=[];
function burst(x,y,n,color,up=2,size=1){for(let i=0;i<n&&bits.length<90;i++){const m=new THREE.Mesh(bit,new THREE.MeshBasicMaterial({color,transparent:true,depthTest:false}));m.renderOrder=28;m.scale.setScalar(size*(.6+R()));m.position.set(x+R()*.5-.25,y+R()*.5,0);scene.add(m);bits.push({m,vx:R()*3-1.5,vy:R()*up,a:.6+R()*.4})}}
const halo=sprite(material(glow,{color:0x7fd0ff,opacity:.28,blending:THREE.AdditiveBlending}),3,3,0,0,24);
const ringT=tex(make(128,128,g=>{g.strokeStyle='#dff8ff';g.lineWidth=8;g.beginPath();g.ellipse(64,64,56,56,0,0,TAU);g.stroke()}));
const rings=[0,1,2].map(()=>({m:sprite(material(ringT,{opacity:0,blending:THREE.AdditiveBlending}),1,1,0,0,24),a:0}));
// kind: [width, height, hit width, hit bottom, hit top]
const KIND={rock:[1.2,1,.8,0,.78],log:[1.8,.9,1.4,0,.66],spikes:[1.7,.85,1.4,0,.66],thorns:[1.9,.95,1.4,0,.68],plant:[1.2,1.4,.7,0,1.05],mush:[1,1,.5,0,.65],mushTeal:[1.1,1.35,.5,0,.95],mushTrio:[2,1.4,1.3,0,.8],mushGold:[1.7,1.1,1.1,0,.62],mushBig:[2.8,3.1,1.3,0,2.6],beam:[2.3,1.53,1.5,.72,1.18],serpent:[2.8,1.4,1.7,0,.86],phantom:[2,1.5,.9,.72,1.5],boulder:[1.5,1.5,1,0,1.2]};
let W=null;
function scrap(m){scene.remove(m);m.material.map.dispose();m.material.dispose()}
function freshWorld(x=4,time=0,bonus=0){if(W){W.obs.forEach(o=>scene.remove(o.m));W.solids.forEach(dropSolid);W.falling.forEach(f=>scrap(f.m));W.pits.forEach(p=>scrap(p.m));bits.forEach(b=>{scene.remove(b.m);b.m.material.dispose()});bits=[]}
W={x,y:0,vx:0,vy:0,face:1,dir:0,jumps:0,ground:true,slide:0,hold:false,landT:0,stun:0,slow:0,die:0,why:'',time,bonus,far:x,min:x-6,ph:0,spin:1,shake:0,gen:x-30,h:0,runIn:7,calm:false,slideCd:0,flash:0,falling:[],sy:1,sq:0,obs:[],solids:[],pits:[],camX:x+3,camY:CAMY};
ground(x-30,x+14,0);W.gen=x+14;generate()}
const dropSolid=s=>s.plank?scene.remove(s.m):scrap(s.m);
const bridge=()=>BIOMES[land].kind=='bridge';
// wipe the track around the player and lay fresh ground in the new land (done while the veil hides it)
function relay(){W.obs.forEach(o=>scene.remove(o.m));W.solids.forEach(dropSolid);W.pits.forEach(p=>scrap(p.m));W.falling.forEach(f=>scrap(f.m));W.obs=[];W.solids=[];W.pits=[];W.falling=[];W.h=0;W.y=0;W.vy=0;ground(W.x-30,W.x+16,0);W.gen=W.x+16;W.far=W.x;generate()}
const level=()=>Math.floor(W.time/25),pace=()=>Math.pow(1.025,level()),score=()=>Math.floor(W.far-4)+W.bonus;
// a stage of rock or ruined masonry, solid all the way down
function ground(x0,x1,top){const w=x1-x0,depth=top+6,c=terrainArt(BIOMES[land],w,depth,(R()*1e6|0)+1);
const cw=c.width/64,ch=c.height/64,m=sprite(material(tex(c)),cw,ch,(x0+x1)/2,top+30/64-ch/2,14);W.solids.push({x0,x1,top,m})}
function obstacle(kind,x,base=0){const[w,h]=KIND[kind],mat=kind=='serpent'?serpentMats[0]:kind=='phantom'?GHOSTS[0][0]:OM[kind];
const m=sprite(mat,w,h,x,base+h/2-(kind=='beam'?.06:.09),20);if(!['boulder','phantom','beam'].includes(kind)){const sh=new THREE.Mesh(unit,material(glow,{color:0,opacity:.6}));sh.scale.set(1.15,.2,1);sh.position.y=-.45;sh.renderOrder=19;m.add(sh)}
const o={kind,x,base,m,cool:0,look:R()*GHOSTS.length|0,done:false,passed:false,run:0,t:0};W.obs.push(o);return o}
function chasm(x,top){const w=2.1+Math.min(1.3,level()*.2)+R()*.4,c=chasmArt(BIOMES[land],w,(R()*1e6|0)+1),cw=c.width/64,ch=c.height/64;
W.pits.push({x0:x,x1:x+w,top,m:sprite(material(tex(c)),cw,ch,x+w/2,top+24/64-ch/2,12)});return w}
function plank(x,weak){const m=sprite(OM.plank,1.45,.62,x+.7,-.25,14);W.solids.push({x0:x,x1:x+1.4,top:0,m,plank:true,weak,t:0})}
// planks that give way are always separated by at least two sound ones
function deck(x){const n=9+(R()*5|0),bad=2+(R()*(n-4)|0),bad2=n>11?bad+3+(R()*2|0):-1;for(let i=0;i<n;i++){plank(x+i*1.4,i==bad||i==bad2);if(i%3==0){const p=sprite(OM.post,.4,1.6,x+i*1.4,.55,9);W.solids.push({x0:x+i*1.4,x1:x+i*1.4,top:-99,m:p,plank:true})}}return n*1.4}
// Every feature is followed by clear ground long enough to land and react.
function generate(){while(W.gen<W.far+34){const L=level(),x=W.gen,gap=Math.max(4.6,8-L*.4)+R()*3,roll=R();
if(bridge()){const n=deck(x);if(R()<.55){const k=['spikes','log','mush','rock'];obstacle(k[R()*4|0],x+n-1.5,0)}W.gen=x+n;if(R()<.3){const w=2+R()*.5;W.pits.push({x0:W.gen,x1:W.gen+w,top:0,m:sprite(material(tex(make(4,4,()=>{}))),1,1,0,-30,1)});W.gen+=w}}
else if(roll<.17){const w=chasm(x,W.h);ground(x+w,x+w+gap,W.h);W.gen=x+w+gap}
else if(roll<.37&&x>24){const up=W.h==0||(W.h<STEP*2-.1&&R()<.55);W.h+=up?STEP:-STEP;const n=gap+3+R()*4;ground(x,x+n,W.h);if(R()<.4+L*.1)obstacle(R()<.5?'rock':'spikes',x+n*.62,W.h);W.gen=x+n}
else{const kinds=['rock','log','spikes','thorns','plant','mush','mushTeal','mushTrio','mushGold','mushBig','beam'],kind=kinds[R()*kinds.length|0],lead=kind=='beam'?2:1;let end=x+lead;obstacle(kind,end,W.h);
if(L>0&&R()<Math.min(.6,L*.15)){const next=kind=='beam'?'rock':R()<.5?'beam':'thorns';end+=Math.max(6.4,7*pace());obstacle(next,end,W.h)}
ground(x,end+gap,W.h);W.gen=end+gap}}}
const under=x=>{let best=null;for(const s of W.solids)if(x>s.x0-.05&&x<s.x1+.05&&(!best||s.top>best.top))best=s;return best};
const groundAt=x=>{const s=under(x);return s?s.top:null};
const pitAt=x=>W.pits.find(p=>x>p.x0&&x<p.x1);
function solidUnder(x,fromY,toY){let best=null;for(const s of W.solids)if(x>s.x0-.12&&x<s.x1+.12&&fromY>=s.top-.02&&toY<=s.top&&(!best||s.top>best.top))best=s;return best}
function shockwave(){const r=rings.find(r=>r.a<=0)||rings[0];r.a=1;r.m.position.set(W.x,W.y+.15,0);burst(W.x,W.y,18,0xbfe8ff,-3,1)}
function jump(){if(W.die||W.jumps>=2)return;if(!W.ground&&W.jumps==0&&!(W.coyote>0))W.jumps=1;W.coyote=0;const second=W.jumps==1;W.vy=second?JUMP*.86:JUMP;W.jumps++;W.ground=false;W.slide=0;W.sq=-.22;if(second)shockwave();SFX.jump(second);burst(W.x,W.y,6,0xd8c8a0,1)}
// one short slide per press, then a breather
function slide(on){if(!on||W.die)return;if(!W.ground){W.vy=Math.min(W.vy,-14);return}if(W.slide>0||W.slideCd>0)return;W.slide=.6;W.slideCd=1.35;W.sq=.18;SFX.slide()}
function die(why){if(W.die)return;W.die=1.4;W.why=why;W.stun=0;burst(W.x,W.y,44,0x181424,4,1.6);SFX.die()}
function hurt(){if(W.calm)return;W.shake=.3;W.flash=1.2;SFX.hit();SFX.chirp();if(W.stun>0)return die('Two blows within five seconds.');W.stun=5}
function spawnRunner(){const kind=(bridge()?['phantom']:['serpent','phantom','boulder'])[bridge()?0:R()*3|0],side=R()<.7?1:-1;
if(W.pits.some(p=>p.x1>W.x-6&&p.x0<W.x+8)){W.runIn=1;return}
const o=obstacle(kind,W.x+side*18,W.y);o.run=-side;o.wait=1;o.m.visible=false}
function moveRunner(o,dt){const[,h]=KIND[o.kind];if(o.wait>0){o.wait-=dt;o.x=W.x-o.run*(o.run<0?12:9);if(o.wait<=0){o.m.visible=true;o.t=0;o.base=groundAt(o.x)??W.y;o.kind=='serpent'?SFX.serpent():o.kind=='phantom'?[SFX.phantom,SFX.lantern,SFX.jelly][o.look]():SFX.rumble()}return}
o.x+=o.run*(o.kind=='serpent'?4.6:o.kind=='phantom'?3.6:4)*pace()*smooth(clamp(o.t/.7))*dt;const g=groundAt(o.x);let y;
if(o.kind=='phantom'){o.m.material=GHOSTS[o.look][(o.t*12|0)%GHOSTS[o.look].length];o.base=lerp(o.base,g??o.base,Math.min(1,dt*3));y=o.base+1.15+Math.sin(o.t*4)*.07}
else if(o.kind=='serpent'){o.m.material=serpentMats[(o.t*13|0)%10];if(g!==null)o.base=lerp(o.base,g,Math.min(1,dt*9));const p=pitAt(o.x);y=o.base+h/2-.1+(p?Math.sin((o.x-p.x0)/(p.x1-p.x0)*PI)*1.6:0);if(R()<.25)burst(o.x-o.run*.7,o.base,1,0xbfae8a,1)}
else{if(pitAt(o.x))o.fell=true;if(o.fell)o.base-=dt*7;else if(g!==null){if(g>o.base+.3){burst(o.x,o.base+.4,14,0x8a8470,4,2);o.gone=true;return}o.base=Math.max(g,o.base-dt*9)}
o.m.rotation.z-=o.run*dt*5.5;y=o.base+h/2-.1+Math.abs(Math.sin(o.t*9))*.1;if(R()<.3)burst(o.x,o.base,1,0xbfae8a,1)}
o.m.position.set(o.x,y,0);o.m.scale.x=KIND[o.kind][0]*(o.kind=='serpent'?o.run:1)}
function update(dt,storm){if(W.die){W.die-=dt;return}W.time+=dt;const base=WALK*pace(),py=W.y,px=W.x;
let top=base*(W.stun>0||W.slow>0?.6:1);if(storm)top*=W.dir>0?.62:.9;
if(W.dir)W.face=W.dir;const sliding=W.slide>0&&W.ground;
W.vx+=((sliding?W.face*base*1.25:W.dir*top)-W.vx)*Math.min(1,dt*(W.dir||sliding?8:11));let nx=Math.max(W.min,W.x+W.vx*dt);
const side=Math.sign(nx-W.x)*.3;if(W.solids.some(s=>s.top>W.y+.12&&nx+side>s.x0&&nx+side<s.x1&&!(W.x+side>s.x0&&W.x+side<s.x1))){nx=W.x;W.vx=0}
W.x=nx;W.far=Math.max(W.far,W.x);W.min=Math.max(W.min,W.x-12);
W.stun-=dt;W.slow-=dt;W.shake-=dt;W.landT-=dt;W.flash-=dt;W.slideCd-=dt;W.slide-=dt;W.sq*=Math.exp(-dt*9);
// stay low until clear of an overhead trunk
if(W.slide<=0&&W.slide>-dt-.001&&W.obs.some(o=>o.kind=='beam'&&Math.abs(W.x-o.x)<1.6&&!o.done))W.slide=.08;
W.vy-=GRAV*(W.vy<0?1.25:1)*dt;W.y+=W.vy*dt;const was=W.ground;W.ground=false;
W.coyote=was?.1:W.coyote-dt;const s=W.vy<=0&&solidUnder(W.x,py,W.y);if(s){if(!was&&W.vy<-9){SFX.land();W.landT=.16;W.sq=.3;burst(W.x,s.top,9,0xd8c8a0,1.4)}W.y=s.top;W.vy=0;W.jumps=0;W.ground=true}
const hole=pitAt(W.x);if(W.y<(hole?hole.top:0)-2.2){if(W.calm){W.y=1;W.vy=10}else return die('The chasm swallowed them.')}
// weak planks shudder underfoot, then fall
for(const p of W.solids){if(!p.weak)continue;if(!p.t&&W.ground&&W.y<.1&&W.x>p.x0&&W.x<p.x1){p.t=.001;SFX.creak()}if(p.t){p.t+=dt;p.m.position.x=(p.x0+p.x1)/2+Math.sin(p.t*60)*.05;if(p.t>.55&&!W.calm){p.gone=true;W.falling.push({m:p.m,v:0});SFX.crack();burst(p.x0+.7,0,10,0x8a7458,2,1.4)}}}
W.solids=W.solids.filter(p=>!p.gone);W.falling=W.falling.filter(f=>{f.v-=20*dt;f.m.position.y+=f.v*dt;f.m.rotation.z+=dt*2;if(f.m.position.y<-12){scene.remove(f.m);return false}return true});
if(bridge()&&W.ground&&Math.abs(W.vx)>1&&R()<dt*1.6)SFX.creak();
if(W.ground&&Math.abs(W.vx)>.6){const b=W.ph;W.ph+=dt*(.7+Math.abs(W.vx)/5.5);if(W.slide>0){if(R()<.5)burst(W.x-W.face*.4,W.y,1,0xd8c8a0,1)}else if(Math.floor(b*2)!=Math.floor(W.ph*2)){SFX.step(['city','bridge','peaks'].includes(BIOMES[land].kind));burst(W.x-W.face*.2,W.y,2,0xd8c8a0,.8,.8)}}
if(R()<dt*(4+Math.abs(W.vx)*2))burst(W.x-W.face*.4,W.y+.5+R()*.6,1,[0xbfe8ff,0xffc2ee,0xffe6a0,0xc9ffd8][R()*4|0],.6,.55);
generate();if(!W.calm&&(W.runIn-=dt)<0&&!W.obs.some(o=>o.run)){W.runIn=Math.max(3.2,7.5-level()*.5)+R()*2;spawnRunner()}
const tall=W.slide>0&&W.ground?.6:1.2;
for(const o of W.obs){const[,,hw,lo,hi]=KIND[o.kind];o.t+=dt;
if(o.run){moveRunner(o,dt);if(o.wait>0||o.gone)continue}
else if(o.kind.startsWith('mush')){const q=1+Math.sin(o.t*3+o.x)*.05,[w,h]=KIND[o.kind];o.m.scale.set(w/q,h*q,1)}else if(o.kind=='plant'){const q=1+Math.sin(o.t*6)*.09;o.m.scale.set(1.2*(2-q),1.4*q,1)}
if(!o.passed&&(px-o.x)*(W.x-o.x)<=0&&px!=W.x){o.passed=true;if(!o.struck){W.bonus+=10;burst(o.x,o.base+1.4,6,0xffe6a0,1.5,.8);SFX.sparkle()}}
if(o.fell)continue;const c=o.base;o.cool-=dt;
// an obstacle can hurt again once you have moved clear of it
if(o.done&&o.cool<=0&&(Math.abs(W.x-o.x)>hw/2+.4||W.y>=c+hi||W.y+tall<=c+lo))o.done=false;
if(!o.done&&Math.abs(W.x-o.x)<hw/2+.24&&W.y<c+hi-.04&&W.y+tall>c+lo+.04){o.done=true;o.cool=.7;o.struck=true;if(o.kind.startsWith('mush')){W.slow=2;W.flash=.6;SFX.slow();burst(o.x,c+.5,10,0xff9a70)}else hurt()}}
const cut=W.min-18;W.obs=W.obs.filter(o=>{if(o.gone||o.x<cut||(o.run&&!(o.wait>0)&&Math.abs(o.x-W.x)>26)){scene.remove(o.m);return false}return true});
W.solids=W.solids.filter(s=>{if(s.x1<cut){dropSolid(s);return false}return true});W.pits=W.pits.filter(p=>{if(p.x1<cut){scrap(p.m);return false}return true})}
function animateHero(mode,t,dt){drawKitto(heroG,{mode,ph:W.ph,speed:mode=='idle'?0:Math.abs(W.vx),jumps:W.jumps,spin:W.spin},t,dt);heroTex.needsUpdate=true}
function heroMode(){if(W.die)return'hurt';if(!W.ground)return W.vy>0?'jump':'fall';if(W.slide>0)return'slide';if(W.stun>4.4)return'hurt';if(W.landT>0)return'land';const s=Math.abs(W.vx);return s>4?'run':s>.5?'walk':'idle'}
function placeHero(t,dt){hero.visible=!W.die;
// squash and stretch: stretch with vertical speed, squash on landing, gentle bounce while moving
const air=W.ground?0:clamp(Math.abs(W.vy)/JUMP)*.2,bob=W.ground&&Math.abs(W.vx)>1&&W.slide<=0?Math.sin(W.ph*TAU*2)*.05:0,sy=1+air-W.sq+bob,sx=1/Math.sqrt(sy);
hero.scale.set(HS*W.face*sx,HS*sy,1);hero.position.set(W.x+W.face*.04,W.y+HS*.39*sy,0);
hero.material.opacity=W.flash>0&&Math.sin(t*38)>0?.25:1;halo.position.set(W.x,W.y+.7,0);halo.visible=!W.die;
const g=groundAt(W.x);shade.visible=!W.die&&g!==null&&!pitAt(W.x);shade.position.set(W.x,(g||0)+.02,0);
stars.forEach((m,i)=>{m.visible=W.stun>0&&!W.die;const a=t*6+i*PI/2;m.position.set(W.x+Math.cos(a)*.6,W.y+(W.slide>0?1.1:1.9)+Math.sin(a)*.14,0)});
for(const r of rings){r.a-=dt*2.6;r.m.material.opacity=Math.max(0,r.a);const d=(1-Math.max(0,r.a))*3.2+.4;r.m.scale.set(d,d*.3,1);if(r.a>0)r.m.position.y-=dt*1.8}
bits=bits.filter(b=>{b.a-=dt;if(b.a<=0){scene.remove(b.m);b.m.material.dispose();return false}b.vy-=4*dt;b.m.position.x+=b.vx*dt;b.m.position.y+=b.vy*dt;b.m.rotation.z+=dt*4;b.m.material.opacity=Math.min(1,b.a*2);return true})}
