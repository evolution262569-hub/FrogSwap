
const BG="assets/background.jpg";
const ASSETS=[
  {
    "file": "stem_00.png",
    "kind": "stem",
    "w": 92,
    "h": 93,
    "src": "assets/stem_00.png"
  },
  {
    "file": "stem_01.png",
    "kind": "stem",
    "w": 92,
    "h": 102,
    "src": "assets/stem_01.png"
  },
  {
    "file": "stem_02.png",
    "kind": "stem",
    "w": 163,
    "h": 140,
    "src": "assets/stem_02.png"
  },
  {
    "file": "stem_03.png",
    "kind": "stem",
    "w": 128,
    "h": 127,
    "src": "assets/stem_03.png"
  },
  {
    "file": "stem_04.png",
    "kind": "stem",
    "w": 158,
    "h": 188,
    "src": "assets/stem_04.png"
  },
  {
    "file": "stem_05.png",
    "kind": "stem",
    "w": 167,
    "h": 161,
    "src": "assets/stem_05.png"
  },
  {
    "file": "stem_06.png",
    "kind": "stem",
    "w": 140,
    "h": 116,
    "src": "assets/stem_06.png"
  },
  {
    "file": "stem_07.png",
    "kind": "stem",
    "w": 148,
    "h": 126,
    "src": "assets/stem_07.png"
  },
  {
    "file": "stem_08.png",
    "kind": "stem",
    "w": 185,
    "h": 137,
    "src": "assets/stem_08.png"
  },
  {
    "file": "pad_09.png",
    "kind": "pad",
    "w": 105,
    "h": 26,
    "src": "assets/pad_09.png"
  },
  {
    "file": "pad_10.png",
    "kind": "pad",
    "w": 106,
    "h": 32,
    "src": "assets/pad_10.png"
  },
  {
    "file": "pad_11.png",
    "kind": "pad",
    "w": 113,
    "h": 30,
    "src": "assets/pad_11.png"
  },
  {
    "file": "pad_12.png",
    "kind": "pad",
    "w": 127,
    "h": 32,
    "src": "assets/pad_12.png"
  },
  {
    "file": "pad_13.png",
    "kind": "pad",
    "w": 137,
    "h": 35,
    "src": "assets/pad_13.png"
  },
  {
    "file": "pad_14.png",
    "kind": "pad",
    "w": 216,
    "h": 67,
    "src": "assets/pad_14.png"
  },
  {
    "file": "pad_15.png",
    "kind": "pad",
    "w": 152,
    "h": 43,
    "src": "assets/pad_15.png"
  },
  {
    "file": "pad_16.png",
    "kind": "pad",
    "w": 231,
    "h": 72,
    "src": "assets/pad_16.png"
  },
  {
    "file": "stem_17.png",
    "kind": "stem",
    "w": 245,
    "h": 280,
    "src": "assets/stem_17.png"
  },
  {
    "file": "stem_18.png",
    "kind": "stem",
    "w": 251,
    "h": 280,
    "src": "assets/stem_18.png"
  },
  {
    "file": "stem_19.png",
    "kind": "stem",
    "w": 280,
    "h": 272,
    "src": "assets/stem_19.png"
  },
  {
    "file": "stem_20.png",
    "kind": "stem",
    "w": 128,
    "h": 116,
    "src": "assets/stem_20.png"
  },
  {
    "file": "stem_21.png",
    "kind": "stem",
    "w": 141,
    "h": 226,
    "src": "assets/stem_21.png"
  },
  {
    "file": "stem_22.png",
    "kind": "stem",
    "w": 106,
    "h": 78,
    "src": "assets/stem_22.png"
  },
  {
    "file": "pad_23.png",
    "kind": "pad",
    "w": 109,
    "h": 25,
    "src": "assets/pad_23.png"
  },
  {
    "file": "stem_24.png",
    "kind": "stem",
    "w": 130,
    "h": 126,
    "src": "assets/stem_24.png"
  },
  {
    "file": "stem_25.png",
    "kind": "stem",
    "w": 146,
    "h": 115,
    "src": "assets/stem_25.png"
  },
  {
    "file": "pad_26.png",
    "kind": "pad",
    "w": 147,
    "h": 39,
    "src": "assets/pad_26.png"
  },
  {
    "file": "pad_27.png",
    "kind": "pad",
    "w": 87,
    "h": 27,
    "src": "assets/pad_27.png"
  },
  {
    "file": "stem_28.png",
    "kind": "stem",
    "w": 84,
    "h": 31,
    "src": "assets/stem_28.png"
  }
];
const W=480,H=900, canvas=document.querySelector('#c'),ctx=canvas.getContext('2d',{alpha:false}), refl=document.createElement('canvas');refl.width=W;refl.height=H;const rc=refl.getContext('2d');const bg=new Image();bg.src=BG;for(const a of ASSETS){a.im=new Image();a.im.src=a.src}const stems=ASSETS.filter(a=>a.kind==='stem'),pads=ASSETS.filter(a=>a.kind==='pad');const zones=new Map();let level=1,skin=0,zone=0,cam=0,move=null;const $=id=>document.getElementById(id);const random=(seed)=>{let a=seed|0;return()=>{a=(Math.imul(a,1664525)+1013904223)|0;return (a>>>0)/4294967296}};
function makeZone(idx,l,s){const rand=random(377+idx*7121+l*32+s*999),arr=[];let pick=(a,i)=>a[(i+a.length*100)%a.length];function plant(a,x,y,w,depth,game=false){arr.push({a,x:idx*W+x,y,w,h:w*a.h/a.w,depth,game,period:2.7+rand()*4.4,phase:rand()*Math.PI*2,amp:.018+rand()*.04,flip:rand()<.5});}
// Independent decorative leaves, deliberately varied in size, orientation, and phase.
for(let i=0;i<14;i++){let x=(i+.3+rand()*.5)*W/14,y=300+rand()*95;plant(pick(i%3===0?stems:pads,i+idx*3),x,y,15+rand()*33,0)}
for(let i=0;i<10;i++){let side=i%2,x=side?W-12-rand()*74:12+rand()*74,y=420+rand()*140;plant(pick(i%3===0?pads:stems,i+idx*5),x,y,28+rand()*70,1)}
for(let i=0;i<7;i++){let side=i%2,x=side?W-rand()*45:rand()*45,y=670+rand()*155;plant(pick(i%3===1?pads:stems,i+idx*7),x,y,55+rand()*65,3)}
let count=2*l+5,step=418/count;for(let i=0;i<count;i++){plant(pick(pads,i+s*5),31+step*(i+.5),600,step*.91,2,true)}
arr.sort((a,b)=>a.depth-b.depth||a.y-b.y);zones.set(idx,{l,s,arr});return zones.get(idx)}
makeZone(0,1,0);function go(l,s,dir){if(move||l<1||l>3||(l===level&&s===skin))return;let target=zone+dir;makeZone(target,l,s);move={from:cam,to:target*W,start:performance.now(),target,l,s};update()}
function update(){$('label').textContent=`第 ${level} 关 · 皮肤 ${skin?'B':'A'} · ${2*level+5} 片`; $('prev').disabled=!!move||level===1;$('next').disabled=!!move||level===3;$('skin').disabled=!!move;$('status').textContent=move?'镜头横移中…':'左右滑动切关 · 仅场景测试，未接入青蛙'}update();$('prev').onclick=()=>go(level-1,skin,-1);$('next').onclick=()=>go(level+1,skin,1);$('skin').onclick=()=>go(level,1-skin,1);let down=null;canvas.addEventListener('pointerdown',e=>{down=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointerup',e=>{if(down!==null){let dx=e.clientX-down;if(Math.abs(dx)>35)go(level+(dx<0?1:-1),skin,dx<0?1:-1);down=null}});canvas.addEventListener('pointercancel',()=>down=null);window.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(level+1,skin,1);if(e.key==='ArrowLeft')go(level-1,skin,-1)});
const mod=(v,m)=>((v%m)+m)%m;function background(t){if(!bg.complete||!bg.naturalWidth)return;const bw=bg.width,bh=bg.height,scale=H/bh;const dw=bw*scale, offset=mod((dw-W)*.46+cam*.19,dw*2); // mirrored panorama to avoid abrupt wrap seams
function band(y,hh,shift){const off=offset+shift;let tile=Math.floor(off/dw),left=-(off-tile*dw);while(left<W){ctx.save();if(mod(tile,2)===1){ctx.translate(left+dw,0);ctx.scale(-1,1);ctx.drawImage(bg,0,y/scale,bw,hh/scale,0,y,dw,hh)}else{ctx.drawImage(bg,0,y/scale,bw,hh/scale,left,y,dw,hh)}ctx.restore();left+=dw;tile++}}
const horizon=280;band(0,horizon,0);for(let y=horizon;y<H;y+=5){let d=(y-horizon)/(H-horizon);let shift=cam*.09*d+Math.sin(y*.055+t*1.6)*(1.2+d*4)+Math.sin(y*.021-t*1.1)*d*2;band(y,Math.min(5,H-y),shift)}}
function drawPlant(c,p,t,reflection){let x=p.x-cam;if(x<-p.w||x>W+p.w||!p.a.im.complete||!p.a.im.naturalWidth)return;let wave=Math.sin(t*2*Math.PI/p.period+p.phase)+.32*Math.sin(t*2*Math.PI/9+x*.013);let ang=p.amp*wave*(p.game?.27:1),bob=Math.sin(t*1.4+p.phase)*(p.game?1.8:1.2);c.save();c.translate(x,p.y+bob);if(reflection){c.scale(1,-.48);c.globalAlpha=p.game?.22:.30;}c.rotate(ang);if(p.flip)c.scale(-1,1);c.drawImage(p.a.im,-p.w/2,-p.h,p.w,p.h);c.restore()}
function frame(now){let t=now/1000;if(move){let a=Math.min(1,(now-move.start)/1150),e=a*a*(3-2*a);cam=move.from+(move.to-move.from)*e;if(a===1){zone=move.target;level=move.l;skin=move.s;move=null;update()}}ctx.fillStyle='#416b80';ctx.fillRect(0,0,W,H);background(t);let visible=[];for(let z=Math.floor(cam/W)-1;z<=Math.floor(cam/W)+2;z++){let q=zones.get(z);if(q)visible.push(...q.arr)}visible.sort((a,b)=>a.depth-b.depth||a.y-b.y);rc.clearRect(0,0,W,H);for(const p of visible)drawPlant(rc,p,t,true);for(let y=280;y<H;y+=4){let s=Math.sin(y*.13+t*2.1)*2.4+Math.sin(y*.035-t*1.7)*2;ctx.drawImage(refl,0,y,W,4,s,y,W,4)}
// Small travelling water highlights, anchored in world space.
ctx.save();ctx.globalAlpha=.15;ctx.fillStyle='#c7e2df';for(let i=0;i<75;i++){let y=320+mod(i*113,570),x=mod(i*71-cam*.42+t*(5+i%4),W+70)-35;ctx.fillRect(x,y,3+i%9,1+(i%3===0))}ctx.restore();for(const p of visible)drawPlant(ctx,p,t,false);requestAnimationFrame(frame)}requestAnimationFrame(frame);
