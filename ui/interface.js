import {FrogGame} from '../main.js';
import {showFrame,playFrames,frameURL,preloadFrames} from '../characters/spritePlayer.js';
const $=id=>document.getElementById(id), key='frogswap.ui.v1';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const artCache=new Map();
const defaults={operation:true,ambient:true,music:true,turns:3,unlocked:1,skin:0};
let prefs={...defaults};try{prefs={...defaults,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
if(![3,5,7].includes(prefs.turns))prefs.turns=3;
prefs.unlocked=Math.max(1,Math.min(3,Number(prefs.unlocked)||1));prefs.skin=Number.isInteger(prefs.skin)&&prefs.skin>=0&&prefs.skin<prefs.unlocked?prefs.skin:0;
function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
// One skin group selects both teams. Side-view PNGs rendered from the V41 geometry and the approved atlases.
const spritePaths={mint:'assets/skins/frog_preview_group01_mint.png',gold:'assets/skins/frog_preview_group01_gold.png',rust:'assets/skins/frog_preview_group02_rust.png',blue:'assets/skins/frog_preview_group02_blue.png'};
const skins=[{name:'第1组 · 粉绿 / 金黄',A:'mint',B:'gold',available:true},{name:'第2组 · 铁锈 / 宝蓝',A:'rust',B:'blue',available:true},{name:'第3组 · 待设计',A:'mint',B:'gold',available:false}];
if(!skins[prefs.skin]?.available){prefs.skin=0;save();}
function frogArt(i,team='A'){const k=skins[i][team];if(!artCache.has(k))artCache.set(k,`<img draggable="false" src="${spritePaths[k]}" alt="">`);return artCache.get(k);}
function pairArt(i){return `<div class="skin-pair" aria-hidden="true"><div class="pair-a">${frogArt(i,'A')}</div><div class="pair-b">${frogArt(i,'B')}</div></div>`;}
function usable(i){return i<prefs.unlocked&&skins[i].available;}
function clickSound(){} // audio is deferred.
let toastTimer;function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1700)}
let screen='home',selected=null,gesture=null,animating=false,latest,wonShown=false;
let chargeRelease=false, swipeDirection=1;
const game=new FrogGame({turns:prefs.turns,animate:async({action,before})=>{const f=before.board[action.from],el=document.querySelector(`[data-frog="${f.id}"]`);if(!el)throw Error('Missing frog');animating=true;try{let dx=0;if(action.type==='jump'){const a=$('board').children[action.from].getBoundingClientRect(),b=$('board').children[action.to].getBoundingClientRect();dx=b.left-a.left;}await playFrames(el,{kind:action.type,dir:f.dir,dx,distance:action.distance,charged:chargeRelease,swipe:swipeDirection,reduced:reducedMotion.matches});}finally{animating=false;chargeRelease=false;}}});
// Keep the same frog nodes during moves; only patch changed cells and facing.
const frogNodes=new Map();let boardSize=0,homeSignature='';
function patchBoard(state){const board=$('board'),size=state.board.length;if(boardSize!==size){boardSize=size;board.style.setProperty('--count',size);const fragment=document.createDocumentFragment();for(let i=0;i<size;i++){const leaf=document.createElement('div');leaf.className='leaf';leaf.innerHTML='<div class="pad"></div>';fragment.append(leaf)}board.replaceChildren(fragment);frogNodes.clear()}
 const live=new Set();state.board.forEach((f,i)=>{if(!f)return;live.add(f.id);let e=frogNodes.get(f.id);if(!e){e=document.createElement('div');e.className='frog';e.dataset.frog=f.id;e.setAttribute('role','img');frogNodes.set(f.id,e)}const artKey=`${prefs.skin}:${f.team}`;if(e.dataset.art!==artKey){e.innerHTML='<div class="frog-sprite"></div>';e.firstElementChild.style.backgroundImage=`url("${frameURL(skins[prefs.skin][f.team])}")`;e.dataset.art=artKey}showFrame(e,'rest',0,f.dir);e.dataset.dir=f.dir;if(e.dataset.index!==String(i)){e.dataset.index=i;e.setAttribute('aria-label',`${f.team}组青蛙 ${i+1}号荷叶`)}e.classList.toggle('selected',selected===f.id);const leaf=board.children[i];if(e.parentNode!==leaf)leaf.append(e)});
 for(const [id,e] of frogNodes)if(!live.has(id)){e.remove();frogNodes.delete(id)}
 if(screen==='home'||screen==='transition'){const sig=`${prefs.skin}:${state.board.map(f=>f?f.id+':'+f.dir:'-').join(',')}`;if(sig!==homeSignature){homeSignature=sig;const copy=$('homeBoard');copy.style.setProperty('--count',size);copy.replaceChildren(...Array.from(board.children,n=>n.cloneNode(true)));copy.querySelectorAll('[data-frog]').forEach(n=>{delete n.dataset.frog;n.removeAttribute('role');n.removeAttribute('aria-label')})}}
}
function render(s){latest=s;const value=String(s.state.turnsLeft);if($('remaining').textContent!==value)$('remaining').textContent=value;if(s.busy)return;patchBoard(s.state);if(screen!=='game')return;if(s.status==='won'&&!wonShown){wonShown=true;const level=s.state.level,old=prefs.unlocked;prefs.unlocked=Math.max(old,Math.min(3,level+1));save();$('winTitle').textContent=`第 ${level} 关 · 通关成功`;$('reward').textContent=prefs.unlocked>old?(skins[prefs.unlocked-1].available?`已解锁：${skins[prefs.unlocked-1].name}`:'第3组解锁资格已获得 · 皮肤待制作'):'挑战完成！';$('nextLevel').hidden=level===3;setTimeout(()=>{if(screen==='game'&&wonShown&&!$('winDialog').open){if($('settingsDialog').open)$('settingsDialog').close();$('winDialog').showModal()}},180)}else if(s.status==='blocked')toast('没有可行操作，可在设置中重新开始');}
game.subscribe(render);
function enter(level=1){if(screen!=='home')return;screen='transition';start(level);$('app').className='leaving';const ms=reducedMotion.matches?0:760;setTimeout(()=>{screen='game';$('app').className='playing';$('menu').hidden=true;$('gameView').hidden=false;},ms)}
function start(level){selected=null;wonShown=false;gesture=null;game.startLevel(level,prefs.turns)}
function home(){if(latest.busy)return;screen='home';$('app').className='home';$('gameView').hidden=true;$('menu').hidden=false;start(1);}
function showSettings(){if(latest.busy||animating||screen==='transition')return;for(const id of ['operation','ambient','music'])$(id).checked=prefs[id];document.querySelectorAll('[data-budget]').forEach(e=>e.classList.toggle('active',Number(e.dataset.budget)===prefs.turns));$('restart').hidden=$('backHome').hidden=screen!=='game';$('settingsDialog').showModal()}
for(const id of ['operation','ambient','music'])$(id).onchange=()=>{prefs[id]=$(id).checked;save()};document.querySelectorAll('[data-budget]').forEach(e=>e.onclick=()=>{prefs.turns=Number(e.dataset.budget);save();document.querySelectorAll('[data-budget]').forEach(b=>b.classList.toggle('active',b===e))});
// Five flat cards, with the current card in the middle. Recenter invisibly after each slide.
let rotationIndex=0,drag=null,sliding=false,slideAnimation=null;
const wrap=n=>(n%skins.length+skins.length)%skins.length;
const carousel=$('carousel'),track=$('skinTrack');
let carouselWidth=1,cardSize=1,dragFrame=0;const cardWidth=()=>cardSize;const baseX=()=>carouselWidth/2-cardSize*2.5;
function measureCarousel(){carouselWidth=Math.max(1,carousel.clientWidth);cardSize=carouselWidth*.78;}
function positionTrack(offset=0){track.style.transform=`translate3d(${baseX()+offset}px,0,0)`;}
function queueDrag(){if(dragFrame)return;dragFrame=requestAnimationFrame(()=>{dragFrame=0;if(drag)positionTrack(drag.offset)})}
function stopDragFrame(){if(dragFrame)cancelAnimationFrame(dragFrame);dragFrame=0;}
function skinMeta(){const index=wrap(rotationIndex),available=skins[index].available,locked=index>=prefs.unlocked;$('skinName').textContent=skins[index].name;$('skinHint').textContent=locked?`未解锁 · 通关第 ${index} 关后解锁`:!available?'已获得解锁资格 · 皮肤待制作':index===prefs.skin?'当前使用':'已解锁';$('useSkin').disabled=sliding||!usable(index)||index===prefs.skin;$('useSkin').textContent=locked?'尚未解锁':!available?'皮肤待制作':index===prefs.skin?'使用中':'使用整组皮肤';}
function updateCard(card,i){card.className='skin-card'+(!usable(i)?' locked':'');card.style.width=`${cardWidth()}px`;if(card.dataset.skin!==String(i)){card.dataset.skin=i;card.innerHTML=pairArt(i)}}
function skinRender(){measureCarousel();while(track.children.length<5)track.append(document.createElement('div'));Array.from(track.children).forEach((card,j)=>updateCard(card,wrap(rotationIndex+j-2)));positionTrack();skinMeta();}
async function rotate(d,offset=0){if(sliding)return;stopDragFrame();sliding=true;skinMeta();const w=cardWidth(),target=-d*w,from=baseX()+offset,to=baseX()+target;
 try{slideAnimation=track.animate([{transform:`translate3d(${from}px,0,0)`},{transform:`translate3d(${to}px,0,0)`}],{duration:reducedMotion.matches?0:280,easing:'cubic-bezier(.22,.75,.22,1)',fill:'forwards'});await slideAnimation.finished;rotationIndex=wrap(rotationIndex+d);if(d===1)track.append(track.firstElementChild);else if(d===-1)track.prepend(track.lastElementChild)}catch{}finally{slideAnimation?.cancel();slideAnimation=null;sliding=false;skinRender();}}
$('skins').onclick=()=>{rotationIndex=prefs.skin;$('skinDialog').showModal();skinRender()};$('prevSkin').onclick=()=>rotate(-1);$('nextSkin').onclick=()=>rotate(1);carousel.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-1:1)}};
carousel.onpointerdown=e=>{if(drag||sliding||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,offset:0};carousel.setPointerCapture(e.pointerId)};
carousel.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const w=cardWidth();drag.offset=Math.max(-w,Math.min(w,e.clientX-drag.x));queueDrag()};
carousel.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,offset=drag.offset;drag=null;rotate(Math.abs(dx)>24?(dx<0?1:-1):0,offset)};
function cancelSkinDrag(){if(!drag)return;const offset=drag.offset;drag=null;rotate(0,offset)}
carousel.onpointercancel=carousel.onlostpointercapture=cancelSkinDrag;
$('skinDialog').addEventListener('close',()=>{drag=null;stopDragFrame();if(slideAnimation)slideAnimation.cancel()});
let resizeFrame=0;window.addEventListener('resize',()=>{if(resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if($('skinDialog').open&&!sliding&&!drag)skinRender()})});
$('useSkin').onclick=()=>{const i=wrap(rotationIndex);if(sliding||!usable(i))return;prefs.skin=i;save();render(latest);skinMeta();$('skinDialog').close()};
const board=$('board');let chargeRAF=0;
function updateCharge(now){if(!gesture)return;const g=gesture,dx=g.dx||0,dy=g.dy||0;let amount=(g.mode==='turn'||g.mode==='cancel')?0:Math.max(Math.max(0,Math.min(1,(now-g.t-150)/350)),g.mode==='pull'?Math.min(1,dy/72):0);showFrame(g.el,amount?'charge':'rest',amount,Number(g.el.dataset.dir));chargeRAF=requestAnimationFrame(updateCharge);}
function updateGestureMode(g,e){g.dx=e.clientX-g.x;g.dy=e.clientY-g.y;if(!g.mode){if(Math.abs(g.dx)>=18&&Math.abs(g.dx)>=Math.abs(g.dy))g.mode='turn';else if(g.dy>=18)g.mode='pull';else if(g.dy<=-18)g.mode='cancel';}}
board.onpointerdown=e=>{if(e.button!==0||screen!=='game'||latest.busy||animating||gesture||$('settingsDialog').open||wonShown)return;const el=e.target.closest('.frog');if(!el)return;const id=el.dataset.frog,already=selected===id;selected=id;board.querySelectorAll('.frog').forEach(f=>f.classList.toggle('selected',f.dataset.frog===id));gesture={id:e.pointerId,frog:id,x:e.clientX,y:e.clientY,t:performance.now(),already,el,dx:0,dy:0,mode:null};board.setPointerCapture(e.pointerId);chargeRAF=requestAnimationFrame(updateCharge);};
board.onpointermove=e=>{if(gesture?.id===e.pointerId)updateGestureMode(gesture,e)};
function clearGesture(reset=true){if(!gesture)return;cancelAnimationFrame(chargeRAF);if(reset)showFrame(gesture.el,'rest',0,Number(gesture.el.dataset.dir));gesture=null;}
board.onpointercancel=board.onlostpointercapture=()=>clearGesture();board.onpointerup=async e=>{if(!gesture||gesture.id!==e.pointerId)return;const g=gesture;updateGestureMode(g,e);const elapsed=performance.now()-g.t,mode=g.mode||(elapsed>=500?'hold':'tap');clearGesture(mode!=='hold'&&mode!=='pull');const from=latest.state.board.findIndex(f=>f?.id===g.frog);if(from<0)return;let result;chargeRelease=false;if(mode==='turn'){swipeDirection=g.dx<0?-1:1;result=await game.turn(from);}else if(mode==='cancel')return;else if(mode==='hold'||mode==='pull'){chargeRelease=true;result=await game.jump(from,2);}else if(g.already)result=await game.jump(from,1);else return;if(!result?.ok){chargeRelease=false;animating=true;try{await playFrames(g.el,{kind:'shake',dir:Number(g.el.dataset.dir),reduced:reducedMotion.matches});}finally{animating=false;}toast(result?.reason||'不能操作')}};
async function share(){const data={title:'FrogSwap',text:'来挑战小跳蛙！',url:location.protocol==='file:'?'https://evolution262569-hub.github.io/FrogSwap/':location.href.split('#')[0]};try{if(navigator.share){await navigator.share(data);return}if(navigator.clipboard){await navigator.clipboard.writeText(data.url);toast('链接已复制');return}}catch(e){if(e.name==='AbortError')return}window.prompt('复制游戏链接',data.url)}
$('play').onclick=()=>enter();$('settingsHome').onclick=$('settingsGame').onclick=showSettings;$('shareHome').onclick=$('shareWin').onclick=share;$('restart').onclick=()=>{$('settingsDialog').close();start(latest.state.level)};$('backHome').onclick=()=>{$('settingsDialog').close();home()};$('nextLevel').onclick=()=>{$('winDialog').close();start(latest.state.level+1)};$('replay').onclick=()=>{$('winDialog').close();start(latest.state.level)};$('homeWin').onclick=()=>{$('winDialog').close();home()};document.querySelectorAll('[data-close]').forEach(e=>e.onclick=()=>e.closest('dialog').close());$('winDialog').addEventListener('cancel',e=>e.preventDefault());document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))clickSound()});

// Optional diagnostic: ?fps=1. Uses display-synchronized timestamps, not a busy loop.
if(new URLSearchParams(location.search).get('fps')==='1'){const meter=document.createElement('output');meter.id='fpsMeter';meter.textContent='FPS …';$('app').append(meter);let prev=0,period=0,count=0,slow=0;function measure(t){if(document.hidden){prev=period=count=slow=0;requestAnimationFrame(measure);return}if(prev){const dt=t-prev;period+=dt;count++;if(dt>20)slow++;if(period>=1000){meter.textContent=`${(1000*count/period).toFixed(1)} FPS · ${slow} >20ms`;period=count=slow=0}}prev=t;requestAnimationFrame(measure)}requestAnimationFrame(measure)}

$('play').disabled=true;preloadFrames().then(()=>{$('play').disabled=false}).catch(e=>{toast('动作素材加载失败，请刷新页面');console.error(e)});
