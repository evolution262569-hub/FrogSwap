// V41 - scene, canvas renderer, platform layout and input
const c=document.getElementById('view'),g=c.getContext('2d'),W=c.width,H=c.height,S=52,BASE_X=W/2,BASE_Y=H-57.2,im=g.createImageData(W,H),p=im.data,depth=new Float32Array(W*H),objs=[];const DISC_X=[-4.3,0,4.3];
const bg=[25,36,35],background=new Uint8ClampedArray(W*H*4);for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){let v=Math.max(0,1-Math.hypot((x-W/2)/W,(y-H*.48)/H)*1.5),shadow=Math.max(...DISC_X.map(v=>Math.exp(-((x-BASE_X-v*S)**2/6784+(y-(BASE_Y+3.2))**2/281.6))));let d=4*v-9*shadow;background[4*k]=bg[0]+d;background[4*k+1]=bg[1]+d;background[4*k+2]=bg[2]+d;background[4*k+3]=255}
let plateCache=null,plateDepth=null,topPixels=[],topRGB=[];
function render(t,pose=null){build(t,pose);const cacheReady=plateCache!==null;
 if(!cacheReady){const frog=objs.splice(0);for(const x of DISC_X){obj([x,-.12,0],[1.98,.15,1.78],[103,112,96],'plate');obj([x,-.035,0],[1.91,.085,1.71],[152,157,129],'top');}objs.push(...frog);}
let ca=Math.cos(t),sa=Math.sin(t),ce=.951,se=.309,CX=BASE_X,CY=BASE_Y,zOffset=0,SX=S,SY=S;let pitch=act?act.pitch||0:0,cp=Math.cos(pitch),sp=Math.sin(pitch);function rot(v){let y=cp*v[1]+sp*v[2],zz=-sp*v[1]+cp*v[2],x=ca*v[0]+sa*zz,z=-sa*v[0]+ca*zz;return [x,ce*y-se*z,se*y+ce*z]}function unrot(x,y,z){let yy=ce*y+se*z,zz=-se*y+ce*z,X=ca*x-sa*zz,Z=sa*x+ca*zz;return [X,cp*yy-sp*Z,sp*yy+cp*Z]}if(cacheReady){depth.set(plateDepth);p.set(plateCache);}else{depth.fill(-1e9);p.set(background);}
 const shadowX=BASE_X+travelX*S,shadowWidth=S*(.82+.28*liftY),shadowHeight=S*(.40+.12*liftY),shadowOpacity=.26/(1+.8*liftY);
 function shadowFactor(x,y){let sx=(x-shadowX)/shadowWidth,sy=(y-BASE_Y)/shadowHeight;return 1-shadowOpacity*Math.exp(-sx*sx-sy*sy);}
 function shadePlates(){for(let i=0;i<topPixels.length;i++){const k=topPixels[i],x=k%W,y=(k/W)|0;const shade=shadowFactor(x,y);for(let j=0;j<3;j++)p[4*k+j]=topRGB[i*3+j]*shade;}}
 if(cacheReady)shadePlates();
// Smooth union of the three swept muscle volumes, in camera space. This creates real continuous joints rather than a paint-order trick.
function drawHind(o){
 const seg=o.parts.map(q=>{let up=rot(q.pawUp||[0,1,0]),a=rot(q.a),b=rot(q.b),v=b.map((x,i)=>x-a[i]),flat=q.flat||1,vu=dot(v,up),m=flat*flat-1;let axis=norm(v),ref=rot([1,0,0]),side=norm(cross(axis,Math.abs(dot(axis,ref))>.98?rot([0,1,0]):ref)),around=cross(side,axis);return {...q,a,b,v,flat,m,vu,axis,side,around,up,length:Math.hypot(...v),inv:1/(dot(v,v)+m*vu*vu),loX:Math.min(a[0],b[0]),hiX:Math.max(a[0],b[0]),loY:Math.min(a[1],b[1]),hiY:Math.max(a[1],b[1]),loZ:Math.min(a[2],b[2]),hiZ:Math.max(a[2],b[2]),maxR:Math.max(q.r0,q.r1)+q.bulge}});
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const q of seg){let pad=Math.max(q.r0,q.r1)+q.bulge+.08;for(let j=0;j<3;j++){min[j]=Math.min(min[j],q.a[j]-pad,q.b[j]-pad);max[j]=Math.max(max[j],q.a[j]+pad,q.b[j]+pad)}}
 const sm=(a,b,k)=>{let h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
 const sd=sdSkin;
 const bodyCenter=o.bodyJoin, join=o.joinWidth||0, br=[1.12,.77,1.19];
 function bodyDistance(x,y,z){
   let cy=ce*y+se*z,cz=-se*y+ce*z,lx=ca*x-sa*cz,lz=sa*x+ca*cz,yy=cp*cy-sp*lz;
   let X=(lx-bodyCenter[0])/br[0],Y=(yy-bodyCenter[1])/br[1],Z=(sp*cy+cp*lz-bodyCenter[2])/br[2];
   let bx=X/br[0],by=Y/br[1],bz=Z/br[2],k0=Math.sqrt(X*X+Y*Y+Z*Z),k1=Math.sqrt(bx*bx+by*by+bz*bz);
   let bd=k1>1e-6?k0*(k0-1)/k1:-br[1];return o.rearBlend?Math.max(bd,.035-yy):bd;
 }
 function field(x,y,z){let root=sd(seg[0],x,y,z),f=root;for(let j=1;j<seg.length;j++){const q=seg[j];const bound=Math.max(0,q.loX-x,x-q.hiX,q.loY-y,y-q.hiY,q.loZ-z,z-q.hiZ)-q.maxR;if(bound<f+q.blend)f=sm(f,sd(q,x,y,z),q.blend);}
   if(o.rearBlend)return sm(f,bodyDistance(x,y,z),join);
   if(bodyCenter&&root<join){let bd=bodyDistance(x,y,z);if(Math.abs(bd-root)<join){let blend=sm(f,bd,join);let weight=cl((join-root)/join,0,1);f=f+(blend-f)*weight;}}
   return f;
 }
 let x0=Math.max(0,Math.floor(CX+min[0]*SX)),x1=Math.min(W-1,Math.ceil(CX+max[0]*SX)),y0=Math.max(0,Math.floor(CY-max[1]*SY)),y1=Math.min(H-1,Math.ceil(CY-min[1]*SY));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  let xx=(x+.5-CX)/SX,yy=(CY-y-.5)/SY,z=max[2],k=y*W+x,hit=false;
  let stop=Math.max(min[2],depth[k]-zOffset);
  for(let i=0;i<110&&z>stop;i++){let f=field(xx,yy,z);if(f<.0025){hit=true;break}z-=Math.max(.0025,.40*f)}
  if(!hit||z+zOffset<=depth[k])continue;
  if(o.rearBlend){let lf=sd(seg[0],xx,yy,z);for(let j=1;j<seg.length;j++)lf=sm(lf,sd(seg[j],xx,yy,z),seg[j].blend);if(lf-bodyDistance(xx,yy,z)>=join)continue;}
  depth[k]=z+zOffset;
  let e=.004,N=norm([field(xx+e,yy,z)-field(xx-e,yy,z),field(xx,yy+e,z)-field(xx,yy-e,z),field(xx,yy,z+e)-field(xx,yy,z-e)]);
  let col=partSkin(o,seg,xx,yy,z);
  if(o.rearBlend){let bd=bodyDistance(xx,yy,z),lf=sd(seg[0],xx,yy,z);for(let j=1;j<seg.length;j++)lf=sm(lf,sd(seg[j],xx,yy,z),seg[j].blend);let w=cl(.5+.5*(lf-bd)/join,0,1),local=unrot(xx,yy,z),u=[local[0]/br[0],(local[1]-bodyCenter[1])/br[1],(local[2]-bodyCenter[2])/br[2]],bc=sphereSkin([0,0,256,128],u,gold);col=col.map((v,j)=>v*(1-w)+bc[j]*w);}
  let diffuse=Math.max(0,dot(N,[-.42,.78,.46])),q=Math.floor((.47+.53*diffuse)*10)/10,spec=Math.max(0,dot(N,[-.24,.43,.87])),shine=spec>.986?88:spec>.957?24:0,edge=N[2]<.15?.83:1;
  for(let j=0;j<3;j++)p[4*k+j]=cl(col[j]*q*edge+shine,0,255);
 }
}
for(let o of objs){let plate=o.kind==='plate'||o.kind==='top';if(!plate&&!plateCache){plateCache=p.slice();plateDepth=depth.slice();shadePlates();}SX=S*(plate?1:1+squish);SY=S*(plate?1:1-squish);CX=BASE_X+(plate?0:travelX*S);CY=BASE_Y-(plate?0:liftY*S*ce);zOffset=plate?0:liftY*se;if(o.kind==='limbSkin'){drawHind(o);continue}let transform=(o.kind==='plate'||o.kind==='top')?v=>[v[0],ce*v[1]-se*v[2],se*v[1]+ce*v[2]]:rot;let center=transform(o.pos),ax=o.axes.map(transform),r=o.r,ex=Math.hypot(...ax.map((a,i)=>a[0]*r[i])),ey=Math.hypot(...ax.map((a,i)=>a[1]*r[i])),x0=Math.max(0,Math.floor(CX+SX*(center[0]-ex*(o.kind==='head'?1.17:1)))),x1=Math.min(W-1,Math.ceil(CX+SX*(center[0]+ex*(o.kind==='head'?1.17:1)))),y0=Math.max(0,Math.floor(CY-SY*(center[1]+ey*(o.kind==='head'?1.17:1)))),y1=Math.min(H-1,Math.ceil(CY-SY*(center[1]-ey*(o.kind==='head'?1.17:1)))),az=ax.map((a,i)=>a[2]/r[i]),A=dot(az,az);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let dx=(x+.5-CX)/SX-center[0],dy=(CY-y-.5)/SY-center[1],u=ax.map((a,i)=>(a[0]*dx+a[1]*dy)/r[i]),B=dot(u,az),D=B*B-A*(dot(u,u)-1);let dz;
if(o.kind==='head'){
 // Rounded triangular plan: full crown, broad temples, gently rounded muzzle.
 let lo=-1e6,hi=1e6;
 const bounds=[1.16,1.18,1.02];
 for(let i=0;i<3;i++){let e=bounds[i];if(Math.abs(az[i])<1e-8){if(Math.abs(u[i])>e){lo=1;hi=0;break}}else{let l=(-e-u[i])/az[i],h=(e-u[i])/az[i];lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));}}
 if(lo>hi)continue;
 const f=t=>{let X=u[0]+az[0]*t,Y=u[1]+az[1]*t,Z=u[2]+az[2]*t;let w=1-.29*Z,xx=X/w,yy=Y+.15*Z;return .87*xx*xx+.13*xx**4+yy*yy+.72*Z*Z+.28*Z**4-1};
 let l=lo,h=hi;for(let i=0;i<12;i++){let m=(2*l+h)/3,n=(l+2*h)/3;if(f(m)<f(n))h=n;else l=m}l=(l+h)/2;if(f(l)>0)continue;h=hi;for(let i=0;i<14;i++){let m=(l+h)/2;if(f(m)>0)h=m;else l=m}dz=(l+h)/2;
}else{if(D<0)continue;dz=(-B+Math.sqrt(D))/A;}
let z=dz+center[2],k=y*W+x;if(z+zOffset<=depth[k])continue;u=u.map((v,i)=>v+az[i]*dz);if(o.kind==='body'&&o.pos[1]+u[1]*r[1]<.035)continue;depth[k]=z+zOffset;
let grad=u;if(o.kind==='head'){let [X,Y,Z]=u,w=1-.29*Z,xx=X/w,yy=Y+.15*Z,dx=1.74*xx+.52*xx**3;grad=[dx/w,2*yy,1.44*Z+1.12*Z**3+dx*xx*.29/w+.30*yy]}let N=norm([0,1,2].map(j=>ax.reduce((sum,a,i)=>sum+a[j]*grad[i]/r[i],0))),col=o.col;
if(o.kind==='body')col=sphereSkin([0,0,256,128],u,col);
if(o.kind==='head')col=sphereSkin([256,0,256,128],u,col);
if(o.skinEye){let [side,part]=o.skinEye;col=sphereSkin([(side===-1?0:256)+part*64,384,64,64],u,col);}
if(o.kind==='top'){let rad=Math.hypot(u[0],u[2]);if(rad>.94&&rad<.985)col=[98,111,91];else if(rad>.88&&rad<.915)col=[179,178,143];}
let diffuse=Math.max(0,dot(N,[-.42,.78,.46])),q=Math.floor((.47+.53*diffuse)*10)/10,spec=Math.max(0,dot(N,[-.24,.43,.87]));let shine=o.kind==='eye'?(spec>.972?190:spec>.93?34:0):o.kind==='top'||o.kind==='plate'?0:spec>.986?88:spec>.957?24:0;let edge=N[2]<.15?.83:1;if(o.kind==='top'){topPixels.push(k);for(let j=0;j<3;j++)topRGB.push(col[j]*q*edge);}for(let j=0;j<3;j++)p[4*k+j]=cl(col[j]*q*edge+shine,0,255);}}
g.putImageData(im,0,0);document.getElementById('angle').textContent='朝向 '+Math.round(((t*180/pi)%360+360)%360)+'°'}
// Input: distinguish a tap, downward pull, and horizontal swipe. Lock gesture direction.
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
updateDiscs();render(angle);status.textContent='基础皮肤 · 512 × 512 PNG';requestAnimationFrame(tick)
