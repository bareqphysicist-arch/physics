/* l3exp add-on: easier switch — tapping the switch/bulb toggles it, plus a big open/close button */
(function(){
const W=W3,T=THREE,$=s=>document.getElementById(s);
const _ta=W.termAt,_rc=new T.Raycaster(),_m=new T.Vector2(),_v=new T.Vector3();let _lx=0,_ly=0;
const devHit=(cx,cy)=>{_m.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);_rc.setFromCamera(_m,W.cam);const h=_rc.intersectObjects(W.pick,false).find(x=>{const k=x.object.userData.kind;return k==='sw'||k==='bulb'});return h&&h.object.userData};
W.termAt=(cx,cy,skip)=>{_lx=cx;_ly=cy;const id=_ta(cx,cy,skip);if(!id||skip||!devHit(cx,cy))return id;
  W.terms[id].cap.getWorldPosition(_v).project(W.cam);return Math.hypot((_v.x+1)/2*innerWidth-cx,(1-_v.y)/2*innerHeight-cy)<12?id:null};
const _op=W.onPick;W.onPick=(u,p)=>{if(u&&u.kind==='term'){const d=devHit(_lx,_ly);if(d)u=d}_op(u,p)};
const swb=document.createElement('button');swb.className='btn';swb.id='swb';swb.style.fontSize='14px';$('thick').before(swb);
const swDev=()=>Object.values(W.devs).find(d=>d.type==='sw');
function lbl(){const d=swDev();swb.hidden=!d||!$('menu').hidden;if(d){swb.textContent=d.on?'🔴 افتح المفتاح':'🟢 سدّ المفتاح';swb.style.background=d.on?'#b3261e':'#1f9d57';swb.style.borderColor=d.on?'#ff6b6b':'#2fd27a'}}
swb.onclick=()=>{const d=swDev();if(!d)return;d.on=!d.on;d.vis();W.onChange&&W.onChange();lbl()};
lbl();setInterval(lbl,250);
})();
