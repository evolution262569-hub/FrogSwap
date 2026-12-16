// V41 - frog geometry, extracted without changing geometry or pose logic.
// Classic script; shares the original V41 globals (objs, act, math, colors).
function obj(pos,r,col,kind='',axes=I){objs.push({pos,r,col,kind,axes})}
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
