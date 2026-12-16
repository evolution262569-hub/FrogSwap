// V41 - frog geometry, joint keyframes, movement and jump state
const pi=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{let n=Math.hypot(...a);return a.map(v=>v/n)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],I=[[1,0,0],[0,1,0],[0,0,1]];
let angle=pi/2,drag=false,last=0,dragX=0,step=null,queue=[],jump=null,disc=0,travelX=-4.3,liftY=0,act=null,wobble=null,squish=0,charge=null;const gold=[231,161,39],light=[248,183,55],eye=[36,24,18];function obj(pos,r,col,kind='',axes=I){objs.push({pos,r,col,kind,axes})}
const smooth=x=>{x=cl(x,0,1);return x*x*(3-2*x)}, yaw=(v,a)=>[Math.cos(a)*v[0]+Math.sin(a)*v[2],v[1],-Math.sin(a)*v[0]+Math.cos(a)*v[2]];
// Foot targets stay fixed relative to the disc between individual steps.
function build(t,pose){objs.length=0;

let dip=act?act.dip:pose?-.035*Math.sin(pi*pose.p):0;
const bodyR=[1.12,.77,1.19];obj([0,.73+dip,-.39],bodyR,gold,'body');const headCenter=[0,1.04,.48],headScale=.84;function headPart(pos,r,col,kind='',axes=I){obj(pos.map((v,i)=>headCenter[i]+(v-headCenter[i])*headScale+(i===1?dip:i===2?.13:0)),r.map(v=>v*headScale),col,kind,axes)}headPart(headCenter,[1.08,.65,.91],light,'head');
function foot(s,front){
 let root=front?[s*.88,.12,.70]:[s*1.29,.14,-1.29];
 if(act){const a=front?act.front:act.rear, target=[s*a[0],a[1],a[2]], pivot=front?[s*.88,.115,.68]:[s*1.29,.115,-1.29], r=a[3],co=Math.cos(r),si=Math.sin(r);return {up:[0,co,-si],at:v=>{let x=v[0]-pivot[0],y=v[1]-pivot[1],z=v[2]-pivot[2];return [target[0]+x,target[1]+co*y+si*z,target[2]-si*y+co*z]},delta:target.map((v,i)=>v-pivot[i])};}
 if(!pose)return {at:v=>v,delta:[0,0,0]};
 let lead=s===-pose.dir; // leading front foot, opposite rear, other front, final rear
 let start=front?(lead?.00:.38):(lead?.58:.19),end=start+.40;
 let raw=cl((pose.p-start)/(end-start),0,1),u=smooth(raw),lift=(front?.115:.085)*Math.sin(pi*raw)**1.5;
 let a=pose.from,b=pose.to,world=yaw(root,a+(b-a)*(.55*smooth(pose.p)+.45*u));world[1]+=lift;
 let local=yaw(world,-t),delta=local.map((v,i)=>v-root[i]),footYaw=a+(b-a)*(.55*smooth(pose.p)+.45*u)-t;
 return {delta,at:v=>yaw(v.map((x,i)=>x-root[i]),footYaw).map((x,i)=>x+local[i])};
}
for(let s of [-1,1]){
 let rear=foot(s,false),d=rear.delta,front=foot(s,true),f=front.delta;
 // Hind limb: femur (hip to knee), tibiofibula (knee to ankle), elongated tarsus (ankle to foot).
 // Rear pelvis is near the tail end of the spine. Move the entire folded chain aft.
 // The femur is a single continuous swept muscle, with no separate hip ball or mid-leg bow.
 let hip=[s*.46,.44+dip,-1.36];
 let knee=act?[s*act.knee[0],act.knee[1],act.knee[2]]:[s*1.36+d[0]*.26,.70+dip*.60+d[1]*.22,-.97+d[2]*.25];
 let ankle=act?[s*act.ankle[0],act.ankle[1],act.ankle[2]]:[s*.97+d[0]*.56,.145+d[1]*.90,-1.70+d[2]*.56];
 let rearPalm=rear.at([s*1.29,.115,-1.29]);
 const rearParts=[
   {a:hip,b:knee,r0:.19,r1:.205,bulge:.095,blend:.09},
   {a:knee,b:ankle,r0:.245,r1:.105,bulge:.035,blend:.075},
   {a:ankle,b:rearPalm,r0:.125,r1:.085,bulge:.010,blend:.04}
 ];
 function paw(parts,foot,s,cx,z,w){
   const pt=(x,y,zz)=>foot.at([s*(cx+x),y,z+zz]);
   // Flattened tapered paw, wider across the toe bases than at the wrist.
   parts.push({a:pt(0,.105,-.065),b:pt(0,.10,.055),r0:w*.62,r1:w,bulge:.004,flat:2.15,blend:.033,pawUp:foot.up});
   for(let j=-1;j<=1;j++){
     const a=pt(j*w*.56,.091,.06), b=pt(j*w*1.15,.084,.190+(j===0?.025:0)), c=pt(j*w*1.50,.081,.305+(j===0?.042:0)), tip=pt(j*w*1.57,.079,.350+(j===0?.042:0));
     parts.push({a,b,r0:.042,r1:.033,bulge:.002,flat:1.45,blend:.022,pawUp:foot.up});
     parts.push({a:b,b:c,r0:.033,r1:.030,bulge:0,flat:1.48,blend:.016,pawUp:foot.up});
     parts.push({a:c,b:tip,r0:.030,r1:.052,bulge:.004,flat:1.65,blend:.021,pawUp:foot.up});
   }
 }
 paw(rearParts,rear,s,1.29,-1.29,.112);
 objs.push({kind:'limbSkin',parts:rearParts,bodyJoin:[0,.73+dip,-.39],joinWidth:.15,rearBlend:true,skinSide:s});
 let shoulder=[s*.83,.73+dip,.07],elbow=act?[s*act.elbow[0],act.elbow[1],act.elbow[2]]:[s*1.12+f[0]*.48,.29+dip*.45+f[1]*.55,.43+f[2]*.48];
 let wrist=front.at([s*.88,.115,.68]);
 let frontParts=[{a:shoulder,b:elbow,r0:.218,r1:.142,bulge:.026,blend:.06},{a:elbow,b:wrist,r0:.153,r1:.088,bulge:.020,blend:.05}];
 paw(frontParts,front,s,.88,.70,.115);
 objs.push({kind:'limbSkin',parts:frontParts,bodyJoin:[0,.73+dip,-.39],joinWidth:.10,skinSide:s});
 let e=[s*.78,1.43,.65],n=norm([s*.81,.25,.54]),a=norm(cross([0,1,0],n)),b=cross(n,a);headPart(e,[.235,.235,.145],light,'',[a,b,n]);objs.at(-1).skinEye=[s,0];headPart(e.map((v,i)=>v+n[i]*.085),[.194,.198,.088],[235,200,115],'rim',[a,b,n]);objs.at(-1).skinEye=[s,1];headPart(e.map((v,i)=>v+n[i]*.12),[.17,.174,.073],eye,'eye',[a,b,n]);objs.at(-1).skinEye=[s,2];}
}
function sdSkin(q,x,y,z){let dx=x-q.a[0],dy=y-q.a[1],dz=z-q.a[2],du=dx*q.up[0]+dy*q.up[1]+dz*q.up[2],t=cl((dx*q.v[0]+dy*q.v[1]+dz*q.v[2]+q.m*du*q.vu)*q.inv,0,1),r=q.r0+(q.r1-q.r0)*(t*t*(3-2*t))+q.bulge*4*t*(1-t);dx-=t*q.v[0];dy-=t*q.v[1];dz-=t*q.v[2];du-=t*q.vu;return Math.sqrt(dx*dx+dy*dy+dz*dz+q.m*du*du)-r;}
// Movement timings are 60% of V38.
const duration=456, WOBBLE_TIME=320;
const state=document.getElementById('angle');
const discStatus=document.getElementById('discStatus'),one=document.getElementById('jumpOne'),two=document.getElementById('jumpTwo');
// The three discs lie on the world X axis. Only a direct cardinal heading is valid.
function facingDir(){const h=Math.atan2(Math.sin(angle),Math.cos(angle));return Math.abs(h-pi/2)<.01?1:Math.abs(h+pi/2)<.01?-1:0;}
function targetAtDistance(n){const dir=facingDir();return dir?disc+dir*n:disc;}
function canJump(target){const d=target-disc;return Number.isInteger(target)&&target>=0&&target<DISC_X.length&&Math.abs(d)<=2&&d!==0&&Math.sign(d)===facingDir();}
function updateDiscs(){one.disabled=two.disabled=!!(jump||step||wobble||charge);discStatus.textContent=charge?'蓄力中 · 松手跳两格':jump?'从 '+(disc+1)+' 号跳向 '+(jump.targetDisc+1)+' 号圆盘':wobble?'前方没有可跳的圆盘 · 请滑动转向':'当前：'+(disc+1)+' 号圆盘'+(canJump(targetAtDistance(1))?' · 前方可跳跃':' · 请滑动转向');}
function beginJump(targetDisc=targetAtDistance(1),releasePose=null){
 if(jump||step||queue.length||wobble)return;
 if(!canJump(targetDisc)){wobble={start:performance.now(),releasePose};updateDiscs();return;}
 const distance=Math.abs(targetDisc-disc);
 jump={start:performance.now(),x:DISC_X[disc],target:DISC_X[targetDisc],targetDisc,distance,releasePose};updateDiscs();
}
one.onclick=()=>beginJump(targetAtDistance(1));two.onclick=()=>beginJump(targetAtDistance(2));
// Reference animation: key poses manually transcribed from the supplied frog animation tutorial.
// time (ms), progress, lift, pitch, body dip, knee, ankle, rear palm + toe pitch, elbow, front wrist + toe pitch.
// Each joint is in frog-local XYZ. Left/right are mirrored. Rest pose is exactly V33.
const JUMP_TIME_SCALE=.6; // 60% of V38
const LONG_JUMP_TIME_SCALE=1.20;
const LONG_JUMP_HEIGHT_SCALE=1.22*1.5; // 50% higher than V37 long jump
const REST=[0,0,0,0,0,[1.36,.70,-.97],[.97,.145,-1.70],[1.29,.115,-1.29,0],[1.12,.29,.43],[.88,.115,.68,0]];
const JUMP_KEYS=[
 {name:'准备',v:REST},
 {name:'压低蓄力',v:[180,0,0,-.035,-.20,[1.37,.54,-.79],[.98,.145,-1.66],[1.29,.115,-1.29,0],[1.13,.22,.36],[.88,.115,.68,0]]},
 {name:'蹬地伸展',v:[285,.075,.75,.64,.02,[.87,.43,-1.38],[.68,.18,-2.00],[.66,.11,-2.28,-2.65],[.92,.40,.33],[.72,.36,.46,-.55]]},
 {name:'斜向上腾空',v:[385,.25,1.35,.57,.04,[.72,.40,-1.42],[.60,.23,-2.03],[.58,.19,-2.35,-2.95],[.89,.43,.15],[.69,.48,.35,-.8]]},
 {name:'空中转平',v:[520,.50,1.58,.12,.02,[.89,.43,-1.28],[.83,.39,-1.85],[.71,.50,-2.03,-2.80],[.95,.43,.24],[.72,.39,.56,-.35]]},
 {name:'前腿伸出',v:[655,.74,1.20,-.34,0,[1.09,.54,-1.02],[.92,.54,-1.54],[.99,.52,-1.75,-1.40],[1.01,.27,.66],[.80,.07,1.06,.30]]},
 {name:'前脚触地',v:[785,.95,.37,-.30,-.06,[1.14,.56,-1.05],[.98,.29,-1.58],[1.16,.24,-1.43,-.45],[1.08,.22,.61],[.88,.04,.96,.12]]},
 {name:'后腿收拢缓冲',v:[900,1,0,0,-.19,[1.36,.54,-.83],[.97,.145,-1.70],[1.29,.115,-1.29,0],[1.12,.22,.43],[.88,.115,.68,0]]},
 {name:'平稳恢复',v:[1010,1,0,0,-.045,[1.36,.66,-.97],[.97,.145,-1.70],[1.29,.115,-1.29,0],[1.12,.275,.43],[.88,.115,.68,0]]},
 {name:'恢复蹲坐',v:[1140,1,...REST.slice(2)]}
];
function blendValue(a,b,u){return Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*u):a+(b-a)*u;}
function sampleJump(t){let i=0;while(i<JUMP_KEYS.length-2&&t>JUMP_KEYS[i+1].v[0])i++;let a=JUMP_KEYS[i].v,b=JUMP_KEYS[i+1].v,r=cl((t-a[0])/(b[0]-a[0]),0,1),u=smooth(r),v=a.map((x,k)=>blendValue(x,b[k],k===1?(a[0]===785?r*(2-r):r):u));return {name:JUMP_KEYS[i+1].name,progress:v[1],lift:v[2],pitch:v[3],dip:v[4],knee:v[5],ankle:v[6],rear:v[7],elbow:v[8],front:v[9]};}
// A separate, grounded charge pose. Rear hip sinks further than the front.
function mixPose(a,b,u){const out={...b};for(const k of ['progress','lift','pitch','dip','knee','ankle','rear','elbow','front'])out[k]=blendValue(a[k],b[k],u);return out;}
function chargePose(amount){
 const u=cl(amount,0,1),r=sampleJump(0),q=sampleJump(180);
 q.pitch=.105;q.dip=-.245;q.knee=[1.38,.48,-.75];q.elbow=[1.13,.24,.36];
 // Inverse pitch keeps the front and rear feet planted on the disc.
 for(const key of ['front','rear']){let [x,y,z,a]=r[key],co=Math.cos(q.pitch),si=Math.sin(q.pitch);q[key]=[x,co*y-si*z,si*y+co*z,a-q.pitch];}
 const a=mixPose(r,q,smooth(u));
 for(const key of ['front','rear']){let [x,y,z,v]=r[key],co=Math.cos(a.pitch),si=Math.sin(a.pitch);a[key]=[x,co*y-si*z,si*y+co*z,v-a.pitch];}
 a.name='蓄力';return a;
}
function clearCharge(){charge=null;act=null;liftY=0;updateDiscs();}
function startCharge(){charge={amount:0,shown:-1};updateDiscs();}
function showCharge(amount){if(!charge)return;charge.amount=cl(amount,0,1);if(Math.abs(charge.amount-charge.shown)<.025)return;charge.shown=charge.amount;act=chargePose(charge.amount);render(angle);}
function jumpFrame(ms){let j=jump;
 // Use real elapsed time: slow rendering does not stretch the animation.
 let phase=Math.max(0,ms-j.start)/(JUMP_TIME_SCALE*(j.distance===2?LONG_JUMP_TIME_SCALE:1));
 if(phase>=1140){disc=j.targetDisc;travelX=DISC_X[disc];liftY=0;act=null;jump=null;updateDiscs();render(angle);return;}
 // A held charge substitutes for the original first crouch, without shortening the jump clock.
 if(j.releasePose){phase=180+phase*(1140-180)/1140;act=phase<285?mixPose(j.releasePose,sampleJump(285),smooth((phase-180)/105)):sampleJump(phase);}else act=sampleJump(phase);
 // The body centre follows the monotone path; pitch rotates around it horizontally.
 const centreShift=-Math.sin(act.pitch)*(.73+act.dip)-.39*Math.cos(act.pitch)+.39;
 travelX=j.x+(j.target-j.x)*act.progress-Math.sin(angle)*centreShift;
 liftY=act.lift*(j.distance===2?LONG_JUMP_HEIGHT_SCALE:1);
 // Prevent feet from penetrating the platform plane during pitch and the landing transition.
 const co=Math.cos(act.pitch),si=Math.sin(act.pitch);
 for(const [q,tip] of [[act.front,.412],[act.rear,.392]])for(const z of [0,tip]){let y=q[1]+Math.cos(q[3])*(-.036)+Math.sin(q[3])*z,zz=q[2]-Math.sin(q[3])*(-.036)+Math.cos(q[3])*z;liftY=Math.max(liftY,.045-co*y-si*zz);}
 render(angle);state.textContent+=' · '+act.name;
}
function tick(ms){
 if(jump){jumpFrame(ms);requestAnimationFrame(tick);return;}
 if(charge){updateChargeGesture(ms);requestAnimationFrame(tick);return;}
 if(wobble){let p=cl((ms-wobble.start)/WOBBLE_TIME,0,1);if(wobble.releasePose)act=p>=.55?null:mixPose(wobble.releasePose,sampleJump(0),smooth(p/.55));squish=p>=1?0:.18*Math.sin(4*pi*p)*(1-p);if(p>=1){wobble=null;updateDiscs();}render(angle);requestAnimationFrame(tick);return;}
 if(!step&&queue.length){let dir=queue.shift();step={from:angle,to:angle+dir*pi,dir,start:ms,p:0};updateDiscs();}
 if(step){let p=cl((ms-step.start)/duration,0,1);step.p=p;angle=step.from+(step.to-step.from)*smooth(p);if(p>=1){angle=Math.sin(step.to)>0?pi/2:-pi/2;step=null;updateDiscs();render(angle);}else render(angle,step);}
 requestAnimationFrame(tick);
}
function turn(d){if(jump||wobble||step||charge||queue.length)return;queue.push(d<0?-1:1);}
document.getElementById('left').onclick=()=>turn(-1);document.getElementById('right').onclick=()=>turn(1);
