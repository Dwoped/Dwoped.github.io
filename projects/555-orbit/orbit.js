'use strict';
// Length and speed are normalized to the initial radius and circular speed.
const step = 1/160;
const planetRadius = .32;
function advance(s) {
  const accel = (x,y) => -1 / Math.hypot(x,y)**3;
  const a = accel(s.x,s.y);
  s.vx += .5*step*a*s.x;
  s.vy += .5*step*a*s.y;
  s.x += step*s.vx;
  s.y += step*s.vy;
  const b = accel(s.x,s.y);
  s.vx += .5*step*b*s.x;
  s.vy += .5*step*b*s.y;
}
const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const planet = new Image();
planet.src = 'planet.png';
const speed = $('speed'), angle = $('angle');
let phase='ready', moon, trail=[], predicted=[], swept=0, ticks=0, last=0, balance=0;
let drag=null, w=0,h=0, scale=1, cx=0,cy=0;
function startingMoon() {
  const radians=Number(angle.value)*Math.PI/180;
  return {x:1,y:0,vx:Number(speed.value)*Math.sin(radians),vy:-Number(speed.value)*Math.cos(radians)};
}
function state(name,title,message) {
  phase=name;
  $('status').textContent=title;
  $('hint').textContent=message;
  $('launch').textContent=name==='flight'?'Pause':name==='paused'?'Resume':name==='ready'?'Launch moon':'Launch again';
}
function prepare() {
  moon=startingMoon();trail=[[1,0]];swept=0;ticks=0;balance=0;
  $('progress').textContent='0° / 360°';
  $('speedOut').textContent=Number(speed.value).toFixed(2)+'×';
  $('angleOut').textContent=angle.value+'°';
  const p={...moon};predicted=[[1,0]];
  for(let i=0;i<1800;i++){
    advance(p);
    if(i%5===0)predicted.push([p.x,p.y]);
    if(Math.hypot(p.x,p.y)<planetRadius+.025 || Math.hypot(p.x,p.y)>5)break;
  }
  state('ready','Ready for launch','Pull back from the moon and release, or tune your launch below.');
}
function fly() {
  last=0;balance=0;
  state('flight','Moon in flight','Follow the trail as gravity bends the moon’s path.');
}
$('launch').onclick=()=>{
  if(phase==='flight')state('paused','Flight paused','Resume to continue along this trajectory.');
  else {if(!['ready','paused'].includes(phase))prepare();fly();}
};
$('reset').onclick=prepare;
speed.oninput=angle.oninput=prepare;
function tick(){
  const before=Math.atan2(moon.y,moon.x);
  advance(moon);ticks++;
  const delta=Math.atan2(moon.y,moon.x)-before;
  swept+=Math.atan2(Math.sin(delta),Math.cos(delta));
  if(ticks%3===0)trail.push([moon.x,moon.y]);
  const deg=Math.min(360,Math.floor(Math.abs(swept)*180/Math.PI));
  $('progress').textContent=deg+'° / 360°';
  const r=Math.hypot(moon.x,moon.y);
  if(r<=planetRadius+.025)state('done','Surface impact','Try more sideways speed to lift the low point above the surface.');
  else if(deg===360)state('done','Orbit complete','One full revolution. Adjust the launch to try a different orbit.');
  else if(r>2.8 && .5*(moon.vx**2+moon.vy**2)-1/r>=0)state('done','Escape trajectory','The moon has enough energy to leave. Lower the speed to bind its orbit.');
}
const stars=Array.from({length:185},(_,i)=>{
  const random=n=>{const a=Math.sin(n*83.1+1)*43758.5;return a-Math.floor(a)};
  return [random(i*3),random(i*3+1),random(i*3+2)];
});
function path(points,color,dashed){
  ctx.beginPath();ctx.setLineDash(dashed?[2,6]:[]);
  points.forEach(([x,y],i)=>{if(i===0)ctx.moveTo(cx+x*scale,cy+y*scale);else ctx.lineTo(cx+x*scale,cy+y*scale)});
  ctx.lineWidth=dashed?1.5:2;ctx.strokeStyle=color;ctx.stroke();ctx.setLineDash([]);
}
function draw(){
  const distance=Math.hypot(moon.x,moon.y);
  const zoom=Math.max(1,(distance+.15)/1.53);
  scale=Math.min(w,h)*.30/zoom;cx=w*.5;cy=h*.5;
  const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(1,Math.min(w,h)*.72));
  halo.addColorStop(0,'#20364a');halo.addColorStop(.5,'#101e30');halo.addColorStop(1,'#080e19');
  ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
  for(const [x,y,k] of stars){ctx.fillStyle='rgba(210,232,245,'+(.18+k*.65)+')';ctx.fillRect(x*w,y*h,.6+k*k*1.25,.6+k*k*1.25)}
  if(phase==='ready')path(predicted,'#85cbbba6',true);
  else path([...trail,[moon.x,moon.y]],'#a7e4cf',false);
  const r=planetRadius*scale;
  if(planet.naturalWidth)ctx.drawImage(planet,cx-r,cy-r,r*2,r*2);
  else{ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle='#91a7ab';ctx.fill()}
  const x=cx+moon.x*scale,y=cy+moon.y*scale,m=Math.max(4,scale*.032);
  const light=ctx.createRadialGradient(x-m*.35,y-m*.4,0,x,y,m);
  light.addColorStop(0,'#fff3cd');light.addColorStop(.65,'#cdc6ad');light.addColorStop(1,'#626773');
  ctx.beginPath();ctx.arc(x,y,m,0,Math.PI*2);ctx.fillStyle=light;ctx.fill();
  if(phase==='ready'){
    ctx.beginPath();ctx.arc(x,y,m+7,0,Math.PI*2);ctx.strokeStyle='#a4e8d394';ctx.stroke();
    if(drag)path([[1,0],drag],'#f5d6a1',false);
  }
}
function pointer(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left-cx)/scale,(e.clientY-b.top-cy)/scale]}
canvas.onpointerdown=e=>{
  if(phase!=='ready'||drag)return;
  const p=pointer(e);if(Math.hypot(p[0]-1,p[1])*scale>30)return;
  canvas.setPointerCapture(e.pointerId);drag=p;
};
canvas.onpointermove=e=>{
  if(!drag)return;
  drag=pointer(e);
  const dx=1-drag[0],dy=-drag[1];
  speed.value=Math.hypot(dx,dy)*2.4;
  angle.value=Math.atan2(dx,-dy)*180/Math.PI;
  prepare();
};
canvas.onpointerup=()=>{if(drag){drag=null;fly()}};
canvas.onpointercancel=()=>{drag=null};
new ResizeObserver(()=>{
  const b=canvas.getBoundingClientRect();w=b.width;h=b.height;
  const d=Math.min(devicePixelRatio,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  ctx.setTransform(d,0,0,d,0,0);
}).observe(canvas);
function frame(now){
  if(phase==='flight'&&last){
    balance+=Math.min(.1,(now-last)/1000)*.85;
    while(balance>=step&&phase==='flight'){tick();balance-=step}
  }
  last=now;if(w&&h)draw();requestAnimationFrame(frame);
}
prepare();requestAnimationFrame(frame);
