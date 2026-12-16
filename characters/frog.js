// Shared frog state and math; classic scripts share these bindings.
const pi=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{let n=Math.hypot(...a);return a.map(v=>v/n)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],I=[[1,0,0],[0,1,0],[0,0,1]];
let angle=pi/2,drag=false,last=0,dragX=0,step=null,queue=[],jump=null,disc=0,travelX=-4.3,liftY=0,act=null,wobble=null,squish=0,charge=null;
const gold=[231,161,39],light=[248,183,55],eye=[36,24,18];
const smooth=x=>{x=cl(x,0,1);return x*x*(3-2*x)},yaw=(v,a)=>[Math.cos(a)*v[0]+Math.sin(a)*v[2],v[1],-Math.sin(a)*v[0]+Math.cos(a)*v[2]];
