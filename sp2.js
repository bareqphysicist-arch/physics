{
const S=window.SP,$=id=>document.getElementById(id),svg=$('lab');
let mode='s',closed=false,sel=null,drag=null;
const st={s:[{st:'wire'},{st:'wire'},{st:'wire'}],p:[{st:'none'},{st:'none'},{st:'none'}]};
const bulbs={s:[-1,-1,-1],p:[-1,-1,-1]};
const STEPS={
 s:[['ضعوا مصباحاً واحداً في الدائرة ثم أغلقوا المفتاح.','توهّج المصباح، وقراءة الأميتر 1A.',c=>c.n==1&&c.ok],
    ['أضيفوا مصباحاً ثانياً على التوالي.','توهّجهما متساوٍ وأقل من الحالة الأولى، والتيار قلّ إلى 0.5A.',c=>c.n==2&&c.ok],
    ['أضيفوا المصباح الثالث.','توهّج الثلاثة متساوٍ وأقل مما سبق، والتيار 0.33A فقط.',c=>c.n==3&&c.ok],
    ['اضغطوا على أحد المصابيح لفكّه من الدائرة.','انطفأت جميع المصابيح؛ لأن في التوالي مساراً واحداً فقط للتيار.',c=>c.closed&&c.open]],
 p:[['ضعوا مصباحاً واحداً في أحد الفروع ثم أغلقوا المفتاح.','توهّج المصباح، وقراءة الأميتر 1A.',c=>c.n==1&&c.ok],
    ['أضيفوا مصباحاً ثانياً في فرع آخر (على التوازي).','توهّجهما متساوٍ ويماثل الحالة الأولى، والتيار الكلي زاد إلى 2A.',c=>c.n==2&&c.ok],
    ['أضيفوا المصباح الثالث في الفرع الأخير.','التوهّج نفسه، والتيار الكلي 3A: يزداد بزيادة عدد المصابيح.',c=>c.n==3&&c.ok],
    ['اضغطوا على أحد المصابيح لفكّه.','بقيت المصابيح الأخرى متوهجة؛ لأن لكل مصباح مساراً خاصاً به.',c=>c.closed&&c.n>0&&c.n<3]]};
const CON={s:'التيار في الدائرة المتوالية متساوٍ في جميع أجزائها، ويقلّ بازدياد عدد المصابيح بسبب زيادة المقاومة المكافئة.',
 p:'فرق الجهد متساوٍ عبر أجزاء الدائرة المتوازية، والتيار الرئيسي يساوي مجموع تيارات الفروع ويزداد بزيادة عدد المصابيح، والمقاومة المكافئة تقلّ.'};
const done={s:[0,0,0,0],p:[0,0,0,0]};
function calc(){const a=st[mode],n=a.filter(x=>x.st=='bulb').length;
 let I=0,b=0,short=false,open=false,Req=0;
 if(mode=='s'){open=a.some(x=>x.st=='empty');Req=n*S.R;
  if(closed&&!open){if(n==0){short=true;I=99}else{I=S.V/Req;b=I}}}
 else{Req=n?S.R/n:0;if(closed&&n){I=n*S.V/S.R;b=1}}
 return{n,I,b,short,open,closed,Req,ok:closed&&!open&&!short};}
function render(){const L=S.L[mode],c=calc(),a=st[mode];let h=S.defs;
 const hint=drag||sel!==null;
 h+=`<rect x="120" y="420" width="520" height="96" rx="18" fill="#22374a" stroke="#3a5368" stroke-width="2"/><text x="380" y="442" text-anchor="middle" font-size="14" fill="#9fb3c4" font-weight="600">صندوق المصابيح: اسحبوا المصباح إلى الدائرة</text>`;
 if(mode=='s'){
  h+=S.w('70,90 70,330 238,330')+S.w('362,330 460,330')+S.w('540,330 690,330 690,90');
  const xs=[[70,200],[260,350],[410,500],[560,690]];xs.forEach(([p,q])=>h+=S.w(`${p},90 ${q},90`));
  a.forEach((s,i)=>{const[x,y]=L.sock[i];if(s.st!='empty')h+=S.w(`${x-30},${y} ${x+30},${y}`);else h+=S.gap(x,y);h+=S.socket(i,x,y,hint&&s.st!='bulb')});
  h+=S.flow('362,330 690,330 690,90 70,90 70,330 238,330','m');
 }else{
  h+=S.w('230,170 70,170 70,360 238,360')+S.w('362,360 460,360')+S.w('540,360 690,360 690,170 530,170')+S.w('230,80 230,260')+S.w('530,80 530,260');
  a.forEach((s,i)=>{const[x,y]=L.sock[i];h+=s.st=='bulb'?S.w(`230,${y} 530,${y}`):S.w(`230,${y} 330,${y}`)+S.w(`430,${y} 530,${y}`);h+=S.socket(i,x,y,hint&&s.st!='bulb');
   h+=S.flow(`530,${y} 230,${y}`,s.st=='bulb'?'b':'x')});
  h+=S.flow('362,360 690,360 690,170 530,170','m')+S.flow('230,170 70,170 70,360 238,360','m');
 }
 h+=S.battery(...L.bat)+S.sw(...L.sw,closed)+S.ammeter(...L.am,c.I,c.short);
 bulbs[mode].forEach((w,id)=>{if(drag&&drag.id==id)return;const p=w<0?S.tray[id]:L.sock[w];h+=S.bulb(id,p[0],p[1],w<0?0:c.b,sel==id)});
 if(drag)h+=S.bulb(drag.id,drag.x,drag.y,0,true);
 svg.innerHTML=h;
 $('mI').textContent=c.short?'∞':c.I.toFixed(2)+' A';
 $('mV').textContent=c.ok&&c.n?(mode=='s'?(S.V/c.n).toFixed(2):S.V.toFixed(2))+' V':'—';
 $('mR').textContent=c.n?(+c.Req.toFixed(2))+' Ω':'—';
 $('warn').classList.toggle('show',c.short);
 S.cur=c;steps(c);}
function steps(c){const D=done[mode],T=STEPS[mode];
 for(let i=0;i<4;i++)if(!D[i]&&(i==0||D[i-1])&&T[i][2](c)){D[i]=1;break}
 const k=D.indexOf(0);
 $('steps').innerHTML=T.map((t,i)=>`<li class="${D[i]?'done':i==k?'now':''}"><span class="ck">${D[i]?'✓':i+1}</span><div>${t[0]}<div class="ob">${t[1]}</div></div></li>`).join('');
 const cc=$('concl');cc.innerHTML='<b>الاستنتاج:</b> '+CON[mode];cc.classList.toggle('show',k<0);}
function P(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function place(id,i){const a=st[mode],B=bulbs[mode];if(a[i].st=='bulb')return false;
 if(B[id]>=0)a[B[id]].st=mode=='s'?'wire':'none';B[id]=i;a[i].st='bulb';return true}
function unscrew(id){const B=bulbs[mode];const i=B[id];if(i<0)return;st[mode][i].st=mode=='s'?'empty':'none';B[id]=-1}
svg.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-b]');
 if(g){const id=+g.dataset.b,p=P(e);drag={id,x:p.x,y:p.y,sx:p.x,sy:p.y,moved:false};svg.setPointerCapture(e.pointerId);e.preventDefault();return}
 if(e.target.closest('[data-sw]')){closed=!closed;render();return}
 const s=e.target.closest('[data-s]');
 if(s){const i=+s.dataset.s;if(sel!==null){place(sel,i);sel=null;render();return}
  if(mode=='s'&&st.s[i].st=='empty'){st.s[i].st='wire';render()}}});
svg.addEventListener('pointermove',e=>{if(!drag)return;const p=P(e);drag.x=p.x;drag.y=p.y;
 if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>8){if(!drag.moved){drag.moved=true;render()}else{const g=svg.querySelector(`[data-b="${drag.id}"]`);if(g)g.setAttribute('transform',`translate(${p.x},${p.y})`)}}});
svg.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;
 if(!d.moved){if(bulbs[mode][d.id]>=0)unscrew(d.id);else sel=sel==d.id?null:d.id;render();return}
 let best=-1,bd=60;S.L[mode].sock.forEach(([x,y],i)=>{const q=Math.hypot(d.x-x,d.y-y);if(q<bd&&st[mode][i].st!='bulb'){bd=q;best=i}});
 if(best>=0)place(d.id,best);else if(d.y>410)unscrew(d.id);render()});
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;sel=null;closed=false;
 document.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x==b));
 $('t1').textContent=b.dataset.m=='s'?'في ربط التوالي تُربط المصابيح الواحد بعد الآخر في مسار واحد. ابدؤوا بسحب مصباح واحد إلى الدائرة، ثم أغلقوا المفتاح ولاحظوا التوهج وقراءة الأميتر.':'في ربط التوازي يكون لكل مصباح فرع خاص به بين نقطتين. اسحبوا المصابيح إلى الفروع واحداً بعد الآخر، ولاحظوا أن التوهج لا يتغير بينما يزداد التيار الكلي.';
 document.querySelector('[data-t="t1"]').dataset.a='sp-'+mode;render()});
$('reset').onclick=()=>{st[mode].forEach(s=>s.st=mode=='s'?'wire':'none');bulbs[mode]=[-1,-1,-1];done[mode]=[0,0,0,0];closed=false;sel=null;render()};
let last=performance.now(),oM=0,oB=0;
(function anim(t){const dt=Math.min(50,t-last);last=t;const c=S.cur;
 if(c){const sp=c.short?6:Math.min(c.I,3);oM-=dt*0.03*sp;oB-=dt*0.03*(c.I?1:0);
  svg.querySelectorAll('.flow').forEach(f=>{const k=f.dataset.k;const on=(c.ok&&k!='x')||(c.short&&k=='m');
   f.setAttribute('opacity',on?.9:0);f.setAttribute('stroke-dashoffset',(k=='b'?oB:oM).toFixed(1))})}
 requestAnimationFrame(anim)})(last);
render();
}
