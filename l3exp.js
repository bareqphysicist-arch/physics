/* l3exp.js — chapter-3 experiments (aligned with the booklet activities), teacher dialogue, UI glue */
(function(){
const W=W3,$=s=>document.getElementById(s);
const LOADS=['bulb','res','fan','kettle','nich','nich2','rh'];
const f2=v=>(Math.abs(v)<10?v.toFixed(2):v.toFixed(1));
const NM={bat:'البطارية',cell:'العمود',sw:'المفتاح',bulb:'المصباح',am:'الأميتر',vm:'الفولطميتر',res:'المقاومة',fan:'المروحة',kettle:'الكتلي',nich:'سلك النيكروم',nich2:'سلك النيكروم',rh:'الريوستات'};
const lit=b=>b>1.2?'💡💡💡':b>.4?'💡💡':b>.03?'💡':'⚫';
const EX=[
{n:'١',ic:'🔋',t:'الدائرة الكهربائية',sub:'بطارية سيارة · مصباح · مروحة · قهوة ☕',
 board:['مصدر + مفتاح + حمل + أسلاك','دائرة مغلقة ⟵ يسري التيار ⚡'],
 devs:[{id:'B',type:'bat',E:12,r:.03,Ish:12,x:-.78,z:.06},{id:'S',type:'sw',on:false,x:-.38,z:.3},{id:'L',type:'bulb',R:6,x:.02,z:-.24,lbl:'مصباح'},{id:'F',type:'fan',R:8,x:.42,z:-.28},{id:'K',type:'kettle',R:4,x:.8,z:.05}],
 intro:'هلا بيكم بالمختبر 👋 هاي بطارية سيارة 12 فولت! اربطوا دائرة: البطارية ← المفتاح ← حمل ← وارجعوا للبطارية. الحمل انتم اختاروه: مصباح، مروحة، لو كتلي القهوة ☕\n(اسحبوا من طرف لطرف، أو اضغطوا طرف ثم طرف)',
 goals:[['bulb','💡 مصباح'],['fan','🌀 مروحة'],['coffee','☕ قهوة']],
 check(c){const on=id=>Math.abs(c.I(id))>.3;
  if(c.dev.K.T>=99.5&&!c.done.coffee){c.done.coffee=1;c.dev.K.cup.visible=true;return['coffee','تفضّل قهوتك ☕ أطيب قهوة بمختبرات العراق! الطاقة الكهربائية صارت حرارية وغلّت الماي 🌡 بس لا تشربها يم الأسلاك 😂','wow']}
  if(on('K')&&!c.done.kettle){c.done.kettle=1;return['kettle','☕ شغّلت الكتلي… خل نسوي قهوة للأستاذ! الطاقة الكهربائية ← حرارية. انتظر شوية يغلي 🌡','happy']}
  if(on('F')&&!c.done.fan){c.done.fan=1;return['fan','🌀 المروحة دارت! الطاقة الكهربائية ← طاقة حركية. بس دير بالك لا تطيّر أوراق الامتحان 😂','wow']}
  if(on('L')&&!c.done.bulb){c.done.bulb=1;return['bulb','💡 اشتغل! هسه الدائرة مغلقة: مصدر (البطارية) + حمل (المصباح) + مفتاح + أسلاك توصيل. جرّبوا تفتحون المفتاح 👌','happy']}
  if(!c.sw('S')&&c.was&&!c.anyLoad)return['open','فتحت المفتاح = دائرة مفتوحة ✋ التيار وگف وكلشي طفى. سدّه رجّعه يشتغل.','happy'];
  return null},
 frame(c,dt){const K=c.dev.K;K.heat(Math.abs(c.V('K')*c.I('K')),dt);K.setT();if(K.T>=99.5&&!c.done.coffee)c.recheck()}},
{n:'٢',ic:'📟',t:'قراءة الأميتر وتغيّر التيار',sub:'وزاري 2016 د2 · أميتر + مصباح + ريوستات',
 board:['الأميتر يُربط على التوالي','غيّر الريوستات ← يتغير التيار ← تتغير القراءة'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.82,z:.12},{id:'S',type:'sw',on:false,x:-.45,z:.33},{id:'L',type:'bulb',R:6,x:-.05,z:-.28,lbl:'مصباح'},{id:'A',type:'am',max:1,x:.45,z:.3},{id:'RH',type:'rh',k:.2,L:100,x:.48,z:-.22}],
 intro:'نشاط الوزاري 🔋 اربطوا على التوالي: البطارية والمفتاح والمصباح والأميتر والريوستات (خلّوه على أعلى قيمة). سدّوا المفتاح، وبعدين اسحبوا الزلاقة الزرگة مال الريوستات وشوفوا الأميتر شيصير بيه 👀',
 goals:[['r1','قراءة 1'],['r2','قراءة 2'],['r3','قراءة 3']],rec:true,
 check(c){const ia=Math.abs(c.I('A')),il=Math.abs(c.I('L')),ir=Math.abs(c.I('RH'));
  if(il>.05&&ia<.01)return['noAm','المصباح شغّال بس وين الأميتر؟ 🤔 حطّه بالطابور ويا المصباح (توالي) حتى يقيس التيار.','happy'];
  if(ia>.05&&ir<.01)return['noRh','الأميتر يقرأ 👌 بس وين الريوستات؟ ربطه هم على التوالي حتى تكدر تغيّر التيار.','happy'];
  if(ia>.05&&Math.abs(ia-il)/ia<.05&&Math.abs(ia-ir)/ia<.05){const k=Math.round(ia*20)/20;c.rd.add(k);c.rec('r'+k,'الريوستات '+c.dev.RH.L+'%',f2(ia)+' A '+lit(Math.abs(c.V('L')*il)/6));const n=c.rd.size;
   if(n>=1&&!c.done.r1){c.done.r1=1;return['r1',`الأميتر يقرأ ${f2(ia)} A 👌 هسه اسحبوا زلاقة الريوستات وشوفوا القراءة.`,'happy']}
   if(n>=2&&!c.done.r2){c.done.r2=1;return['r2','شفتوا؟ تغيرت المقاومة ← تغيّر التيار ← تغيّرت قراءة الأميتر وتوهج المصباح 💡 جربوا قراءة ثالثة.','happy']}
   if(n>=3&&!c.done.r3){c.done.r3=1;return['r3','✔ الاستنتاج: قراءة الأميتر تتغير بتغير مقدار التيار المنساب بالدائرة، فهي تشير دائماً إلى مقدار التيار. عاشت إيدكم! 👏','wow']}}
  return null}},
{n:'٣',ic:'📏',t:'قياس فرق الجهد بالفولطميتر',sub:'الفولطميتر يُربط على التوازي',
 board:['الفولطميتر يُربط على التوازي','مقاومته كبيرة جداً'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.8,z:.08},{id:'S',type:'sw',on:false,x:-.42,z:.33},{id:'L',type:'bulb',R:6,x:.05,z:-.26,lbl:'مصباح'},{id:'V',type:'vm',max:10,x:.5,z:.24}],
 intro:'هسه نقيس فرق الجهد ⚡ اربطوا المصباح والمفتاح بين قطبي البطارية، وبعدين اربطوا الفولطميتر على التوازي ويا المصباح (طرف على كل جهة من المصباح)، وسدّوا المفتاح.',
 goals:[['vl','على المصباح'],['vb','على البطارية']],rec:true,
 check(c){const v=Math.abs(c.V('V'));
  if(c.across('V','L')&&Math.abs(c.I('L'))>.05){c.rec('vl','على طرفي المصباح',f2(v)+' V');if(!c.done.vl){c.done.vl=1;return['vl',`👏 انحرف مؤشر الفولطميتر: ${f2(v)} V، يعني أكو فرق جهد بين طرفي المصباح ✔ للزيادة: انقلوه على طرفي البطارية.`,'happy']}}
  if(c.across('V','B')&&v>.5){c.rec('vb','على طرفي البطارية',f2(v)+' V');if(!c.done.vb){c.done.vb=1;return['vb',`البطارية ${f2(v)} V 🔋 والفولطميتر دائماً يُربط توازي ✔`,'wow']}}
  return null}},
{n:'٤',ic:'🕵️',t:'قياس مقاومة صغيرة',sub:'أميتر + فولطميتر ← R = V ÷ I',
 board:['R = V ÷ I','الأميتر توالي · الفولطميتر توازي'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.82,z:.1},{id:'S',type:'sw',on:false,x:-.48,z:.33},{id:'A',type:'am',max:2,x:-.05,z:.28},{id:'V',type:'vm',max:10,x:.45,z:.28},
  {id:'R1',type:'res',R:4,lbl:'R₁ = ؟',x:-.32,z:-.26},{id:'R2',type:'res',R:10,lbl:'R₂ = ؟',x:.1,z:-.3},{id:'R3',type:'res',R:20,lbl:'R₃ = ؟',x:.52,z:-.26}],
 intro:'على الميز ثلاث مقاومات مجهولة 🕵️ R₁ و R₂ و R₃. انتم المحققين: الأميتر توالي ويا المقاومة، والفولطميتر توازي على طرفيها، وأنا أحسبلكم R = V ÷ I.',
 goals:[['R1','R₁'],['R2','R₂'],['R3','R₃']],rec:true,
 check(c){for(const id of['R1','R2','R3']){const ir=Math.abs(c.I(id)),ia=Math.abs(c.I('A'));
   if(ir>.02&&ia>.02&&Math.abs(ia-ir)/ia<.03&&c.across('V',id)){const R=Math.abs(c.V('V'))/ia;c.rec(id,id.replace('R','R')+' = V ÷ I',`${f2(Math.abs(c.V('V')))} ÷ ${f2(ia)} = ${R.toFixed(1)} Ω`);
    if(!c.done[id]){c.done[id]=1;const all=['R1','R2','R3'].every(k=>c.done[k]);return[id,all?`🕵️ كشفتوا الثلاث! ${id} = ${R.toFixed(1)} Ω. أحسن محققين بالعراق… بس شيرلوك هولمز ما يعرف قانون أوم مثلكم 😎`:`صح! ${id} = ${f2(Math.abs(c.V('V')))} ÷ ${f2(ia)} = ${R.toFixed(1)} Ω ✔ كمّلوا الباقي.`,all?'wow':'happy']}}}
  return null}},
{n:'٥',ic:'📐',t:'المقاومة وطول السلك',sub:'وزاري 2018 د2 · اسحبوا الماسك على سلك النيكروم',
 board:['المقاومة ∝ طول الموصل','(بثبوت العوامل الأخرى)'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.88,z:.18},{id:'S',type:'sw',on:false,x:-.55,z:.34},{id:'L',type:'bulb',R:3,x:-.15,z:.3,lbl:'مصباح'},{id:'A',type:'am',max:2,x:.3,z:.32},{id:'N',type:'nich',k:.1,L:100,x:.08,z:-.22}],
 intro:'نشاط الوزاري 📏 اربطوا دائرة متوالية: البطارية والمفتاح والمصباح والأميتر وسلك النيكروم (من بدايته للماسك الأحمر). سجلوا القراءة، وبعدين اسحبوا الماسك وقصّروا طول السلك ولاحظوا المصباح والأميتر.',
 goals:[['l1','طول 1'],['l2','طول 2'],['l3','طول 3']],rec:true,
 check(c){const ia=Math.abs(c.I('A')),iN=Math.abs(c.I('N')),il=Math.abs(c.I('L'));
  if(iN>.02&&ia>.02&&il>.02&&Math.abs(ia-iN)/ia<.03&&Math.abs(ia-il)/ia<.03){const L=c.dev.N.L;c.rec('L'+L,`L = ${L} cm`,`I = ${f2(ia)} A `+lit(Math.abs(c.V('L')*il)/3));c.lens.add(L);const k=c.lens.size;
   if(k>=1&&!c.done.l1){c.done.l1=1;return['l1',`L = ${L} cm ← الأميتر ${f2(ia)} A. هسه اسحبوا الماسك وقصّروا السلك 📏`,'happy']}
   if(k>=2&&!c.done.l2){c.done.l2=1;return['l2','لاحظتوا؟ لمن قصر السلك زاد توهج المصباح وزادت قراءة الأميتر 💡 جربوا طول ثالث.','happy']}
   if(k>=3&&!c.done.l3){c.done.l3=1;return['l3','✔ الاستنتاج: نقصان الطول ← نقصت المقاومة ← زاد التيار. مقاومة الموصل تتناسب طردياً مع طوله. مثل طابور الحانوت، كل ما يطول تتأخر أكثر 😂','wow']}}
  return null}},
{n:'٦',ic:'🧵',t:'المقاومة ومساحة المقطع',sub:'وزاري 2019 د3 · سلك واحد ثم سلكين معاً',
 board:['المقاومة ∝ 1 ÷ مساحة المقطع','سلكان معاً = مقطع مضاعف (2A)'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.88,z:.18},{id:'S',type:'sw',on:false,x:-.55,z:.34},{id:'L',type:'bulb',R:3,x:-.15,z:.32,lbl:'مصباح'},{id:'A',type:'am',max:2,x:.3,z:.32},{id:'N',type:'nich2',k1:.1,k2:.1,L:100,r1:.0025,r2:.0025,n1:'سلك 1',n2:'سلك 2',x:.08,z:-.24}],
 intro:'نشاط الوزاري 🧵 هنا سلكين نيكروم متماثلين بالطول والمقطع. أولاً اربطوا دائرة متوالية بيها البطارية والمفتاح والمصباح والأميتر وسلك واحد بس. بعدين اربطوا طرفي السلكين ويا بعض حتى يصيرون سلك غليظ مقطعه ضعف (2A) وقارنوا.',
 goals:[['w1','سلك واحد'],['w2','سلكان معاً']],rec:true,
 check(c){const ia=Math.abs(c.I('A')),i1=Math.abs(c.I('N1')),i2=Math.abs(c.I('N2')),il=Math.abs(c.I('L'));if(ia<.02||Math.abs(ia-il)/ia>.03)return null;
  const both=i1>.02&&i2>.02&&((c.same('N.a1','N.a2')&&c.same('N.b1','N.b2'))||(c.same('N.a1','N.b2')&&c.same('N.b1','N.a2')));
  const one=(i1>.02)!==(i2>.02)&&Math.abs(ia-Math.max(i1,i2))/ia<.03;
  if(one){c.rec('w1','سلك واحد (A)',`I = ${f2(ia)} A `+lit(Math.abs(c.V('L')*il)/3));if(!c.done.w1){c.done.w1=1;return['w1',`سلك واحد ← ${f2(ia)} A. هسه اربطوا طرفي السلك الثاني ويا طرفي الأول (توازي) حتى يصير مقطعه ضعف.`,'happy']}}
  if(both){c.rec('w2','سلكان معاً (2A)',`I = ${f2(ia)} A `+lit(Math.abs(c.V('L')*il)/3));if(!c.done.w2){c.done.w2=1;return['w2','✔ زاد توهج المصباح وزادت قراءة الأميتر! يعني لمن تضاعفت مساحة المقطع قلّت المقاومة: مقاومة الموصل تتناسب عكسياً مع مساحة مقطعه العرضي. مثل الشارع العريض، السيارات تمشي أسهل 🚗🚗',c.done.w1?'wow':'happy']}}
  return null}},
{n:'٧',ic:'💡',t:'ربط المصابيح توالي وتوازي',sub:'مصباح ← مصباحين ← ثلاثة، والأستاذ يكلكم الميزات',
 board:['توالي: التيار نفسه · التوهج يقل','توازي: الجهد نفسه · التوهج يبقى'],
 devs:[{id:'B',type:'bat',E:6,r:.05,Ish:8,x:-.82,z:.1},{id:'S',type:'sw',on:false,x:-.48,z:.33},{id:'L1',type:'bulb',R:6,x:-.22,z:-.28,lbl:'a'},{id:'L2',type:'bulb',R:6,x:.16,z:-.28,lbl:'b'},{id:'L3',type:'bulb',R:6,x:.54,z:-.28,lbl:'c'}],
 intro:'ثلاث مصابيح متماثلة a و b و c 💡 مثل نشاط الملزمة: ابدوا بمصباح واحد ويا البطارية والمفتاح، بعدين مصباحين، بعدين ثلاثة. مرة توالي (ورا بعض) ومرة توازي (كل واحد بفرع). تكدرون تفكون مصباح بالضغط عليه.',
 goals:[['one','مصباح واحد'],['ser','توالي'],['par','توازي'],['cut','فك مصباح']],rec:true,
 check(c){const ids=['L1','L2','L3'],on=ids.filter(id=>Math.abs(c.I(id))>.05),out=ids.filter(id=>c.dev[id].on===false);
  const I=on.map(id=>Math.abs(c.I(id))),V=on.map(id=>Math.abs(c.V(id))),Vb=Math.abs(c.V('B'));
  if(on.length===1&&V[0]>Vb*.9){c.rec('one','مصباح واحد',f2(I[0])+' A '+lit(V[0]*I[0]/6));if(!c.done.one){c.done.one=1;return['one','مصباح واحد يتوهج 💡 تذكروا توهجه، وهسه زيدوا مصباح ثاني مرة توالي ومرة توازي.','happy']}}
  if(on.length>=2){const ser=Math.max(...I)-Math.min(...I)<.02*Math.max(...I)&&V.every(v=>v<Vb*.9),par=V.every(v=>Math.abs(v-Vb)<.08*Vb),n=on.length;
   if(par){c.rec('p'+n,n+' توازي','كل مصباح '+f2(I[0])+' A '+lit(V[0]*I[0]/6));
    if(out.length&&!c.done.cut2){c.done.cut2=1;c.done.cut=1;return['cutp','فكّيت مصباح والباقي بعدهم شغالين ✔ هذي أحلى ميزة للتوازي… لهذا بيوتنا كلها توازي، تطفي الثلاجة والتلفزيون يبقى شغال 📺','wow']}
    if(!c.done.par){c.done.par=1;return['par',`ربط توازي 🔀 التوهج نفسه مثل المصباح الواحد! ميزاته:\n• الجهد نفسه على كل مصباح (${f2(V[0])} V)\n• التيار الرئيسي = مجموع تيارات الفروع\n• المقاومة المكافئة تقل بزيادة المصابيح\n• إذا عطل واحد البقية تبقى متوهجة 👌 جربوا فكّوا مصباح.`,'happy']}}
   else if(ser){c.rec('s'+n,n+' توالي','كل مصباح '+f2(I[0])+' A '+lit(V[0]*I[0]/6));
    if(!c.done.ser){c.done.ser=1;return['ser',`ربط توالي 🔗 توهجهم متساوي بس أقل من المصباح الواحد! ميزاته:\n• التيار نفسه بكل المصابيح (${f2(I[0])} A)\n• مسار واحد للشحنات\n• المقاومة المكافئة تزداد فالتيار يقل\n• لكل مصباح فرق جهد خاص بيه\n• إذا عطل واحد كلهم ينطفون… مثل زينة العيد القديمة 😂`,'happy']}
    if(n===3&&!c.done.ser3){c.done.ser3=1;return['ser3','ثلاثة توالي ← التوهج قلّ أكثر 😅 لأن المقاومة المكافئة كبرت والتيار صغر.','happy']}}}
  if(out.length&&c.done.ser&&!c.done.cut1&&on.length===0&&c.sw('S')&&c.wires>2){c.done.cut1=1;c.done.cut=1;return['cuts','شفتوا؟ فكّيت مصباح وانطفوا كلهم 😅 لأن بالتوالي التيار إله طريق واحد بس.','wow']}
  return null}},
{n:'٨',ic:'🔥',t:'الدائرة القصيرة',sub:'سلك غليظ بين طرفي مصباح… أو البطارية 😱',
 board:['التيار يسلك الطريق الأسهل','الدائرة القصيرة خطر 🔥'],thick:true,
 devs:[{id:'B',type:'bat',E:6,r:.1,Ish:6,x:-.8,z:.08},{id:'S',type:'sw',on:false,x:-.42,z:.33},{id:'L1',type:'bulb',R:6,x:.02,z:-.26,lbl:'1'},{id:'L2',type:'bulb',R:6,x:.45,z:-.26,lbl:'2'}],
 intro:'سووا دائرة بيها مصباحين توالي ويا البطارية والمفتاح. بعدين بالسلك النحاسي الغليظ اربطوا بين طرفي مصباح واحد… وشوفوا شيصير 😏 (بالمختبر الافتراضي بس!)',
 goals:[['ser','مصباحين توالي'],['bs','سلك على مصباح'],['short','على البطارية 😱']],
 check(c){const a=Math.abs(c.I('L1'))>.05,b=Math.abs(c.I('L2'))>.05;
  if(a&&b&&!c.done.ser){c.done.ser=1;return['ser','زين 👍 المصباحين متساويين بالتوهج لأن التيار نفسه يمر بيهم. هسه السلك الغليظ بين طرفي مصباح واحد…','happy']}
  const sh=id=>c.same(id+'.a',id+'.b');
  if(c.done.ser&&(a!==b)&&(sh('L1')||sh('L2'))&&!c.done.bs){c.done.bs=1;return['bs','انطفى المصباح! 😲 لأن التيار مشى بالسلك الغليظ (مقاومته تقريباً صفر)، وهذي دائرة قصيرة. التيار يحب الطريق السهل مثل الطلاب يحبون الفرصة 😂 والمصباح الثاني صار أقوى لأن المقاومة الكلية قلّت.','wow']}
  return null}},
{n:'٩',ic:'🔋',t:'ربط الخلايا الكهربائية',sub:'توالي ← فولطية أكبر · توازي ← تيار أكبر',
 board:['توالي: الفولطية = مجموع الفولطيات','توازي: الفولطية = فولطية خلية واحدة'],
 devs:[{id:'C1',type:'cell',E:1.5,r:.08,Ish:6,x:-.72,z:-.3},{id:'C2',type:'cell',E:1.5,r:.08,Ish:6,x:-.72,z:-.08},{id:'C3',type:'cell',E:1.5,r:.08,Ish:6,x:-.72,z:.14},{id:'S',type:'sw',on:false,x:-.32,z:.33},{id:'L',type:'bulb',R:3,x:.2,z:-.26},{id:'V',type:'vm',max:5,x:.58,z:.2}],
 intro:'ثلاث خلايا (أعمدة) كل وحدة 1.5 فولت 🔋 اربطوها مرة توالي (موجب الأولى ويا سالب الثانية وهكذا) ومرة توازي (الموجبة سوية والسالبة سوية) ويا المصباح، والفولطميتر يكلكم الفولطية.',
 goals:[['s','توالي'],['p','توازي']],rec:true,
 check(c){const act=['C1','C2','C3'].filter(id=>Math.abs(c.I(id))>.03);if(act.length<2||Math.abs(c.I('L'))<.05)return null;
  const par=act.every(id=>c.same(id+'.a',act[0]+'.a')&&c.same(id+'.b',act[0]+'.b')),Ic=act.map(id=>Math.abs(c.I(id)));
  const ser=!par&&Math.max(...Ic)-Math.min(...Ic)<.03*Math.max(...Ic),vl=Math.abs(c.V('L'));
  if(ser){c.rec('s'+act.length,`${act.length} خلايا توالي`,f2(vl)+' V');if(!c.done.s){c.done.s=1;return['s',`ربط توالي 🔋🔋: الفولطية الكلية = مجموع فولطيات الخلايا (${act.length}×1.5 ≈ ${f2(vl)} V) فالمصباح يتوهج أقوى 💡 فائدته: تجهيز الدائرة بفولطية أكبر.`,'happy']}}
  if(par){c.rec('p'+act.length,`${act.length} خلايا توازي`,f2(vl)+' V');if(!c.done.p){c.done.p=1;return['p',`ربط توازي: الفولطية تبقى ≈ ${f2(vl)} V مثل خلية وحدة، بس فائدته تجهيز الدائرة بتيار أكبر لأن كل خلية تتحمل جزء من التيار. مثل الكيكة لما تتقاسمونها 🍰`,'wow']}}
  return null}}
];

/* ---------- engine ---------- */
let ex=null,ctx=null,sel=null,thick=false,lastKey='',res=null,warnedWire=false;
/* teacher voice: audio/<id>.mp3 recorded by the teacher (offline file: window.L3AUDIO data URLs) */
const AUDIO_IDS=['g-amBurn','g-short','g-amRev','g-vmRev','g-vmSer','g-wireOn'];
const GEN=['amBurn','short','amRev','vmRev','vmSer','wireOn'];let au=null;W.muted=false;
function voiceId(key){if(!key)return null;if(GEN.includes(key))return'g-'+key;if(!ex)return null;const n=EX.indexOf(ex)+1;
  if(n===4&&/^R\d$/.test(key))return ctx&&ctx.done.R1&&ctx.done.R2&&ctx.done.R3?'x4-all':'x4-r';return'x'+n+'-'+key}
function voice(key,mood){if(au){try{au.pause()}catch(e){}au=null}if(W.muted)return false;const id=voiceId(key),A=window.L3AUDIO||{};
  const src=id&&(A[id]||(AUDIO_IDS.includes(id)?'audio/'+id+'.mp3':null));if(!src)return false;
  const a=new Audio(src);au=a;a.onloadedmetadata=()=>{if(au===a)W.teacherSay(a.duration*1000+300,mood)};a.play().catch(()=>{});return true}
W.stopVoice=()=>{if(au){try{au.pause()}catch(e){}au=null}};
function say(msg,mood='happy',key){const b=$('bubble');b.hidden=false;$('btxt').textContent=msg;b.className='bub '+mood+(b.classList.contains('dock')?' dock':'');W.teacherSay(Math.min(6000,1200+msg.length*45),mood);lastKey=key||'';voice(key,mood)}
W.say=say;
function start(i){ex=EX[i];$('menu').hidden=true;$('ttl').textContent=ex.ic+' '+ex.t;
  W.clearDevs();sel=null;W.selId=null;warnedWire=false;lastKey='';thick=!!ex.thick;$('thick').classList.toggle('on',thick);
  const devs=JSON.parse(JSON.stringify(ex.devs));devs.forEach(d=>W.addDev(d));
  ctx={done:{},rows:{},lens:new Set(),rd:new Set(),was:false,dev:W.devs};
  W.drawBoard(ex.t,ex.board);$('rec').hidden=!ex.rec;$('recb').innerHTML='';
  $('goals').innerHTML=ex.goals.map(([k,t])=>`<span data-k="${k}">${t}</span>`).join('');
  say(ex.intro,'happy','intro');W.lookAt(...W.presets.table);update();try{history.replaceState(null,'','#x'+(i+1))}catch(e){}}
function mk(){const D=W.devs,devs=Object.values(D);res=L3core.solve(devs,W.wires.map(w=>({a:w.a,b:w.b})));
  const r=res;const c=Object.assign(ctx,{I:id=>r.I[id]||0,V:id=>r.V[id]||0,same:(p,q)=>r.same(p,q),sw:id=>D[id]&&D[id].on,
    across:(vm,id)=>(r.same(vm+'.a',id+'.a')&&r.same(vm+'.b',id+'.b'))||(r.same(vm+'.a',id+'.b')&&r.same(vm+'.b',id+'.a')),
    wires:W.wires.length,recheck:()=>update(),
    rec:(k,a,b)=>{ctx.rows[k]=[a,b];$('recb').innerHTML=Object.values(ctx.rows).map(([x,y])=>`<tr><td>${x}</td><td dir="ltr">${y}</td></tr>`).join('')}});
  return c}
function update(){if(!ex)return;const c=mk(),D=W.devs,devs=Object.values(D);
  let anyLoad=false;devs.forEach(d=>{const I=c.I(d.id),V=c.V(d.id);
    if(d.type==='am'||d.type==='vm')d.show(d.type==='am'?I:V);
    if(d.type==='bulb'){const b=Math.abs(V*I)/(d.R?36/d.R:6);d.glow(b)}
    if(d.type==='fan')d.spin(Math.abs(V*I));
    if(LOADS.includes(d.type)&&(d.type==='nich2'?Math.max(Math.abs(c.I(d.id+'1')),Math.abs(c.I(d.id+'2'))):Math.abs(I))>.05)anyLoad=true;
    if(d.type==='nich')d.wire.material.emissiveIntensity=Math.min(1,Math.abs(V*I)/8)});
  c.anyLoad=anyLoad;
  const srcs=devs.filter(d=>d.type==='bat'||d.type==='cell');let short=false;
  const am=devs.find(d=>d.type==='am'),vm=devs.find(d=>d.type==='vm');
  const amBurn=am&&Math.abs(c.I(am.id))>am.max*1.6;
  srcs.forEach(s=>{const sh=c.same(s.id+'.a',s.id+'.b')||Math.abs(c.I(s.id))>s.Ish;if(sh)short=true;s.spark&&s.spark(sh)});
  if(short)ctx.done.short=1;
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
/* ---------- wiring: drag from terminal to terminal, or tap one then the other ---------- */
function selTerm(id){if(sel&&W.terms[sel])W.terms[sel].cap.material.emissive.setHex(0);sel=id;W.selId=id;if(id)W.terms[id].cap.material.emissive.setHex(0xffaa00);W.rubber(null)}
function connect(a,b){if(!a||!b||a===b)return;if(!W.wires.some(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a)))W.addWire(a,b,thick);
  const sw=Object.values(W.devs).find(d=>d.type==='sw');if(sw&&sw.on&&!warnedWire&&W.wires.length>1){warnedWire=true;say('شنو هذا؟ 😳 المفتاح مسدود وانت تربط! القاعدة: المفتاح يكون مفتوح قبل الربط… حتى ما تتكهرب وتگول الأستاذ ما گال 😅','angry','wireOn')}
  update()}
W.onTermDown=id=>{if(!ex)return;if(sel&&sel!==id){const a=sel;selTerm(null);connect(a,id);W.justConnected=true;return}W.justConnected=false;selTerm(id)};
W.onTermUp=(from,to,moved)=>{if(!ex||W.justConnected){W.justConnected=false;return}
  if(moved){if(to&&sel){const a=sel;selTerm(null);connect(a,to)}else selTerm(null)}};
W.onHover=(p,t)=>{if(sel&&W.terms[sel]){let q;if(t&&t!==sel)q=W.termPos(t);else{q=p.clone();q.y=W.TOP+.06}W.rubber(sel,q)}};
function tname(id){const [dv,t]=id.split('.'),d=W.devs[dv];if(!d)return'';let n=NM[d.type]||'';if(d.lbl&&d.type==='bulb'&&d.lbl.length<3)n+=' '+d.lbl;if(d.type==='res')n=d.lbl.replace(' = ؟','');
  if(['bat','cell','am','vm'].includes(d.type))n+=t==='a'?' (+) الموجب':' (−) السالب';
  else if(d.type==='nich'||d.type==='rh')n+=t==='a'?' — البداية':(d.type==='rh'?' — الزلاقة':' — الماسك');
  else if(d.type==='nich2')n+=' '+t.slice(1)+(t[0]==='a'?' — يسار':' — يمين');
  else n+=t==='a'?' — طرف 1':' — طرف 2';return n}
W.onHoverTerm=(id,x,y)=>{const tp=$('tip');if(!id||!ex){tp.hidden=true;return}tp.hidden=false;tp.textContent=tname(id);tp.style.left=Math.min(innerWidth-tp.offsetWidth-6,x+16)+'px';tp.style.top=Math.max(50,y-40)+'px'};
W.onPick=(u,p)=>{if(!ex||!u){if(sel)selTerm(null);return}
  if(u.kind==='wire'){W.removeWire(u.w);update();return}
  if(u.kind==='sw'){const d=W.devs[u.id];d.on=!d.on;d.vis();update();return}
  if(u.kind==='bulb'){const d=W.devs[u.id];d.on=d.on===false;update();return}};
W.onChange=()=>update();W.onClipEnd=()=>update();
/* ---------- UI ---------- */
function menu(){$('menu').hidden=false}
$('grid').innerHTML=EX.map((e,i)=>`<button data-i="${i}"><span class="ic">${e.ic}</span><b>${e.n} ${e.t}</b><small>${e.sub}</small></button>`).join('');
$('grid').onclick=e=>{const b=e.target.closest('button');if(b)start(+b.dataset.i)};
$('mbtn').onclick=menu;$('clr').onclick=()=>{[...W.wires].forEach(W.removeWire);selTerm(null);update()};
$('undo').onclick=()=>{const w=W.wires[W.wires.length-1];if(w){W.removeWire(w);update()}};
$('rst').onclick=()=>start(EX.indexOf(ex));
$('thick').onclick=()=>{thick=!thick;$('thick').classList.toggle('on',thick)};
$('zin').onclick=()=>W.zoom(-8);$('zout').onclick=()=>W.zoom(8);
document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>W.lookAt(...W.presets[b.dataset.look]));
$('bx').onclick=()=>{$('bubble').hidden=true;W.stopVoice()};
{const mb=document.createElement('button');mb.className='btn';mb.id='mute';mb.title='صوت الأستاذ';const ml=()=>{mb.textContent=W.muted?'🔇':'🔊'};ml();mb.onclick=()=>{W.muted=!W.muted;if(W.muted)W.stopVoice();ml()};$('thick').before(mb)}
W.init($('stage'));W.bubbleEl=$('bubble');
const h=/x(\d)/.exec(location.hash);if(h&&EX[h[1]-1])start(h[1]-1);else{W.drawBoard('مختبر الفيزياء — الفصل الثالث',['التيار الكهربائي ⚡','اختاروا تجربة من القائمة']);menu()}
})();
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
