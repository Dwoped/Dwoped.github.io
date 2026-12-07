'use strict';
const stage=document.querySelector('.core-stage');
const status=document.querySelector('.demo-status');
const buttons=[...document.querySelectorAll('button[data-mode]')];
const states={idle:'Idle. Waiting for push-to-talk.',listening:'Listening preview. The orb expands to confirm the state.',replying:'Replying preview. The orb pulses while Lynn would be speaking.'};
for(const btn of buttons) btn.addEventListener('click',()=>{
  const mode=btn.dataset.mode;
  stage.dataset.mode=mode;
  buttons.forEach(b=>b.setAttribute('aria-pressed', String(b===btn)));
  status.textContent=states[mode];
});
