// V41 - three-disc layout, heading, jump permission and status UI.
const DISC_X=[-4.3,0,4.3];
const state=document.getElementById('angle');
const discStatus=document.getElementById('discStatus'),one=document.getElementById('jumpOne'),two=document.getElementById('jumpTwo');
function facingDir(){const h=Math.atan2(Math.sin(angle),Math.cos(angle));return Math.abs(h-pi/2)<.01?1:Math.abs(h+pi/2)<.01?-1:0;}
function targetAtDistance(n){const dir=facingDir();return dir?disc+dir*n:disc;}
function canJump(target){const d=target-disc;return Number.isInteger(target)&&target>=0&&target<DISC_X.length&&Math.abs(d)<=2&&d!==0&&Math.sign(d)===facingDir();}
function updateDiscs(){one.disabled=two.disabled=!!(jump||step||wobble||charge);discStatus.textContent=charge?'蓄力中 · 松手跳两格':jump?'从 '+(disc+1)+' 号跳向 '+(jump.targetDisc+1)+' 号圆盘':wobble?'前方没有可跳的圆盘 · 请滑动转向':'当前：'+(disc+1)+' 号圆盘'+(canJump(targetAtDistance(1))?' · 前方可跳跃':' · 请滑动转向');}
