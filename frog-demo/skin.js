// V41 - 512x512 UV atlas, image loading and skin controls
// The only skin resource: a fixed 512x512 UV atlas. Geometry and animation are independent.
const SKIN_SIZE=512;
const skinCanvas=document.createElement('canvas');skinCanvas.width=skinCanvas.height=SKIN_SIZE;
const sg=skinCanvas.getContext('2d',{willReadFrequently:true});
// Generate the same blank template as frog_skin_base_512.png, without embedded assets.
function fill(x,y,w,h,c){sg.fillStyle='rgb('+c.join(',')+')';sg.fillRect(x,y,w,h);}
fill(0,0,512,512,gold);fill(256,0,256,128,light);
for(let y of [128,256])for(let x of [0,256])for(let j=y===128?3:2;j<(y===128?13:12);j++)fill(x+j%4*64,y+Math.floor(j/4)*32,64,32,gold.map((c,k)=>Math.round(c+(light[k]-c)*.72)));
for(let x of [0,256]){fill(x,384,64,64,light);fill(x+64,384,64,64,[235,200,115]);fill(x+128,384,64,64,eye);}
const DEFAULT_SKIN=skinCanvas.toDataURL('image/png');let skinPixels=sg.getImageData(0,0,512,512).data;
const status=document.getElementById('skinStatus');
function imageFrom(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
let skinRequest=0;
async function applySkin(src,custom=false){const ticket=++skinRequest;try{const img=await imageFrom(src);if(ticket!==skinRequest)return;if(img.width!==512||img.height!==512)throw Error('请上传 512 × 512 的 PNG 图片');sg.clearRect(0,0,512,512);sg.drawImage(img,0,0);skinPixels=sg.getImageData(0,0,512,512).data;status.textContent=custom?'皮肤已更换 · 模型不变':'基础皮肤 · 512 × 512 PNG';render(angle,step);}catch(e){if(ticket===skinRequest)status.textContent=e.message||'无法读取皮肤图片';}}
function sample(rect,u,v,fallback){if(!skinPixels)return fallback;const [x,y,w,h]=rect;let i=4*((y+Math.min(h-1,Math.floor(cl(v,0,1)*h)))*512+x+Math.min(w-1,Math.floor(cl(u,0,1)*w)));let a=skinPixels[i+3]/255;if(a===1)return [skinPixels[i],skinPixels[i+1],skinPixels[i+2]];return [skinPixels[i]*a+fallback[0]*(1-a),skinPixels[i+1]*a+fallback[1]*(1-a),skinPixels[i+2]*a+fallback[2]*(1-a)];}
function sphereUV(u){return [.5+Math.atan2(u[0],u[2])/(2*pi),.5-Math.atan2(u[1],Math.hypot(u[0],u[2]))/pi];}
function sphereSkin(rect,u,fallback){return sample(rect,...sphereUV(u),fallback);}
function partSkin(o,seg,x,y,z){let idx=0,best=Infinity;for(let j=0;j<seg.length;j++){let d=sdSkin(seg[j],x,y,z);if(d<best){best=d;idx=j;}}const q=seg[idx],delta=[x-q.a[0],y-q.a[1],z-q.a[2]],long=dot(delta,q.axis),u=.5+Math.atan2(dot(delta,q.side),dot(delta,q.around))/(2*pi),v=(long+q.r0)/(q.length+q.r0+q.r1),col=idx<(o.rearBlend?3:2)?gold:gold.map((c,j)=>c+(light[j]-c)*.72);return sample([(o.skinSide===-1?0:256)+idx%4*64,(o.rearBlend?128:256)+Math.floor(idx/4)*32,64,32],u,v,col);}
document.getElementById('skinFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const url=URL.createObjectURL(f);await applySkin(url,true);URL.revokeObjectURL(url);e.target.value='';};
document.getElementById('resetSkin').onclick=()=>applySkin(DEFAULT_SKIN);
document.getElementById('saveSkin').onclick=()=>{const a=document.createElement('a');a.href=DEFAULT_SKIN;a.download='frog_skin_base_512.png';a.click();};

