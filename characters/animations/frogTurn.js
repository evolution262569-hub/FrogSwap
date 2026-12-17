// V41 - 180-degree left/right turn.
const duration=456;
function turn(d){if(jump||wobble||step||charge||queue.length)return;queue.push(d<0?-1:1);}
function turnFrame(ms){
 if(!step&&queue.length){let dir=queue.shift();step={from:angle,to:angle+dir*pi,dir,start:ms,p:0};updateDiscs();}
 if(step){let p=cl((ms-step.start)/duration,0,1);step.p=p;angle=step.from+(step.to-step.from)*smooth(p);if(p>=1){angle=Math.sin(step.to)>0?pi/2:-pi/2;step=null;updateDiscs();render(angle);}else render(angle,step);}
}
document.getElementById('left').onclick=()=>turn(-1);document.getElementById('right').onclick=()=>turn(1);
