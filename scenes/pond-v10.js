const FILES=[{"file":"pad_09.png","kind":"pad","w":105,"h":26},{"file":"pad_10.png","kind":"pad","w":106,"h":32},{"file":"pad_11.png","kind":"pad","w":113,"h":30},{"file":"pad_12.png","kind":"pad","w":127,"h":32},{"file":"pad_13.png","kind":"pad","w":137,"h":35},{"file":"pad_14.png","kind":"pad","w":216,"h":67},{"file":"pad_15.png","kind":"pad","w":152,"h":43},{"file":"pad_16.png","kind":"pad","w":231,"h":72},{"file":"pad_23.png","kind":"pad","w":109,"h":25},{"file":"pad_26.png","kind":"pad","w":147,"h":39},{"file":"pad_27.png","kind":"pad","w":87,"h":27},{"file":"stem_00.png","kind":"stem","w":92,"h":93},{"file":"stem_01.png","kind":"stem","w":92,"h":102},{"file":"stem_02.png","kind":"stem","w":163,"h":140},{"file":"stem_03.png","kind":"stem","w":128,"h":127},{"file":"stem_04.png","kind":"stem","w":158,"h":188},{"file":"stem_05.png","kind":"stem","w":167,"h":161},{"file":"stem_06.png","kind":"stem","w":140,"h":116},{"file":"stem_07.png","kind":"stem","w":148,"h":126},{"file":"stem_08.png","kind":"stem","w":185,"h":137},{"file":"stem_17.png","kind":"stem","w":245,"h":280},{"file":"stem_18.png","kind":"stem","w":251,"h":280},{"file":"stem_19.png","kind":"stem","w":280,"h":272},{"file":"stem_20.png","kind":"stem","w":128,"h":116},{"file":"stem_21.png","kind":"stem","w":141,"h":226},{"file":"stem_22.png","kind":"stem","w":106,"h":78},{"file":"stem_24.png","kind":"stem","w":130,"h":126},{"file":"stem_25.png","kind":"stem","w":146,"h":115},{"file":"stem_28.png","kind":"pad","w":84,"h":31}];
// Perspective pond: world-X translation projected through continuous inverse depth.
const $=id=>document.getElementById(id),mod=(x,m)=>((x%m)+m)%m,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const rng=seed=>{let n=seed|0;return()=>{n=(Math.imul(n,1664525)+1013904223)|0;return(n>>>0)/4294967296}};
const TAU=Math.PI*2,HORIZON=.30,BOARD_DEPTH=.68;
const depth=y=>(y-HORIZON)/(BOARD_DEPTH-HORIZON);
export function createPond(){
 const canvas=$('pondCanvas'),ctx=canvas.getContext('2d',{alpha:false});
 const reflection=document.createElement('canvas'),rc=reflection.getContext('2d');
 let W=1,H=1,cam=0,zone=0,transition=null,errors=0,lastFrame=-Infinity;
 const world=new Map();
 function load(path){const image=new Image();image.onerror=()=>{errors++;const el=$('pondAssetStatus');el.hidden=false;el.textContent=`场景素材加载失败 ${errors} 项`;console.error('Pond asset missing',path)};image.src=new URL(path,import.meta.url).href;return image}
 // Actual directories already uploaded to the V8 repository.
 const bg=load('../assets/backgrounds/background.jpg');
 const assets=FILES.map(a=>({...a,im:load('../assets/textures/'+a.file)}));
 const pads=assets.filter(a=>a.kind==='pad'),stems=assets.filter(a=>a.kind==='stem');
 function size(){const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return;const scale=Math.min(1,720/b.width,1100/b.height);W=Math.max(1,Math.round(b.width*scale));H=Math.max(1,Math.round(b.height*scale));if(canvas.width!==W||canvas.height!==H){canvas.width=reflection.width=W;canvas.height=reflection.height=H;ctx.imageSmoothingEnabled=rc.imageSmoothingEnabled=false}}
 new ResizeObserver(size).observe(canvas);size();
 // Each plant is fixed in world space; equal physical objects at smaller Z project larger and move faster.
 // Positions are reproducible and remain continuous between neighbouring screen-sized world regions.
 function plants(tile){if(world.has(tile))return world.get(tile);const r=rng(987+tile*9929),list=[],used=new Set();
  function pick(pool){const available=pool.filter(a=>!used.has(a.file));const p=available.length?available:pool;const a=p[Math.floor(r()*p.length)];used.add(a.file);return a}
  function put(pool,i,n,yMin,yMax,sizeMin,sizeMax){const y=yMin+r()*(yMax-yMin);const a=pick(pool);list.push({a,x:tile+(i+.12+r()*.76)/n,y,size:sizeMin+r()*(sizeMax-sizeMin),period:2.7+r()*4.4,phase:r()*TAU,amp:.012+r()*.042,flip:r()<.5})}
  for(let i=0;i<7;i++)put(i%2?pads:stems,i,7,.345,.405,.10,.19);
  for(let i=0;i<8;i++)put(i%3?stems:pads,i,8,.425,.555,.095,.18);
  for(let i=0;i<8;i++)put(i%3?pads:stems,i,8,.83,.99,.10,.18);
  world.set(tile,list);return list;
 }
 function project(p,t){const q=depth(p.y),x=W*(.5+(p.x-cam-.5)*q),y=H*p.y;let w=W*p.size*q,h=w*p.a.h/p.a.w;
  // Keep the playing corridor clear, particularly on landscape screens.
  const maxH=p.y>.80?H*(p.y-.755):H*.19;
  if(h>maxH){w*=maxH/h;h=maxH}if(x+w<0||x-w>W)return null;
  const wave=Math.sin(t*TAU/p.period+p.phase)+.28*Math.sin(t*.72+p.x*2.9),ang=p.amp*wave,bob=Math.sin(t*1.1+p.phase)*q*1.15;
  return {...p,x,y:y+bob,w,h,ang};
 }
 function tileBand(y,hh,sy,sh,span,offset){const off=mod(offset,span*2);let tile=Math.floor(off/span),left=-(off-tile*span);while(left<W){ctx.save();if(mod(tile,2)){ctx.translate(left+span,0);ctx.scale(-1,1);ctx.drawImage(bg,0,sy,bg.naturalWidth,sh,0,y,span+.5,hh+.25)}else ctx.drawImage(bg,0,sy,bg.naturalWidth,sh,left,y,span+.5,hh+.25);ctx.restore();left+=span;tile++}}
 function background(t){ctx.fillStyle='#416b80';ctx.fillRect(0,0,W,H);if(!bg.naturalWidth)return;const h=H*HORIZON,bh=bg.naturalHeight,bw=bg.naturalWidth,srcH=bh*.30;
  // Keep the complete mountain composition at the top; widen by mirror tiling beyond the source.
  const base=Math.max(W,bw*h/srcH),center=(base-W)*.40;
  tileBand(0,h,0,srcH,base,center+cam*W*.075);
  // Inverse-depth horizontal projection on every water strip. The scale, camera displacement
  // and wave distortion vary continuously with distance, not in discrete parallax bands.
  for(let y=h;y<H;y+=4){const hh=Math.min(4,H-y),d=(y-h)/(H-h),q=depth(y/H),span=base*(1+.94*q),offset=(span-W)*.40+cam*W*(.075+q*.925)+(Math.sin(y*.075+t*1.55)+.65*Math.sin(y*.033-t*1.08))*q*2.4;tileBand(y,hh,srcH+d*(bh-srcH),hh/(H-h)*(bh-srcH),span,offset)}
 }
 function paint(c,p,refl){if(!p.a.im.naturalWidth)return;c.save();c.translate(p.x,p.y);if(refl){c.scale(1,-.48);c.globalAlpha=.23}c.rotate(p.ang);if(p.flip)c.scale(-1,1);c.drawImage(p.a.im,-p.w/2,-p.h,p.w,p.h);c.restore()}
 function frame(now){requestAnimationFrame(frame);if(document.hidden||now-lastFrame<24)return;lastFrame=now;const t=reduce.matches?0:now/1000;background(t);
  const visible=[];for(let k=Math.floor(cam)-5;k<=Math.floor(cam)+5;k++)for(const p of plants(k)){const q=project(p,t);if(q)visible.push(q)}visible.sort((a,b)=>a.y-b.y);
  for(const k of world.keys())if(Math.abs(k-cam)>8)world.delete(k);
  rc.clearRect(0,0,W,H);for(const p of visible)paint(rc,p,true);
  for(let y=Math.ceil(H*HORIZON);y<H;y+=4){const hh=Math.min(4,H-y),q=depth(y/H),s=(Math.sin(y*.13+t*2.1)*1.6+Math.sin(y*.035-t*1.7)*1.2)*q;ctx.drawImage(reflection,0,y,W,hh,s,y,W,hh)}
  // Sparse specular ripples share the same perspective projection as the vegetation.
  ctx.fillStyle='#d6eeef';for(let i=0;i<95;i++){const y=H*(.33+mod(i*137,660)/1000),q=depth(y/H);const spacing=2.2;const wx=mod(i*.731+t*(.012+i%3*.002)-cam,spacing)-spacing/2;const x=W*(.5+wx*q);const shimmer=.07+.10*(.5+.5*Math.sin(i*4.7+t*1.8));ctx.globalAlpha=shimmer;ctx.fillRect(x,y,Math.max(1,(3+i%8)*q),Math.max(1,q*.85))}ctx.globalAlpha=1;
  for(const p of visible)paint(ctx,p,false);
 }
 requestAnimationFrame(frame);
 function apply(g,p){g.p=clamp(p,0,1);cam=g.base+g.dir*g.p;g.source.style.translate=`${-g.dir*g.p*100}vw 0px`;g.preview.style.translate=`${g.dir*(1-g.p)*100}vw 0px`}
 function begin(dir,source,preview){if(transition)return false;dir=dir<0?-1:1;const g={dir,source,preview,base:zone,p:0,raf:0,settling:false};transition=g;preview.classList.add('pond-incoming');preview.inert=true;preview.setAttribute('aria-hidden','true');source.parentNode.append(preview);$('app').classList.add('pond-moving');apply(g,0);return true}
 function clear(g){cancelAnimationFrame(g.raf);g.source.style.translate='';g.preview.remove();transition=null;$('app').classList.remove('pond-moving')}
 function abort(){if(!transition)return;const g=transition;cam=zone;clear(g)}
 function finish(accept,commit){const g=transition;if(!g||g.settling)return;g.settling=true;const from=g.p,to=accept?1:0,start=performance.now(),duration=reduce.matches?0:Math.max(160,750*Math.abs(to-from));
  function tick(now){if(transition!==g)return;const u=duration?clamp((now-start)/duration,0,1):1,e=u*u*(3-2*u);apply(g,from+(to-from)*e);if(u<1){g.raf=requestAnimationFrame(tick);return}try{if(accept){zone=g.base+g.dir;commit?.()}cam=zone}finally{clear(g)}}g.raf=requestAnimationFrame(tick)}
 return {begin,drag:p=>{if(transition&&!transition.settling)apply(transition,p)},finish,abort,get moving(){return !!transition},get errors(){return errors}};
}
