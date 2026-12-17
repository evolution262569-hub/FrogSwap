// Display cached, real V41 joint-pose frames. Runtime does not raymarch the mesh.
export const FRAME_W=160,FRAME_H=144;
const cols=12, rows=18;
const ranges={rest:[0,1],jump:[1,51],charged:[52,51],charge:[103,31],turnFront:[134,29],turnBack:[163,29],shake:[192,21]};
const clamp=n=>Math.max(0,Math.min(1,n));
export function frameURL(name){return `assets/frames/${name}.png`;}
export function showFrame(el,kind='rest',progress=0,dir=1){const sprite=el.firstElementChild;if(!sprite)return;const [start,n]=ranges[kind],idx=start+Math.round(clamp(progress)*(n-1));sprite.style.backgroundPosition=`${(idx%cols)/(cols-1)*100}% ${Math.floor(idx/cols)/(rows-1)*100}%`;sprite.style.setProperty('--dir',dir<0?-1:1);}
export async function preloadFrames(){await Promise.all(['mint','gold','rust','blue'].map(name=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve();img.onerror=()=>reject(Error('Missing sprite: '+name));img.src=frameURL(name)})));}
// Original jump timing, horizontal progression and lift from V41 keyframes.
const keys=[[0,0,0,0,0],[180,0,0,-.035,-.20],[285,.075,.75,.64,.02],[385,.25,1.35,.57,.04],[520,.50,1.58,.12,.02],[655,.74,1.20,-.34,0],[785,.95,.37,-.30,-.06],[900,1,0,0,-.19],[1010,1,0,0,-.045],[1140,1,0,0,0]];
function jumpMotion(u,charged){let t=charged?180+960*u:1140*u,i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],r=clamp((t-a[0])/(b[0]-a[0])),s=r*r*(3-2*r),p=a[1]+(b[1]-a[1])*(a[0]===785?r*(2-r):r);return {p,lift:a[2]+(b[2]-a[2])*s,pitch:a[3]+(b[3]-a[3])*s,dip:a[4]+(b[4]-a[4])*s};}
export function playFrames(el,{kind,dir=1,dx=0,distance=1,charged=false,swipe=1,reduced=false}){
 const duration=reduced?0:kind==='jump'?(distance===2?821:684):kind==='turn'?456:320;
 const sequence=kind==='jump'?(charged?'charged':'jump'):kind==='turn'?(swipe*dir<0?'turnFront':'turnBack'):'shake';
 // 29 model units per sprite pixel scale: match the displayed sprite width.
 const scale=el.firstElementChild.getBoundingClientRect().width/160*29;
 return new Promise(resolve=>{let start=null;function tick(now){start??=now;const u=duration===0?1:clamp((now-start)/duration);showFrame(el,sequence,u,dir);if(kind==='jump'){const m=jumpMotion(u,charged),height=m.lift*(distance===2?1.83:1)*scale*.951,shift=-Math.sin(m.pitch)*(.73+m.dip)-.39*Math.cos(m.pitch)+.39;el.style.transform=`translate3d(${dx*m.p-dir*shift*scale}px,${-height}px,0)`;}if(u<1){requestAnimationFrame(tick)}else{el.style.transform='';showFrame(el,'rest',0,kind==='turn'?-dir:dir);resolve();}}requestAnimationFrame(tick);});
}
