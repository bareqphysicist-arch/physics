/* l3exp.js — chapter-3 experiments, teacher dialogue, UI glue */
(function(){
const W=W3,$=s=>document.getElementById(s);
const LOADS=['bulb','res','fan','kettle','nich','nich2'];
const f2=v=>(Math.abs(v)<10?v.toFixed(2):v.toFixed(1));
const EX=[
{n:'١',ic:'🔋',t:'الدائرة الكهربائية',sub:'بطارية سيارة · مصباح · مروحة · قهوة ☕',
 board:['مصدر + مفتاح + حمل + أسلاك','دائرة مغلقة ⟵ يسري التيار ⚡'],
 devs:[{id:'B',type:'bat',E:12,r:.03,Ish:12,x:-.78,z:.06},{id:'S',type:'sw',on:false,x:-.38,z:.3},{id:'L',type:'bulb',R:6,x:.02,z:-.24,lbl:'مصباح'},{id:'F',type:'fan',R:8,x:.42,z:-.28},{id:'K',type:'kettle',R:4,x:.8,z:.05}],
 intro:'هلا بيكم بالمختبر 👋 هاي بطارية سيارة 12 فولت! اربطوا دائرة: البطارية ← المفتاح ← حمل ← وارجعوا للبطارية. الحمل انتم اختاروه: مصباح، مروحة، لو كتلي القهوة ☕',
 goals:[['bulb','💡 مصباح'],['fan','🌀 مروحة'],['coffee','☕ قهوة']],
 check(c){const on=id=>Math.abs(c.I(id))>.3;
  if(c.dev.K.T>=99.5&&!c.done.coffee){c.done.coffee=1;c.dev.K.cup.visible=true;return['coffee','تفضّل قهوتك ☕ أطيب قهوة بمختبرات العراق! الطاقة الكهربائية صارت حرارية وغلّت الماي 🌡 بس لا تشربها يم الأسلاك 😂','wow']}
  if(on('K')&&!c.done.kettle){c.done.kettle=1;return['kettle','☕ شغّلت الكتلي… خل نسوي قهوة للأستاذ! الطاقة الكهربائية ← حرارية. انتظر شوية يغلي 🌡','happy']}
  if(on('F')&&!c.done.fan){c.done.fan=1;return['fan','🌀 المروحة دارت! الطاقة الكهربائية ← طاقة حركية. بس دير بالك لا تطيّر أوراق الامتحان 😂','wow']}
  if(on('L')&&!c.done.bulb){c.done.bulb=1;return['bulb','💡 اشتغل! هسه الدائرة مغلقة: مصدر (البطارية) + حمل (المصباح) + مفتاح + أسلاك توصيل. جرّبوا تفتحون المفتاح 👌','happy']}
  if(!c.sw('S')&&c.was&&!c.anyLoad)return['open','فتحت المفتاح = دائرة مفتوحة ✋ التيار وگف وكلشي طفى. سدّه رجّعه يشتغل.','happy'];
  return null},
 frame(c,dt){const K=c.dev.K;K.heat(Math.abs(c.V('K')*c.I('K')),dt);K.setT();if(K.T>=99.5&&!c.done.coffee)c.recheck()}},
{n:'٢',ic:'📟',t:'الأميتر وتغيّر التيار',sub:'وزاري 2016 د2 · عمود، عمودين، ثلاثة',
 board:['الأميتر يُربط على التوالي','موجب الأميتر ← موجب البطارية'],
 devs:[{id:'C1',type:'cell',E:1.5,r:.08,Ish:6,x:-.78,z:-.28},{id:'C2',type:'cell',E:1.5,r:.08,Ish:6,x:-.78,z:-.06},{id:'C3',type:'cell',E:1.5,r:.08,Ish:6,x:-.78,z:.16},
  {id:'S',type:'sw',on:false,x:-.38,z:.32},{id:'L',type:'bulb',R:3,x:.15,z:-.26},{id:'A',type:'am',max:2,x:.55,z:.18}],
 intro:'هاي ثلاث أعمدة، كل واحد 1.5 فولت 🔋. اربطوا عمود واحد ويا المفتاح والمصباح والأميتر على التوالي، وبعدين زيدوا عمود ثاني وثالث (موجب ويا سالب) وشوفوا شيصير بالأميتر 👀',
 goals:[['n1','عمود واحد'],['n2','عمودين'],['n3','ثلاث أعمدة']],rec:true,
 check(c){const n=['C1','C2','C3'].filter(id=>Math.abs(c.I(id))>.05).length,ia=Math.abs(c.I('A')),il=Math.abs(c.I('L'));
  if(il>.05&&ia<.01)return['noAm','المصباح شغّال بس وين الأميتر؟ 🤔 حطّه بالطابور ويا المصباح (توالي) حتى يقيس التيار.','happy'];
  if(n&&ia>.05&&Math.abs(ia-il)/ia<.05){c.rec('n'+n,`${n} ${n>1?'أعمدة':'عمود'}`,f2(ia)+' A');
   const msg={1:`عمود واحد: الأميتر يقرأ ${f2(ia)} A 👌 هسه ضيفوا عمود ثاني على التوالي (الموجب ويا السالب).`,2:`لاحظتوا؟ عمودين ← ${f2(ia)} A، التيار زاد والمصباح صار أقوى 💡 ضيفوا الثالث!`,3:`ثلاث أعمدة ← ${f2(ia)} A 💡💡💡 إذن قراءة الأميتر تتغير بتغيّر مقدار التيار المنساب ✔ عاشت إيدكم!`}[n];
   if(!c.done['n'+n]){c.done['n'+n]=1;return['n'+n,msg,n===3?'wow':'happy']}}
  return null}},
{n:'٣',ic:'📏',t:'قياس فرق الجهد بالفولطميتر',sub:'الفولطميتر يُربط على التوازي',
 board:['الفولطميتر يُربط على التوازي','مقاومته كبيرة جداً'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.8,z:.06},{id:'S',type:'sw',on:false,x:-.42,z:.32},{id:'L1',type:'bulb',R:6,x:-.12,z:-.26,lbl:'مصباح 1'},{id:'L2',type:'bulb',R:6,x:.3,z:-.26,lbl:'مصباح 2'},{id:'V',type:'vm',max:10,x:.62,z:.18},{id:'A',type:'am',max:2,x:.18,z:.26}],
 intro:'هسه نقيس فرق الجهد ⚡ سووا دائرة: البطارية والمفتاح والمصباحين على التوالي. بعدين اربطوا الفولطميتر على طرفي مصباح (توازي) وبعدين على طرفي البطارية.',
 goals:[['vl','على مصباح'],['vb','على البطارية']],rec:true,
 check(c){const v=Math.abs(c.V('V'));
  for(const id of['L1','L2'])if(c.across('V',id)&&Math.abs(c.I(id))>.05){c.rec('v'+id,'على '+(id==='L1'?'المصباح 1':'المصباح 2'),f2(v)+' V');if(!c.done.vl){c.done.vl=1;return['vl',`👏 الفولطميتر على طرفي المصباح يقرأ ${f2(v)} V. هسه انقلوه على طرفي البطارية وقارنوا.`,'happy']}}
  if(c.across('V','B')&&v>.5){c.rec('vb','على البطارية',f2(v)+' V');if(!c.done.vb){c.done.vb=1;return['vb',`البطارية ${f2(v)} V 🔋 لاحظتوا؟ جهد البطارية ≈ مجموع الجهد على المصباحين بالتوالي. والفولطميتر دائماً توازي ✔`,'wow']}}
  return null}},
{n:'٤',ic:'🕵️',t:'المقاومات المجهولة',sub:'أميتر + فولطميتر ← R = V ÷ I',
 board:['R = V ÷ I','الأميتر توالي · الفولطميتر توازي'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.82,z:.1},{id:'S',type:'sw',on:false,x:-.48,z:.33},{id:'A',type:'am',max:2,x:-.05,z:.28},{id:'V',type:'vm',max:10,x:.45,z:.28},
  {id:'R1',type:'res',R:4,lbl:'R₁ = ؟',x:-.32,z:-.26},{id:'R2',type:'res',R:10,lbl:'R₂ = ؟',x:.1,z:-.3},{id:'R3',type:'res',R:20,lbl:'R₃ = ؟',x:.52,z:-.26}],
 intro:'على الميز ثلاث مقاومات مجهولة 🕵️ R₁ و R₂ و R₃. انتم المحققين: الأميتر توالي ويا المقاومة، والفولطميتر توازي على طرفيها، وأنا أحسبلكم R = V ÷ I.',
 goals:[['R1','R₁'],['R2','R₂'],['R3','R₃']],rec:true,
 check(c){for(const id of['R1','R2','R3']){const ir=Math.abs(c.I(id)),ia=Math.abs(c.I('A'));
   if(ir>.02&&ia>.02&&Math.abs(ia-ir)/ia<.03&&c.across('V',id)){const R=Math.abs(c.V('V'))/ia;c.rec(id,id.replace('R','R')+' = V ÷ I',`${f2(Math.abs(c.V('V')))} ÷ ${f2(ia)} = ${R.toFixed(1)} Ω`);
    if(!c.done[id]){c.done[id]=1;const all=['R1','R2','R3'].every(k=>c.done[k]);return[id,all?`🕵️ كشفتوا الثلاث! ${id} = ${R.toFixed(1)} Ω. أحسن محققين بالعراق… بس شيرلوك هولمز ما يعرف قانون أوم مثلكم 😎`:`صح! ${id} = ${f2(Math.abs(c.V('V')))} ÷ ${f2(ia)} = ${R.toFixed(1)} Ω ✔ كمّلوا الباقي.`,all?'wow':'happy']}}}
  return null}},
{n:'٥',ic:'📐',t:'المقاومة وطول السلك',sub:'اسحبوا الملقط على سلك النيكروم',
 board:['المقاومة ∝ طول الموصل','(بثبوت المادة والمقطع والحرارة)'],
 devs:[{id:'B',type:'bat',E:3,r:.05,Ish:8,x:-.88,z:.18},{id:'S',type:'sw',on:false,x:-.55,z:.34},{id:'A',type:'am',max:3,x:-.05,z:.32},{id:'V',type:'vm',max:5,x:.42,z:.32},{id:'N',type:'nich',k:.1,L:100,x:.08,z:-.22}],
 intro:'هذا سلك نيكروم على مسطرة 📏 والملقط الأحمر تكدرون تسحبونه. اربطوا البطارية والمفتاح والأميتر ويا السلك (من بدايته للملقط)، والفولطميتر على طرفيه، وغيّروا الطول.',
 goals:[['l1','طول 1'],['l2','طول 2'],['l3','طول 3']],rec:true,
 check(c){const ia=Math.abs(c.I('A')),iN=Math.abs(c.I('N'));
  if(iN>.02&&ia>.02&&Math.abs(ia-iN)/ia<.03&&c.across('V','N')){const L=c.dev.N.L,R=Math.abs(c.V('V'))/ia;c.rec('L'+L,`L = ${L} cm`,`R = ${R.toFixed(2)} Ω`);c.lens.add(L);const k=c.lens.size;
   if(k>=1&&!c.done.l1){c.done.l1=1;return['l1',`L = ${L} cm ← R = ${R.toFixed(1)} Ω. هسه اسحبوا الملقط وغيّروا الطول 📏`,'happy']}
   if(k>=2&&!c.done.l2){c.done.l2=1;return['l2','شفتوا؟ تغيّر الطول تغيّرت المقاومة. جربوا طول ثالث 👀','happy']}
   if(k>=3&&!c.done.l3){c.done.l3=1;return['l3','✔ كل ما يطول السلك تزيد مقاومته: المقاومة تتناسب طردياً مع طول الموصل. مثل طابور الحانوت، كل ما يطول تتأخر أكثر 😂','wow']}}
  return null}},
{n:'٦',ic:'🧵',t:'المقاومة ومساحة المقطع',sub:'سلك رفيع وسلك سميك بنفس الطول',
 board:['المقاومة ∝ 1 ÷ مساحة المقطع','السميك مقاومته أقل'],
 devs:[{id:'B',type:'bat',E:3,r:.05,Ish:8,x:-.88,z:.18},{id:'S',type:'sw',on:false,x:-.55,z:.34},{id:'A',type:'am',max:3,x:-.05,z:.32},{id:'V',type:'vm',max:5,x:.42,z:.32},{id:'N',type:'nich2',k1:.1,k2:.025,L:100,x:.08,z:-.24}],
 intro:'سلكين نيكروم بنفس الطول: واحد رفيع وواحد سميك 🧵 قيسوا مقاومة كل واحد بالأميتر والفولطميتر وقارنوا.',
 goals:[['w1','الرفيع'],['w2','السميك']],rec:true,
 check(c){const ia=Math.abs(c.I('A'));for(const s of['1','2']){const iw=Math.abs(c.I('N'+s));
   const acr=(c.same('V.a','N.a'+s)&&c.same('V.b','N.b'+s))||(c.same('V.a','N.b'+s)&&c.same('V.b','N.a'+s));
   if(iw>.02&&ia>.02&&Math.abs(ia-iw)/ia<.03&&acr){const R=Math.abs(c.V('V'))/ia;c.rec('w'+s,s==='1'?'السلك الرفيع':'السلك السميك',`R = ${R.toFixed(2)} Ω`);
    if(!c.done['w'+s]){c.done['w'+s]=1;const both=c.done.w1&&c.done.w2;return['w'+s,both?'✔ السميك مقاومته أقل من الرفيع: المقاومة تتناسب عكسياً مع مساحة المقطع العرضي. مثل الشارع العريض، السيارات تمشي أسهل 🚗🚗':`${s==='1'?'الرفيع':'السميك'}: R = ${R.toFixed(2)} Ω. هسه قيسوا الثاني وقارنوا.`,both?'wow':'happy']}}}
  return null}},
{n:'٧',ic:'💡',t:'ربط المصابيح توالي وتوازي',sub:'والأستاذ يكلكم ميزات كل ربط',
 board:['توالي: التيار نفسه · الجهد يتوزع','توازي: الجهد نفسه · التيار يتوزع'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.82,z:.1},{id:'S',type:'sw',on:false,x:-.48,z:.33},{id:'L1',type:'bulb',R:6,x:-.22,z:-.28,lbl:'1'},{id:'L2',type:'bulb',R:6,x:.16,z:-.28,lbl:'2'},{id:'L3',type:'bulb',R:6,x:.54,z:-.28,lbl:'3'},{id:'A',type:'am',max:3,x:.42,z:.26}],
 intro:'ثلاث مصابيح 💡💡💡 اربطوها مرة توالي (ورا بعض) ومرة توازي (كل واحد بفرع) ويا البطارية والمفتاح، وأني أكلكم ميزات كل ربط. تكدرون تفكون مصباح بالضغط عليه.',
 goals:[['ser','توالي'],['par','توازي'],['cut','فك مصباح']],
 check(c){const ids=['L1','L2','L3'],lit=ids.filter(id=>Math.abs(c.I(id))>.05),out=ids.filter(id=>c.dev[id].on===false);
  if(lit.length>=2){const I=lit.map(id=>Math.abs(c.I(id))),V=lit.map(id=>Math.abs(c.V(id))),Vb=Math.abs(c.V('B'));
   const ser=Math.max(...I)-Math.min(...I)<.02*Math.max(...I)&&V.every(v=>v<Vb*.9),par=V.every(v=>Math.abs(v-Vb)<.08*Vb);
   if(par){if(out.length&&!c.done.cut2){c.done.cut2=1;c.done.cut=1;return['cutp','فكّيت مصباح والباقي بعدهم شغالين ✔ هذي أحلى ميزة للتوازي… لهذا بيوتنا كلها توازي، تطفي الثلاجة والتلفزيون يبقى شغال 📺','wow']}
    if(!c.done.par){c.done.par=1;return['par',`ربط توازي 🔀 ميزاته:\n• الجهد نفسه على كل مصباح (${f2(V[0])} V)\n• التيار الكلي يتوزع على الفروع\n• المقاومة المكافئة تصغر\n• إذا عطل واحد البقية تبقى شغالة 👌 جربوا فكّوا مصباح.`,'happy']}}
   else if(ser&&!c.done.ser){c.done.ser=1;return['ser',`ربط توالي 🔗 ميزاته:\n• التيار نفسه بكل المصابيح (${f2(I[0])} A)\n• الجهد الكلي يتوزع عليها\n• المقاومة المكافئة تكبر\n• إذا عطل واحد كلهم ينطفون… مثل زينة العيد القديمة 😂 جربوا فكّوا واحد.`,'happy']}}
  if(out.length&&c.done.ser&&!c.done.cut1&&lit.length===0&&c.sw('S')&&c.wires>2){c.done.cut1=1;c.done.cut=1;return['cuts','شفتوا؟ فكّيت مصباح وانطفوا كلهم 😅 لأن بالتوالي التيار إله طريق واحد بس.','wow']}
  return null}},
{n:'٨',ic:'🔥',t:'الدائرة القصيرة',sub:'سلك غليظ بين طرفي مصباح… أو البطارية 😱',
 board:['التيار يسلك الطريق الأسهل','الدائرة القصيرة خطر 🔥'],thick:true,
 devs:[{id:'B',type:'bat',E:6,r:.1,Ish:6,x:-.8,z:.08},{id:'S',type:'sw',on:false,x:-.42,z:.33},{id:'L1',type:'bulb',R:6,x:.02,z:-.26,lbl:'1'},{id:'L2',type:'bulb',R:6,x:.45,z:-.26,lbl:'2'}],
 intro:'سووا دائرة بيها مصباحين توالي ويا البطارية والمفتاح. بعدين بالسلك النحاسي الغليظ اربطوا بين طرفي مصباح واحد… وشوفوا شيصير 😏 (بالمختبر الافتراضي بس!)',
 goals:[['ser','مصباحين توالي'],['bs','سلك على مصباح'],['short','دائرة قصيرة']],
 check(c){const a=Math.abs(c.I('L1'))>.05,b=Math.abs(c.I('L2'))>.05;
  if(a&&b&&!c.done.ser){c.done.ser=1;return['ser','زين 👍 المصباحين متساويين بالتوهج لأن التيار نفسه يمر بيهم. هسه السلك الغليظ بين طرفي مصباح واحد…','happy']}
  const sh=id=>c.same(id+'.a',id+'.b');
  if(c.done.ser&&(a!==b)&&(sh('L1')||sh('L2'))&&!c.done.bs){c.done.bs=1;return['bs','انطفى المصباح! 😲 لأن التيار مشى بالسلك الغليظ (مقاومته تقريباً صفر). التيار يحب الطريق السهل مثل الطلاب يحبون الفرصة 😂 والمصباح الثاني صار أقوى لأن المقاومة الكلية قلّت.','wow']}
  return null}},
{n:'٩',ic:'🔋',t:'ربط الخلايا الكهربائية',sub:'توالي ← فولطية أكبر · توازي ← مدة أطول',
 board:['توالي: الفولطية = مجموع الفولطيات','توازي: الفولطية نفسها · مدة أطول ⏳'],
 devs:[{id:'C1',type:'cell',E:1.5,r:.08,Ish:6,x:-.72,z:-.3},{id:'C2',type:'cell',E:1.5,r:.08,Ish:6,x:-.72,z:-.08},{id:'C3',type:'cell',E:1.5,r:.08,Ish:6,x:-.72,z:.14},{id:'S',type:'sw',on:false,x:-.32,z:.33},{id:'L',type:'bulb',R:3,x:.2,z:-.26},{id:'V',type:'vm',max:5,x:.58,z:.2}],
 intro:'ثلاث خلايا (أعمدة) كل وحدة 1.5 فولت 🔋 اربطوها مرة توالي (الموجب ويا السالب) ومرة توازي (الموجب ويا الموجب والسالب ويا السالب) ويا المصباح، والفولطميتر يكلكم الفولطية.',
 goals:[['s','توالي'],['p','توازي']],rec:true,
 check(c){const act=['C1','C2','C3'].filter(id=>Math.abs(c.I(id))>.03);if(act.length<2||Math.abs(c.I('L'))<.05)return null;
  const par=act.every(id=>c.same(id+'.a',act[0]+'.a')&&c.same(id+'.b',act[0]+'.b')),Ic=act.map(id=>Math.abs(c.I(id)));
  const ser=!par&&Math.max(...Ic)-Math.min(...Ic)<.03*Math.max(...Ic),vl=Math.abs(c.V('L'));
  if(ser){c.rec('s'+act.length,`${act.length} خلايا توالي`,f2(vl)+' V');if(!c.done.s){c.done.s=1;return['s',`ربط توالي 🔋🔋: الفولطية الكلية = مجموع فولطيات الخلايا (${act.length}×1.5 ≈ ${f2(vl)} V) فالمصباح يتوهج أقوى 💡 بس الخلايا تخلص أسرع.`,'happy']}}
  if(par){c.rec('p'+act.length,`${act.length} خلايا توازي`,f2(vl)+' V');if(!c.done.p){c.done.p=1;return['p',`ربط توازي: الفولطية تبقى ≈ ${f2(vl)} V مثل خلية وحدة، بس الدائرة تشتغل مدة أطول ⏳ لأن كل خلية تتحمل جزء من التيار. مثل الكيكة لما تتقاسمونها 🍰`,'wow']}}
  return null}}
];

/* ---------- engine ---------- */
let ex=null,ctx=null,sel=null,thick=false,lastKey='',res=null,warnedWire=false,hover=null;
function say(msg,mood='happy',key){const b=$('bubble');b.hidden=false;$('btxt').textContent=msg;b.className='bub '+mood+(b.classList.contains('dock')?' dock':'');W.teacherSay(Math.min(6000,1200+msg.length*45),mood);lastKey=key||''}
W.say=say;
function start(i){ex=EX[i];$('menu').hidden=true;$('ttl').textContent=ex.ic+' '+ex.t;
  W.clearDevs();sel=null;warnedWire=false;lastKey='';thick=!!ex.thick;$('thick').classList.toggle('on',thick);
  const devs=JSON.parse(JSON.stringify(ex.devs));devs.forEach(d=>W.addDev(d));
  ctx={done:{},rows:{},lens:new Set(),was:false,dev:W.devs};
  W.drawBoard(ex.t,ex.board);$('rec').hidden=!ex.rec;$('recb').innerHTML='';
  $('goals').innerHTML=ex.goals.map(([k,t])=>`<span data-k="${k}">${t}</span>`).join('');
  say(ex.intro,'happy','intro');W.lookAt(...W.presets.table);update();location.hash='x'+(i+1)}
function mk(){const D=W.devs,devs=Object.values(D);res=L3core.solve(devs,W.wires.map(w=>({a:w.a,b:w.b})));
  const r=res;const c=Object.assign(ctx,{I:id=>r.I[id]||0,V:id=>r.V[id]||0,same:(p,q)=>r.same(p,q),sw:id=>D[id]&&D[id].on,
    across:(vm,id)=>(r.same(vm+'.a',id+'.a')&&r.same(vm+'.b',id+'.b'))||(r.same(vm+'.a',id+'.b')&&r.same(vm+'.b',id+'.a')),
    wires:W.wires.length,recheck:()=>update(),
    rec:(k,a,b)=>{ctx.rows[k]=[a,b];$('recb').innerHTML=Object.values(ctx.rows).map(([x,y])=>`<tr><td>${x}</td><td dir="ltr">${y}</td></tr>`).join('')}});
  return c}
function update(){if(!ex)return;const c=mk(),D=W.devs,devs=Object.values(D);
  // visuals
  let anyLoad=false;devs.forEach(d=>{const I=c.I(d.id),V=c.V(d.id);
    if(d.type==='am'||d.type==='vm')d.show(d.type==='am'?I:V);
    if(d.type==='bulb'){const b=Math.abs(V*I)/(d.R?36/d.R:6);d.glow(b)}
    if(d.type==='fan')d.spin(Math.abs(V*I));
    if(LOADS.includes(d.type)&&(d.type==='nich2'?Math.max(Math.abs(c.I(d.id+'1')),Math.abs(c.I(d.id+'2'))):Math.abs(I))>.05)anyLoad=true;
    if(d.type==='nich')d.wire.material.emissiveIntensity=Math.min(1,Math.abs(V*I)/8)});
  c.anyLoad=anyLoad;
  // generic diagnostics
  const srcs=devs.filter(d=>d.type==='bat'||d.type==='cell');let short=false;
  const am=devs.find(d=>d.type==='am'),vm=devs.find(d=>d.type==='vm');
  const amBurn=am&&Math.abs(c.I(am.id))>am.max*1.6;
  srcs.forEach(s=>{const sh=c.same(s.id+'.a',s.id+'.b')||Math.abs(c.I(s.id))>s.Ish;if(sh)short=true;s.spark&&s.spark(sh)});
  W.glowWires(short);$('stage').classList.toggle('hot',short);
  const swOn=devs.filter(d=>d.type==='sw').some(d=>d.on)||!devs.some(d=>d.type==='sw');
  const Emax=Math.max(...srcs.map(s=>s.E));let g=null;
  if(amBurn)g=['amBurn','🔥 يا بطل! الأميتر مقاومته صغيرة جداً، ربطته توازي فمرّ بيه تيار هواية وراح يحترك! 😱 افتح المفتاح بسرعة… الأميتر دائماً يُربط على التوالي.','angry'];
  else if(short)g=['short','🔥 دائرة قصيرة!! ربطت طرفي البطارية بسلك مقاومته صفر، التيار صار كبير جداً… السلك يحمر والبطارية تصيح «يمّه» 😱 افتح المفتاح وفك هذا السلك فوراً!','angry'];
  else if(am&&c.I(am.id)<-.02)g=['amRev','الإبرة راحت بالعكس 🙃 أقطاب الأميتر مقلوبة! الموجب (الأحمر) جهة موجب البطارية… اقلب الأسلاك.','angry'];
  else if(vm&&c.V(vm.id)<-.05)g=['vmRev','الفولطميتر مقلوب 🙃 الطرف الأحمر جهة الموجب يا عيني.','angry'];
  else if(vm&&swOn&&Math.abs(c.V(vm.id))>.5*Emax&&!anyLoad&&W.wires.length>=3&&devs.some(d=>LOADS.includes(d.type)&&(d.type==='nich2'?[1,2].some(k=>!c.same(d.id+'.a'+k,d.id+'.b'+k)&&(c.same(d.id+'.a'+k,vm.id+'.a')||c.same(d.id+'.b'+k,vm.id+'.b')||c.same(d.id+'.a'+k,vm.id+'.b')||c.same(d.id+'.b'+k,vm.id+'.a'))):!c.same(d.id+'.a',d.id+'.b')&&[d.id+'.a',d.id+'.b'].some(t=>c.same(t,vm.id+'.a')||c.same(t,vm.id+'.b')))))
    g=['vmSer','😴 الحمل نايم! الفولطميتر مقاومته كبيرة جداً، ربطته بالطابور (توالي) فوگف التيار. الفولطميتر يُربط توازي على طرفي الجهاز.','angry'];
  const out=g||(ex.check(c));if(out&&out[0]!==lastKey)say(out[1],out[2],out[0]);
  if(anyLoad)ctx.was=true;
  document.querySelectorAll('#goals span').forEach(s=>s.classList.toggle('ok',!!ctx.done[s.dataset.k]));
  lcd(c,devs)}
function lcd(c,devs){$('lcd').innerHTML=devs.filter(d=>d.type==='am'||d.type==='vm').map(d=>`<div><small>${d.type==='am'?'الأميتر':'الفولطميتر'}</small><b>${f2(d.type==='am'?c.I(d.id):c.V(d.id))} ${d.type==='am'?'A':'V'}</b></div>`).join('')}
W.anim.push(dt=>{if(ex&&ex.frame&&ctx&&ctx.I)ex.frame(ctx,dt)});
function selTerm(id){if(sel)W.terms[sel]&&W.terms[sel].cap.material.emissive.setHex(0);sel=id;if(id)W.terms[id].cap.material.emissive.setHex(0xffaa00);W.rubber(null)}
W.onHover=p=>{if(sel){hover=p.clone();hover.y=W.TOP+.06;W.rubber(sel,hover)}};
W.onPick=(u,p)=>{if(!ex||!u){if(sel)selTerm(null);return}
  if(u.kind==='term'){if(!sel){selTerm(u.id);return}if(sel===u.id){selTerm(null);return}
    const a=sel,b=u.id;selTerm(null);if(!W.wires.some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a)))W.addWire(a,b,thick);
    const sw=Object.values(W.devs).find(d=>d.type==='sw');if(sw&&sw.on&&!warnedWire&&W.wires.length>1){warnedWire=true;say('شنو هذا؟ 😳 المفتاح مسدود وانت تربط! القاعدة: المفتاح يكون مفتوح قبل الربط… حتى ما تتكهرب وتگول الأستاذ ما گال 😅','angry','wireOn');update();return}
    update();return}
  if(u.kind==='wire'){W.removeWire(u.w);update();return}
  if(u.kind==='sw'){const d=W.devs[u.id];d.on=!d.on;d.vis();update();return}
  if(u.kind==='bulb'){const d=W.devs[u.id];d.on=d.on===false;update();return}};
W.onChange=()=>update();W.onClipEnd=()=>update();
/* ---------- UI ---------- */
function menu(){$('menu').hidden=false}
$('grid').innerHTML=EX.map((e,i)=>`<button data-i="${i}"><span class="ic">${e.ic}</span><b>${e.n} ${e.t}</b><small>${e.sub}</small></button>`).join('');
$('grid').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.i)};
$('mbtn').onclick=menu;$('clr').onclick=()=>{[...W.wires].forEach(W.removeWire);selTerm(null);update()};
$('rst').onclick=()=>start(EX.indexOf(ex));
$('thick').onclick=()=>{thick=!thick;$('thick').classList.toggle('on',thick)};
document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>W.lookAt(...W.presets[b.dataset.look]));
$('bx').onclick=()=>{$('bubble').hidden=true};
W.init($('stage'));W.bubbleEl=$('bubble');
const h=/x(\d)/.exec(location.hash);if(h&&EX[h[1]-1])start(h[1]-1);else{W.drawBoard('مختبر الفيزياء — الفصل الثالث',['التيار الكهربائي ⚡','اختاروا تجربة من القائمة']);menu()}
})();
