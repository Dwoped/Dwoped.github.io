'use strict';
const $=id=>document.getElementById(id);
const tau=Math.PI*2, rad=Math.PI/180, lunarRate=tau/(29.5306*24);
let hour=0,offset=0,playing=false,last=null,held=null;
const moonAt=t=>offset+t*lunarRate;
const stationAt=t=>t*tau/24;
function heightAt(t){
  const station=stationAt(t);
  return Math.cos(2*(station-moonAt(t)))+.46*Math.cos(2*station);
}
function surface(id){
  const c=$(id),w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,2);
  if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return {g,w,h};
}
function poly(g,points,fill,stroke){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.stroke()}
}
function dot(g,x,y,r,color){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()}
function shore(){
  const {g,w,h}=surface('shore');g.save();g.scale(w/600,h/360);
  const sky=g.createLinearGradient(0,0,0,260);sky.addColorStop(0,'#b9dad6');sky.addColorStop(.7,'#f6ddba');sky.addColorStop(1,'#f8c69b');g.fillStyle=sky;g.fillRect(0,0,600,360);
  dot(g,410,111,23,'#fff0c3');
  poly(g,[[0,163],[70,140],[112,151],[174,127],[217,146],[288,137],[338,159],[415,146],[505,151],[600,131],[600,235],[0,235]],'#95b8ac');
  poly(g,[[0,164],[70,159],[155,171],[230,161],[320,175],[435,151],[523,154],[600,139],[600,225],[0,225]],'#709b91');
  poly(g,[[437,182],[462,158],[489,156],[505,146],[545,152],[600,119],[600,279],[428,252]],'#476b5d');
  const lx=509;poly(g,[[lx-11,155],[lx-6,84],[lx+5,84],[lx+12,155]],'#f4e9cf');
  poly(g,[[lx-8,103],[lx+7,103],[lx+8,117],[lx-9,117]],'#b16647');
  g.fillStyle='#304e49';g.fillRect(lx-8,77,16,10);g.fillStyle='#f4cc86';g.fillRect(lx-4,78,8,7);poly(g,[[lx-11,77],[lx,67],[lx+11,77]],'#32524c');
  for(const x of [68,140,211,279]){g.fillStyle='#614f3e';g.fillRect(x,181,8,142)}
  g.fillStyle='#534c3d';g.fillRect(0,176,296,9);
  for(let x=0;x<296;x+=30){g.fillRect(x,163,3,14)}g.fillRect(0,164,292,2);
  const y=246-heightAt(hour)*36;
  const water=g.createLinearGradient(0,y,0,360);water.addColorStop(0,'#66a99f');water.addColorStop(1,'#155764');
  function ripple(x){return 1.5*Math.sin(x*.09+hour*2)+Math.cos(x*.055-hour)}
  const edge=Array.from({length:121},(_,i)=>[5*i,y+ripple(i*5)]);
  poly(g,[...edge,[600,360],[0,360]],water);poly(g,edge,null,'#d4ecda');
  for(let i=0;i<68;i++){const x=(i*117.73)%600,depth=((i*67)%101)/101,yy=y+4+(354-y)*depth;poly(g,[[x,yy],[x+6+18*depth,yy+.3*Math.sin(i)]],null,'#d3ede335')}
  g.restore();
}
function dial(){
  const {g,w,h}=surface('dial'),r=Math.min(w*.29,h*.37),x=w*.48,y=h*.5,m=moonAt(hour),s=stationAt(hour);
  const pos=(a,k)=>[x+Math.cos(a)*r*k,y-Math.sin(a)*r*k];
  g.beginPath();g.arc(x,y,r,0,tau);g.setLineDash([2,4]);g.strokeStyle='#a1b8aa';g.stroke();g.setLineDash([]);
  let bulge=[];for(let i=0;i<=160;i++){let a=tau*i/160;bulge.push(pos(a,.53+.10*Math.cos(2*(a-m))+.046*Math.cos(2*a)))}
  poly(g,bulge,'#83c5bc','#488c83');dot(g,x,y,r*.37,'#386d68');dot(g,...pos(s,.38),4,'#ffcf77');dot(g,...pos(m,1),r*.13,'#e6dcc3');g.beginPath();g.arc(...pos(m,1),r*.13,0,tau);g.strokeStyle='#746e5c';g.stroke();
  g.fillStyle='#805f29';g.font='12px system-ui';g.fillText('Sun',x+r*1.23,y+4);
}
function chart(){
 const {g,w,h}=surface('chart');const yy=v=>h*(.5-.29*v);
 g.lineWidth=1;poly(g,[[0,h/2],[w,h/2]],null,'#bdcec1');
 const curve=Array.from({length:241},(_,i)=>[w*i/240,yy(heightAt(hour-12+i/10))]);
 poly(g,[...curve,[w,h],[0,h]],'#bbdcd16b');g.lineWidth=2;poly(g,curve,null,'#28776c');poly(g,[[w/2,0],[w/2,h]],null,'#94b1a6');dot(g,w/2,yy(heightAt(hour)),4,'#c16038');
}
function render(){
 const m=moonAt(hour),degrees=((Math.round(m/rad)%360)+360)%360,v=heightAt(hour);
 $('phase').value=degrees;$('hour').value=hour;$('degrees').textContent=degrees+'°';
 $('level').textContent=(v>=0?'+':'−')+Math.abs(v).toFixed(2)+' m';
 const slope=(heightAt(hour+.01)-heightAt(hour-.01))/.02;
 $('trend').textContent=Math.abs(slope)<.025?(v>0?'Near high water':'Near low water'):(slope>0?'Rising tide':'Falling tide');
 const mins=Math.round(hour*60);$('time').textContent='Day '+(1+Math.floor(mins/1440))+' · '+String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
 const amplitude=Math.sqrt(1+.46**2+.92*Math.cos(2*m));
 $('range').textContent=(amplitude>1.32?'Near spring tide · wider range':amplitude<.75?'Near neap tide · narrower range':'Between spring and neap tides')+'. Gold marks the coastal station.';
 $('play').textContent=playing?'Pause':'Play time';shore();dial();chart();
}
function setPhase(a){offset=a-hour*lunarRate;render()}
$('phase').oninput=e=>setPhase(Number(e.target.value)*rad);
$('spring').onclick=()=>setPhase(0);$('neap').onclick=()=>setPhase(Math.PI/2);
$('hour').oninput=e=>{playing=false;hour=Number(e.target.value);render()};
$('reset').onclick=()=>{playing=false;hour=0;offset=0;render()};
function frame(t){if(!playing)return;if(last!==null)hour=Math.min(48,hour+Math.min(.15,(t-last)/1000)*1.5);last=t;if(hour>=48)playing=false;render();if(playing)raf=requestAnimationFrame(frame)}
let raf=0;$('play').onclick=()=>{cancelAnimationFrame(raf);playing=!playing;if(playing&&hour>=48)hour=0;last=null;render();if(playing)raf=requestAnimationFrame(frame)};
function aim(e){const b=$('dial').getBoundingClientRect();setPhase(Math.atan2(b.height*.5-(e.clientY-b.top),e.clientX-b.left-b.width*.48))}
$('dial').onpointerdown=e=>{held=e.pointerId;e.target.setPointerCapture(held);aim(e)};
$('dial').onpointermove=e=>{if(e.pointerId===held)aim(e)};$('dial').onlostpointercapture=()=>{held=null};
new ResizeObserver(render).observe(document.querySelector('main'));render();
