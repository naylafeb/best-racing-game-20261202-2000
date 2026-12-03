import { circuit, clamp, angleDelta, TRACK_WIDTH } from './track.js';
export const DRIVERS=[['YOU','#5dffff'],['KIRA','#ff559e'],['VOLT','#b294ff'],['ECHO','#ffbd5d'],['ONYX','#779dff'],['FLUX','#b3ff8a']];
export class NightRace {
 constructor() {this.keys={};this.carType='phantom';this.mode='championship';this.best=0;this.reset();this.state='ready';}
 reset() {
  this.state='countdown';this.countdown=3.5;this.time=0;this.lap=1;this.laps=this.mode==='timeattack'?2:3;this.limit=this.mode==='timeattack'?100:150;this.lapTimes=[];this.lapStart=0;this.notice='';this.noticeTime=0;this.driftScore=0;this.particles=[];this.skids=[];this.shake=0;this.result=null;
  this.cars=DRIVERS.map(([name,color],i)=>{const s=-42-Math.floor(i/2)*57;const p=circuit.at(s,i%2?25:-25);return {...p,name,color,model:i%3,s,progress:s,speed:0,angle:p.angle,vx:0,vy:0,nitro:100,boost:false,drifting:false,finished:false,finishTime:0,rank:i+1};});
  this.player=this.cars[0];this.prevS=this.player.s;this.travel=0;this.nextCheckpoint=0;this.checkpoints=0;this.started=false;
 }
 start() {this.reset();}
 message(text) {this.notice=text;this.noticeTime=2.5;}
 step(dt) {
  this.shake=Math.max(0,this.shake-dt*12);this.noticeTime=Math.max(0,this.noticeTime-dt);
  for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}
  this.particles=this.particles.filter(p=>p.life>0);this.skids=this.skids.filter(p=>(p.life-=dt)>0);
  if(this.state==='ready'||this.state==='paused')return;
  if(this.state==='countdown') {this.countdown-=dt;if(this.countdown<=0){this.state='racing';this.message('GREEN LIGHT · OWN THE NIGHT');}return;}
  if(this.state==='finished')return;
  this.time+=dt;
  this.updatePlayer(dt);
  this.cars.slice(1).forEach((car,i)=>this.updateRival(car,i,dt));
  this.resolveCollisions();
  const ordered=[...this.cars].sort((a,b)=>b.progress-a.progress);ordered.forEach((c,i)=>c.rank=i+1);
  if(this.time>this.limit)this.finish(false,'TIME EXPIRED');
 }
 updatePlayer(dt) {
  const c=this.player,k=this.keys;const throttle=k.KeyW||k.ArrowUp,brake=k.KeyS||k.ArrowDown,steer=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),drift=(k.ShiftLeft||k.ShiftRight)&&Math.abs(c.speed)>85;
  const agile=this.carType==='wraith';const max=agile?365:395;
  c.boost=!!(k.Space&&c.nitro>1&&throttle&&c.speed>30);c.drifting=!!(drift&&steer);
  c.nitro=clamp(c.nitro+(c.boost?-31:(c.drifting?14:8))*dt,0,100);
  let forward=c.vx*Math.cos(c.angle)+c.vy*Math.sin(c.angle);
  let lateral=-c.vx*Math.sin(c.angle)+c.vy*Math.cos(c.angle);
  if(throttle)forward+=(c.boost?285:agile?205:185)*dt;
  else forward=Math.max(0,forward-42*dt);
  if(brake)forward-=Math.sign(forward||1)*Math.min(Math.abs(forward),360*dt);
  forward=clamp(forward,0,c.boost?535:max);
  c.angle+=steer*(agile?2.45:2.15)*clamp(forward/140,0,1)*(c.drifting?1.4:1)*dt;
  lateral*=Math.exp(-(drift?(agile?2.5:1.9):(agile?14:10))*dt);
  c.vx=Math.cos(c.angle)*forward-Math.sin(c.angle)*lateral;c.vy=Math.sin(c.angle)*forward+Math.cos(c.angle)*lateral;
  c.x+=c.vx*dt;c.y+=c.vy*dt;c.speed=Math.hypot(c.vx,c.vy);
  const near=circuit.nearest(c.x,c.y);
  if(near.distance>TRACK_WIDTH/2-10) {
   const edge=TRACK_WIDTH/2-10,nx=(c.x-near.x)/near.distance,ny=(c.y-near.y)/near.distance;
   c.x=near.x+nx*edge;c.y=near.y+ny*edge;
   const outward=c.vx*nx+c.vy*ny;if(outward>0){c.vx-=outward*1.15*nx;c.vy-=outward*1.15*ny;}
   c.vx*=.98;c.vy*=.98;c.speed*=.97;this.shake=1;
   if(Math.random()<.5)this.emit(c.x,c.y,'#ffc780',8,120,.35);
  }
  if(c.drifting){this.driftScore+=dt*c.speed*.1;this.skids.push({x:c.x,y:c.y,a:c.angle,life:5});this.emit(c.x,c.y,'#b39bdf',1,20,.6);}
  if(c.boost)this.emit(c.x-Math.cos(c.angle)*25,c.y-Math.sin(c.angle)*25,'#70ffff',3,65,.4);
  let delta=near.s-this.prevS;if(delta>circuit.length/2)delta-=circuit.length;if(delta<-circuit.length/2)delta+=circuit.length;
  this.travel+=delta;this.prevS=near.s;c.s=near.s;c.progress=this.travel-42;
  // Four ordered quarter-circuit gates prevent reversing or cutting a finish-line lap.
  const gate=Math.floor(Math.max(0,c.progress)/(circuit.length/4));
  if(gate>this.checkpoints&&gate===this.checkpoints+1)this.checkpoints=gate;
  const completed=Math.floor(this.checkpoints/4);
  if(completed>=this.lap) {
   this.lapTimes.push(this.time-this.lapStart);this.lapStart=this.time;this.lap++;
   if(this.lap>this.laps){c.rank=1+this.cars.slice(1).filter(r=>r.progress>c.progress).length;this.finish(c.rank===1||this.mode==='timeattack',this.mode==='timeattack'?'AFTER HOURS CLEARED':c.rank===1?'STREET CROWN SECURED':'RACE COMPLETE');}
   else this.message(this.lap===this.laps?'FINAL LAP · MAKE IT COUNT':'LAP '+this.lap+' · KEEP PUSHING');
  }
 }
 updateRival(c,i,dt) {
  if(this.mode==='timeattack')return;
  const ahead=circuit.at(c.s+100),here=circuit.at(c.s),bend=Math.abs(angleDelta(ahead.angle-here.angle));
  const gap=this.player.progress-c.progress;
  const target=clamp(211+i*4-bend*90+clamp(gap*.018,-18,22),145,250);
  c.speed+=(target-c.speed)*dt*1.7;c.s+=c.speed*dt;c.progress+=c.speed*dt;
  const p=circuit.at(c.s,Math.sin(c.s/260+i*2)*19);c.x=p.x;c.y=p.y;c.angle=p.angle;c.boost=false;
 }
 resolveCollisions() {
  if(this.mode==='timeattack')return;
  const c=this.player;for(const r of this.cars.slice(1)) {const d=Math.hypot(c.x-r.x,c.y-r.y);if(d<31&&d>0){const nx=(c.x-r.x)/d,ny=(c.y-r.y)/d;c.x+=nx*(31-d)*.6;c.y+=ny*(31-d)*.6;c.vx+=nx*25;c.vy+=ny*25;this.shake=.7;this.emit(c.x,c.y,'#ffe4b0',3,80,.3);}}
 }
 emit(x,y,color,count,force,life) {for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2;this.particles.push({x,y,vx:Math.cos(a)*force*Math.random(),vy:Math.sin(a)*force*Math.random(),color,life,max:life});}}
 finish(won,reason) {this.state='finished';this.player.boost=false;this.result={won,reason,rank:this.player.rank,time:this.time,bestLap:Math.min(...this.lapTimes),drift:Math.floor(this.driftScore)};if(won){this.message('CHAMPION');for(let i=0;i<80;i++)this.emit(this.player.x,this.player.y,i%2?'#6cffff':'#ff6fbc',1,230,3);} }
}
