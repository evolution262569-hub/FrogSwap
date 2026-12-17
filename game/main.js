// V41 - startup and animation scheduling.
function tick(ms){
 if(jump){jumpFrame(ms);requestAnimationFrame(tick);return;}
 if(charge){updateChargeGesture(ms);requestAnimationFrame(tick);return;}
 if(wobble){shakeFrame(ms);requestAnimationFrame(tick);return;}
 turnFrame(ms);
 requestAnimationFrame(tick);
}
updateDiscs();render(angle);status.textContent='基础皮肤 · 512 × 512 PNG';requestAnimationFrame(tick);
