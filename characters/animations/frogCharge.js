// V41 - grounded charge pose and state.
function chargePose(amount){
 const u=cl(amount,0,1),r=sampleJump(0),q=sampleJump(180);
 q.pitch=.105;q.dip=-.245;q.knee=[1.38,.48,-.75];q.elbow=[1.13,.24,.36];
 for(const key of ['front','rear']){let [x,y,z,a]=r[key],co=Math.cos(q.pitch),si=Math.sin(q.pitch);q[key]=[x,co*y-si*z,si*y+co*z,a-q.pitch];}
 const a=mixPose(r,q,smooth(u));
 for(const key of ['front','rear']){let [x,y,z,v]=r[key],co=Math.cos(a.pitch),si=Math.sin(a.pitch);a[key]=[x,co*y-si*z,si*y+co*z,v-a.pitch];}
 a.name='蓄力';return a;
}
function clearCharge(){charge=null;act=null;liftY=0;updateDiscs();}
function startCharge(){charge={amount:0,shown:-1};updateDiscs();}
function showCharge(amount){if(!charge)return;charge.amount=cl(amount,0,1);if(Math.abs(charge.amount-charge.shown)<.025)return;charge.shown=charge.amount;act=chargePose(charge.amount);render(angle);}
