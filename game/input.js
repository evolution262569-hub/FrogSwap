// V41 - tap, long press, downward pull, horizontal swipe and pointer cancellation.
const LONG_PRESS_MS=500, DRAG_START_PX=18, FULL_PULL_PX=72;
let gesture=null;
function updateGesture(e){if(!gesture)return;gesture.dx=e.clientX-gesture.x;gesture.dy=e.clientY-gesture.y;const {dx,dy}=gesture;
 if(!gesture.mode){if(Math.abs(dx)>=DRAG_START_PX&&Math.abs(dx)>=Math.abs(dy))gesture.mode='turn';else if(dy>=DRAG_START_PX&&dy>Math.abs(dx))gesture.mode='pull';else if(dy<=-DRAG_START_PX&&-dy>Math.abs(dx))gesture.mode='cancel';}
}
function gestureAmount(now){if(!gesture)return 0;const elapsed=Math.max(0,now-gesture.start);return Math.max(cl((elapsed-150)/(LONG_PRESS_MS-150),0,1),gesture.mode==='pull'?cl(gesture.dy/FULL_PULL_PX,0,1):0);}
function updateChargeGesture(now){if(!gesture)return;const elapsed=now-gesture.start;if(!gesture.mode&&elapsed>=LONG_PRESS_MS)gesture.mode='hold';if(gesture.mode==='turn'||gesture.mode==='cancel'){if(charge.amount>0)showCharge(0);return;}showCharge(gestureAmount(now));}
c.onpointerdown=e=>{if(gesture||jump||step||wobble||queue.length||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,start:e.timeStamp,mode:null};c.setPointerCapture(e.pointerId);startCharge();};
c.onpointermove=e=>{if(!gesture||gesture.id!==e.pointerId)return;updateGesture(e);};
c.onpointerup=e=>{if(!gesture||gesture.id!==e.pointerId)return;updateGesture(e);const elapsed=e.timeStamp-gesture.start;const mode=gesture.mode|| (elapsed>=LONG_PRESS_MS?'hold':'tap');const a=gestureAmount(e.timeStamp),dir=gesture.dx<0?-1:1;gesture=null;clearCharge();
 if(mode==='turn'){render(angle);turn(dir);return;}
 if(mode==='cancel'){render(angle);return;}
 if(mode==='hold'||mode==='pull'){const release=chargePose(mode==='hold'?1:Math.max(.25,a));act=release;beginJump(targetAtDistance(2),release);return;}
 beginJump(targetAtDistance(1));
};
function cancelGesture(e){if(!gesture||gesture.id!==e.pointerId)return;gesture=null;clearCharge();render(angle);}
c.onpointercancel=cancelGesture;c.onlostpointercapture=cancelGesture;c.oncontextmenu=e=>e.preventDefault();
