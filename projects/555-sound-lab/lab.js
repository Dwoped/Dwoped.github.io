'use strict';
const el=id=>document.getElementById(id);
const models={Flute:[1,.14,.08,.02],Reed:[1,.08,.58,.05,.31,.03,.14],Strings:[1,.58,.39,.26,.17,.12,.08,.05]};
const names=['C4','C♯4','D4','D♯4','E4','F4','F♯4','G4','G♯4','A4','A♯4','B4','C5'];
const hz=i=>261.625565*2**(i/12);
let voice='Flute',note=9,audio,osc,gain,stream,input,scope,pending=false,request=0,ref=null,live=new Float32Array(4096);
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
function refresh(){
  el('readout').textContent=stream?'Live microphone':names[note]+' · '+Math.round(hz(note))+' Hz';
  el('voiceLabel').textContent='●  '+(stream?'Microphone':voice+' model');
  el('ghost').textContent=ref?'··· '+ref.label:'';
  el('hold').textContent=ref?'Clear reference':'Capture reference';
  el('mic').textContent=stream||pending?'Stop microphone':'Use microphone';
  for(const b of el('voices').children)b.setAttribute('aria-pressed',String(b.textContent===voice));
  for(const [i,b] of [...el('keys').children].entries())b.classList.toggle('active',!stream&&i===note);
}
function stopMic(){
  request++;pending=false;
  if(input)input.disconnect();
  if(stream)stream.getTracks().forEach(t=>t.stop());
  input=stream=scope=null;refresh();
}
async function engine(){
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state!=='running')await audio.resume();
}
function silence(){
  if(!osc)return;
  const t=audio.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(.0001,t,.01);osc.stop(t+.08);osc=null;
}
let generation=0;
async function play(i){
  const token=++generation;stopMic();note=i;refresh();silence();
  try{
    await engine();if(token!==generation)return;
    const o=audio.createOscillator(),g=audio.createGain(),a=models[voice];
    o.setPeriodicWave(audio.createPeriodicWave(new Float32Array(a.length+1),Float32Array.from([0,...a])));
    o.frequency.value=hz(i);o.connect(g);g.connect(audio.destination);
    const t=audio.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.18,t+.035);
    g.gain.setTargetAtTime(.0001,t+.75,.12);osc=o;gain=g;o.start();o.stop(t+1.65);
    o.onended=()=>{o.disconnect();g.disconnect();if(osc===o)osc=null};
    el('status').textContent=names[i]+' played with the '+voice.toLowerCase()+' voice.';
  }catch{el('status').textContent='Audio could not start. Tap a key to try again.'}
}
for(const v of Object.keys(models)){const b=document.createElement('button');b.textContent=v;b.onclick=()=>{voice=v;play(note)};el('voices').append(b)}
let whites=0;
names.forEach((n,i)=>{const b=document.createElement('button'),black=n.includes('♯');b.className='key '+(black?'black':'white');if(black)b.style.left=whites*12.5+'%';else whites++;b.textContent=n;b.onclick=()=>play(i);el('keys').append(b)});
el('mic').onclick=async()=>{
  if(stream||pending){stopMic();el('status').textContent='Microphone off.';return}
  const token=++request;generation++;silence();pending=true;refresh();
  try{
    await engine();
    const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    if(token!==request){s.getTracks().forEach(t=>t.stop());return}
    stream=s;input=audio.createMediaStreamSource(s);scope=audio.createAnalyser();scope.fftSize=4096;input.connect(scope);
    s.getAudioTracks()[0].onended=()=>{if(stream===s){stopMic();el('status').textContent='Microphone disconnected.'}};
    pending=false;refresh();el('status').textContent='Hum into your mic. Audio stays on this device.';
  }catch{if(token===request){stopMic();el('status').textContent='Microphone unavailable. Check browser permission or use the keyboard.'}}
};
function trace(){
  const points=new Float32Array(512);
  if(scope){
    scope.getFloatTimeDomainData(live);const samples=Math.min(2048,audio.sampleRate*.02);
    let start=0;while(start<1024&&!(live[start]<=0&&live[start+1]>0))start++;
    for(let i=0;i<512;i++)points[i]=live[start+Math.floor(i*samples/512)];
  }else{
    const a=models[voice],norm=a.reduce((s,x)=>s+x,0);
    for(let i=0;i<512;i++){let phase=i/512*.02*hz(note)*Math.PI*2;
      points[i]=a.reduce((s,x,j)=>s+x*Math.sin(phase*(j+1)),0)/norm}
  }
  return points;
}
el('hold').onclick=()=>{ref=ref?null:{points:trace(),label:stream?'Mic':voice+' '+names[note]};refresh();draw()};
function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.strokeStyle='#27392a';ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<=20;i++){ctx.moveTo(i*w/20,0);ctx.lineTo(i*w/20,h)}
  for(let i=0;i<=6;i++){ctx.moveTo(0,i*h/6);ctx.lineTo(w,i*h/6)}ctx.stroke();
  function line(p,color,dash){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash);p.forEach((v,i)=>{const x=i*w/(p.length-1),y=h*(.5-.46*v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.stroke();ctx.setLineDash([])}
  if(ref)line(ref.points,'#eda47e',[5,4]);line(trace(),'#bef385',[]);
}
let prior='';
function frame(){const key=[voice,note,canvas.clientWidth,canvas.clientHeight,devicePixelRatio,!!stream,!!ref].join('/');
  if(scope||key!==prior){draw();prior=key}requestAnimationFrame(frame)}
window.addEventListener('pagehide',()=>{generation++;stopMic();silence()});refresh();requestAnimationFrame(frame);
