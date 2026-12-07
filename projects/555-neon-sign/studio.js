'use strict';
const el=id=>document.getElementById(id);
const canvas=el('scene'), screen=canvas.getContext('2d');
const layer=()=>Object.assign(document.createElement('canvas'),{width:1200,height:980});
const backdrop=layer(), finished=layer(), sign=layer();
const palette={'Rose':'#ff638e','Amber':'#ffac43','Ice':'#6ee5ff','Mint':'#62ffc4','Violet':'#ae89ff','Ivory':'#ffe2bd'};
const defaults={words:'After\nHours',style:'script',bend:'16',glow:'72',frame:'wings',color:'Rose',power:true,rain:!matchMedia('(prefers-reduced-motion: reduce)').matches};
let state={...defaults};
try{let old=JSON.parse(localStorage.getItem('555-neon-v1'));if(old&&old.color in palette) Object.assign(state,old)}catch{}
let seed=555;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function box(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function line(g,points,color,width=1){g.strokeStyle=color;g.lineWidth=width;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
function wash(g,x,y,r,inside){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,inside);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
function architecture(){
 const g=backdrop.getContext('2d');box(g,0,0,1200,980,'#151922');
 // Fired brick with uneven mortar and rain-darkened faces.
 for(let row=0;row<26;row++)for(let col=-1;col<15;col++){let x=col*96+(row%2)*48,y=row*31,v=18+rand()*12;box(g,x,y,93,28,'rgb('+[v+6,v+3,v+9].join(',')+')');box(g,x,y,92,2,'#41404a');}
 box(g,71,97,1058,610,'#090d14');box(g,88,114,1024,573,'#33414b');box(g,99,126,1002,548,'#0d1923');
 wash(g,866,338,440,'#254055');wash(g,260,404,320,'#40303f');
 for(let i=0;i<130;i++){let x=100+rand()*1000,y=270+rand()*352;box(g,x,y,2+rand()*6,2+rand()*8,'rgba(185,186,167,'+(rand()*.17)+')')}
 for(let i=0;i<18;i++){let x=108+i*57,h=35+rand()*85;box(g,x,655-h,49,h,'#101924');}
 [195,1002].forEach(x=>{box(g,x-5,125,10,551,'#090e15');box(g,x+4,125,2,550,'#59606a')});
 box(g,84,669,1032,17,'#3b3b49');box(g,60,691,1080,13,'#10131b');box(g,0,733,1200,247,'#121824');
 for(let i=0;i<5500;i++){let x=rand()*1200,y=734+rand()*246;box(g,x,y,2+rand()*21,1,'rgba(114,139,154,'+rand()*.24+')')}
 line(g,[[0,728],[1200,728]],'#53515e',4);line(g,[[0,764],[1200,764]],'#29313b',3);
 // Metal canopy, angled ribbing, and cast shadow.
 box(g,44,58,1112,44,'#171e2b');for(let i=0;i<50;i++)line(g,[[55+i*22,59],[40+i*22,95]],'#333b49',5);
 box(g,35,94,1130,11,'#494351');box(g,36,106,1128,9,'#090d13');
 for(let i=0;i<20000;i++){box(g,rand()*1200,rand()*980,1+rand()*2,1,rand()>.5?'#ffffff09':'#00000010')}
}
function tube(g,draw,color,width=4){
 const lit=state.power, strength=Number(state.glow)/100;g.save();g.lineJoin='round';g.lineCap='round';
 const passes=lit?[[width+6,'#0d1019',0],[width+3,color,26*strength],[width,color,10*strength],[Math.max(1,width*.38),'#fff3e9',0]]:[[width+4,'#0c111a',0],[width,'#48434d',0],[1,'#66616b',0]];
 for(const [w,c,b] of passes){g.shadowColor=color;g.shadowBlur=b;g.strokeStyle=c;g.lineWidth=w;draw()}g.restore();
}
function path(g,points){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
function layoutSign(){
 const g=sign.getContext('2d'), color=palette[state.color];g.clearRect(0,0,1200,980);
 const trim='#65dbcb', center=396;
 if(state.frame==='wings'){
 const diamond=[[600,185],[955,center],[600,607],[245,center],[600,185]];
 tube(g,()=>path(g,diamond),trim,3);
 for(const side of [-1,1])for(let n=0;n<3;n++){let x=600+side*(337-n*18),y=center+n*11-13;tube(g,()=>path(g,[[x,y],[x+side*(66-n*12),y]]),trim,3)}
 }else if(state.frame==='oval'){for(const [rx,ry] of [[385,191],[372,178]])tube(g,()=>{g.beginPath();g.ellipse(600,center,rx,ry,-.035,0,Math.PI*2);g.stroke()},trim,3)}
 const lines=state.words.split(/\r?\n/).slice(0,2), two=lines.length===2;
 const family={script:'italic 700 SIZEpx Georgia,serif',block:'900 SIZEpx Arial,sans-serif',mono:'bold SIZEpx monospace'}[state.style];
 for(let row=0;row<lines.length;row++){
 const chars=Array.from(lines[row]);if(!chars.length)continue;
 let size=two?114:135;g.font=family.replace('SIZE',size);const width=chars.reduce((s,c)=>s+g.measureText(c).width,0);size*=Math.min(1,(state.frame==='wings'&&two?470:610)/width);g.font=family.replace('SIZE',size);
 let widths=chars.map(c=>g.measureText(c).width),total=widths.reduce((a,b)=>a+b,0),left=-total/2;
 const y=center+(two?(row===0?-52:54):0)+size*.33, bend=Number(state.bend);
 g.textAlign='center';g.textBaseline='alphabetic';
 chars.forEach((c,i)=>{const x=left+widths[i]/2,t=x/Math.max(1,total/2);g.save();g.translate(600+x,y+bend*t*t);g.rotate(Math.atan(4*bend*t/Math.max(1,total)));tube(g,()=>g.strokeText(c,0,0),color,Math.max(2,size*.032));g.restore();left+=widths[i]});
 }
}
function render(){
 layoutSign();const g=finished.getContext('2d');g.drawImage(backdrop,0,0);
 if(state.power){wash(g,600,398,440,palette[state.color]+'26');wash(g,600,798,330,palette[state.color]+'17')}
 g.drawImage(sign,0,0);g.save();
 // Sample inverted sign strips so ripples shear and break up its reflection.
 for(let y=738;y<980;y+=2){const depth=(y-738)/242,src=649-depth*505;g.globalAlpha=(.52-.31*depth)*(.45+.55*Math.pow(Math.cos(y*13.9),2));const jitter=Math.sin(y*.8)*6+Math.sin(y*2.3)*12*depth;g.drawImage(sign,0,src,1200,4,jitter,y,1200,2)}
 g.restore();paint(performance.now());canvas.setAttribute('aria-label',state.words.replace(/\n/g,' ')+' in '+state.color+' neon, power '+(state.power?'on':'off'));
}
const drops=Array.from({length:95},()=>({x:rand()*1230,y:rand()*980,s:0.15+rand()*.35,l:4+rand()*14}));
function paint(time){screen.drawImage(finished,0,0);if(state.rain){for(const d of drops){const y=(d.y+time*d.s)%980,x=(d.x-y*.07+1200)%1200;line(screen,[[x,y],[x-1,y+d.l]],'#ccddf528',1)}}}
let loop=0,last=0;function animate(t){if(!state.rain||document.hidden){loop=0;return}if(t-last>45){paint(t);last=t}loop=requestAnimationFrame(animate)}
function update(){
 for(const id of ['words','style','bend','glow','frame'])el(id).value=state[id];for(const id of ['power','rain'])el(id).checked=state[id];
 el('bendVal').value=state.bend+' px';el('glowVal').value=state.glow+'%';for(const b of el('colors').children)b.setAttribute('aria-pressed',String(b.title===state.color));
 try{localStorage.setItem('555-neon-v1',JSON.stringify(state))}catch{} render();if(!loop&&state.rain)loop=requestAnimationFrame(animate)
}
for(const [name,color] of Object.entries(palette)){const b=document.createElement('button');b.className='swatch';b.title=name;b.setAttribute('aria-label',name);b.style.setProperty('--tube',color);b.onclick=()=>{state.color=name;update()};el('colors').append(b)}
for(const id of ['words','style','bend','glow','frame','rain','power'])el(id).addEventListener('input',e=>{const field=e.target;state[id]=field.type==='checkbox'?field.checked:field.value;if(id==='words')state.words=state.words.split(/\r?\n/).slice(0,2).join('\n');el('status').textContent='';update()});
el('reset').onclick=()=>{state={...defaults};update();el('status').textContent='Design reset.'};
el('save').onclick=()=>{canvas.toBlob(blob=>{if(!blob){el('status').textContent='Export failed. Try again.';return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(state.words.trim().replace(/[^a-z0-9]+/gi,'-').slice(0,40)||'555-neon')+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);el('status').textContent='PNG exported.'},'image/png')};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!loop&&state.rain)loop=requestAnimationFrame(animate)});
architecture();update();
