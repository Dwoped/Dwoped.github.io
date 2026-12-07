const canvas = document.querySelector('#sky');
const ctx = canvas.getContext('2d');
const age = document.querySelector('#age');
const phase = document.querySelector('#phase');
const detail = document.querySelector('#detail');
const slider = document.querySelector('#time');
const pause = document.querySelector('#pause');
const restart = document.querySelector('#restart');
const stages = [
  [0, 'Newborn star', 'Hydrogen fusion begins as the core reaches the temperature needed to ignite.'],
  [5, 'Main sequence', 'Hydrogen fusion powers a brilliant blue-white star for most of its lifetime.'],
  [19, 'Red supergiant', 'The star runs low on hydrogen in its core. Its outer layers expand and cool, turning red.'],
  [29, 'Supernova', 'The core collapses. A shock wave blasts the outer layers into space.'],
  [34, 'Black hole', 'The collapsed core forms a black hole. Hot debris bends into a glowing ring around its shadow.']
];
const end = Number(slider.max);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let elapsed = 0;
let playing = !motion.matches;
let previous = null;
let currentStage = -1;
let width, height;
function seeded(index) {
  const value = Math.sin(index * 127.1 + 11) * 43758.5453;
  return value - Math.floor(value);
}
const stars = Array.from({length: 210}, (_, i) => [seeded(i * 4), seeded(i * 4 + 1), seeded(i * 4 + 2), seeded(i * 4 + 3)]);

function glow(x, y, r, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach(([point, color]) => gradient.addColorStop(point, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// A periodic temperature map rotates behind an orthographic projection of a sphere.
const mapWidth = 512, mapHeight = 256;
const temperature = new Float32Array(mapWidth * mapHeight);
const lattice = Float32Array.from({length: 65536}, (_, i) => seeded(i + 901));
function noise(x, y, frequency) {
  const px = x * frequency, py = y * frequency;
  const ix = Math.floor(px), iy = Math.floor(py);
  let u = px - ix, v = py - iy;
  u *= u * (3 - 2*u); v *= v * (3 - 2*v);
  const sample = (dx, dy) => lattice[(((ix+dx+frequency*4)%frequency)*191 + (iy+dy)*313) & 65535];
  return (sample(0,0)*(1-u)+sample(1,0)*u)*(1-v) + (sample(0,1)*(1-u)+sample(1,1)*u)*v;
}
for (let row=0; row<mapHeight; row++) {
  for (let col=0; col<mapWidth; col++) {
    const u=col/mapWidth, v=row/mapHeight;
    const warp=noise(u,v,8)*.07;
    temperature[row*mapWidth+col]=.35*noise(u+warp,v,16)+.28*noise(u,v+warp,32)
      +.21*noise(u+warp,v,64)+.16*noise(u,v,128);
  }
}
const surface=document.createElement('canvas');
const side=surface.width=surface.height=240;
const painter=surface.getContext('2d');
const pixels=painter.createImageData(side,side);
const projection=[];
for (let y=0;y<side;y++) for (let x=0;x<side;x++) {
  const nx=(2*x+1)/side-1, ny=(2*y+1)/side-1;
  const depth=1-nx*nx-ny*ny;
  if(depth<=0) continue;
  const z=Math.sqrt(depth);
  projection.push([(y*side+x)*4, Math.floor(mapWidth*(.5+Math.atan2(nx,z)/(2*Math.PI))),
    Math.floor(mapHeight*(.5+Math.asin(ny)/Math.PI))*mapWidth, .43+.57*Math.sqrt(z)]);
}
let textureFrame=-1;
function photosphere(t,heat) {
  const frame=Math.floor(t*15);
  if(frame===textureFrame) return;
  textureFrame=frame;
  const rotation=Math.floor(t*3);
  for(const [p,u,row,limb] of projection) {
    const convection=temperature[row+((u+rotation)%mapWidth)];
    const k=(.48+convection*.99)*limb;
    pixels.data[p]=(208+90*heat)*k;
    pixels.data[p+1]=(227-95*heat+heat*convection*88)*k;
    pixels.data[p+2]=(255-193*heat)*k;
    pixels.data[p+3]=255;
  }
  painter.putImageData(pixels,0,0);
}
function smooth(a,b,t) {
  const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return f*f*(3-2*f);
}
function paint(t) {
  if(!width || !height) return;
  const x=width*.51,y=height*.47,unit=Math.min(width,height);
  ctx.fillStyle='#080912';ctx.fillRect(0,0,width,height);
  glow(x,y,unit*.85,[[0,'#242138'],[.6,'#131223'],[1,'#08091200']]);
  for(const [sx,sy,size,brightness] of stars) {
    ctx.fillStyle=`rgba(218,222,254,${.18+.65*brightness})`;
    ctx.fillRect(sx*width,sy*height,.55+size**4*1.6,.55+size**4*1.6);
  }
  if(t<29) {
    const heat=smooth(17,23,t);
    const radius=unit*(.068+.042*smooth(0,5,t)+.112*heat)*(1-.85*smooth(28.1,29,t));
    const color=heat>.5?'255,106,43':'139,181,255';
    glow(x,y,radius*2.3,[[0,`rgba(${color},.95)`],[.44,`rgba(${color},.75)`],[.52,`rgba(${color},.19)`],[1,'#0000']]);
    photosphere(t,heat);
    ctx.drawImage(surface,x-radius,y-radius,2*radius,2*radius);
    return;
  }
  const age=t-29, reach=unit*(.03+.13*age), opacity=1-.82*smooth(2,7,age);
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<410;i++) {
    const a=seeded(i+11)*2*Math.PI, spread=seeded(i+1002);
    const lobe=.83+.12*Math.cos(3*a)+.07*Math.sin(7*a);
    const r=reach*lobe*(.52+.48*Math.sqrt(spread));
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r*.88;
    ctx.strokeStyle=`hsla(${15+45*spread},96%,${48+32*spread}%,${opacity*(.18+.6*spread)})`;
    ctx.lineWidth=unit*(.001+.004*seeded(i+4000));
    ctx.beginPath();ctx.moveTo(dx*.81,dy*.81);
    ctx.quadraticCurveTo(dx*.94-dy*.016,dy*.94+dx*.016,dx,dy);ctx.stroke();
  }
  const flash=1-smooth(0,3,age);
  glow(0,0,unit*(.12+.2*flash),[[0,`rgba(255,248,226,${flash})`],[.28,`rgba(255,169,83,${flash*.83})`],[1,'#0000']]);
  ctx.restore();
  const remnant=smooth(32.6,34.6,t);
  if(remnant<=0)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(-.22);ctx.globalAlpha=remnant;
  const r=unit*.078;
  glow(0,0,r*3.8,[[0,'#ffbc77'],[.27,'#eb874d8c'],[.58,'#91334c33'],[1,'#0000']]);
  ctx.fillStyle='#06050a';ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.fill();
  for(let i=0;i<100;i++) {
    const f=i/99;
    const light=(1-f)**1.5;
    ctx.strokeStyle=`rgba(255,${140+100*light},${60+135*light},${(.22+.7*seeded(i+77))*light})`;
    ctx.lineWidth=r*.021;
    // Far-side light arches over the shadow; near-side material crosses in front.
    ctx.beginPath();ctx.ellipse(0,0,r*(1.02+.39*f),r*(1+.32*f),0,Math.PI,2*Math.PI);ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,r*(1.27+1.85*f),r*(.105+.27*f),0,0,2*Math.PI);ctx.stroke();
  }
  ctx.restore();
}
function render() {
  const whole = Math.floor(elapsed);
  const stage = stages.findLastIndex(([start]) => whole >= start);
  age.textContent = whole < 29 ? `${(whole * .32).toFixed(2)} Myr` : `9.28 Myr + ${whole - 29} d`;
  if (stage !== currentStage) {
    currentStage = stage;
    phase.textContent = stages[stage][1];
    detail.textContent = stages[stage][2];
    canvas.setAttribute('aria-label', stages[stage][1] + ' visualization');
  }
  slider.value = whole;
  slider.setAttribute('aria-valuetext', stages[stage][1] + ', ' + age.textContent);
  pause.textContent = elapsed >= end ? 'Replay' : playing ? 'Pause' : 'Play';
  paint(elapsed, stage);
}
function frame(now) {
  if (playing && previous !== null) {
    elapsed = Math.min(end, elapsed + (now - previous) / 1000);
    if (elapsed >= end) playing = false;
    render();
  }
  previous = now;
  requestAnimationFrame(frame);
}
new ResizeObserver(() => {
  const box = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio, 2);
  width = box.width;
  height = box.height;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  render();
}).observe(canvas);
pause.addEventListener('click', () => {
  if (elapsed >= end) elapsed = 0;
  playing = !playing;
  previous = null;
  render();
});
restart.addEventListener('click', () => {
  elapsed = 0;
  playing = !motion.matches;
  previous = null;
  render();
});
slider.addEventListener('input', () => {
  elapsed = Number(slider.value);
  playing = false;
  render();
});
render();
requestAnimationFrame(frame);
