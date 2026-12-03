export class NeonAudio {
 constructor(){this.enabled=false;this.ctx=null;}
 toggle(){if(!this.ctx){this.ctx=new AudioContext();this.osc=this.ctx.createOscillator();this.osc.type='sawtooth';this.filter=this.ctx.createBiquadFilter();this.filter.type='lowpass';this.filter.frequency.value=300;this.gain=this.ctx.createGain();this.gain.gain.value=0;this.osc.connect(this.filter);this.filter.connect(this.gain);this.gain.connect(this.ctx.destination);this.osc.start();}this.enabled=!this.enabled;this.ctx.resume();return this.enabled;}
 update(car,state){if(!this.ctx)return;this.osc.frequency.setTargetAtTime(36+car.speed*.43,this.ctx.currentTime,.08);this.filter.frequency.setTargetAtTime(car.boost?1100:350+car.speed,this.ctx.currentTime,.12);this.gain.gain.setTargetAtTime(this.enabled&&state==='racing'?.025+car.speed*.00007:0,this.ctx.currentTime,.1);}
}
