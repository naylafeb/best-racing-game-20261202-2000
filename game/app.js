import { NightRace } from './race.js';
import { NightRenderer } from './renderer.js';
import { NeonAudio } from './audio.js';
const canvas=document.querySelector('#race');
const race=new NightRace();
const renderer=new NightRenderer(canvas,race);
const audio=new NeonAudio();
const menu=document.querySelector('#menu');
function resize(){canvas.width=Math.min(1600,innerWidth);canvas.height=Math.round(canvas.width*innerHeight/innerWidth);}
addEventListener('resize',resize);resize();document.body.classList.add('ready');
function start(){race.start();menu.hidden=true;document.body.classList.remove('ready');}
function pause(){if(race.state==='racing'){race.state='paused';}else if(race.state==='paused'){race.state='racing';}document.querySelector('#pause').textContent=race.state==='paused'?'RESUME':'PAUSE';}
function sound(){document.querySelector('#sound').textContent=audio.toggle()?'SOUND ON':'SOUND OFF';}
function camera(){renderer.view=renderer.view==='circuit'?'chase':'circuit';document.querySelector('#camera').textContent='CAMERA / '+renderer.view.toUpperCase();}
document.querySelector('#start').onclick=start;
document.querySelector('#restart').onclick=start;
document.querySelector('#pause').onclick=pause;
document.querySelector('#sound').onclick=sound;
document.querySelector('#camera').onclick=camera;
for(const [id,attribute,property]of [['cars','car','carType'],['modes','mode','mode']])document.querySelectorAll(`#${id} button`).forEach(button=>button.onclick=()=>{document.querySelectorAll(`#${id} button`).forEach(b=>b.classList.remove('selected'));button.classList.add('selected');race[property]=button.dataset[attribute];});
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault();race.keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyR')start();if(e.code==='Enter'&&race.state==='ready')start();if(e.code==='KeyP')pause();if(e.code==='KeyM')sound();if(e.code==='KeyC')camera();});
addEventListener('keyup',e=>race.keys[e.code]=false);
addEventListener('blur',()=>{race.keys={};if(race.state==='racing')pause();});
let previous=performance.now(),accumulator=0;
function frame(now){const dt=Math.min((now-previous)/1000,.05);previous=now;accumulator+=dt;while(accumulator>=1/120){race.step(1/120);accumulator-=1/120;}renderer.render(dt);audio.update(race.player,race.state);requestAnimationFrame(frame);}
requestAnimationFrame(frame);
// Read-only telemetry makes automated driving and accessibility inspection possible.
window.nightCircuit={get telemetry(){const p=race.player;return {state:race.state,time:race.time,lap:race.lap,laps:race.laps,checkpoints:race.checkpoints,progress:p.progress,x:p.x,y:p.y,angle:p.angle,s:p.s,speed:p.speed,nitro:p.nitro,boost:p.boost,drifting:p.drifting,rank:p.rank,result:race.result};}};
