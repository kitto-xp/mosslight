// Synthesised music, ambience and effects.
let ac,musicBus,fxBus,noise,beds={},nextNote=0,beat=0,ambIn=2;
function audioStart(){if(ac){ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
const out=ac.createDynamicsCompressor(),tone=ac.createBiquadFilter(),verb=ac.createConvolver(),wet=ac.createGain();tone.type='lowpass';tone.frequency.value=4800;tone.connect(out).connect(ac.destination);
const ir=ac.createBuffer(2,ac.sampleRate*4,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*Math.pow(1-i/d.length,4)}verb.buffer=ir;wet.gain.value=.45;verb.connect(wet).connect(tone);
musicBus=ac.createGain();fxBus=ac.createGain();for(const b of[musicBus,fxBus]){b.connect(tone);b.connect(verb)}
noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=noise.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.05*(R()*2-1))/1.05;d[i]=l*3.2}
for(const[n,f]of[['wind',130],['rain',1500]]){const s=ac.createBufferSource(),q=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;s.loop=true;q.type='lowpass';q.frequency.value=f;a.gain.value=0;s.connect(q).connect(a).connect(fxBus);s.start(0,R()*3);beds[n]=a}volumes()}
function volumes(){if(ac){musicBus.gain.value=+$('mv').value;fxBus.gain.value=+$('sv').value}}
function note(f,d,v,{end=f,type='sine',at=0,bus=fxBus}={}){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+Math.min(d>2?.9:.03,d/3));a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(bus);o.start(t);o.stop(t+d+.05)}
function hush(f,d,v,{type='lowpass',at=0,end=f}={}){if(!ac)return;const t=ac.currentTime+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noise;q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(end,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+Math.min(.04,d/3));a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(a).connect(fxBus);s.start(t,R()*2);s.stop(t+d+.05)}
const tune=(list,gap,d,v,type='sine')=>list.forEach((f,i)=>note(f,d,v,{at:i*gap,type}));
const SFX={step(hard){hard?(hush(900,.06,.12,{type:'bandpass'}),note(150,.05,.04)):hush(300,.1,.14)},
jump(n){note(n?392:294,.22,.06,{end:n?784:587});if(n){note(90,.4,.2,{end:40});hush(600,.35,.18,{end:120})}},
land(){note(100,.14,.14,{end:50});hush(350,.14,.14)},slide(){hush(800,.5,.16,{end:200})},
hit(){note(130,.35,.22,{end:45});hush(500,.25,.2)},slow(){note(330,.5,.07,{end:130})},
chirp(){for(let i=0;i<7;i++){const f=2000+(i%3)*330;note(f,.08,.03,{end:f*1.35,at:.12+i*.11})}},
monkey(){[0,.22,.4,.55,.68].forEach((a,i)=>note(380+i*45,.14,.045,{end:620+i*70,at:a,type:'triangle'}))},
roar(){note(98,1.8,.09,{end:55,type:'triangle'});note(104,1.6,.06,{end:58,type:'triangle',at:.05});hush(240,1.8,.22,{end:90})},
serpent(){hush(2600,.9,.09,{type:'bandpass',end:900});note(90,.8,.08,{end:60,type:'triangle'})},lantern(){tune([523,659,784,1047],.13,1.1,.022)},jelly(){note(300,1.1,.04,{end:900});note(450,1.1,.02,{end:1350,at:.1})},sparkle(){tune([1568,2093,2637],.06,.5,.01)},phantom(){note(660,1.3,.035,{end:420});note(667,1.3,.035,{end:414});note(990,1.1,.012,{end:640,at:.1})},
rumble(){hush(140,1.8,.35)},creak(){note(170+R()*60,.28,.03,{end:110,type:'triangle'})},crack(){hush(1200,.12,.25,{type:'bandpass'});note(130,.3,.14,{end:50})},
die(){tune([440,349,294,220],.22,1.4,.08)},thunder(){hush(700,.3,.18);hush(260,3.2,.4,{end:60,at:.1})},
ui(){note(784,.25,.04);note(1175,.3,.02,{at:.05})},hover(){note(1047,.14,.014)},blip(){note(520+R()*60,.07,.022)}};
let callIn=6,detailIn=1;
// small sounds that belong to each land, scattered between the bigger calls
const DETAIL={wood(){R()<.5?tune([420,370],.4,.5,.03):tune([3900,3900,3900],.07,.04,.006)},
jungle(){R()<.5?tune([2600,3300,2900,3600],.09,.09,.012):note(700+R()*500,.3,.02,{end:1600})},
city(){const n=[1047,1319,1568,1760,2093];for(let i=0;i<3;i++)note(n[R()*5|0],1.6,.012,{at:i*.22+R()*.1})},
peaks(){const f=1800+R()*1400;note(f,1.8,.012);note(f*1.5,1.4,.006,{at:.08})},
marsh(){R()<.6?note(500+R()*500,.14,.04,{end:1500+R()*600}):tune([180,200],.2,.16,.05,'triangle')},
bridge(){note(140+R()*70,.5,.025,{end:90,type:'triangle'});hush(500,.6,.05,{end:200})}};
function soundscape(dt,{playing,weather,night}){if(!ac)return;const kind=BIOMES[land].kind,sway=1+Math.sin(ac.currentTime*.7)*.4;
beds.wind.gain.value=[.015,.05,.02,.04,.07][weather]*sway;beds.rain.gain.value=weather==2?.045:weather==3?.07:0;
if(playing&&(detailIn-=dt)<0){detailIn=1.2+R()*2.8;DETAIL[kind]();if(R()<.25)SFX.sparkle()}
if(playing&&(callIn-=dt)<0){callIn=6+R()*8;if(kind=='jungle')R()<.6?SFX.monkey():SFX.roar();else if(R()<.25)SFX.roar();else if(night||kind=='marsh')tune([380,330],.45,.35,.035);else if(weather<2)tune([2300,2700,2450],.14,.1,.012)}
if(nextNote<ac.currentTime)nextNote=ac.currentTime+.05;
// slow, soft bells over long pads
while(nextNote<ac.currentTime+.25){const root=BIOMES[land].root*[1,.75,.89,.67][(beat>>3)%4],at=nextNote-ac.currentTime;
if(beat%8==0){for(const m of[2,2.4,3])note(root*m,5.5,.016,{at,bus:musicBus});note(root,5,.05,{at,bus:musicBus})}
const m=[4,0,0,4.8,0,6,0,0,5.33,0,4,0,0,3,0,0][(beat+(beat>>6)*5)%16];if(m){note(root*m,2.4,.04,{at,bus:musicBus});note(root*m*2.01,1.2,.008,{at,bus:musicBus})}nextNote+=.46;beat++}}
