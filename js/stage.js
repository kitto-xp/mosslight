// Flat 2D stage drawn with Three.js: painted parallax layers, weather and post effects.
const canvas=$('game'),ren=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-10,10,5.5,-5.5,-20,20);
const unit=new THREE.PlaneGeometry(1,1);
function tex(c){const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t}
const material=(t,o={})=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,...o});
// draw order: 0-9 backdrop, 12 chasm, 14 terrain, 20 obstacles, 25 hero, 30 weather
function sprite(mat,w,h,x,y,order){const m=new THREE.Mesh(unit,mat);m.scale.set(w,h,1);m.position.set(x,y,0);m.renderOrder=order;m.frustumCulled=false;scene.add(m);return m}
const glowC=make(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)}),glow=tex(glowC);
const LAYER_SPEED=[.08,.22,.45,1.35],ORDER=[2,4,6,27];
let land=0;// the land currently on screen; it only changes while the veil is closed
const artCache=[];
function art(i){return artCache[i]||(artCache[i]=(()=>{const B=BIOMES[i],wrapX=t=>{t.wrapS=THREE.RepeatWrapping;return t};return{sky:tex(make(8,512,g=>{g.fillStyle=grad(g,0,0,0,512,B.sky[0],B.sky[1],B.near);g.fillRect(0,0,8,512)})),layers:[...[0,1,2].map(d=>wrapX(tex(layer(B,d,50+i*13+d*7)))),wrapX(tex(frontArt(B,90+i)))]}})())}
const stack=[0,1,2,3,4].map(d=>sprite(material(art(0).sky),1,1,0,0,d?ORDER[d-1]:0));
function backdrop(cx,cy){const w=camera.right-camera.left,h=camera.top-camera.bottom,A=art(land);
stack.forEach((m,d)=>{const t=d?A.layers[d-1]:A.sky;m.material.map=t;const H=Math.max(h,12)+(d==4?0:1.5);m.scale.set(w+1,H,1);m.position.set(cx,cy-(d&&d<4?(cy-CAMY)*LAYER_SPEED[d-1]:0),0);
if(d){const span=H*TW/TH;t.repeat.x=(w+1)/span;t.offset.x=(cx*LAYER_SPEED[d-1]/span)%1}})}
const CAMY=2.7;
let target=new THREE.WebGLRenderTarget(2,2);
const post=new THREE.ShaderMaterial({uniforms:{veil:{value:0},veilColor:{value:new THREE.Vector3(.1,.18,.24)},t:{value:null},tint:{value:new THREE.Vector3(1,1,1)},hero:{value:new THREE.Vector2(.4,.4)},blur:{value:0},flash:{value:0},br:{value:1},time:{value:0},mist:{value:0}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D t;uniform vec3 tint;uniform vec2 hero;uniform float blur,flash,br,time,mist,veil;uniform vec3 veilColor;varying vec2 v;
void main(){vec2 d=v-hero;float away=smoothstep(.1,.6,length(d*vec2(1.5,1.)));vec2 dir=(vec2(1.,0.)+d*.6)*blur*away;vec3 s=vec3(0.);
for(int i=0;i<7;i++){s+=texture2D(t,v+dir*(float(i)/6.-.5)).rgb;}s/=7.;
s=s*tint*vec3(.86,.94,1.05);s=mix(s,vec3(.72,.78,.84),mist*(.35+.25*sin(v.x*7.+time*1.7)*sin(v.y*5.-time)));s=mix(s,s*s*(3.-2.*s),.3);s=s*br+flash*vec3(.7,.8,1.);s*=1.-.55*pow(length(v-.5)*1.15,2.2);
float swirl=sin(v.x*9.+time*1.3+sin(v.y*7.-time))*.5+.5;float fog=clamp(veil*1.35-(1.-swirl)*.35*(1.-veil),0.,1.);s=mix(s,veilColor*(.8+.35*swirl*v.y),fog);
s+=(fract(sin(dot(v*731.+time,vec2(12.9,78.2)))*43758.5)-.5)*.045;gl_FragColor=vec4(s,1.);}`});
const postScene=new THREE.Scene(),screenQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),post);screenQuad.frustumCulled=false;postScene.add(screenQuad);
let turned=false;
function resize(){const stage=$('stage'),touch=matchMedia('(pointer:coarse)').matches;turned=touch&&innerHeight>innerWidth;
const w=turned?innerHeight:innerWidth,h=turned?innerWidth:innerHeight;
stage.classList.toggle('turned',turned);stage.style.width=w+'px';stage.style.height=h+'px';stage.style.transform=turned?`translateX(${h}px) rotate(90deg)`:'none';stage.style.setProperty('--vh',h/100+'px');
const p=Math.min(devicePixelRatio||1,h<520?2:1.5),a=w/h;ren.setPixelRatio(p);ren.setSize(w,h,false);target.setSize(w*p,h*p);
// small screens get a tighter view so the hero and hazards stay readable
const vh=h<520?8.8:clamp(15/a,10,15),vw=vh*a;camera.left=-vw/2;camera.right=vw/2;camera.top=vh/2;camera.bottom=-vh/2;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
function frame(cx,cy){camera.position.set(cx,cy-Math.max(0,10-(camera.top-camera.bottom))*.3,10)}
// weather: flecks (dust, leaves or snow), rain streaks, fog banks and fireflies
const FN=320,flecks=new Float32Array(FN*3),rainP=new Float32Array(300*6),flies=new Float32Array(46*3),seeds=[...Array(FN)].map(()=>[R()*40,R()*14,R()*7,.6+R()]);
const cloud=(size,color,opt={})=>new THREE.PointsMaterial({map:glow,size,color,sizeAttenuation:false,transparent:true,depthTest:false,depthWrite:false,...opt});
const points=new THREE.Points(new THREE.BufferGeometry(),cloud(5,0xffffff));points.geometry.setAttribute('position',new THREE.BufferAttribute(flecks,3));
const fireflies=new THREE.Points(new THREE.BufferGeometry(),cloud(14,0xffffff,{blending:THREE.AdditiveBlending,vertexColors:true}));fireflies.geometry.setAttribute('position',new THREE.BufferAttribute(flies,3));
const rain=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xaecbe6,transparent:true,opacity:.35,depthTest:false}));rain.geometry.setAttribute('position',new THREE.BufferAttribute(rainP,3));
{const c=new Float32Array(46*3),pal=[[.85,1,.55],[.6,.9,1],[1,.72,.9],[1,.88,.55]];for(let i=0;i<46;i++)c.set(pal[i%4],i*3);fireflies.geometry.setAttribute('color',new THREE.BufferAttribute(c,3))}
for(const o of[points,rain,fireflies]){o.frustumCulled=false;o.renderOrder=30;scene.add(o)}
const clouds=[...Array(8)].map(()=>({m:sprite(material(glow,{color:0x9fc4d8,opacity:0}),6,1.6,0,0,31),x:R()*30,y:R()*2.4,s:.6+R()}));
const WEATHER=['Clear','Windy','Rain','Thunderstorm','Snowstorm'],WIND=[.5,3.5,2,4.5,6.5];
let travel=0;
const wrap=(v,n)=>((v%n)+n)%n;
function particles(cx,t,kind,dt){const wind=WIND[kind]*(1+Math.sin(t*.9)*.35),wet=kind==2||kind==3,snow=kind==4;travel+=wind*dt;
rain.visible=wet;points.visible=kind==1||snow;fireflies.visible=!wet&&!snow;points.material.size=snow?7:6;points.material.color.set(snow?0xffffff:0xa9b08a);
const count=snow?FN:100;points.geometry.setDrawRange(0,count);
seeds.forEach((s,i)=>{const x=cx-16+wrap(s[0]-travel*s[3]-cx,32);if(wet){if(i<300){const y=-3+wrap(s[1]-t*15*s[3],14);rainP.set([x,y,0,x+wind*.04,y+.55,0],i*6)}}else if(i<count){const y=-2+wrap(s[1]-t*(snow?1.7:.5)*s[3],13)+Math.sin(t*2+s[2])*.3;flecks.set([x,y,0],i*3)}
if(i<46)flies.set([cx-14+wrap(s[0]+Math.sin(t*.5*s[3]+s[2])*1.6-cx,28),.3+s[1]*.4+Math.sin(t*s[3]+s[2]*3)*.5,0],i*3)});
fireflies.material.opacity=.65+Math.sin(t*3)*.35;(wet?rain:points).geometry.attributes.position.needsUpdate=true;fireflies.geometry.attributes.position.needsUpdate=true;
const thick=kind==1?.2:snow?.3:.07;clouds.forEach((c,i)=>{c.m.material.opacity=lerp(c.m.material.opacity,thick*(.6+.4*Math.sin(t+i)),Math.min(1,dt*2));c.m.position.set(cx-18+wrap(c.x-travel*c.s-t*.3-cx,36),c.y*.8+.1,0);c.m.scale.set(6+c.s*3,1.4+c.s,1)})}
function present(){ren.setRenderTarget(target);ren.render(scene,camera);ren.setRenderTarget(null);post.uniforms.t.value=target.texture;ren.render(postScene,camera)}
