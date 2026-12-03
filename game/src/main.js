import { drawMinimap } from './minimap.js';
import { recordLap, drawLapTimes } from './laptimes.js';
const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const keys = new Set();
let last = performance.now();
let started = false, finished = false, lap = 1, totalLaps = 3;
let speed = 0, distance = 0, time = 0;
let car = { x: 640, y: 565, angle: 0 };
const sparks = [];
window.addEventListener('keydown', e => { keys.add(e.code); if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) e.preventDefault(); if (e.code === 'Space') started = true; });
window.addEventListener('keyup', e => keys.delete(e.code));
canvas.addEventListener('pointerdown', () => { started = true; });
function fit(){ const d=Math.min(innerWidth/W,innerHeight/H); canvas.width=Math.round(W*d*devicePixelRatio); canvas.height=Math.round(H*d*devicePixelRatio); }
addEventListener('resize', fit); fit();
function roadPath(){ const p=new Path2D(); p.moveTo(250,150); p.bezierCurveTo(430,40,850,55,1030,175); p.bezierCurveTo(1190,285,1120,520,965,595); p.bezierCurveTo(760,695,380,670,235,545); p.bezierCurveTo(85,415,95,245,250,150); return p; }
function drawTrack(){
  ctx.fillStyle='#071325'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<80;i++){ const x=(i*173)%W,y=(i*97)%H; ctx.fillStyle=i%3?'#183552':'#ffc857'; ctx.fillRect(x,y,2+(i%3),2+(i%2)); }
  ctx.save(); ctx.lineCap='round'; ctx.strokeStyle='#102238'; ctx.lineWidth=190; ctx.stroke(roadPath());
  ctx.strokeStyle='#222d42'; ctx.lineWidth=150; ctx.stroke(roadPath());
  ctx.setLineDash([22,20]); ctx.strokeStyle='#f7d36b'; ctx.lineWidth=4; ctx.stroke(roadPath()); ctx.setLineDash([]);
  ctx.strokeStyle='#4de1ff'; ctx.lineWidth=2; ctx.globalAlpha=.35; ctx.stroke(roadPath()); ctx.globalAlpha=1; ctx.restore();
  // start/finish stripe across the lower straight
  for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#f5f7ff':'#18213a';ctx.fillRect(555+i*14,487,14,16);}
  ctx.fillStyle='#f5f7ff';ctx.font='bold 15px system-ui';ctx.fillText('START / FINISH',535,480);
}
function drawCar(x,y,a,color='#ff4f88',ghost=false){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor=color;ctx.shadowBlur=ghost?10:22;ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-15,-28,30,56,9);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#b9f5ff';ctx.fillRect(-10,-16,20,13);ctx.fillStyle='#10182b';ctx.fillRect(-11,5,22,16);ctx.fillStyle='#ffc857';ctx.fillRect(-16,-23,5,9);ctx.fillRect(11,-23,5,9);ctx.restore();}
function drawHud(){ctx.fillStyle='rgba(7,11,24,.82)';ctx.fillRect(28,24,1224,65);ctx.strokeStyle='#24405f';ctx.strokeRect(28,24,1224,65);ctx.font='bold 20px system-ui';ctx.fillStyle='#e9f3ff';ctx.fillText('NEON APEX CIRCUIT',52,52);ctx.font='16px system-ui';ctx.fillStyle='#8fa8c5';ctx.fillText('NIGHT RUN  /  SECTOR 07',52,75);ctx.fillStyle='#ffc857';ctx.font='bold 22px system-ui';ctx.fillText(`LAP ${Math.min(lap,totalLaps)} / ${totalLaps}`,430,64);ctx.fillStyle='#4de1ff';ctx.fillText(`${Math.round(speed)} KM/H`,700,64);ctx.fillStyle='#ff6b9a';ctx.fillText(`${time.toFixed(2)} s`,1010,64);drawLapTimes(ctx);}
function drawStart(){ctx.fillStyle='rgba(5,9,20,.75)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#f5f7ff';ctx.font='bold 64px system-ui';ctx.fillText('NEON APEX',W/2,260);ctx.fillStyle='#4de1ff';ctx.font='bold 31px system-ui';ctx.fillText('CIRCUIT',W/2,305);ctx.fillStyle='#a9bed7';ctx.font='20px system-ui';ctx.fillText('A three-lap midnight sprint through the glass district',W/2,365);ctx.fillStyle='#ffc857';ctx.font='bold 22px system-ui';ctx.fillText('PRESS SPACE OR CLICK TO RACE',W/2,450);ctx.textAlign='left';}
function drawFinish(){ctx.fillStyle='rgba(5,9,20,.72)';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle='#ffc857';ctx.font='bold 60px system-ui';ctx.fillText('FINISH LINE',W/2,275);ctx.fillStyle='#f5f7ff';ctx.font='bold 31px system-ui';ctx.fillText(`TIME  ${time.toFixed(2)} s`,W/2,350);ctx.fillStyle='#4de1ff';ctx.font='20px system-ui';ctx.fillText('SPACE TO RUN IT AGAIN',W/2,435);ctx.textAlign='left';}
function render(){ctx.save();const sx=canvas.width/W,sy=canvas.height/H;ctx.scale(sx,sy);drawTrack();for(const s of sparks){ctx.fillStyle=s.color;ctx.globalAlpha=s.life;ctx.fillRect(s.x,s.y,4,4);}ctx.globalAlpha=1;drawCar(640,430,.03,'#74e7ff',true);drawCar(car.x,car.y,car.angle);drawHud();drawMinimap(ctx, car);if(!started&&!shot)drawStart();if(finished&&!shot)drawFinish();ctx.restore();}
function update(dt){if(!started||finished)return;time+=dt;const accel=keys.has('ArrowUp')||keys.has('KeyW');const brake=keys.has('ArrowDown')||keys.has('KeyS');const turn=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);speed += (accel?150: -55)*dt; if(brake)speed-=180*dt;speed=Math.max(0,Math.min(320,speed));car.angle+=turn*dt*(1.3+speed/180);car.x+=Math.sin(car.angle)*speed*dt;car.y-=Math.cos(car.angle)*speed*dt;car.x=Math.max(180,Math.min(1100,car.x));car.y=Math.max(130,Math.min(610,car.y));distance+=speed*dt;if(distance>2600){distance=0;lap++;recordLap(time);if(lap>totalLaps)finished=true;}if(Math.random()<.25){sparks.push({x:car.x,y:car.y+20,life:1,color:'#ffc857'});}for(const s of sparks)s.life-=dt;while(sparks.length&&sparks[0].life<=0)sparks.shift();}
function stage(){started=true;if(shot==='start'){started=false;}if(shot==='play'){for(let i=0;i<1100;i++)update(1/60);time=38.2;lap=2;speed=238;car={x:720,y:327,angle:1.1};recordLap(38.2);}if(shot==='end'){for(let i=0;i<2200;i++)update(1/60);finished=true;lap=4;time=71.86;speed=0;car={x:640,y:485,angle:0};recordLap(35.4);recordLap(71.86);}render();window.__shotReady=true;}
if(shot){stage();} else {function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);render();requestAnimationFrame(loop);}requestAnimationFrame(loop);}
