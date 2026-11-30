window.Book={};{
const B=window.Book,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let sp=[],cur=0;
B.go=i=>{if(i<0||i>=sp.length)return;cur=i;sp.forEach((s,k)=>s.classList.toggle('on',k===i));
 $$('.nav .chips button').forEach((b,k)=>b.classList.toggle('on',k===i));
 $$('.nav .prev').forEach(b=>b.disabled=i===0);$$('.nav .next').forEach(b=>b.disabled=i===sp.length-1);
 const c=$$('.nav .chips button')[i];if(c)c.scrollIntoView({block:'nearest',inline:'nearest'});
 try{history.replaceState(null,'','#'+(i+1))}catch(e){}
 document.dispatchEvent(new CustomEvent('spread',{detail:i}));
 if(document.body.classList.contains('tall'))window.scrollTo(0,0)};
B.init=()=>{sp=$$('.spread');const names=sp.map(s=>s.dataset.name||'');
 sp.forEach((s,k)=>{const nav=document.createElement('div');nav.className='nav';
  nav.innerHTML=`<button class="arr prev" aria-label="الصفحة السابقة">→ السابقة</button><div class="chips">${names.map((n,j)=>`<button data-g="${j}">${j+1}. ${n}</button>`).join('')}</div><button class="arr next" aria-label="الصفحة التالية">التالية ←</button>`;
  s.appendChild(nav)});
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('prev'))B.go(cur-1);else if(b.classList.contains('next'))B.go(cur+1);
  else if(b.dataset.g!==undefined)B.go(+b.dataset.g);
  else if(b.parentElement&&b.parentElement.classList.contains('qa'))b.parentElement.classList.toggle('open')});
 document.addEventListener('keydown',e=>{if(e.target.closest('input'))return;if(e.key==='ArrowLeft')B.go(cur+1);if(e.key==='ArrowRight')B.go(cur-1)});
 const r=document.createElement('div');r.className='rot';
 r.innerHTML='<div><div class="ph">📱</div><p style="font-size:20px;font-weight:700;margin:.6em 0 .3em">أديروا الهاتف بالعرض</p><p style="opacity:.8;margin:0">الملزمة الافتراضية والمختبر مصمّمان للشاشة العريضة</p><button type="button">المتابعة بالطول</button></div>';
 document.body.appendChild(r);r.querySelector('button').onclick=()=>document.body.classList.add('tall');
 const h=parseInt((location.hash||'#1').slice(1));B.go(isNaN(h)?0:Math.min(sp.length-1,Math.max(0,h-1)))};
/* worked examples: steps array; '§' = text step, '#' marks answer */
B.examples=(el,EX)=>{el.innerHTML=EX.map((e,i)=>`<div class="card" style="margin-bottom:.6em"><div class="q"><span class="b">${e.tag||'مثال '+(i+1)}</span><span>${e.q}</span></div><div class="steps" id="${el.id}s${i}"></div><div class="row"><button class="btn pri" data-n="${i}">الخطوة التالية</button><button class="btn" data-r="${i}">إعادة</button></div></div>`).join('');
 const sh=EX.map(()=>0);
 el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.n!==undefined){const i=+b.dataset.n,S=EX[i].s;if(sh[i]>=S.length)return;const s=S[sh[i]++],d=document.createElement('div');
   if(s[0]==='§'){d.className='st';d.textContent=s.slice(1)}else d.innerHTML=s.replace(/#([^ ,]+(?: [A-Za-zΩµ]+)?)/g,'<span class="r">$1</span>');
   document.getElementById(el.id+'s'+i).appendChild(d);if(sh[i]===S.length)b.textContent='انتهى الحل ✓'}
  if(b.dataset.r!==undefined){const i=+b.dataset.r;sh[i]=0;document.getElementById(el.id+'s'+i).innerHTML='';b.previousElementSibling.textContent='الخطوة التالية'}})};
/* practice generator: gen() -> {q, ans, unit, sol} */
B.practice=(el,gen)=>{el.innerHTML=`<div class="card prac"><div class="q"><span class="b">مسألة</span><span class="pq"></span></div><div class="row"><input inputmode="decimal" aria-label="جوابكم"><b class="pu" style="direction:ltr"></b><button class="btn pri pc">تحقّقوا</button><button class="btn pn">مسألة جديدة</button></div><div class="fb"></div></div>`;
 let c;const q=el.querySelector('.pq'),inp=el.querySelector('input'),fb=el.querySelector('.fb');
 const nw=()=>{c=gen();q.textContent=c.q;el.querySelector('.pu').textContent=c.unit;inp.value='';fb.textContent='';fb.className='fb'};
 const chk=()=>{const a=parseFloat((inp.value||'').replace(',','.').replace('٫','.'));
  if(isNaN(a)){fb.textContent='اكتبوا جوابكم رقماً أولاً.';fb.className='fb no2';return}
  const ok=Math.abs(a-c.ans)<=Math.max(0.011,Math.abs(c.ans)*0.01);fb.className='fb '+(ok?'ok':'no2');
  fb.innerHTML=(ok?'أحسنتم! جواب صحيح. ':'ليس تماماً، راجعوا الحل: ')+`<span style="direction:ltr;display:inline-block">${c.sol}</span>`};
 el.querySelector('.pn').onclick=nw;el.querySelector('.pc').onclick=chk;inp.addEventListener('keydown',e=>{if(e.key==='Enter')chk()});nw()};
B.tasks=(ul,list)=>{const done=list.map(()=>false);const T={upd(st,S){list.forEach((t,i)=>{if(!done[i]&&(i===0||done[i-1])&&t.ok(st,S))done[i]=true});const c=done.indexOf(false);
 ul.innerHTML=list.map((t,i)=>`<li class="${done[i]?'done':(i===c?'cur':'')}"><span>${t.t}</span></li>`).join('');return c<0},reset(){done.fill(false)},get all(){return done.every(x=>x)}};return T};
B.fmt=x=>String(Math.round(x*1000)/1000);
B.pick=a=>a[Math.floor(Math.random()*a.length)];
/* quiz: [[q,[opts],correctIndex,(wz)],...] */
B.quiz=(el,QZ,scoreEl)=>{let n=0,ok=0;
 el.innerHTML=QZ.map((q,i)=>`<div class="card" style="margin-bottom:.6em;break-inside:avoid" data-q="${i}"><div style="font-weight:700">${i+1}. ${q[0]}${q[3]?` <span class="wz">وزاري ${q[3]}</span>`:''}</div>${q[1].map((o,j)=>`<button class="opt" data-j="${j}">${o}</button>`).join('')}</div>`).join('');
 el.addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;const c=b.closest('[data-q]');if(c.dataset.done)return;c.dataset.done=1;
  const q=QZ[+c.dataset.q],j=+b.dataset.j;n++;c.querySelectorAll('.opt')[q[2]].classList.add('right');if(j!==q[2])b.classList.add('wrong');else ok++;
  if(n===QZ.length&&scoreEl){scoreEl.style.display='block';scoreEl.textContent=`نتيجتكم: ${ok} من ${QZ.length}`+(ok===QZ.length?' — ممتاز!':ok>=QZ.length*0.6?' — جيد، راجعوا الأخطاء.':' — راجعوا الشرح وأعيدوا المحاولة.')}})};
}
window.Circ={};{
const C=window.Circ,D=Math.PI/180;
C.MAT={copper:{n:'نحاس',R:0.01,c:'url(#copper)'},iron:{n:'مسمار حديد',R:0.05,c:'url(#metal)'},alu:{n:'ألمنيوم',R:0.02,c:'#dfe5ea'},graphite:{n:'قلم رصاص',R:3,c:'#3d3d3d'},
 wood:{n:'خشب',R:Infinity,c:'#a0703c'},glass:{n:'زجاج',R:Infinity,c:'#bfe3f0'},rubber:{n:'مطاط',R:Infinity,c:'#2b2b2b'},plastic:{n:'بلاستك',R:Infinity,c:'#e85d75'}};
C.defs=`<defs><style>.spk{animation:spk .25s steps(2) infinite}@keyframes spk{50%{opacity:0}}.hintc{animation:hp 1s ease-in-out infinite}@keyframes hp{50%{stroke-opacity:.3}}</style>
<radialGradient id="halo"><stop offset="0" stop-color="#ffe680" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient>
<radialGradient id="glass" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#d9e7f0" stop-opacity=".55"/><stop offset="1" stop-color="#9cb4c4" stop-opacity=".75"/></radialGradient>
<linearGradient id="metal" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e7ebef"/><stop offset=".5" stop-color="#9aa3ab"/><stop offset="1" stop-color="#6c747c"/></linearGradient>
<linearGradient id="cellg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a59"/><stop offset=".35" stop-color="#6d8194"/><stop offset="1" stop-color="#1e2a36"/></linearGradient>
<linearGradient id="copper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c27a"/><stop offset=".5" stop-color="#c77b2b"/><stop offset="1" stop-color="#7a4314"/></linearGradient>
<linearGradient id="face" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#e9e3d6"/></linearGradient>
<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity=".04"/></pattern></defs>`;
const WIRE='#9fb3c4',f2=v=>(+v).toFixed(2),rot=(a,fl,s)=>`<g transform="rotate(${a})${fl?' scale(-1,1)':''}">${s}</g>`;
const pt=(a,d)=>[Math.cos(a*D)*d,Math.sin(a*D)*d];
const leads=(a,len,gap)=>rot(a,0,`<line x1="${-len}" y1="0" x2="${-gap}" y2="0" stroke="${WIRE}" stroke-width="6" stroke-linecap="round"/><line x1="${gap}" y1="0" x2="${len}" y2="0" stroke="${WIRE}" stroke-width="6" stroke-linecap="round"/>`);
/* meter face */
function meter(it,a,len,val,max,col,lab,unit){let bad=val<-0.001,over=Math.abs(val)>max*1.02;
 let ang=bad?-68:-55+Math.min(Math.abs(val),max*1.05)/max*110;if(over)ang=68;if(it.cz){ang=Math.max(-60,Math.min(60,val/max*55));bad=false}
 const sg=(it.flip?-1:1)*(it._rev?-1:1),pp=pt(a,-40*sg),mm=pt(a,40*sg);
 return leads(a,len,30)+`<circle r="36" fill="url(#face)" stroke="${col}" stroke-width="5"/>
 <path d="M-24,4 A26,26 0 0 1 24,4" fill="none" stroke="#8a8a8a" stroke-width="2"/>${[-55,-27,0,27,55].map(t=>{const[x1,y1]=pt(t-90,26),[x2,y2]=pt(t-90,21);return`<line x1="${x1.toFixed(1)}" y1="${(y1+10).toFixed(1)}" x2="${x2.toFixed(1)}" y2="${(y2+10).toFixed(1)}" stroke="#8a8a8a" stroke-width="1.5"/>`}).join('')}
 <line x1="0" y1="10" x2="${(26*Math.sin(ang*D)).toFixed(1)}" y2="${(10-26*Math.cos(ang*D)).toFixed(1)}" stroke="${bad||over?'#d62f3a':'#1b2833'}" stroke-width="2.6" stroke-linecap="round"/><circle cy="10" r="3.5" fill="${col}"/>
 <text y="-14" text-anchor="middle" font-size="15" font-weight="800" fill="${col}">${lab}</text>
 <rect x="-27" y="16" width="54" height="15" rx="3" fill="#13202b"/><text y="27.5" text-anchor="middle" font-size="11" font-weight="700" fill="${bad||over?'#ff7a7a':'#7dffb0'}" direction="ltr" font-family="monospace">${over?'MAX!':(val<-0.001?'−':'')+f2(Math.abs(val))+' '+unit}</text>
 <circle cx="${pp[0].toFixed(1)}" cy="${pp[1].toFixed(1)}" r="7" fill="#d62f3a"/><text x="${pp[0].toFixed(1)}" y="${(pp[1]+4.5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">+</text>
 <circle cx="${mm[0].toFixed(1)}" cy="${mm[1].toFixed(1)}" r="7" fill="#1b2833"/><text x="${mm[0].toFixed(1)}" y="${(mm[1]+4.5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">−</text>`}
C.draw=(it,a,len,ctx)=>{ctx=ctx||{};len=len||52;const t=it.type;
 if(t==='bat'||t==='cell'){const e=it.e||1.5,w=t==='bat'?46:36;
  return leads(a,len,w)+rot(a,it.flip,`<rect x="${-w}" y="-17" width="${w*2}" height="34" rx="7" fill="url(#cellg)"/><rect x="${w-14}" y="-17" width="14" height="34" rx="5" fill="url(#copper)"/><rect x="${w}" y="-7" width="6" height="14" rx="2" fill="url(#metal)"/>`)+
  (()=>{const p=pt(a,(it.flip?-1:1)*(w+14)),m=pt(a,-(it.flip?-1:1)*(w+14));return `<text x="${p[0].toFixed(0)}" y="${(p[1]-12).toFixed(0)}" text-anchor="middle" font-size="18" font-weight="900" fill="#ff7a7a">+</text><text x="${m[0].toFixed(0)}" y="${(m[1]-12).toFixed(0)}" text-anchor="middle" font-size="20" font-weight="900" fill="#7fb0f0">−</text>`})()+
  `<text y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" direction="ltr">${e}V</text>`+(ctx.short?`<g class="spk" fill="none" stroke="#ffe066" stroke-width="3"><path d="M-30,-28 l-10,-14 M0,-30 v-18 M30,-28 l10,-14"/></g>`:'')}
 if(t==='sw'){const on=it.on;return rot(a,0,`<line x1="${-len}" y1="0" x2="-26" y2="0" stroke="${WIRE}" stroke-width="6" stroke-linecap="round"/><line x1="26" y1="0" x2="${len}" y2="0" stroke="${WIRE}" stroke-width="6" stroke-linecap="round"/><rect x="-36" y="6" width="72" height="12" rx="4" fill="#5b3b22"/><circle cx="-26" cy="0" r="6" fill="url(#metal)"/><circle cx="26" cy="0" r="6" fill="url(#metal)"/><line x1="-26" y1="0" x2="${on?28:6}" y2="${on?-1:-26}" stroke="url(#copper)" stroke-width="6" stroke-linecap="round"/>`)+
  `<rect x="-40" y="-40" width="80" height="70" fill="transparent"/><text y="${a%180?6:38}" x="${a%180?-48:0}" text-anchor="${a%180?'end':'middle'}" font-size="13" font-weight="700" fill="${on?'#8ef0b0':'#ffb347'}">${on?'مغلق':'مفتوح'}</text>`}
 if(t==='bulb'){const b=Math.max(0,Math.min(1,ctx.b||0));
  return leads(a,len,8)+`<circle r="66" cy="-14" fill="url(#halo)" opacity="${(b*.95).toFixed(2)}"/><rect x="-11" y="-4" width="22" height="16" rx="3" fill="url(#metal)"/>
  <circle r="22" cy="-22" fill="url(#glass)" stroke="#cfe0ec" stroke-width="1.5"/><circle r="22" cy="-22" fill="#ffd54a" opacity="${(b*.85).toFixed(2)}"/>
  <path d="M-6,-4 L-6,-18 L-3,-25 L0,-18 L3,-25 L6,-18 L6,-4" fill="none" stroke="${b>.02?'#fff6c8':'#6b6b6b'}" stroke-width="2"/><ellipse cx="-8" cy="-31" rx="5" ry="8" fill="#fff" opacity=".5"/>`+
  (it.R&&ctx.showR?`<text y="30" text-anchor="middle" font-size="12" fill="#cfe0ec" direction="ltr">${it.R}Ω</text>`:'')}
 if(t==='res'){return leads(a,len,34)+rot(a,0,`<rect x="-34" y="-12" width="68" height="24" rx="11" fill="#d9b98a" stroke="#8a6a3d" stroke-width="1.5"/><rect x="-20" y="-12" width="6" height="24" fill="#7a1b2b"/><rect x="-6" y="-12" width="6" height="24" fill="#1b2833"/><rect x="8" y="-12" width="6" height="24" fill="#d62f3a"/>`)+
  (()=>{const o=a%180?[34,4]:[0,-20];return `<text x="${o[0]}" y="${o[1]}" text-anchor="${a%180?'start':'middle'}" font-size="14" font-weight="800" fill="#ffd9a8" direction="ltr">${it.hideR?'R = ?':it.R+'Ω'}</text>`})()}
 if(t==='am')return meter(it,a,len,ctx.val||0,ctx.max||3,'#c0392b','A','A');
 if(t==='vm')return meter(it,a,len,ctx.val||0,ctx.max||12,'#2f6fd6','V','V');
 if(t==='wire')return rot(a,0,`<line x1="${-len}" y1="0" x2="${len}" y2="0" stroke="#d08a3c" stroke-width="9" stroke-linecap="round"/><line x1="${-len}" y1="-2" x2="${len}" y2="-2" stroke="#f6c27a" stroke-width="3" stroke-linecap="round"/><rect x="-16" y="-7" width="32" height="14" rx="4" fill="#e85d75"/>`)+(ctx.tray?'':`<text y="${a%180?4:-14}" x="${a%180?22:0}" text-anchor="${a%180?'start':'middle'}" direction="rtl" font-size="13" fill="#ffd9a8">${it.wl||'سلك'}</text>`);
 if(t==='mat'){const m=C.MAT[it.m];return leads(a,len,32)+rot(a,0,`<rect x="-32" y="-11" width="64" height="22" rx="5" fill="${m.c}" stroke="#0006"/><path d="M-36,-9 l8,9 l-8,9 M36,-9 l-8,9 l8,9" fill="none" stroke="#ff4d4d" stroke-width="4"/>`)+(ctx.tray?'':`<text y="${a%180?4:-18}" x="${a%180?38:0}" text-anchor="${a%180?'start':'middle'}" font-size="13" font-weight="700" fill="#fff">${m.n}</text>`)}
 if(it.draw)return it.draw(a,len,ctx);
 return ''};
C.make=(svg,cfg)=>{
 const S={cfg,place:{},sel:null,drag:null,st:null,dir:-1};const U=svg.id||('c'+Math.random().toString(36).slice(2,7));
 const SN=(s,v)=>s.querySelector(v);
 function ang(s){if(s.a!==undefined)return s.a;const P=cfg.loop;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];
  const minx=Math.min(p[0],q[0])-1,maxx=Math.max(p[0],q[0])+1,miny=Math.min(p[1],q[1])-1,maxy=Math.max(p[1],q[1])+1;
  if(s.x>=minx&&s.x<=maxx&&s.y>=miny&&s.y<=maxy)return Math.round(Math.atan2(q[1]-p[1],q[0]-p[0])/D)}return 0}
 const slot=id=>cfg.slots.find(s=>s.id===id),item=id=>cfg.items.find(i=>i.id===id);
 const itemAt=sid=>{for(const k in S.place)if(S.place[k]===sid)return item(k);return null};
 S.reset=()=>{S.place={};S.sel=null;cfg.items.forEach(i=>{if(i.at)S.place[i.id]=i.at;if(i.on0!==undefined)i.on=i.on0;i.flip=!!i.flip0});render()};
 S.set=c=>{cfg=S.cfg=c;cfg.slots.forEach(s=>{s.a=undefined;s.a=ang(s)});S.reset()};
 function geo(s){if(s.kind==='c')return{x:s.x,y:s.y,a:s.a0||0,len:s.len||40};if(s.kind!=='p')return{x:s.x,y:s.y,a:s.a,len:s.len||52};const b=slot(s.across);return{x:b.x+s.off[0],y:b.y+s.off[1],a:b.a,len:b.len||52,b}}
 function Rof(it,s){if(!it)return s&&s.empty0?0.001:Infinity;switch(it.type){case'sw':return it.on?0.001:Infinity;case'bulb':return it.R||6;case'res':return it.R;case'am':return 0.001;case'vm':return 2e4;
  case'wire':return 0.003;case'cell':case'bat':return it.r??0.1;case'mat':return C.MAT[it.m].R;default:if(it.src)return it.r??0.1;return it.Rf?it.Rf():(it.R??Infinity)}}
 const isSrc=it=>it&&(it.type==='cell'||it.type==='bat'||it.src);
 function solve(){const ser=cfg.slots.filter(s=>!s.kind);let E=cfg.emf||0,Rt=cfg.r||0,open=false,srcShort=false;const Reff={},Rs={},Rp={},Es={};
  ser.forEach(s=>{const it=itemAt(s.id);
   Rs[s.id]=Rof(it,s);const p=cfg.slots.find(q=>q.kind==='p'&&q.across===s.id);Rp[s.id]=p?Rof(itemAt(p.id)):Infinity;
   const r=Rs[s.id],q=Rp[s.id];Reff[s.id]=(r===Infinity&&q===Infinity)?Infinity:(r===Infinity?q:(q===Infinity?r:1/(1/r+1/q)));
   if(isSrc(it)){const e=(it.e||1.5)*(it.flip?-1:1);Es[s.id]=q===Infinity?e:e*q/(r+q);E+=Es[s.id];if(q<0.25)srcShort=true}
   if(Reff[s.id]===Infinity)open=true;else Rt+=Reff[s.id]});
  if(cfg.extra){const x=cfg.extra(itemAt,S);E+=x.E||0;Rt+=x.r||0;if(x.open)open=true}
  const I=open||!E?0:E/Rt;const ext=Rt-ser.reduce((m,s)=>m+(isSrc(itemAt(s.id))?Reff[s.id]:0),cfg.r||0);
  const st={E,I,Rt,open,short:srcShort||(!open&&Math.abs(E)>0&&(Math.abs(I)>(cfg.Ishort||5)||ext<0.25)),sl:{},meters:[],bulbs:[]};
  cfg.slots.forEach(s=>{const it=itemAt(s.id);if(!it)return;let V,Ib,rev=false;
   if(s.kind==='c'){V=0;Ib=Math.abs(I)}
   else if(s.kind==='p'){const k=s.across;if(Es[k]!==undefined){rev=true;V=Es[k]-I*Reff[k];Ib=V/Rp[k]}else{V=I*Reff[k];Ib=Rp[k]===Infinity?0:V/Rp[k]}}
   else{V=I*Reff[s.id];Ib=Rs[s.id]===Infinity?0:V/Rs[s.id];if(Es[s.id]!==undefined){V=Es[s.id]-I*Reff[s.id];Ib=I}if(open&&Rs[s.id]===Infinity&&Rp[s.id]===Infinity)V=0}
   if(open){const gaps=ser.filter(q=>Reff[q.id]===Infinity);if(it.type==='vm'&&s.kind==='p'&&gaps.length===1&&gaps[0].id===s.across)V=E}
   st.sl[s.id]={it,V,Ib,rev};if(it.type==='am')st.meters.push({id:it.id,type:'am',val:(it.flip?-1:1)*Ib,flip:it.flip,kind:s.kind||'s',slot:s.id,across:s.across,rev});
   if(it.type==='vm')st.meters.push({id:it.id,type:'vm',val:(it.flip?-1:1)*(s.kind==='p'?V:Ib*2e4),flip:it.flip,kind:s.kind||'s',slot:s.id,across:s.across,rev});
   if(it.type==='bulb'){const P=Ib*Ib*(it.R||6);st.bulbs.push({id:it.id,slot:s.id,b:Math.min(1,P/(cfg.pref||1.5)),P})}});
  st.has=(type,kind)=>cfg.slots.some(s=>{const it=itemAt(s.id);return it&&it.type===type&&(!kind||(s.kind||'s')===kind)});
  st.at=id=>S.place[id];st.item=itemAt;
  if(cfg.solve)cfg.solve(st,S);S.st=st;return st}
 function trayPos(){const free=cfg.items.filter(i=>!S.place[i.id]&&!i.hide),n=free.length,x0=cfg.trayX||[14,986],w=(x0[1]-x0[0])/Math.max(n,1);const m={};free.forEach((it,k)=>m[it.id]=[x0[1]-w*(k+.5),(cfg.trayY||670)-8]);return m}
 function accepts(s,it){if(!it)return false;if(s.fixed)return false;if(s.accept&&!s.accept.includes(it.type))return false;if(it.only&&!it.only.includes(s.id))return false;return true}
 function render(){const K=cfg.k||1.3,TY=cfg.trayY||670,st=solve(),tp=trayPos(),dragId=S.drag&&S.drag.on?S.drag.id:null,selIt=S.sel?item(S.sel):(dragId?item(dragId):null);
  let h=C.defs+`<rect width="1000" height="${cfg.H||760}" fill="url(#grid)"/>`;
  if(!cfg.noTray){const tx=cfg.trayX||[14,986];h+=`<rect x="${tx[0]}" y="${TY-58}" width="${tx[1]-tx[0]}" height="122" rx="18" fill="#ffffff" fill-opacity=".06" stroke="#ffffff" stroke-opacity=".15" stroke-dasharray="8 8"/><text x="${tx[1]-8}" y="${TY-66}" text-anchor="end" font-size="17" fill="#9fb3c4" font-weight="600">🧰 صندوق الأدوات — اسحبوا الأداة إلى مكانها في الدائرة</text>`}
  if(cfg.bg)h+=cfg.bg(st);
  h+=`<polyline points="${cfg.loop.map(p=>p.join(',')).join(' ')} ${cfg.loop[0].join(',')}" fill="none" stroke="${WIRE}" stroke-width="6" stroke-linejoin="round"/>`;
  const fl=[],speed=st.short?260:Math.min(200,Math.abs(st.I)*(cfg.flowK||70));
  if(!st.open&&Math.abs(st.I)>0.003)fl.push({pts:[...cfg.loop,cfg.loop[0]],v:speed*Math.sign(st.I)});
  cfg.slots.filter(s=>s.kind==='p').forEach(s=>{const g=geo(s),it=itemAt(s.id),u=pt(g.a,g.len),b=g.b;
   const e1=[b.x-u[0],b.y-u[1]],e2=[b.x+u[0],b.y+u[1]],p1=[g.x-u[0],g.y-u[1]],p2=[g.x+u[0],g.y+u[1]];
   h+=`<polyline points="${e1} ${p1}" fill="none" stroke="${it?WIRE:'#9fb3c455'}" stroke-width="${it?6:3}" ${it?'':'stroke-dasharray="6 8"'}/><polyline points="${p2} ${e2}" fill="none" stroke="${it?WIRE:'#9fb3c455'}" stroke-width="${it?6:3}" ${it?'':'stroke-dasharray="6 8"'}/>`;
   if(!it)h+=`<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#9fb3c455" stroke-width="3" stroke-dasharray="6 8"/>`;
   const d=st.sl[s.id];if(it&&d&&Math.abs(d.Ib)>0.003)fl.push({pts:[e1,p1,p2,e2],v:Math.min(200,Math.abs(d.Ib)*(cfg.flowK||70))*Math.sign(st.I)})});
  const ec=cfg.electrons!==false&&S.dir<0;
  h+=fl.map(f=>`<polyline class="flow" data-v="${(f.v*(S.dir)).toFixed(1)}" points="${f.pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${S.dir<0?'#7fd3ff':'#ffd36b'}" stroke-width="${S.dir<0?5:4}" stroke-dasharray="${S.dir<0?'0.1 22':'10 20'}" stroke-linecap="round"/>`).join('');
  if(cfg.mid)h+=cfg.mid(st);
  cfg.slots.forEach(s=>{const g=geo(s),it=itemAt(s.id),show=it&&it.id!==dragId,hint=selIt&&accepts(s,selIt)&&(!it||it.id!==selIt.id);
   h+=`<g data-slot="${s.id}" transform="translate(${g.x},${g.y})">`;
   if(!s.kind&&!(s.empty0&&!it)){const u=pt(g.a,g.len);h+=`<line x1="${-u[0]}" y1="${-u[1]}" x2="${u[0]}" y2="${u[1]}" stroke="#13283a" stroke-width="10"/>`}
   if(show){const d=st.sl[s.id]||{},bb=st.bulbs.find(b=>b.id===it.id),m=st.meters.find(q=>q.id===it.id);it._rev=!!d.rev;
    h+=`<g data-it="${it.id}" style="cursor:${s.fixed&&it.type!=='sw'?'default':'pointer'}">${g.len>80?`<rect x="${-g.len}" y="-40" width="${2*g.len}" height="80" fill="transparent"/>`:`<circle r="52" fill="transparent"/>`}<g transform="scale(${s.k||K})">${C.draw(it,g.a,g.len/(s.k||K),{b:bb?bb.b:0,val:m?m.val:0,max:it.type==='am'?cfg.Amax:cfg.Vmax,short:st.short,showR:cfg.showR,st})}</g></g>`}
   else if(s.kind==='c'||s.empty0)h+=`<rect x="-44" y="-26" width="88" height="52" rx="10" fill="rgba(255,255,255,.04)" stroke="#9fb3c477" stroke-width="2" stroke-dasharray="6 6"/><text y="5" text-anchor="middle" direction="rtl" font-size="13" fill="#9fb3c4">${s.label||'ضعوا عموداً'}</text>`;
   else if(!s.kind){const u=pt(g.a,g.len);h+=`<circle cx="${-u[0]}" cy="${-u[1]}" r="6" fill="#ff7a7a"/><circle cx="${u[0]}" cy="${u[1]}" r="6" fill="#ff7a7a"/>`+(s.label?`<text y="${g.a%180?5:-14}" text-anchor="middle" direction="rtl" font-size="14" fill="#ff9c9c">${s.label}</text>`:'')}
   else h+=`<circle r="30" fill="transparent" stroke="#9fb3c455" stroke-width="2" stroke-dasharray="4 6"/>`;
   if(hint)h+=`<circle class="hintc" r="${Math.max(42,(s.len||0)*.6)}" fill="rgba(238,163,86,.14)" stroke="#eea356" stroke-width="3" stroke-dasharray="7 6"/>`;
   if(!show)h+=`<circle r="44" fill="transparent"/>`;
   h+=`</g>`});
  cfg.items.forEach(it=>{const p=tp[it.id];if(!p||it.id===dragId)return;const sel=S.sel===it.id;it._rev=false;
   h+=`<g data-it="${it.id}" transform="translate(${p[0]},${p[1]}) scale(${cfg.ts||.95})" style="cursor:grab">${sel?'<rect x="-70" y="-56" width="140" height="104" rx="16" fill="rgba(238,163,86,.25)" stroke="#eea356" stroke-width="3"/>':''}${C.draw(it,0,52,{max:it.type==='am'?cfg.Amax:cfg.Vmax,tray:1})}<rect x="-62" y="-50" width="124" height="92" fill="transparent"/><text y="56" text-anchor="middle" direction="rtl" font-size="17" fill="#e8edf2" font-weight="600">${it.label||''}</text></g>`});
  if(st.short)h+=`<g><rect x="300" y="8" width="400" height="40" rx="20" fill="#d62f3a"/><text x="500" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">⚠️ دائرة قصيرة! تيار كبير جداً</text></g>`;
  if(cfg.fg)h+=cfg.fg(st);
  if(S.drag&&S.drag.on){const it=item(S.drag.id);h+=`<g transform="translate(${S.drag.x},${S.drag.y}) scale(${K})" opacity=".9" style="pointer-events:none">${C.draw(it,0,52,{max:it.type==='am'?cfg.Amax:cfg.Vmax})}</g>`}
  svg.innerHTML=h.replace(/url\(#(\w+)\)/g,'url(#$1_'+U+')').replace(/<(radialGradient|linearGradient|pattern) id="(\w+)"/g,'<$1 id="$2_'+U+'"');if(cfg.onChange&&!(S.drag&&S.drag.on))cfg.onChange(st,S)}
 S.render=render;
 let last=performance.now(),off=0;
 (function tick(t){const dt=Math.min(.05,(t-last)/1000);last=t;off+=dt;svg.querySelectorAll('.flow').forEach(f=>f.style.strokeDashoffset=(-off*(+f.dataset.v)).toFixed(1));requestAnimationFrame(tick)})(last);
 const P=e=>{const m=svg.getScreenCTM().inverse(),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const r=p.matrixTransform(m);return[r.x,r.y]};
 function nearest(x,y,it){let best=null,bd=1e9;cfg.slots.forEach(s=>{if(!accepts(s,it))return;const g=geo(s),d=Math.hypot(g.x-x,g.y-y),lim=Math.max(80,(s.len||0)*.8);if(d<lim&&d<bd){bd=d;best=s}});return best}
 function put(it,s){const o=itemAt(s.id);const from=S.place[it.id];if(o&&o.id!==it.id){if(o.fixedItem)return;if(from&&accepts(slot(from),o))S.place[o.id]=from;else delete S.place[o.id]}S.place[it.id]=s.id;S.sel=null;if(cfg.onPlace)cfg.onPlace(it,s,S)}
 svg.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-knob]');if(k&&cfg.knob){e.preventDefault();S.knob=k.dataset.knob;svg.setPointerCapture(e.pointerId);return}
  const g=e.target.closest('[data-it]');const[x,y]=P(e);
  if(g){const it=item(g.dataset.it);S.drag={id:it.id,x0:x,y0:y,x,y,on:false,fixed:it.fixedItem||(S.place[it.id]&&slot(S.place[it.id]).fixed)};svg.setPointerCapture(e.pointerId);e.preventDefault();return}
  const sg=e.target.closest('[data-slot]');if(sg&&S.sel){const s=slot(sg.dataset.slot),it=item(S.sel);if(accepts(s,it)){put(it,s);render()}}});
 svg.addEventListener('pointermove',e=>{const[x,y]=P(e);if(S.knob){cfg.knob(S.knob,x,y,S);render();return}const d=S.drag;if(!d)return;d.x=x;d.y=y;
  if(!d.on&&!d.fixed&&Math.hypot(x-d.x0,y-d.y0)>8){d.on=true;S.sel=null}if(d.on)render()});
 const up=e=>{if(S.knob){S.knob=null;render();return}const d=S.drag;if(!d)return;S.drag=null;const it=item(d.id);
  if(d.on){const s=nearest(d.x,d.y,it);if(s)put(it,s);else if(S.place[it.id]&&!d.fixed)delete S.place[it.id]}
  else{const at=S.place[it.id];if(at){if(it.type==='sw')it.on=!it.on;else if((it.type==='am'||it.type==='vm'||((it.type==='cell')&&!slot(at).fixed))&&!it.noFlip)it.flip=!it.flip;if(cfg.onTap)cfg.onTap(it,S)}
   else S.sel=S.sel===it.id?null:it.id}
  render()};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',()=>{S.drag=null;S.knob=null;render()});
 S.set(cfg);return S};
}
