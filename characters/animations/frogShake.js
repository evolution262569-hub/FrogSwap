// V41 - blocked jump wobble and recovery.
const WOBBLE_TIME=320;
function shakeFrame(ms){let p=cl((ms-wobble.start)/WOBBLE_TIME,0,1);if(wobble.releasePose)act=p>=.55?null:mixPose(wobble.releasePose,sampleJump(0),smooth(p/.55));squish=p>=1?0:.18*Math.sin(4*pi*p)*(1-p);if(p>=1){wobble=null;updateDiscs();}render(angle);}
