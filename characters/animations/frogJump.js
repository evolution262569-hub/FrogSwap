// V41 - original jump keyframes, interpolation, displacement and landing.
function beginJump(targetDisc=targetAtDistance(1),releasePose=null){
 if(jump||step||queue.length||wobble)return;
 if(!canJump(targetDisc)){wobble={start:performance.now(),releasePose};updateDiscs();return;}
 const distance=Math.abs(targetDisc-disc);
 jump={start:performance.now(),x:DISC_X[disc],target:DISC_X[targetDisc],targetDisc,distance,releasePose};updateDiscs();
}
one.onclick=()=>beginJump(targetAtDistance(1));two.onclick=()=>beginJump(targetAtDistance(2));
const JUMP_TIME_SCALE=.6;
const LONG_JUMP_TIME_SCALE=1.20;
const LONG_JUMP_HEIGHT_SCALE=1.22*1.5;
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
function mixPose(a,b,u){const out={...b};for(const k of ['progress','lift','pitch','dip','knee','ankle','rear','elbow','front'])out[k]=blendValue(a[k],b[k],u);return out;}
function jumpFrame(ms){let j=jump;
 let phase=Math.max(0,ms-j.start)/(JUMP_TIME_SCALE*(j.distance===2?LONG_JUMP_TIME_SCALE:1));
 if(phase>=1140){disc=j.targetDisc;travelX=DISC_X[disc];liftY=0;act=null;jump=null;updateDiscs();render(angle);return;}
 if(j.releasePose){phase=180+phase*(1140-180)/1140;act=phase<285?mixPose(j.releasePose,sampleJump(285),smooth((phase-180)/105)):sampleJump(phase);}else act=sampleJump(phase);
 const centreShift=-Math.sin(act.pitch)*(.73+act.dip)-.39*Math.cos(act.pitch)+.39;
 travelX=j.x+(j.target-j.x)*act.progress-Math.sin(angle)*centreShift;
 liftY=act.lift*(j.distance===2?LONG_JUMP_HEIGHT_SCALE:1);
 const co=Math.cos(act.pitch),si=Math.sin(act.pitch);
 for(const [q,tip] of [[act.front,.412],[act.rear,.392]])for(const z of [0,tip]){let y=q[1]+Math.cos(q[3])*(-.036)+Math.sin(q[3])*z,zz=q[2]-Math.sin(q[3])*(-.036)+Math.cos(q[3])*z;liftY=Math.max(liftY,.045-co*y-si*zz);}
 render(angle);state.textContent+=' · '+act.name;
}
