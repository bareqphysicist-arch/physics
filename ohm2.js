{
const $=id=>document.getElementById(id);
const fmt=x=>{const r=Math.round(x*100)/100;return String(r)};
const EX=[
 {q:'مقاومة مقدارها (10Ω) ينساب فيها تيار كهربائي مقداره (2A)، احسب فرق الجهد الكهربائي بين طرفيها.',s:['§المطلوب فرق الجهد، نغطي V في المثلث:','V = I × R','V = 2 × 10','V = <span class="r">20 V</span>']},
 {q:'مصباح مقاومته (6Ω) رُبط بين طرفي بطارية فرق جهدها (12V)، احسب مقدار التيار المنساب فيه.',s:['§المطلوب التيار، نغطي I في المثلث:','I = V / R','I = 12 / 6','I = <span class="r">2 A</span>']},
 {q:'فرق الجهد بين طرفي موصل (9V) والتيار المنساب فيه (0.3A)، احسب مقدار مقاومة الموصل.',s:['§المطلوب المقاومة، نغطي R في المثلث:','R = V / I','R = 9 / 0.3','R = <span class="r">30 Ω</span>']},
 {q:'تيار كهربائي مقداره (500mA) ينساب في مقاومة مقدارها (24Ω)، احسب فرق الجهد الكهربائي بين طرفيها.',s:['§أولاً نحوّل التيار إلى أمبير:','I = 500 × 10⁻³ = 0.5 A','§ثم نطبّق قانون أوم:','V = I × R = 0.5 × 24','V = <span class="r">12 V</span>']}];
$('exs').innerHTML=EX.map((e,i)=>`<div class="card ex"><div class="q"><span class="b">مثال ${i+1}</span><span>${e.q}</span></div>
 <div class="steps" id="st${i}"></div><div class="row"><button class="btn pri" data-n="${i}">الخطوة التالية</button><button class="btn" data-r="${i}">إعادة</button></div></div>`).join('');
const shown=EX.map(()=>0);
$('exs').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.n!==undefined){const i=+b.dataset.n;if(shown[i]<EX[i].s.length){const s=EX[i].s[shown[i]++];const d=document.createElement('div');
    if(s[0]==='§'){d.className='st';d.textContent=s.slice(1)}else d.innerHTML=s;$('st'+i).appendChild(d);
    if(shown[i]===EX[i].s.length)b.textContent='انتهى الحل ✓'}}
  if(b.dataset.r!==undefined){const i=+b.dataset.r;shown[i]=0;$('st'+i).innerHTML='';b.previousElementSibling.textContent='الخطوة التالية'}});
let cur=null;
function newP(){const Rs=[2,3,4,5,6,8,10,12,15,20],Is=[0.5,1,1.5,2,3,4];
  const r=Rs[Math.floor(Math.random()*Rs.length)],i=Is[Math.floor(Math.random()*Is.length)],v=r*i,t=['V','I','R'][Math.floor(Math.random()*3)];
  cur={r,i,v,t};
  $('pq').textContent=t==='V'?`مقاومة (${r}Ω) يمر بها تيار (${i}A)، احسبوا فرق الجهد بين طرفيها.`:t==='I'?`مقاومة (${r}Ω) رُبطت على فرق جهد (${v}V)، احسبوا التيار المنساب فيها.`:`فرق الجهد بين طرفي موصل (${v}V) والتيار المار فيه (${i}A)، احسبوا مقاومته.`;
  $('pu').textContent=t==='V'?'V':t==='I'?'A':'Ω';$('pa').value='';$('pf').textContent='';$('pf').className='fb'}
$('pn').onclick=newP;
$('pc').onclick=()=>{if(!cur)return;const a=parseFloat(($('pa').value||'').replace(',','.').replace('٫','.'));
  const ans=cur.t==='V'?cur.v:cur.t==='I'?cur.i:cur.r;
  const sol=cur.t==='V'?`V = I × R = ${cur.i} × ${cur.r} = ${fmt(ans)} V`:cur.t==='I'?`I = V / R = ${cur.v} / ${cur.r} = ${fmt(ans)} A`:`R = V / I = ${cur.v} / ${cur.i} = ${fmt(ans)} Ω`;
  if(isNaN(a)){$('pf').textContent='اكتبوا جوابكم رقماً أولاً.';$('pf').className='fb no2';return}
  const ok=Math.abs(a-ans)<0.011;$('pf').className='fb '+(ok?'ok':'no2');
  $('pf').innerHTML=(ok?'أحسنتم! جواب صحيح. ':'ليس تماماً، راجعوا الحل: ')+`<span style="direction:ltr;display:inline-block">${sol}</span>`};
$('pa').addEventListener('keydown',e=>{if(e.key==='Enter')$('pc').click()});
newP();
const QZ=[
 ['وحدة قياس المقاومة الكهربائية هي:',['الأوم (Ω)','الأمبير (A)','الفولط (V)','الكولوم (C)'],0],
 ['إذا تضاعف فرق الجهد بين طرفي مقاومة ثابتة فإن التيار المنساب فيها:',['يتضاعف','يقل إلى النصف','لا يتغير','يصبح صفراً'],0],
 ['مقاومة (5Ω) يمر بها تيار (2A)، فرق الجهد بين طرفيها يساوي:',['2.5 V','10 V','7 V','0.4 V'],1],
 ['الأوم: مقاومة موصل فرق الجهد بين طرفيه فولط واحد ومقدار التيار المار خلاله:',['كولوم واحد','أوم واحد','أمبير واحد','عشرة أمبيرات'],2],
 ['الجهاز المستخدم لقياس المقاومة الكهربائية بطريقة مباشرة هو:',['الأميتر','الفولطميتر','الأوميتر','البوصلة'],2]];
let answered=0,correct=0;
$('quiz').innerHTML=QZ.map((q,i)=>`<div class="card" style="margin-bottom:12px" data-q="${i}"><div style="font-weight:700">${i+1}. ${q[0]}</div>${q[1].map((o,j)=>`<button class="opt" data-j="${j}">${o}</button>`).join('')}</div>`).join('');
$('quiz').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;const card=b.closest('[data-q]');if(card.dataset.done)return;
  card.dataset.done=1;const q=QZ[+card.dataset.q];const j=+b.dataset.j;answered++;
  card.querySelectorAll('.opt')[q[2]].classList.add('right');if(j!==q[2])b.classList.add('wrong');else correct++;
  if(answered===QZ.length){const s=$('score');s.style.display='block';s.textContent=`نتيجتكم: ${correct} من ${QZ.length}`+(correct===QZ.length?' — ممتاز!':correct>=3?' — جيد جداً، راجعوا الخطأ.':' — راجعوا المثلث والأمثلة ثم أعيدوا المحاولة.')}});
const ss=window.speechSynthesis;
document.querySelectorAll('.say').forEach(b=>{if(!ss){b.style.display='none';return}
  b.onclick=()=>{try{ss.cancel();const u=new SpeechSynthesisUtterance($(b.dataset.t).textContent);u.lang='ar-SA';u.rate=.95;ss.speak(u)}catch(e){b.textContent='الصوت غير متاح في هذا المتصفح'}}});
}
