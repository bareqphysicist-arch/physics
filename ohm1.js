{
const $=id=>document.getElementById(id);
const fmt=x=>{const r=Math.round(x*100)/100;return String(r)};
const svg=$('circ');
const path=[[350,300],[90,300],[90,90],[610,90],[610,300],[350,300]];
svg.innerHTML=`
<defs><radialGradient id="glow"><stop offset="0" stop-color="#ffb347" stop-opacity=".9"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient></defs>
<polyline points="90,90 610,90 610,300 90,300 90,90" fill="none" stroke="#9fb3c4" stroke-width="5"/>
<rect x="250" y="76" width="70" height="28" fill="#13283a"/>
<circle cx="285" cy="90" r="34" fill="#fff" stroke="#c0392b" stroke-width="6"/><text x="285" y="78" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="800">A</text>
<text id="am" x="285" y="104" text-anchor="middle" font-size="19" fill="#1b2833" font-weight="800" direction="ltr">2.00</text>
<text x="285" y="148" text-anchor="middle" font-size="18" fill="#cfe0ec" font-weight="600">أميتر</text>
<circle id="gl" cx="610" cy="195" r="60" fill="url(#glow)" opacity=".4"/>
<rect x="596" y="140" width="28" height="110" fill="#13283a"/>
<polyline points="610,140 610,150 630,158 590,174 630,190 590,206 630,222 590,238 610,246 610,250" fill="none" stroke="#ff5a5a" stroke-width="6" stroke-linejoin="round"/>
<text id="rl" x="570" y="200" text-anchor="end" font-size="22" fill="#fff" font-weight="800" direction="ltr">R = 6 Ω</text>
<polyline points="610,130 670,130 670,260 610,260" fill="none" stroke="#7fb0f0" stroke-width="4"/>
<circle cx="610" cy="130" r="6" fill="#7fb0f0"/><circle cx="610" cy="260" r="6" fill="#7fb0f0"/>
<rect x="656" y="160" width="28" height="70" fill="#13283a"/>
<circle cx="670" cy="195" r="27" fill="#fff" stroke="#2f6fd6" stroke-width="5"/><text x="670" y="186" text-anchor="middle" font-size="13" fill="#2f6fd6" font-weight="800">V</text>
<text id="vm" x="670" y="207" text-anchor="middle" font-size="15" fill="#1b2833" font-weight="800">12</text>
<rect x="318" y="262" width="64" height="76" fill="#13283a"/>
<line x1="330" y1="270" x2="330" y2="330" stroke="#fff" stroke-width="6"/><line x1="346" y1="284" x2="346" y2="316" stroke="#fff" stroke-width="10"/>
<line x1="356" y1="270" x2="356" y2="330" stroke="#fff" stroke-width="6"/><line x1="372" y1="284" x2="372" y2="316" stroke="#fff" stroke-width="10"/>
<line x1="318" y1="300" x2="330" y2="300" stroke="#9fb3c4" stroke-width="5"/><line x1="372" y1="300" x2="382" y2="300" stroke="#9fb3c4" stroke-width="5"/>
<text x="316" y="262" font-size="26" fill="#ff7a7a" font-weight="800">+</text><text x="376" y="262" font-size="26" fill="#7fb0f0" font-weight="800">−</text>
<text id="bl" x="350" y="364" text-anchor="middle" font-size="19" fill="#cfe0ec" font-weight="600">بطارية 12V</text>
<g id="dots"></g><text id="dl" x="350" y="40" text-anchor="middle" font-size="18" fill="#ffb347" font-weight="700">النقاط: حركة الإلكترونات (من القطب السالب إلى الموجب)</text>`;
const segs=[];let total=0;
for(let i=0;i<path.length-1;i++){const [x1,y1]=path[i],[x2,y2]=path[i+1];const l=Math.hypot(x2-x1,y2-y1);segs.push({x1,y1,x2,y2,l,s:total});total+=l}
const at=d=>{d=((d%total)+total)%total;for(const g of segs){if(d<=g.s+g.l){const t=(d-g.s)/g.l;return[g.x1+(g.x2-g.x1)*t,g.y1+(g.y2-g.y1)*t]}}return path[0]};
const N=26,dotsG=$('dots');dotsG.innerHTML=Array.from({length:N},()=>'<circle r="6"/>').join('');
const dots=[...dotsG.children];
let I=2,V=12,R=6,phase=0,mode='e',last=performance.now();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(t){const dt=Math.min(50,t-last);last=t;
  if(!reduce)phase+=dt*0.012*Math.min(I,8)*(mode==='e'?-1:1);
  dots.forEach((c,k)=>{const d=phase+k*total/N;const[x,y]=at(d);
    if((x>318&&x<382&&y>290)||Math.hypot(x-285,y-90)<36){c.setAttribute('opacity',0)}else{c.setAttribute('opacity',1)}
    c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('fill',mode==='e'?'#7fd3ff':'#ffb347')});
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
function graph(){const g=$('gr');const x0=40,y0=140,xm=284,ym=12;const Imax=8;
  const X=v=>x0+(v/24)*(xm-x0),Y=i=>y0-(Math.min(i,Imax)/Imax)*(y0-ym);const xe=Math.min(24,Imax*R);
  g.innerHTML=`<line x1="${x0}" y1="${y0}" x2="${xm}" y2="${y0}" stroke="currentColor" opacity=".5"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${ym}" stroke="currentColor" opacity=".5"/>
  <text x="${xm}" y="${y0+20}" font-size="14" text-anchor="end" fill="currentColor" font-weight="700">V → 24V</text><text x="${x0+8}" y="${ym+8}" font-size="14" text-anchor="start" fill="currentColor" font-weight="700">I (A) ↑ 8A</text>
  <line x1="${X(0)}" y1="${Y(0)}" x2="${X(xe)}" y2="${Y(xe/R)}" stroke="#7a1b2b" stroke-width="4"/>
  <circle cx="${X(V)}" cy="${Y(I)}" r="8" fill="#eea356" stroke="#fff" stroke-width="3"/>`}
function upd(){V=+$('v').value;R=+$('rr').value;I=V/R;
  $('vo').textContent=V+' V';$('ro').textContent=R+' Ω';$('io').textContent=fmt(I)+' A';
  $('ieq').textContent=`I = V / R = ${V} / ${R} = ${fmt(I)} A`;
  $('am').textContent=I.toFixed(2);$('vm').textContent=V;$('rl').textContent=`R = ${R} Ω`;$('bl').textContent=`بطارية ${V}V`;
  $('gl').setAttribute('opacity',Math.min(.95,(V*I)/120+.05).toFixed(2));
  $('hint').textContent=I>=4?'تيار كبير! لاحظوا توهج المقاومة (حرارة) بسبب تصادم الإلكترونات بذرات الموصل.':R>=20?'مقاومة كبيرة… لاحظوا أن التيار صغير والإلكترونات تتحرك ببطء.':'جرّبوا: ثبّتوا المقاومة وضاعفوا فرق الجهد… ماذا يحدث للتيار؟';
  graph()}
$('v').addEventListener('input',upd);$('rr').addEventListener('input',upd);
$('te').onclick=()=>{mode='e';$('te').classList.add('on');$('tc').classList.remove('on');$('dl').textContent='النقاط: حركة الإلكترونات (من القطب السالب إلى الموجب)'};
$('tc').onclick=()=>{mode='c';$('tc').classList.add('on');$('te').classList.remove('on');$('dl').textContent='النقاط: التيار الاصطلاحي (من القطب الموجب إلى السالب)'};
upd();
const F={V:['V = I × R','فرق الجهد = التيار × المقاومة'],I:['I = V / R','التيار = فرق الجهد ÷ المقاومة'],R:['R = V / I','المقاومة = فرق الجهد ÷ التيار']};
document.querySelectorAll('#trisvg g').forEach(g=>g.addEventListener('click',()=>{const k=g.dataset.k;
  ['V','I','R'].forEach(x=>$('l'+x).setAttribute('opacity',x===k?.25:1));$('fm').textContent=F[k][0];$('fmt').textContent=F[k][1]}));
}
