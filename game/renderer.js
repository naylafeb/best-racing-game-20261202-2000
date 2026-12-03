import {circuit, TRACK_WIDTH, clamp} from './track.js';
const C={cyan:'#58f6ff',pink:'#ff4caf',violet:'#aa7aff'};
function path(ctx,points,close=true){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));if(close)ctx.closePath();}
function text(ctx,str,x,y,size,color='#fff',align='left',weight=600){ctx.font=`${weight} ${size}px Arial, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(str,x,y);}
export class NightRenderer {
 constructor(canvas,race){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.race=race;this.view='circuit';this.time=0;this.background=document.createElement('canvas');this.background.width=1800;this.background.height=1100;this.buildCity();}
 buildCity(){
  const c=this.background.getContext('2d');let seed=771;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  c.fillStyle='#081322';c.fillRect(0,0,1800,1100);
  const water=c.createLinearGradient(0,250,1600,1100);water.addColorStop(0,'#0a1830');water.addColorStop(.6,'#0c2137');water.addColorStop(1,'#103047');c.fillStyle=water;c.fillRect(0,0,1800,1100);
  for(let i=0;i<700;i++){const x=rand()*1800,y=rand()*1100;c.strokeStyle=`rgba(76,163,196,${rand()*.11})`;c.beginPath();c.moveTo(x,y);c.lineTo(x+10+rand()*55,y);c.stroke();}
  // The elevated harbor island, edged with a continuous cyan seawall.
  const island=[{x:65,y:220},{x:400,y:90},{x:1140,y:60},{x:1585,y:190},{x:1660,y:700},{x:1430,y:970},{x:460,y:1050},{x:80,y:810}];
  path(c,island);c.fillStyle='#09111d';c.shadowColor='#2194c2';c.shadowBlur=24;c.fill();c.shadowBlur=0;c.strokeStyle='#1c5265';c.lineWidth=9;c.stroke();
  c.strokeStyle='#182537';c.lineWidth=1;for(let x=80;x<1700;x+=48){c.beginPath();c.moveTo(x,100);c.lineTo(x,1000);c.stroke();}for(let y=100;y<1040;y+=48){c.beginPath();c.moveTo(80,y);c.lineTo(1670,y);c.stroke();}
  // Ground-level boulevard and violet light spilling off the raised circuit.
  for(const [w,col,blur] of [[184,'#050a13',0],[159,'#3d1a65',25],[150,'#171e30',0],[139,'#299db5',9],[132,'#202a3c',0]]){path(c,circuit.points);c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.shadowBlur=blur;c.shadowColor=col;c.stroke();}c.shadowBlur=0;
  // Asphalt speckle, road seams, edge curbs, lane divider, luminous bollards.
  c.save();path(c,circuit.points);c.lineWidth=126;c.strokeStyle='#242d40';c.stroke();c.restore();
  for(let s=0;s<circuit.length;s+=9){const p=circuit.at(s);c.save();c.translate(p.x,p.y);c.rotate(p.angle);if(Math.floor(s/9)%3!==0){c.fillStyle=Math.floor(s/27)%2?'#fc62a9':'#5bd9e7';c.globalAlpha=.8;c.fillRect(-4,-68,8,6);c.fillRect(-4,62,8,6);c.globalAlpha=1;}c.restore();}
  path(c,circuit.points);c.lineWidth=2;c.strokeStyle='#7690ac55';c.setLineDash([19,28]);c.stroke();c.setLineDash([]);
  for(let s=0;s<circuit.length;s+=48){const p=circuit.at(s,76),q=circuit.at(s,-76);for(const v of [p,q]){c.fillStyle='#07121c';c.fillRect(v.x-3,v.y-4,6,10);c.shadowBlur=12;c.shadowColor=C.cyan;c.fillStyle=C.cyan;c.fillRect(v.x-2,v.y-4,4,3);}c.shadowBlur=0;}
  // Advertising painted directly onto the asphalt, never obscuring the driving line.
  for(const [s,label,col] of [[730,'BRAKE  › ›',C.pink],[1970,'NIGHT / RUN',C.cyan],[3030,'APEX 03',C.violet]]){const p=circuit.at(s);c.save();c.translate(p.x,p.y);c.rotate(p.angle);text(c,label,0,-38,13,col,'center',800);c.restore();}
  for(let s=130;s<circuit.length;s+=500){const p=circuit.at(s,0);c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.strokeStyle='#83d9e766';c.lineWidth=3;c.beginPath();c.moveTo(-8,-10);c.lineTo(4,0);c.lineTo(-8,10);c.stroke();c.restore();}
  // Procedural original architecture: extruded roofs, emissive windows, HVAC and signs.
  const buildings=[];for(let i=0;i<180;i++){const x=100+rand()*1490,y=110+rand()*840,w=25+rand()*55,d=25+rand()*45,h=18+rand()*87;const near=circuit.nearest(x+w/2,y+d/2);if(near.distance>130&&circuit.nearest(x+w/2,y+d/2-h).distance>115&&!(x>520&&x<1040&&y>400&&y<600))buildings.push({x,y,w,d,h,col:rand()>.55?C.pink:C.cyan});}
  buildings.sort((a,b)=>a.y-b.y);for(const b of buildings)this.building(c,b);
  // Harbor cranes, piers and moored boats.
  for(let i=0;i<5;i++){const x=1490-i*80,y=995+i*9;c.fillStyle='#1a2b3d';c.fillRect(x,y,48,92);c.strokeStyle='#446179';c.strokeRect(x,y,48,92);c.fillStyle=i%2?'#f384bf':'#73c5db';c.fillRect(x+12,y+38,22,48);c.fillStyle='#192231';c.fillRect(x+17,y+46,12,22);}
  for(const [x,y] of [[100,915],[1570,730],[1540,150]]){c.strokeStyle='#af64c4';c.lineWidth=7;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-90);c.lineTo(x-70,y-90);c.stroke();c.lineWidth=1;c.beginPath();c.moveTo(x-65,y-90);c.lineTo(x-65,y-35);c.stroke();}
  // Centerpiece: a luminous kinetic installation and spectator plaza.
  c.save();c.translate(795,475);c.scale(1,.8);for(let r=95;r>25;r-=17){c.beginPath();c.ellipse(0,0,r,r*.47,0,0,Math.PI*2);c.strokeStyle=r===95?'#3695a866':'#a561dd55';c.lineWidth=2;c.stroke();}c.restore();
  text(c,'N I G H T   C I R C U I T',795,454,25,'#e2e5ff','center',800);text(c,'PORT AZURE  /  UNDERGROUND SERIES',795,484,11,'#8d9eb9','center');
  text(c,'01',350,545,46,'#26394f','center',800);text(c,'HARBOR',350,570,12,'#56758b','center');
  text(c,'03',1240,470,46,'#293d57','center',800);text(c,'SKYLINE',1240,495,12,'#56758b','center');
  // Start / finish checkers and gantry.
  const p=circuit.at(0);c.save();c.translate(p.x,p.y);c.rotate(p.angle);for(let row=0;row<2;row++)for(let col=0;col<12;col++){c.fillStyle=(row+col)%2?'#1d2638':'#e6f6ff';c.fillRect(row*10-10,col*10-60,10,10);}c.fillStyle='#5ef8ff';c.fillRect(-14,-65,3,130);c.restore();
  for(let i=0;i<6;i++){const g=circuit.at(-42-Math.floor(i/2)*57,i%2?25:-25);c.save();c.translate(g.x,g.y);c.rotate(g.angle);c.strokeStyle='#e0e9ff66';c.lineWidth=1;c.strokeRect(-21,-13,42,26);c.restore();}
  this.gantry=circuit.at(0);
 }
 building(c,b){const {x,y,w,d,h,col}=b;c.fillStyle='#070b16';c.fillRect(x+7,y+8,w+4,d+8);c.fillStyle='#151c32';c.fillRect(x,y-h,w,d+h);c.fillStyle='#222b44';c.fillRect(x,y-h,w,d);c.fillStyle='#0d1428';c.fillRect(x+w-7,y-h+d,7,h);c.strokeStyle='#35415b';c.lineWidth=1;c.strokeRect(x,y-h,w,d);c.shadowColor=col;c.shadowBlur=7;c.strokeStyle=col;c.globalAlpha=.6;c.beginPath();c.moveTo(x,y-h+d);c.lineTo(x+w,y-h+d);c.stroke();c.shadowBlur=0;c.globalAlpha=1;for(let yy=y-h+d+6;yy<y+d-3;yy+=10)for(let xx=x+5;xx<x+w-7;xx+=9){c.fillStyle=(Math.floor(xx+yy)%3)?col+'55':'#303653';c.fillRect(xx,yy,3,3);}c.fillStyle='#151b2b';c.fillRect(x+6,y-h+5,w*.4,d*.35);}
 render(dt){const c=this.ctx,W=this.canvas.width,H=this.canvas.height;this.time+=dt;const race=this.race;let scale=Math.min((W-160)/1800,(H-175)/790);this.ox=(W-1800*scale)/2+40;this.oy=90+(H-175-790*scale)/2;if(this.view==='chase'){scale*=2.35;const p=race.player;this.ox=W*.52-(p.x+Math.cos(p.angle)*75)*scale;this.oy=H*.49-(p.y+Math.sin(p.angle)*75)*scale*.72;}this.scale=scale;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#080d1c');g.addColorStop(1,'#061a27');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.translate(this.ox,this.oy);c.scale(scale,scale*.72);if(race.shake)c.translate(Math.sin(this.time*89)*race.shake*3,Math.cos(this.time*71)*race.shake*3);c.drawImage(this.background,0,0);
  for(const skid of race.skids){c.save();c.translate(skid.x,skid.y);c.rotate(skid.a);c.fillStyle=`rgba(1,4,12,${skid.life/8})`;c.fillRect(-12,-10,17,3);c.fillRect(-12,7,17,3);c.restore();}
  // Dynamic cyan reflections beneath the grid, smoke and sparks.
  for(const car of race.cars.filter((v,i)=>i===0||race.mode!=='timeattack').sort((a,b)=>a.y-b.y))this.car(c,car,car===race.player);
  for(const p of race.particles){c.globalAlpha=clamp(p.life/p.max,0,1);c.fillStyle=p.color;c.shadowColor=p.color;c.shadowBlur=8;c.fillRect(p.x-2,p.y-2,4,4);}c.globalAlpha=1;c.shadowBlur=0;
  this.drawGantry(c);c.restore();
  // Ambient vignette leaves the circuit bright and edges quiet.
  const vignette=c.createRadialGradient(W*.5,H*.5,W*.25,W*.5,H*.5,W*.72);vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#020711b0');c.fillStyle=vignette;c.fillRect(0,0,W,H);
  if(race.player.boost){c.strokeStyle='#71f6ff55';c.lineWidth=1;for(let i=0;i<23;i++){const a=i*2.399+this.time*.12,r=W*.47;const x=W/2+Math.cos(a)*r,y=H/2+Math.sin(a)*r*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*70,y+Math.sin(a)*50);c.stroke();}}
  this.hud(c,W,H);if(this.view==='chase')this.minimap(c,W,H);if(race.state==='countdown')this.countdown(c,W,H);if(race.state==='finished')this.results(c,W,H);
 }
 minimap(c,W,H){const x=W-220,y=155;c.fillStyle='#071323df';c.fillRect(x,y,190,135);c.strokeStyle='#31495b';c.lineWidth=1;c.strokeRect(x,y,190,135);text(c,'PORT AZURE / LIVE GPS',x+11,y+18,8,'#81b5c8');c.save();c.translate(x+8,y+28);c.scale(.104,.104);path(c,circuit.points);c.lineWidth=28;c.strokeStyle='#637e96';c.stroke();const start=circuit.at(0);c.fillStyle='#fff';c.fillRect(start.x-14,start.y-14,28,28);for(const car of this.race.cars){if(this.race.mode==='timeattack'&&car!==this.race.player)continue;c.beginPath();c.arc(car.x,car.y,car===this.race.player?32:19,0,Math.PI*2);c.fillStyle=car.color;c.fill();}c.restore();}
 car(c,car,player){const {x,y,angle,color,boost}=car;const model=player?(this.race.carType==='wraith'?1:0):car.model;c.save();c.translate(x,y);c.rotate(angle);if(model===1)c.scale(1.1,.84);if(model===2)c.scale(.92,1.12);
  c.fillStyle='#02050c99';c.fillRect(-24, -10,51,26);c.shadowColor=color;c.shadowBlur=player?19:9;c.fillStyle=color+'35';c.fillRect(-24,-15,48,30);c.shadowBlur=0;
  // Headlight pools are part of the live car, not a background decoration.
  const light=c.createLinearGradient(20,0,110,0);light.addColorStop(0,color+'38');light.addColorStop(1,color+'00');c.fillStyle=light;c.beginPath();c.moveTo(19,-10);c.lineTo(110,-32);c.lineTo(110,32);c.lineTo(19,10);c.fill();
  if(boost){for(let i=0;i<2;i++){const yy=i?8:-8;c.fillStyle='#9c78ff';c.shadowColor='#59edff';c.shadowBlur=20;c.beginPath();c.moveTo(-21,yy-5);c.lineTo(-55-Math.random()*22,yy);c.lineTo(-21,yy+5);c.fill();c.fillStyle='#eaffff';c.fillRect(-34,yy-2,14,4);}c.shadowBlur=0;}
  c.fillStyle='#060911';c.fillRect(-17,-17,13,6);c.fillRect(10,-17,12,6);c.fillRect(-17,11,13,6);c.fillRect(10,11,12,6);
  c.beginPath();c.moveTo(-25,-11);c.lineTo(-15,-14);c.lineTo(15,-13);c.lineTo(26,-8);c.lineTo(28,8);c.lineTo(15,13);c.lineTo(-15,14);c.lineTo(-25,10);c.closePath();const body=c.createLinearGradient(0,-14,0,14);body.addColorStop(0,'#eaffff');body.addColorStop(.15,color);body.addColorStop(.6,color);body.addColorStop(1,'#256073');c.fillStyle=body;c.fill();c.strokeStyle='#efffff';c.lineWidth=.8;c.stroke();
  c.fillStyle='#0e1930';c.beginPath();c.moveTo(-12,-9);c.lineTo(6,-9);c.lineTo(12,-6);c.lineTo(12,6);c.lineTo(6,9);c.lineTo(-12,9);c.closePath();c.fill();c.fillStyle='#548ab2';c.fillRect(5,-7,4,14);c.fillStyle='#d4fbff';c.fillRect(-7,-2,12,4);c.fillStyle='#14243b';c.fillRect(16,-9,3,18);c.fillStyle='#030b18';c.fillRect(-25,-17,5,34);c.fillStyle=color;c.fillRect(-25,-17,3,34);
  if(model===1){c.fillStyle=color;c.beginPath();c.moveTo(17,-10);c.lineTo(36,0);c.lineTo(17,10);c.fill();c.fillStyle='#101a2c';c.fillRect(-23,-22,4,44);}if(model===2){c.fillStyle='#e5f5ff';c.fillRect(15,-2,10,4);c.fillRect(-20,-2,7,4);c.fillStyle='#121b2b';c.fillRect(-29,-12,7,24);}
  c.shadowBlur=10;c.shadowColor='#fff';c.fillStyle='#eaffff';c.fillRect(24,-8,3,5);c.fillRect(24,3,3,5);c.shadowColor='#ff3377';c.fillStyle='#ff426f';c.fillRect(-24,-10,3,6);c.fillRect(-24,4,3,6);c.shadowBlur=0;c.restore();
  if(player){c.strokeStyle='#c1ffff';c.lineWidth=2;c.beginPath();c.moveTo(x-6,y-38);c.lineTo(x,y-31);c.lineTo(x+6,y-38);c.stroke();text(c,'YOU',x,y-44,11,'#c7ffff','center',800);}
 }
 drawGantry(c){const p=this.gantry;c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.fillStyle='#0a1120';c.fillRect(-4,-84,9,18);c.fillRect(-4,66,9,18);c.fillStyle='#33566d';c.fillRect(-4,-84,7,8);c.fillRect(-4,76,7,8);c.restore();c.save();c.translate(p.x,p.y-48);c.rotate(p.angle+Math.PI/2);c.fillStyle='#111e31';c.shadowColor=C.cyan;c.shadowBlur=12;c.fillRect(-78,-14,156,27);c.shadowBlur=0;c.strokeStyle=C.cyan;c.lineWidth=2;c.strokeRect(-78,-14,156,27);text(c,'START / FINISH',0,5,12,'#e7fdff','center',800);c.restore();}
 hud(c,W,H){const r=this.race,p=r.player;const margin=30;
  c.fillStyle='#07101ee8';c.fillRect(0,0,W,96);c.fillStyle='#2c4352';c.fillRect(30,95,W-60,1);c.fillStyle=C.cyan;c.fillRect(30,27,4,39);text(c,'NEON APEX',47,48,26,'#edf8ff','left',900);text(c,'N I G H T   C I R C U I T',48,69,10,'#8ba5bf');
  const blocks=[[W*.37,'LAP',`${Math.min(r.lap,r.laps)} / ${r.laps}`],[W*.52,'RACE TIME',formatTime(r.time)],[W*.71,'BEST LAP',r.lapTimes.length?formatTime(Math.min(...r.lapTimes)):'— : — . —']];for(const [x,label,value]of blocks){text(c,label,x,33,10,'#8197b1');text(c,value,x,64,25,'#f1f7ff','left',700);}
  text(c,'PORT AZURE',W-30,35,12,C.cyan,'right');text(c,'03:14 AM  /  NIGHT SERIES',W-30,57,9,'#8393ac','right');text(c,'● LIVE',W-30,77,9,'#f078ad','right');
  // Compact standings are intentionally outside the driving surface.
  const left=28,top=130;text(c,r.mode==='timeattack'?'SOLO / TIME ATTACK':'STREET CHAMPIONSHIP',left,top,10,'#91a4ba');text(c,String(p.rank).padStart(2,'0'),left,top+48,44,C.cyan,'left',800);text(c,r.mode==='timeattack'?'/ SOLO':'/ 06',left+58,top+47,14,'#6e859f');
  if(r.mode!=='timeattack'){let sorted=[...r.cars].sort((a,b)=>a.rank-b.rank);sorted.forEach((car,i)=>{const y=top+78+i*27;c.fillStyle=car===p?'#154455b8':'#081321a8';c.fillRect(left-4,y-17,143,24);text(c,String(i+1).padStart(2,'0'),left+3,y,10,'#7d94ad');c.fillStyle=car.color;c.fillRect(left+27,y-9,3,9);text(c,car.name,left+39,y,11,car===p?'#e9ffff':'#9cafc2');text(c,car===p?'◂':((p.progress-car.progress)/290>0?'+':'')+((p.progress-car.progress)/290).toFixed(1),left+128,y,10,car===p?C.cyan:'#8297af','right');});}
  const bottom=H-87;c.fillStyle='#06101de8';c.fillRect(0,bottom-13,W,100);c.fillStyle='#2c4352';c.fillRect(30,bottom-13,W-60,1);
  text(c,'W ↑',30,bottom+16,12,'#c3d3e3');text(c,'ACCELERATE',76,bottom+16,9,'#7c93ad');text(c,'S ↓',30,bottom+39,12,'#c3d3e3');text(c,'BRAKE',76,bottom+39,9,'#7c93ad');text(c,'A D / ← →',182,bottom+16,12,'#c3d3e3');text(c,'STEER',281,bottom+16,9,'#7c93ad');text(c,'SHIFT',182,bottom+39,12,'#c3d3e3');text(c,'DRIFT',245,bottom+39,9,'#7c93ad');text(c,'R  RESTART   ·   P  PAUSE   ·   M  SOUND',30,bottom+65,9,'#6e859f');
  const nx=W*.40; text(c,p.boost?'NITRO / ENGAGED':'SPACE / NITRO',nx,bottom+13,11,p.boost?'#d3ffff':C.cyan);text(c,Math.ceil(p.nitro)+'%',nx+220,bottom+13,10,'#8dd2e0','right');for(let i=0;i<20;i++){c.fillStyle=i<p.nitro/5?(p.boost?'#c5ffff':C.cyan):'#1e3349';c.shadowBlur=p.boost?10:0;c.shadowColor=C.cyan;c.fillRect(nx+i*11,bottom+26,8,10);}c.shadowBlur=0;text(c,p.drifting?'DRIFT + RECHARGE':'RECHARGES WHILE YOU RACE',nx,bottom+60,9,p.drifting?C.pink:'#69839e');
  const sx=W-215;text(c,String(Math.round(p.speed*.68)).padStart(3,'0'),sx,bottom+48,65,'#e9faff','left',800);text(c,'KM/H',W-28,bottom+46,11,'#7c9cb6','right');text(c,`GEAR ${Math.max(1,Math.ceil(p.speed/85))}`,W-28,bottom+64,10,C.cyan,'right');
  if(r.noticeTime>0&&r.state==='racing'){text(c,r.notice,W/2,126,13,C.cyan,'center',800);}
  if(p.drifting){text(c,'DRIFT',W/2,H-135,25,C.pink,'center',900);text(c,Math.floor(r.driftScore)+' STYLE',W/2,H-114,10,'#d9a6cc','center');}
  if(r.state==='paused'){c.fillStyle='#030817bb';c.fillRect(0,96,W,H-196);text(c,'PAUSED',W/2,H/2,44,'#efffff','center',800);text(c,'P TO RESUME',W/2,H/2+30,12,C.cyan,'center');}
 }
 countdown(c,W,H){const n=Math.ceil(this.race.countdown);c.fillStyle='#071222b0';c.fillRect(W/2-145,H/2-81,290,152);text(c,'MIDNIGHT GRID / GET READY',W/2,H/2-48,11,'#9cb4cc','center');for(let i=0;i<3;i++){c.beginPath();c.arc(W/2-48+i*48,H/2-18,9,0,Math.PI*2);c.fillStyle=i>=3-n?'#ff518d':'#293749';c.shadowColor='#ff518d';c.shadowBlur=12;c.fill();}c.shadowBlur=0;text(c,n>0?String(n):'GO',W/2,H/2+50,55,'#efffff','center',900);}
 results(c,W,H){const r=this.race,v=r.result;c.fillStyle='#030918be';c.fillRect(0,96,W,H-196);const x=W/2-240,y=H/2-181;c.fillStyle='#0b1728ee';c.fillRect(x,y,480,338);c.strokeStyle=v.won?C.cyan:C.pink;c.lineWidth=1;c.strokeRect(x,y,480,338);c.fillStyle=v.won?C.cyan:C.pink;c.fillRect(x,y,480,4);text(c,'PORT AZURE / OFFICIAL RESULTS',W/2,y+36,10,'#8ea6be','center');text(c,v.won?'NIGHT CHAMPION':'THE CITY WINS',W/2,y+85,35,v.won?'#ddffff':'#ffc4e0','center',900);text(c,v.reason,W/2,y+112,11,v.won?C.cyan:C.pink,'center');const stats=[['POSITION',r.mode==='timeattack'?'SOLO':String(v.rank).padStart(2,'0')+'/06'],['RACE TIME',formatTime(v.time)],['BEST LAP',Number.isFinite(v.bestLap)?formatTime(v.bestLap):'—'],['DRIFT STYLE',String(v.drift)]];stats.forEach(([label,value],i)=>{const xx=x+35+(i%2)*230,yy=y+155+Math.floor(i/2)*60;text(c,label,xx,yy,9,'#7793b0');text(c,value,xx,yy+26,24,'#e5f5ff');});text(c,'R TO RACE AGAIN  ·  OR USE THE RESTART BUTTON',W/2,y+311,10,'#9cb8cd','center');}
}
export function formatTime(t){return `${Math.floor(t/60).toString().padStart(2,'0')}:${(t%60).toFixed(2).padStart(5,'0')}`;}
