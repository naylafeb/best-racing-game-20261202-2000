import assert from 'node:assert/strict';
import {NightRace} from '../game/race.js';
import {circuit,angleDelta} from '../game/track.js';
export function driveInput(t){
 const ahead=circuit.at(t.s+Math.max(48,t.speed*.23));
 const error=angleDelta(Math.atan2(ahead.y-t.y,ahead.x-t.x)-t.angle);
 const bend=Math.abs(angleDelta(circuit.at(t.s+150).angle-circuit.at(t.s+20).angle));
 const target=bend>.8?205:bend>.45?265:bend>.22?330:420;
 return {KeyW:t.speed<target+12,KeyS:t.speed>target+28,KeyA:error<-.035,KeyD:error>.035,Space:Math.abs(error)<.13&&bend<.22&&t.speed>250,ShiftLeft:false};
}
const r=new NightRace();r.start();for(let i=0;i<430;i++)r.step(1/120);assert.equal(r.state,'racing');
r.keys.KeyW=true;for(let i=0;i<90;i++)r.step(1/120);assert(r.player.speed>100,'acceleration');const speed=r.player.speed;r.keys={KeyS:true};for(let i=0;i<40;i++)r.step(1/120);assert(r.player.speed<speed,'braking');
r.start();for(let i=0;i<430;i++)r.step(1/120);
let maximum=0,boosted=false,laps=new Set();for(let i=0;i<120*140&&r.state==='racing';i++){if(i%4===0)r.keys=driveInput(r.player);r.step(1/120);maximum=Math.max(maximum,r.player.speed);boosted||=r.player.boost;laps.add(r.lap);}
console.log(JSON.stringify({state:r.state,time:r.time,lap:r.lap,checkpoints:r.checkpoints,maxSpeed:maximum,boosted,laps:[...laps],result:r.result,position:{x:r.player.x,y:r.player.y}},null,2));
assert.equal(r.state,'finished');assert.equal(r.result.won,true,'controller must win actual physics race');assert(boosted);assert(r.checkpoints===12);assert.equal(r.lapTimes.length,3);
const d=new NightRace();d.start();for(let i=0;i<120*155;i++)d.step(1/120);assert.equal(d.result.won,false);assert.equal(d.result.reason,'TIME EXPIRED');
console.log('PASS: acceleration, brake, boost, 3 laps, 12 ordered gates, championship victory and timeout defeat');
