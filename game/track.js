export const TAU = Math.PI * 2;
export const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
export const angleDelta = a => Math.atan2(Math.sin(a), Math.cos(a));
export const TRACK_WIDTH = 132;
const knots = [[330,830],[170,640],[235,340],[480,220],[770,290],[1040,190],[1400,280],[1510,530],[1390,770],[1140,800],[990,620],[750,780],[560,900]];
function catmull(a,b,c,d,t) {
 return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
}
export class CoastalCircuit {
 constructor() {
  this.points=[]; this.length=0;
  for(let i=0;i<knots.length;i++) for(let j=0;j<32;j++) {
   const p=[-1,0,1,2].map(k=>knots[(i+k+knots.length)%knots.length]);
   this.points.push({x:catmull(...p.map(v=>v[0]),j/32),y:catmull(...p.map(v=>v[1]),j/32)});
  }
  this.points.forEach((p,i)=>{const n=this.points[(i+1)%this.points.length];p.s=this.length;p.len=Math.hypot(n.x-p.x,n.y-p.y);p.angle=Math.atan2(n.y-p.y,n.x-p.x);this.length+=p.len;});
 }
 at(s,offset=0) {
  s=((s%this.length)+this.length)%this.length;
  let lo=0,hi=this.points.length-1;
  while(lo<hi) {let mid=Math.ceil((lo+hi)/2); if(this.points[mid].s>s)hi=mid-1;else lo=mid;}
  const p=this.points[lo],n=this.points[(lo+1)%this.points.length],t=(s-p.s)/p.len;
  return {x:p.x+(n.x-p.x)*t-Math.sin(p.angle)*offset,y:p.y+(n.y-p.y)*t+Math.cos(p.angle)*offset,angle:p.angle,s};
 }
 nearest(x,y) {
  let best={distance:Infinity};
  for(let i=0;i<this.points.length;i++) {
   const p=this.points[i],q=this.points[(i+1)%this.points.length],dx=q.x-p.x,dy=q.y-p.y;
   const t=clamp(((x-p.x)*dx+(y-p.y)*dy)/(p.len*p.len),0,1),px=p.x+t*dx,py=p.y+t*dy,d=Math.hypot(x-px,y-py);
   if(d<best.distance)best={x:px,y:py,distance:d,s:p.s+t*p.len,angle:p.angle,offset:((x-px)*-dy+(y-py)*dx)/p.len};
  }
  return best;
 }
}
export const circuit = new CoastalCircuit();
