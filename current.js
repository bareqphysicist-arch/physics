{
const $=s=>document.getElementById(s),B=Book,C=Circ;
const LOOP=[[150,110],[850,110],[850,470],[150,470]];
const dirBtn=(btn,lab,txt)=>{btn.onclick=()=>{lab.dir=-lab.dir;btn.textContent=lab.dir<0?'عرض: التيار الاصطلاحي':'عرض: حركة الإلكترونات';
 if(txt)txt.innerHTML=lab.dir<0?'<b>حركة الإلكترونات (التيار الإلكتروني):</b> تخرج من القطب السالب للبطارية وتدخل قطبها الموجب، بعكس اتجاه المجال الكهربائي لأن شحنتها سالبة.':'<b>التيار الاصطلاحي:</b> نعدّه كأنه حركة شحنات موجبة تخرج من القطب الموجب للبطارية وتدخل قطبها السالب، باتجاه المجال الكهربائي.';
 lab.render();if(btn.onDir)btn.onDir()};btn.textContent='عرض: التيار الاصطلاحي'};

/* ---------- Lab A: conductors & insulators ---------- */
const MATS=['copper','wood','iron','glass','alu','rubber','graphite','plastic'];
let tested={};
const tkA=B.tasks($('tkA'),[
 {t:'اضغطوا على <b>المفتاح</b> في الدائرة لإغلاقه.',ok:(st,S)=>S.cfg.items[1].on},
 {t:'اسحبوا قطعة <b>النحاس</b> من صندوق الأدوات إلى مكان المادة. ماذا يحدث للمصباح؟',ok:()=>'copper' in tested},
 {t:'جرّبوا مادة عازلة مثل <b>الخشب</b> أو <b>المطاط</b>.',ok:()=>MATS.some(m=>m in tested&&C.MAT[m].R===Infinity)},
 {t:'جرّبوا <b>قلم الرصاص</b>: لماذا كان توهج المصباح ضعيفاً؟',ok:()=>'graphite' in tested},
 {t:'أكملوا اختبار المواد الثمانية كلها.',ok:()=>Object.keys(tested).length>=8}]);
const cfgA={loop:LOOP,Amax:1.5,pref:3,
 slots:[{id:'bat',x:330,y:470,fixed:1},{id:'sw',x:670,y:470,fixed:1},{id:'bulb',x:330,y:110,fixed:1},{id:'am',x:150,y:290,fixed:1},{id:'smp',x:640,y:110,accept:['mat'],label:'ضعوا المادة هنا',len:62}],
 items:[{id:'b',type:'bat',e:3,r:0,at:'bat',fixedItem:1,noFlip:1},{id:'s',type:'sw',at:'sw',on0:false,fixedItem:1},{id:'l',type:'bulb',R:3,at:'bulb',fixedItem:1},{id:'a',type:'am',at:'am',fixedItem:1,noFlip:1},
  ...MATS.map(m=>({id:m,type:'mat',m,label:C.MAT[m].n}))],
 onChange(st,S){const it=st.item('smp');if(it&&S.cfg.items[1].on)tested[it.m]=st.bulbs[0]?st.bulbs[0].b:0;
  $('tblA').innerHTML='<tr><th>المادة</th><th>المصباح</th><th>النوع</th></tr>'+Object.keys(tested).map(m=>{const b=tested[m];return `<tr><td>${C.MAT[m].n}</td><td>${b>.5?'💡 يضيء':b>.02?'🔅 ضعيف':'⚫ لا يضيء'}</td><td style="font-weight:700;color:${b>.02?'var(--green)':'var(--red)'}">${b>.02?'موصل':'عازل'}</td></tr>`}).join('');
  $('cA').classList.toggle('show',tkA.upd(st,S))}};
const labA=C.make($('labA'),cfgA);
$('rA').onclick=()=>{tested={};tkA.reset();labA.reset()};

/* ---------- Lab B: I = q/t ---------- */
let run=false,q=0,t=0,rows=[];
const bats=[{id:'b1',type:'bat',e:1.5,r:0,noFlip:1,label:'بطارية 1.5V'},{id:'b2',type:'bat',e:3,r:0,noFlip:1,label:'بطارية 3V'},{id:'b3',type:'bat',e:4.5,r:0,noFlip:1,label:'بطارية 4.5V'}];
const tkB=B.tasks($('tkB'),[
 {t:'اسحبوا إحدى البطاريات إلى مكانها في الدائرة.',ok:st=>!!st.item('src')},
 {t:'أغلقوا المفتاح وراقبوا قراءة الأميتر وحركة الشحنات.',ok:st=>st.I>0.01},
 {t:'اضغطوا «ابدؤوا القياس»، انتظروا بضع ثوانٍ، ثم أوقفوا القياس.',ok:()=>rows.length>0},
 {t:'بدّلوا البطارية بأخرى وكرّروا القياس.',ok:()=>new Set(rows.map(r=>r.b)).size>=2},
 {t:'كرّروا بالبطارية الثالثة، ثم قارنوا عمود <span dir="ltr">I = q/t</span> بقراءة الأميتر.',ok:()=>new Set(rows.map(r=>r.b)).size>=3}]);
const cfgB={loop:LOOP,Amax:3,pref:4.5,
 slots:[{id:'src',x:330,y:470,accept:['bat'],label:'مكان البطارية'},{id:'sw',x:670,y:470,fixed:1},{id:'bulb',x:330,y:110,fixed:1},{id:'am',x:150,y:290,fixed:1}],
 items:[{id:'s',type:'sw',at:'sw',on0:false,fixedItem:1},{id:'l',type:'bulb',R:2,at:'bulb',fixedItem:1},{id:'a',type:'am',at:'am',fixedItem:1,noFlip:1},...bats],
 fg:st=>`<g transform="translate(850,290)"><ellipse rx="12" ry="30" fill="rgba(255,211,107,.15)" stroke="#ffd36b" stroke-width="2.5" stroke-dasharray="5 4"/><text x="-22" y="-36" text-anchor="end" font-size="14" fill="#ffd36b" font-weight="700">مقطع السلك</text><text x="-22" y="-16" text-anchor="end" font-size="13" fill="#ffd36b" direction="rtl">${run?'نعدّ الشحنة المارة…':''}</text></g>`,
 onChange(st,S){$('mi').textContent=st.I.toFixed(2)+' A';$('cB').classList.toggle('show',tkB.upd(st,S))}};
const labB=C.make($('labB'),cfgB);
const shB=()=>{$('mq').textContent=q.toFixed(2)+' C';$('mt').textContent=t.toFixed(1)+' s'};
setInterval(()=>{if(!run)return;t+=0.1;q+=Math.abs(labB.st.I)*0.1;shB()},100);
$('go').onclick=()=>{const it=labB.st.item('src');
 if(!run){if(!it||labB.st.I<0.01){$('go').textContent='⚠️ أكملوا الدائرة أولاً';setTimeout(()=>$('go').textContent='▶ ابدؤوا القياس',1600);return}
  run=true;q=0;t=0;shB();$('go').textContent='■ أوقفوا القياس';labB.render();return}
 run=false;$('go').textContent='▶ ابدؤوا القياس';if(t<0.5){labB.render();return}
 rows.push({b:it?it.label:'—',q,t,I:q/t,am:labB.st.I});
 $('tblB').innerHTML='<tr><th>البطارية</th><th dir="ltr">q (C)</th><th dir="ltr">t (s)</th><th dir="ltr">I = q/t</th><th>الأميتر</th></tr>'+rows.map(r=>`<tr><td>${r.b.replace('بطارية ','')}</td><td dir="ltr">${r.q.toFixed(2)}</td><td dir="ltr">${r.t.toFixed(1)}</td><td dir="ltr" style="font-weight:800;color:var(--maroon)">${r.I.toFixed(2)} A</td><td dir="ltr">${r.am.toFixed(2)} A</td></tr>`).join('');labB.render()};
dirBtn($('dirB'),labB);
$('rB').onclick=()=>{run=false;q=0;t=0;rows=[];shB();$('tblB').innerHTML=$('tblB').rows[0].outerHTML;$('go').textContent='▶ ابدؤوا القياس';tkB.reset();labB.reset()};

/* ---------- Lab C: DC vs AC ---------- */
let hist=[],nBat=0,nGen=0,toggled=false,t0=performance.now(),active=false;
const gen={id:'g',type:'gen',src:true,r:0,noFlip:1,label:'مولد متناوب',
 draw:(a,len)=>`<line x1="${-len}" y1="0" x2="${len}" y2="0" stroke="#9fb3c4" stroke-width="6"/><circle r="32" fill="url(#face)" stroke="#8e5bd6" stroke-width="5"/><path d="M-18,0 C-12,-16 -6,-16 0,0 S12,16 18,0" fill="none" stroke="#8e5bd6" stroke-width="4"/><text y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#8e5bd6">AC</text>`};
Object.defineProperty(gen,'e',{get:()=>3*Math.sin((performance.now()-t0)/1000*Math.PI)});
const tkC=B.tasks($('tkC'),[
 {t:'اسحبوا <b>البطارية</b> إلى مكان المصدر، ثم أغلقوا المفتاح.',ok:st=>st.item('src')&&st.item('src').type==='bat'&&st.I>0.01},
 {t:'راقبوا الرسم البياني: كيف يبدو تيار البطارية؟',ok:()=>nBat>30},
 {t:'استبدلوا البطارية بـ<b>مولد التيار المتناوب</b>.',ok:st=>st.item('src')&&st.item('src').type==='gen'&&cfgC.items[0].on},
 {t:'راقبوا مؤشر الأميتر وتوهج المصباح والرسم البياني.',ok:()=>nGen>50},
 {t:'اضغطوا زر «عرض» للتبديل بين حركة الإلكترونات والتيار الاصطلاحي.',ok:()=>toggled}]);
const GX=600,GW=370,GY=290,GH=170;
const cfgC={loop:[[90,110],[540,110],[540,470],[90,470]],Amax:1.5,pref:3,trayX:[30,570],
 slots:[{id:'src',x:240,y:470,accept:['bat','gen'],label:'مكان المصدر'},{id:'sw',x:420,y:470,fixed:1},{id:'bulb',x:315,y:110,fixed:1},{id:'am',x:540,y:290,fixed:1}],
 items:[{id:'sw2',type:'sw',at:'sw',on0:false,fixedItem:1},{id:'l',type:'bulb',R:3,at:'bulb',fixedItem:1},{id:'a',type:'am',at:'am',fixedItem:1,noFlip:1,cz:1},{id:'bt',type:'bat',e:3,r:0,noFlip:1,label:'بطارية 3V'},gen],
 bg:()=>`<rect x="${GX-20}" y="50" width="${GW+40}" height="490" rx="16" fill="#ffffff" fill-opacity=".05"/><text x="${GX+GW/2}" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#e8edf2">رسم التيار مع الزمن</text>
  <line x1="${GX}" y1="${GY-GH}" x2="${GX}" y2="${GY+GH}" stroke="#cfe0ec" stroke-width="2"/><line x1="${GX}" y1="${GY}" x2="${GX+GW}" y2="${GY}" stroke="#cfe0ec" stroke-width="2"/>
  <text x="${GX+8}" y="${GY-GH+4}" font-size="15" fill="#cfe0ec" font-weight="700">I</text><text x="${GX+GW-4}" y="${GY+20}" text-anchor="end" font-size="15" fill="#cfe0ec" font-weight="700">t</text>
  <text x="${GX-6}" y="${GY-GH*.67+5}" text-anchor="end" font-size="12" fill="#9fb3c4">+1A</text><text x="${GX-6}" y="${GY+GH*.67+5}" text-anchor="end" font-size="12" fill="#9fb3c4">−1A</text>
  <line x1="${GX}" y1="${GY-GH*.67}" x2="${GX+GW}" y2="${GY-GH*.67}" stroke="#ffffff" stroke-opacity=".12" stroke-dasharray="4 6"/><line x1="${GX}" y1="${GY+GH*.67}" x2="${GX+GW}" y2="${GY+GH*.67}" stroke="#ffffff" stroke-opacity=".12" stroke-dasharray="4 6"/>
  ${hist.length>1?`<polyline points="${hist.map((v,i)=>`${(GX+i*GW/119).toFixed(1)},${(GY-v*GH*.67).toFixed(1)}`).join(' ')}" fill="none" stroke="#ffb347" stroke-width="3.5" stroke-linejoin="round"/>`:''}`,
 onChange(st,S){$('cC').classList.toggle('show',tkC.upd(st,S))}};
const labC=C.make($('labC'),cfgC);
document.addEventListener('spread',e=>{active=document.querySelector('#labC').closest('.spread').classList.contains('on')});
setInterval(()=>{if(!active||labC.drag)return;const st=labC.st,src=st.item('src');hist.push(st.I);if(hist.length>120)hist.shift();
 if(src&&cfgC.items[0].on){if(src.type==='bat')nBat++;else nGen++}labC.render()},80);
dirBtn($('dirC'),labC,$('dirTxt'));$('dirC').onDir=()=>{toggled=true;labC.render()};
$('rC').onclick=()=>{hist=[];nBat=nGen=0;toggled=false;tkC.reset();labC.reset()};

/* ---------- examples, practice, quiz ---------- */
B.examples($('exs'),[
 {tag:'وزاري 2012 د2',q:'شحنة مقدارها (1.2C) تعبر مقطع موصل كل (30s)، احسبوا التيار المنساب.',s:['§نطبّق قانون التيار:','I = q / t','I = 1.2 / 30','I = #0.04 A']},
 {tag:'وزاري 2012 د1',q:'شحنة مقدارها (9µC) تعبر مقطع موصل خلال (3µs)، احسبوا التيار.',s:['§نحوّل المايكرو: µ = 10⁻⁶','q = 9×10⁻⁶ C ، t = 3×10⁻⁶ s','I = q / t = 9×10⁻⁶ / 3×10⁻⁶','I = #3 A']},
 {tag:'وزاري 2013 د2',q:'تيار مقداره (0.5A) ينساب في سلك لمدة (3s)، احسبوا الشحنة المارة.',s:['§المطلوب الشحنة: q = I × t','q = 0.5 × 3','q = #1.5 C']},
 {tag:'وزاري 2015 د1',q:'تيار مقداره (0.6A) ينساب في موصل لمدة (120) ثانية، احسبوا الشحنة المارة.',s:['q = I × t','q = 0.6 × 120','q = #72 C']},
 {tag:'مثال',q:'تيار مقداره (0.4A) ينساب في مصباح لمدة (4) دقائق، احسبوا الشحنة المارة.',s:['§نحوّل الدقائق إلى ثوانٍ:','t = 4 × 60 = 240 s','q = I × t = 0.4 × 240','q = #96 C']}]);
B.practice($('prac'),()=>{const k=B.pick(['I','q','t','min']);
 if(k==='I'){const I=B.pick([0.02,0.04,0.05,0.1,0.2,0.5,2,3]),t=B.pick([2,4,5,10,20,30]),q=+(I*t).toFixed(3);return{q:`شحنة مقدارها (${q}C) تعبر مقطع موصل خلال (${t}s)، احسبوا التيار.`,ans:I,unit:'A',sol:`I = q / t = ${q} / ${t} = ${B.fmt(I)} A`}}
 if(k==='q'){const I=B.pick([0.2,0.4,0.5,0.6,1.5,2]),t=B.pick([3,4,5,10,20,60]);return{q:`تيار مقداره (${I}A) ينساب في سلك لمدة (${t}s)، احسبوا الشحنة المارة.`,ans:I*t,unit:'C',sol:`q = I × t = ${I} × ${t} = ${B.fmt(I*t)} C`}}
 if(k==='t'){const I=B.pick([0.5,2,4,5]),t=B.pick([2,4,6,10]),q=I*t;return{q:`شحنة مقدارها (${q}C) عبرت سلكاً يمر فيه تيار (${I}A)، احسبوا الزمن.`,ans:t,unit:'s',sol:`t = q / I = ${q} / ${I} = ${t} s`}}
 const I=B.pick([0.1,0.2,0.5]),m=B.pick([2,3,5]);return{q:`تيار مقداره (${I}A) ينساب في مصباح لمدة (${m}) دقائق، احسبوا الشحنة المارة.`,ans:I*m*60,unit:'C',sol:`t = ${m} × 60 = ${m*60} s ، q = ${I} × ${m*60} = ${B.fmt(I*m*60)} C`}});
B.quiz($('quiz'),[
 ['وحدة قياس التيار الكهربائي (الأمبير) تساوي:',['كولوم / ثانية','ثانية / كولوم','كولوم','فولط'],0],
 ['الشحنات الساكنة:',['تنجز شغلاً كبيراً','لا تنجز شغلاً','تضيء المصباح','تولّد تياراً متناوباً'],1,'2014 د3'],
 ['أي المواد الآتية موصلة؟',['الخشب','المطاط','النحاس','الزجاج'],2],
 ['مصدر التيار في المحاليل الإلكتروليتية هو:',['الإلكترونات الحرة فقط','الأيونات الموجبة والسالبة','البروتونات','النيوترونات'],1],
 ['يُطلق على التيار اسم التيار الاصطلاحي عندما يكون اتجاهه:',['من القطب السالب إلى الموجب خارج المصدر','من القطب الموجب إلى السالب خارج المصدر','بعكس اتجاه المجال الكهربائي','عمودياً على المجال'],1],
 ['تيار مقداره (2A) يعني أن:',['2 كولوم تعبر مقطع السلك كل ثانية','2 إلكترون تعبر كل ثانية','2 فولط بين طرفي السلك','الشحنة تعبر خلال ثانيتين'],0],
 ['التيار الخارج من البطارية:',['متناوب يتغير اتجاهه','مستمر ثابت المقدار والاتجاه','يتغير مقداره دورياً','رسمه موجة'],1]],$('score'));
B.init();
}
