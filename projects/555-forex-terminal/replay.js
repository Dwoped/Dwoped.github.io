'use strict';
const ohlc=[[186,195,174,181],[182,202,178,194],[194,197,159,166],[165,178,153,158],[157,170,146,154],[154,158,125,130],[130,140,103,108],[107,118,89,95],[95,119,91,110],[110,132,105,121],[121,137,115,130],[129,136,102,112],[112,115,92,98],[98,108,70,79],[78,87,65,70],[71,86,57,62]];
const steps=[
  [6,'Start with structure','Identify the direction and the prior swing. At this stage, there is no entry to evaluate.'],
  [11,'Mark the area of interest','The example marks an imbalance after the move. The return to that zone is a reason to inspect the setup, not a trade signal.'],
  [16,'Look for confirmation','The illustrative break is the point to log how confirmation and retest rules would behave. Execution stays manual.']
];
const ns='http://www.w3.org/2000/svg', candles=document.querySelector('#candles'), buttons=[...document.querySelectorAll('button[data-step]')];
function el(tag,attr){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))n.setAttribute(k,v);return n;}
function render(i){
  const [n,title,description]=steps[i];candles.replaceChildren();
  ohlc.slice(0,n).forEach(([open,low,high,close],k)=>{
    const x=38+k*32,color=close<open?'#82ebc3':'#f3959e';
    candles.append(el('line',{x1:x,x2:x,y1:high,y2:low,stroke:color,'stroke-width':2}));
    candles.append(el('rect',{x:x-6,y:Math.min(open,close),width:12,height:Math.max(2,Math.abs(open-close)),rx:2,fill:color}));
  });
  for(const id of ['zone','zone-label'])document.getElementById(id).setAttribute('opacity',i?'1':'0');
  document.querySelector('#step-title').textContent=title;
  document.querySelector('#step-text').textContent=description;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
}
buttons.forEach(b=>b.addEventListener('click',()=>render(Number(b.dataset.step))));render(0);
