{
const $=s=>document.getElementById(s),B=Book,C=Circ;
const LOOP=[[150,170],[850,170],[850,500],[150,500]];
const warn=(el,msg)=>{el.innerHTML=msg||'';el.classList.toggle('show',!!msg)};
const meterOf=(st,id)=>st.meters.find(m=>m.id===id);

/* ---------- Lab A: build the circuit ---------- */
let sawNeg=false,backPos=false;
const itA={bat:{id:'bat',type:'bat',e:3,r:0,noFlip:1,label:'بطارية'},sw:{id:'sw',type:'sw',on0:false,label:'مفتاح'},bulb:{id:'bulb',type:'bulb',R:3,label:'مصباح'},am:{id:'am',type:'am',label:'أميتر'}};
const tkA=B.tasks($('tkA'),[
 {t:'تأكّدوا أن <b>المفتاح مفتوح</b>، ثم اسحبوه إلى أحد الفراغات في الدائرة.',ok:st=>st.at('sw')&&!itA.sw.on},
 {t:'اسحبوا <b>البطارية</b> و<b>المصباح</b> إلى فراغين آخرين.',ok:st=>st.at('bat')&&st.at('bulb')},
 {t:'ضعوا <b>الأميتر</b> في الفراغ الباقي، أي <b>على التوالي</b> مع المصباح.',ok:st=>st.at('am')},
 {t:'أغلقوا المفتاح: صارت الدائرة <b>مغلقة</b>. اقرؤوا الأميتر.',ok:st=>st.I>0.01&&meterOf(st,'am')&&meterOf(st,'am').val>0},
 {t:'اضغطوا على الأميتر لعكس أقطابه وراقبوا المؤشر، ثم اضغطوا مرة أخرى لإعادته.',ok:()=>sawNeg&&backPos}]);
const labA=C.make($('labA'),{loop:LOOP,Amax:1.5,pref:3,
 slots:[{id:'s1',x:330,y:500},{id:'s2',x:670,y:500},{id:'s3',x:330,y:170},{id:'s4',x:670,y:170}].map(s=>Object.assign(s,{accept:['bat','sw','bulb','am']})),
 items:Object.values(itA),
 onChange(st,S){const m=meterOf(st,'am');if(m&&st.I>0.01){if(m.val<0)sawNeg=true;else if(sawNeg)backPos=true}
  let w='';if(m&&m.val<-0.01)w='⚠️ عكستم أقطاب الأميتر، فانحرف مؤشره بالاتجاه المعاكس. القطب الموجب للأميتر يُربط بالقطب الموجب للبطارية. اضغطوا عليه لإعادته.';
  else if(st.at('sw')&&st.at('bat')&&st.at('bulb')&&st.at('am')&&!itA.sw.on)w='الدائرة الآن <b>مفتوحة</b>: لا يسري تيار. اضغطوا على المفتاح لغلقها.';
  warn($('wA'),w);$('cA').classList.toggle('show',tkA.upd(st,S))}});
$('rA').onclick=()=>{sawNeg=backPos=false;tkA.reset();labA.reset()};

/* ---------- Lab B: more cells -> more current ---------- */
const rowsB={};let flippedSeen=false;
const swB={id:'sw',type:'sw',at:'sw',on0:false,fixedItem:1};
const cells=[1,2,3].map(k=>({id:'c'+k,type:'cell',e:1.5,r:0,label:'عمود 1.5V'}));
const tkB=B.tasks($('tkB'),[
 {t:'أغلقوا المفتاح، ثم اسحبوا <b>عموداً واحداً</b> إلى حامل الأعمدة.',ok:()=>!!rowsB[1]},
 {t:'أضيفوا <b>عموداً ثانياً</b>، وراقبوا الأميتر والمصباح.',ok:()=>!!rowsB[2]},
 {t:'أضيفوا <b>العمود الثالث</b>.',ok:()=>!!rowsB[3]},
 {t:'اضغطوا على أحد الأعمدة لقلبه: ماذا حدث للتيار؟',ok:()=>flippedSeen}]);
const drawRows=()=>{$('tblB').innerHTML='<tr><th>عدد الأعمدة</th><th>فرق الجهد</th><th>قراءة الأميتر</th><th>المصباح</th></tr>'+[1,2,3].map(n=>{const r=rowsB[n];return `<tr><td>${n}</td><td dir="ltr">${r?r.V.toFixed(1)+' V':'—'}</td><td dir="ltr" style="font-weight:800;color:var(--maroon)">${r?r.I.toFixed(2)+' A':'—'}</td><td>${r?(r.b>.7?'💡 قوي':r.b>.3?'💡 متوسط':'🔅 ضعيف'):'—'}</td></tr>`}).join('')};
const labB=C.make($('labB'),{loop:LOOP,Amax:2,pref:6.75,
 slots:[{id:'c1',x:270,y:500,accept:['cell'],empty0:1,label:'مكان عمود'},{id:'c2',x:395,y:500,accept:['cell'],empty0:1,label:'مكان عمود'},{id:'c3',x:520,y:500,accept:['cell'],empty0:1,label:'مكان عمود'},
  {id:'sw',x:730,y:500,fixed:1},{id:'bulb',x:400,y:170,fixed:1},{id:'am',x:850,y:335,fixed:1}],
 items:[swB,{id:'l',type:'bulb',R:3,at:'bulb',fixedItem:1},{id:'a',type:'am',at:'am',fixedItem:1,noFlip:1},...cells],
 bg:()=>`<rect x="196" y="452" width="398" height="96" rx="18" fill="none" stroke="#eea356" stroke-opacity=".5" stroke-width="2" stroke-dasharray="10 6"/><text x="395" y="572" text-anchor="middle" direction="rtl" font-size="15" fill="#eea356">حامل الأعمدة (على التوالي)</text>`,
 onChange(st,S){const placed=cells.filter(c=>st.at(c.id)),n=placed.length,fl=placed.some(c=>c.flip);
  if(swB.on&&n&&!fl){rowsB[n]={V:st.E,I:st.I,b:st.bulbs[0]?st.bulbs[0].b:0};drawRows()}
  if(swB.on&&fl)flippedSeen=true;
  warn($('wB'),fl?'⚠️ أحد الأعمدة مقلوب: قطبه الموجب بعكس اتجاه الأعمدة الأخرى، فيطرح فرق جهده بدلاً من أن يضيفه، لذلك قلّ التيار. اضغطوا عليه لإعادته.':(!swB.on&&n?'المفتاح مفتوح: اضغطوا عليه لغلق الدائرة.':''));
  $('cB').classList.toggle('show',tkB.upd(st,S))}});
drawRows();
$('rB').onclick=()=>{for(const k in rowsB)delete rowsB[k];flippedSeen=false;drawRows();tkB.reset();labB.reset()};

/* ---------- Lab C: the voltmeter ---------- */
const swC={id:'sw',type:'sw',at:'sw',on0:true,fixedItem:1};
const tkC=B.tasks($('tkC'),[
 {t:'ضعوا <b>الأميتر</b> في الفراغ (على التوالي) واقرؤوا التيار.',ok:st=>st.at('am')==='g'&&st.I>0.01},
 {t:'اسحبوا <b>الفولطميتر</b> إلى المكان المنقّط داخل الدائرة، فيصير <b>على التوازي</b> مع المصباح الأول. اقرؤوه.',ok:st=>st.at('vm')==='pv'&&Math.abs(meterOf(st,'vm').val)>0.1},
 {t:'انقلوا الفولطميتر إلى طرفي <b>البطارية</b>، وقارنوا القراءتين.',ok:st=>st.at('vm')==='pb'&&Math.abs(meterOf(st,'vm').val)>0.1},
 {t:'جرّبوا الخطأ: ضعوا الفولطميتر <b>في الفراغ</b> (على التوالي). ماذا حدث للمصباحين؟',ok:st=>st.at('vm')==='g'&&swC.on},
 {t:'جرّبوا الخطأ الآخر: ضعوا سلك التوصيل في الفراغ، والأميتر <b>على التوازي</b> مع المصباح أو مع البطارية.',ok:st=>st.at('wire')==='g'&&(st.at('am')==='pv'||st.at('am')==='pb')&&swC.on}]);
const labC=C.make($('labC'),{loop:LOOP,Amax:1,Vmax:9,pref:1.5,
 slots:[{id:'b1',x:330,y:170,fixed:1},{id:'g',x:640,y:170,accept:['am','vm','wire'],label:'فراغ'},{id:'b2',x:850,y:335,fixed:1},{id:'bat',x:640,y:500,fixed:1},{id:'sw',x:330,y:500,fixed:1},
  {id:'pv',kind:'p',across:'b1',off:[0,140],accept:['am','vm']},{id:'pb',kind:'p',across:'bat',off:[0,-140],accept:['am','vm']}],
 items:[{id:'l1',type:'bulb',R:6,at:'b1',fixedItem:1},{id:'l2',type:'bulb',R:6,at:'b2',fixedItem:1},{id:'bt',type:'bat',e:6,r:0.1,at:'bat',fixedItem:1,noFlip:1},swC,
  {id:'am',type:'am',label:'أميتر'},{id:'vm',type:'vm',label:'فولطميتر'},{id:'wire',type:'wire',label:'سلك توصيل'}],
 onChange(st,S){const v=meterOf(st,'vm'),a=meterOf(st,'am');
  $('vB').textContent=v&&st.at('vm')==='pv'?v.val.toFixed(2)+' V':'—';$('vS').textContent=v&&st.at('vm')==='pb'?v.val.toFixed(2)+' V':'—';
  let w='';
  if(st.short)w='⚠️ دائرة قصيرة! الأميتر مقاومته صغيرة جداً، فلما رُبط على التوازي مع البطارية مرّ فيه تيار كبير جداً قد يتلفه ويتلف البطارية. الأميتر يُربط دائماً على التوالي.';
  else if(a&&st.at('am')==='pv'&&st.I>0.01)w='⚠️ الأميتر على التوازي مع المصباح الأول: مقاومته صغيرة جداً فمرّ التيار فيه بدلاً من المصباح، فانطفأ المصباح الأول. هذا ربط خاطئ.';
  else if(v&&st.at('vm')==='g'&&swC.on)w='⚠️ الفولطميتر على التوالي: مقاومته كبيرة جداً فكاد التيار ينعدم، فلم يضئ المصباحان، وقرأ الفولطميتر تقريباً فرق جهد البطارية. الفولطميتر يُربط على التوازي.';
  else if((v&&v.val<-0.01)||(a&&a.val<-0.01))w='⚠️ أقطاب الجهاز معكوسة. اضغطوا عليه لإعادتها: القطب الموجب للجهاز جهة القطب الموجب للبطارية.';
  else if(!st.at('am')&&!st.at('vm')&&!st.at('wire'))w='';
  else if(st.open&&swC.on)w='الدائرة مفتوحة: الفراغ في أعلى الدائرة فارغ. ضعوا فيه الأميتر أو سلك التوصيل.';
  warn($('wC'),w);$('cC').classList.toggle('show',tkC.upd(st,S))}});
$('rC').onclick=()=>{tkC.reset();labC.reset()};

B.quiz($('quiz'),[
 ['الجهاز المستخدم لقياس التيار الكهربائي هو:',['الفولطميتر','الأميتر','الأوميتر','البوصلة'],1,'2012 د1'],
 ['يُربط الأميتر في الدائرة الكهربائية:',['على التوازي مع الحمل','على التوالي مع الحمل','بين قطبي البطارية مباشرة','بأي طريقة'],1,'2013 تمهيدي'],
 ['مقاومة الفولطميتر:',['صغيرة جداً','كبيرة جداً','تساوي صفراً','تساوي مقاومة المصباح'],1],
 ['عند ربط الأميتر مباشرة بين قطبي البطارية من دون حمل:',['يقرأ صفراً','تحدث دائرة قصيرة وقد يتلف','يضيء المصباح بقوة','يقيس فرق الجهد'],1],
 ['وحدة قياس فرق الجهد الكهربائي هي:',['الأمبير','الأوم','الفولط','الكولوم'],2],
 ['عندما يتساوى الجهد بين نقطتين في موصل:',['يزداد التيار','يتوقف سريان التيار','ينعكس التيار','يتضاعف التيار'],1],
 ['قبل ربط الأميتر في الدائرة يجب أن يكون المفتاح:',['مغلقاً','مفتوحاً','مقلوباً','غير مهم'],1,'2015 تمهيدي'],
 ['لقياس فرق الجهد بين طرفي مصباح، يُربط الفولطميتر:',['على التوالي معه','على التوازي معه','مع البطارية فقط','بدل المصباح'],1]],$('score'));
B.init();
}
