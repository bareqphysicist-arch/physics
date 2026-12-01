/* l3world.js — 3D school physics lab: room, teacher, hand, devices, wires, interaction (three.js r128) */
(function(){
const T=THREE,W={};window.W3=W;
const TOP=0.9; // table top height
let R,S,C,ray=new T.Raycaster(),mouse=new T.Vector2();
W.terms={};W.wires=[];W.devs={};W.pick=[];W.anim=[];W.TOP=TOP;
const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.05},o));
const box=(w,h,d,m)=>new T.Mesh(new T.BoxGeometry(w,h,d),m);
const cyl=(r1,r2,h,m,s=24)=>new T.Mesh(new T.CylinderGeometry(r1,r2,h,s),m);
const sph=(r,m,s=24)=>new T.Mesh(new T.SphereGeometry(r,s,Math.max(8,s*0.66|0)),m);
function shadow(o){o.traverse(x=>{if(x.isMesh){x.castShadow=true;x.receiveShadow=true}});return o}
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.userData={c,g,draw};return t}
W.ctex=ctex;
const FONT='"Alexandria","Segoe UI",Tahoma,Arial,sans-serif';
function label(text,{size=46,color='#fff',bg='rgba(14,26,43,.85)',h=.05}={}){
  const c=document.createElement('canvas'),g=c.getContext('2d');g.font=`700 ${size}px ${FONT}`;
  const w=Math.ceil(g.measureText(text).width)+size;c.width=w;c.height=size*1.6;
  g.font=`700 ${size}px ${FONT}`;g.fillStyle=bg;const r=size*.5;g.beginPath();g.moveTo(r,0);g.arcTo(w,0,w,c.height,r);g.arcTo(w,c.height,0,c.height,r);g.arcTo(0,c.height,0,0,r);g.arcTo(0,0,w,0,r);g.fill();
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(text,w/2,c.height/2+2);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false}));s.scale.set(h*w/c.height,h,1);s.renderOrder=5;return s}
W.label=label;

/* ---------------- init ---------------- */
W.init=function(el){
  R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;el.appendChild(R.domElement);
  S=new T.Scene();S.background=new T.Color(0x9fc3d8);S.fog=new T.Fog(0x9fc3d8,9,16);
  C=new T.PerspectiveCamera(62,1,.03,40);C.position.set(0,1.52,1.22);W.cam=C;W.scene=S;W.R=R;
  S.add(new T.HemisphereLight(0xfffaf0,0x6b5a48,.75));
  const d=new T.DirectionalLight(0xffffff,.65);d.position.set(-2.2,4,2.4);d.castShadow=true;d.shadow.mapSize.set(1024,1024);
  Object.assign(d.shadow.camera,{left:-1.6,right:1.6,top:1.3,bottom:-1.3,near:1,far:9});d.shadow.bias=-.0015;S.add(d);
  const p=new T.PointLight(0xfff2d8,.35,9);p.position.set(0,2.8,-.5);S.add(p);
  buildRoom();buildTable();buildTeacher();buildHand();
  W.look={yaw:0,pitch:-.27,ty:0,tp:-.27};
  addEventListener('resize',resize);resize();bindInput(el);
  let last=performance.now();
  (function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;
    W.look.yaw+=(W.look.ty-W.look.yaw)*.12;W.look.pitch+=(W.look.tp-W.look.pitch)*.12;
    const y=W.look.yaw,pc=W.look.pitch;C.lookAt(C.position.x+Math.sin(y)*Math.cos(pc),C.position.y+Math.sin(pc),C.position.z-Math.cos(y)*Math.cos(pc));
    W.anim.forEach(f=>f(dt,t/1000));animTeacher(dt,t/1000);animHand(dt);
    R.render(S,C);placeBubble();})(last);
};
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h);C.aspect=w/h;C.fov=(w/h<1.2?78:62)+(W.fovZ||0);C.updateProjectionMatrix()}
W.lookAt=(yaw,pitch)=>{W.look.ty=yaw;W.look.tp=pitch};
W.presets={table:[0,-.27],teacher:[.45,.03],board:[0,.13],left:[-1,-.02],right:[1.1,-.02]};

/* ---------------- room ---------------- */
function buildRoom(){
  const RW=8,RD=7,RH=3.1,ZF=-3.6,ZB=3.4;
  const floor=new T.Mesh(new T.PlaneGeometry(RW,RD),new T.MeshStandardMaterial({map:ctex(512,512,(g,w,h)=>{const n=8,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=(i+j)%2?'#d9d2c3':'#b9ae98';g.fillRect(i*s,j*s,s,s)}g.strokeStyle='#8f8676';g.lineWidth=2;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,h);g.moveTo(0,i*s);g.lineTo(w,i*s);g.stroke()}}),roughness:.85}));
  floor.material.map.wrapS=floor.material.map.wrapT=T.RepeatWrapping;floor.material.map.repeat.set(4,3.5);
  floor.rotation.x=-Math.PI/2;floor.position.z=(ZF+ZB)/2;floor.receiveShadow=true;S.add(floor);
  const wallTex=(w)=>ctex(1024,512,(g,W2,H)=>{g.fillStyle='#efe6cf';g.fillRect(0,0,W2,H);g.fillStyle='#3e7d62';g.fillRect(0,H*.62,W2,H*.38);g.fillStyle='#2f5f4a';g.fillRect(0,H*.6,W2,H*.03);
    g.globalAlpha=.06;for(let i=0;i<300;i++){g.fillStyle=i%2?'#000':'#fff';g.fillRect(Math.random()*W2,Math.random()*H*.6,3,3)}g.globalAlpha=1});
  const mk=(w,x,z,ry)=>{const t=wallTex(w);const m=new T.Mesh(new T.PlaneGeometry(w,RH),new T.MeshStandardMaterial({map:t,roughness:.95}));m.position.set(x,RH/2,z);m.rotation.y=ry;m.receiveShadow=true;S.add(m);return m};
  mk(RW,0,ZF,0);mk(RW,0,ZB,Math.PI);mk(RD,-RW/2,(ZF+ZB)/2,Math.PI/2);mk(RD,RW/2,(ZF+ZB)/2,-Math.PI/2);
  const ceil=new T.Mesh(new T.PlaneGeometry(RW,RD),M(0xf4f1ea,{roughness:1}));ceil.rotation.x=Math.PI/2;ceil.position.set(0,RH,(ZF+ZB)/2);S.add(ceil);
  [[-1.6,-1.5],[1.6,-1.5],[-1.6,1.2],[1.6,1.2]].forEach(([x,z])=>{const l=box(.12,.04,1.2,M(0xffffff,{emissive:0xfffbe8,emissiveIntensity:.9}));l.position.set(x,RH-.03,z);S.add(l)});
  // blackboard
  const bb=new T.Group();bb.position.set(0,1.75,ZF+.02);S.add(bb);
  const frame=box(3.5,1.32,.05,M(0x8b5a2b));bb.add(frame);
  W.boardTex=ctex(1400,520,()=>{});const board=new T.Mesh(new T.PlaneGeometry(3.36,1.2),new T.MeshStandardMaterial({map:W.boardTex,roughness:.9}));board.position.z=.03;bb.add(board);
  const tray=box(3.4,.04,.1,M(0x8b5a2b));tray.position.set(0,-.68,.06);bb.add(tray);
  for(let i=0;i<4;i++){const ch=cyl(.008,.008,.07,M(i?0xffffff:0xffe36b),8);ch.rotation.z=Math.PI/2;ch.position.set(-1.2+i*.12,-.645,.07);bb.add(ch)}
  // Iraqi flag
  const flag=new T.Mesh(new T.PlaneGeometry(.9,.6),new T.MeshStandardMaterial({side:T.DoubleSide,map:ctex(600,400,(g,w,h)=>{g.fillStyle='#ce1126';g.fillRect(0,0,w,h/3);g.fillStyle='#fff';g.fillRect(0,h/3,w,h/3);g.fillStyle='#000';g.fillRect(0,2*h/3,w,h/3);g.fillStyle='#007a3d';g.font=`700 80px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText('الله أكبر',w/2,h/2+4)})}));
  flag.position.set(-2.55,2.05,ZF+.03);S.add(flag);
  const pole=cyl(.015,.015,1.2,M(0xc9a227,{metalness:.6}));pole.position.set(-3.02,1.85,ZF+.05);S.add(pole);
  // teacher portrait (teacher.jpg next to the page)
  const pf=box(.5,.6,.03,M(0x6b4423));pf.position.set(-2.55,1.45,ZF+.03);S.add(pf);const pfl=label('أستاذ المادة 👨‍🔬',{size:30,h:.045});pfl.position.set(-2.55,1.19,ZF+.08);S.add(pfl);
  new T.TextureLoader().load('teacher.jpg',t=>{t.encoding=T.sRGBEncoding;const ph=new T.Mesh(new T.PlaneGeometry(.42,.476),new T.MeshBasicMaterial({map:t}));ph.position.set(-2.55,1.48,ZF+.05);S.add(ph)},undefined,()=>{pf.visible=false;pfl.visible=false});
  // clock
  W.clockTex=ctex(256,256,drawClock);const clk=new T.Mesh(new T.CircleGeometry(.22,40),new T.MeshStandardMaterial({map:W.clockTex}));clk.position.set(0,2.72,ZF+.03);S.add(clk);
  W.anim.push((()=>{let a=0;return dt=>{a+=dt;if(a>1){a=0;drawClock(W.clockTex.userData.g,256,256);W.clockTex.needsUpdate=true}}})());
  // posters & doodles
  const poster=(x,y,z,ry,w,h,draw)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:ctex(512,Math.round(512*h/w),draw),roughness:.9}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)};
  poster(2.45,1.85,ZF+.03,0,.95,.7,(g,w,h)=>{g.fillStyle='#fff8e1';g.fillRect(0,0,w,h);g.strokeStyle='#e07b2a';g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);g.fillStyle='#7a1b2b';g.textAlign='center';g.direction='rtl';g.font=`800 52px ${FONT}`;g.fillText('قانون أوم',w/2,80);g.font=`800 96px Georgia,serif`;g.direction='ltr';g.fillStyle='#0e1f33';g.fillText('V = I × R',w/2,210);g.direction='rtl';g.font=`600 34px ${FONT}`;g.fillStyle='#555';g.fillText('«فاصوليا فوق… تمن جوّه» 😄',w/2,300)});
  poster(-RW/2+.02,1.75,-1.6,Math.PI/2,1.1,.75,(g,w,h)=>{g.fillStyle='#fdfdfd';g.fillRect(0,0,w,h);g.textAlign='center';g.direction='rtl';g.fillStyle='#d62f3a';g.font=`800 50px ${FONT}`;g.fillText('⚠️ تعليمات المختبر',w/2,70);g.fillStyle='#222';g.font=`600 32px ${FONT}`;['المفتاح مفتوح قبل الربط','الأميتر توالي… الفولطميتر توازي','ممنوع تلمس السلك وهو حار 🔥','ممنوع الأكل… إلا قهوة الأستاذ ☕'].forEach((s,i)=>g.fillText('• '+s,w/2,140+i*58))});
  poster(-RW/2+.02,1.7,.7,Math.PI/2,.8,.6,(g,w,h)=>{g.fillStyle='#e8f4ff';g.fillRect(0,0,w,h);g.lineWidth=7;g.strokeStyle='#333';g.lineCap='round';
    // kid doodle: a bull 🐂
    g.fillStyle='#8d5a2b';g.beginPath();g.ellipse(250,230,120,70,0,0,7);g.fill();g.stroke();g.beginPath();g.arc(370,180,48,0,7);g.fill();g.stroke();
    g.beginPath();g.moveTo(350,140);g.quadraticCurveTo(330,90,300,100);g.moveTo(395,140);g.quadraticCurveTo(420,90,450,100);g.strokeStyle='#eee';g.stroke();g.strokeStyle='#333';
    [170,220,290,330].forEach(x=>{g.beginPath();g.moveTo(x,290);g.lineTo(x,350);g.stroke()});g.fillStyle='#000';g.beginPath();g.arc(385,175,6,0,7);g.fill();
    g.font=`700 40px ${FONT}`;g.textAlign='center';g.direction='rtl';g.fillStyle='#1f4f9a';g.fillText('ثور حمودي 🐂 — رسمة الصف الثالث ب',w/2,h-30)});
  poster(1.9,1.75,ZB-.02,Math.PI,1,.7,(g,w,h)=>{g.fillStyle='#fffbe6';g.fillRect(0,0,w,h);g.textAlign='center';g.direction='rtl';g.fillStyle='#0e1f33';g.font=`800 46px ${FONT}`;g.fillText('رموز الدائرة الكهربائية',w/2,64);g.lineWidth=6;g.strokeStyle='#0e1f33';
    const sy=[['بطارية',90],['مصباح',250],['مقاومة',410]];sy.forEach(([n,x])=>{g.font=`600 30px ${FONT}`;g.fillStyle='#333';g.fillText(n,x,300)});
    g.beginPath();g.moveTo(40,180);g.lineTo(80,180);g.moveTo(80,140);g.lineTo(80,220);g.moveTo(100,160);g.lineTo(100,200);g.moveTo(100,180);g.lineTo(140,180);g.stroke();
    g.beginPath();g.arc(250,180,40,0,7);g.moveTo(222,152);g.lineTo(278,208);g.moveTo(278,152);g.lineTo(222,208);g.stroke();
    g.beginPath();g.moveTo(350,180);for(let i=0;i<6;i++)g.lineTo(365+i*15,i%2?150:210);g.lineTo(470,180);g.stroke()});
  poster(-1.9,1.7,ZB-.02,Math.PI,.7,.5,(g,w,h)=>{g.fillStyle='#ffe9ee';g.fillRect(0,0,w,h);g.textAlign='center';g.direction='rtl';g.fillStyle='#c2185b';g.font=`700 44px ${FONT}`;g.fillText('حمودي + الفيزياء ❤️',w/2,120);g.fillStyle='#555';g.font=`600 30px ${FONT}`;g.fillText('(مكتوبة بقلم أحمر… مجهول الفاعل 🕵️)',w/2,200);g.font=`700 70px serif`;g.fillText('⚡💡🔋',w/2,300)});

  // scientists wall (right side) — images in sci/
  (()=>{const X=RW/2-.02,SCI=[['newton','إسحاق نيوتن','قوانين الحركة والجاذبية'],['faraday','مايكل فاراداي','الحث الكهرومغناطيسي'],['oersted','هانز أورستد','التيار يولّد مغناطيسية'],
    ['najla','نجلة عماد 🇮🇶','بطلة ذهبية باريس 2024 🥇',1],['tesla','نيكولا تسلا','التيار المتناوب'],['einstein','ألبرت آينشتاين','النسبية والضوء'],['curie','ماري كوري','النشاط الإشعاعي']];
    const ban=label('علماء ومُلهِمون ✨',{size:46,h:.16,bg:'rgba(122,27,43,.92)'});ban.position.set(X-.06,2.62,-.3);S.add(ban);
    SCI.forEach(([f,n,d,star],i)=>{const z=-2.85+i*.85,w=star?.7:.62,h=star?.9:.8,y=1.82;
      const fr=box(.04,h+.08,w+.08,M(star?0xd4a72c:0x5a3a1e,star?{metalness:.5,roughness:.35}:{}));fr.position.set(X-.02,y,z);S.add(fr);
      const pl=label(n,{size:34,h:.1,bg:star?'rgba(160,110,20,.95)':'rgba(14,26,43,.88)'});pl.position.set(X-.07,y-h/2-.11,z);S.add(pl);
      const dl=label(d,{size:26,h:.068,bg:'rgba(255,255,255,.9)',color:'#222'});dl.position.set(X-.07,y-h/2-.22,z);S.add(dl);
      new T.TextureLoader().load((window.L3SCI&&L3SCI[f])||'sci/'+f+'.jpg',t=>{t.encoding=T.sRGBEncoding;const ph=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));ph.position.set(X-.045,y,z);ph.rotation.y=-Math.PI/2;S.add(ph)},undefined,()=>{})})})();
  // window
  const win=new T.Mesh(new T.PlaneGeometry(1.8,1.1),new T.MeshBasicMaterial({map:ctex(512,320,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#7ec3ff');gr.addColorStop(1,'#d8f0ff');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff';[[90,70],[300,110],[420,60]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,28,0,7);g.arc(x+30,y-10,34,0,7);g.arc(x+64,y,26,0,7);g.fill()});g.fillStyle='#3f8f3f';g.fillRect(0,h-60,w,60);g.fillStyle='#2e6b2e';for(let i=0;i<9;i++){g.beginPath();g.arc(30+i*60,h-60,30,Math.PI,0);g.fill()}g.fillStyle='#c9a46b';g.fillRect(380,h-150,16,90);g.fillStyle='#2e7d32';g.beginPath();g.arc(388,h-160,50,0,7);g.fill()})}));
  win.position.set(-RW/2+.03,1.75,-.4+1.7);win.rotation.y=Math.PI/2;S.add(win);
  const wf=box(.06,1.18,1.88,M(0xffffff));wf.position.set(-RW/2+.02,1.75,1.3);S.add(wf);const wb=box(.07,1.1,.04,M(0xffffff));wb.position.set(-RW/2+.04,1.75,1.3);S.add(wb);
  // cabinet with beakers
  const cab=box(1.4,1.0,.45,M(0x9a6a3b));cab.position.set(-2.9,.5,-3.3);S.add(shadow(cab));
  for(let i=0;i<5;i++){const b=cyl(.05,.05,.14,new T.MeshStandardMaterial({color:[0x7fdbff,0xffe066,0xff7aa2,0x9cff9c,0xffffff][i],transparent:true,opacity:.65,roughness:.1}),16);b.position.set(-3.45+i*.25,1.07,-3.3);S.add(b)}
  // student desks (classroom feel)
  const desk=(x,z)=>{const g=new T.Group();const top=box(.9,.04,.5,M(0x7a5233));top.position.y=.74;g.add(top);[[-.4,-.2],[.4,-.2],[-.4,.2],[.4,.2]].forEach(([a,b])=>{const l=cyl(.02,.02,.74,M(0x444444),8);l.position.set(a,.37,b);g.add(l)});
    const ch=box(.42,.04,.4,M(0x2f6fd6));ch.position.set(0,.45,.42);g.add(ch);const bk=box(.42,.4,.04,M(0x2f6fd6));bk.position.set(0,.66,.62);g.add(bk);g.position.set(x,0,z);S.add(shadow(g))};
  [[-2.6,-.9],[2.6,-.9],[-2.6,.5],[2.6,.5],[-2.6,1.9],[2.6,1.9]].forEach(([x,z])=>desk(x,z));
  // teacher desk
  const td=box(1.3,.76,.6,M(0x6b4423));td.position.set(-1.6,.38,-2.6);S.add(shadow(td));
  const books=[0xd62f3a,0x2f6fd6,0x1f9d57];books.forEach((c,i)=>{const b=box(.25,.05,.18,M(c));b.position.set(-1.9,.79+i*.05,-2.6);b.rotation.y=i*.2;S.add(b)});
  const mug=cyl(.045,.04,.1,M(0xffffff),16);mug.position.set(-1.3,.81,-2.55);S.add(mug);
}
function drawClock(g,w,h){const d=new Date();g.clearRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(w/2,h/2,w/2-6,0,7);g.fill();g.lineWidth=10;g.strokeStyle='#222';g.stroke();
  g.save();g.translate(w/2,h/2);for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.fillStyle='#222';g.fillRect(-3,-w/2+16,6,18)}
  const hand=(a,l,wd)=>{g.save();g.rotate(a);g.lineWidth=wd;g.lineCap='round';g.beginPath();g.moveTo(0,10);g.lineTo(0,-l);g.stroke();g.restore()};
  hand((d.getHours()%12+d.getMinutes()/60)*Math.PI/6,60,9);hand(d.getMinutes()*Math.PI/30,88,6);g.strokeStyle='#d62f3a';hand(d.getSeconds()*Math.PI/30,92,3);g.restore()}
W.drawBoard=function(title,lines){const t=W.boardTex,g=t.userData.g,w=1400,h=520;
  g.fillStyle='#1f3d2b';g.fillRect(0,0,w,h);g.globalAlpha=.08;for(let i=0;i<60;i++){g.fillStyle='#fff';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,80,10,Math.random(),0,7);g.fill()}g.globalAlpha=1;
  g.textAlign='center';g.direction='rtl';g.fillStyle='#fffde7';g.font=`800 70px ${FONT}`;g.fillText(title,w/2,95);
  g.fillStyle='#ffe36b';g.fillRect(w/2-260,118,520,5);
  g.font=`600 46px ${FONT}`;lines.forEach((s,i)=>{g.fillStyle=i%2?'#bdf0ff':'#fffde7';g.fillText(s,w/2,200+i*72)});
  g.font=`500 30px ${FONT}`;g.fillStyle='#9fd3b0';g.textAlign='left';g.direction='ltr';g.fillText(new Date().toLocaleDateString('ar-IQ'),30,h-25);
  t.needsUpdate=true};

/* ---------------- table ---------------- */
function buildTable(){
  const g=new T.Group();const top=box(2.5,.06,1.25,M(0x3b3f44,{roughness:.4}));top.position.y=TOP-.03;g.add(top);
  const edge=box(2.54,.03,1.29,M(0x9a6a3b));edge.position.y=TOP-.075;g.add(edge);
  const cab=box(2.4,.8,1.1,M(0xb07a45));cab.position.y=.42;g.add(cab);
  for(let i=0;i<3;i++){const dr=box(.7,.3,.01,M(0x9a6a3b));dr.position.set(-.8+i*.8,.55,.556);g.add(dr);const kn=sph(.02,M(0xcccccc,{metalness:.8}));kn.position.set(-.8+i*.8,.55,.57);g.add(kn)}
  const sock=box(.2,.12,.03,M(0xffffff));sock.position.set(.9,TOP+.06,-.6);g.add(sock);
  S.add(shadow(g));W.tableTop=top;
  W.tablePlane=new T.Plane(new T.Vector3(0,1,0),-TOP);
}

/* ---------------- teacher (cartoon) ---------------- */
const TCH={};
function buildTeacher(){
  const g=new T.Group();g.position.set(1.32,0,-1.5);g.rotation.y=-.55;S.add(g);TCH.g=g;
  const skin=M(0xe0ae86),suit=M(0xf3f5f6,{roughness:.8}),shirt=M(0x1b1b1b),dark=M(0x2a1d15),trou=M(0x2b2b2b);
  [-.1,.1].forEach(x=>{const l=cyl(.065,.06,.85,trou,12);l.position.set(x,.43,0);g.add(l);const sh=box(.11,.07,.22,dark);sh.position.set(x,.035,.04);g.add(sh)});
  const body=new T.Group();body.position.y=.85;g.add(body);TCH.body=body;
  const tor=cyl(.2,.17,.58,suit,20);tor.position.y=.29;body.add(tor);tor.scale.z=.72;
  const sf=box(.12,.5,.02,shirt);sf.position.set(0,.31,.142);body.add(sf);
  const lap=s=>{const l=box(.05,.34,.015,M(0xdfe3e6));l.position.set(.075*s,.36,.15);l.rotation.z=.25*s;body.add(l)};lap(1);lap(-1);
  const clip=box(.012,.05,.01,M(0x2f6fd6));clip.position.set(-.1,.47,.152);body.add(clip);
  const badge=new T.Mesh(new T.PlaneGeometry(.16,.05),new T.MeshBasicMaterial({map:ctex(320,100,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#0e1f33';c.font=`800 44px ${FONT}`;c.textAlign='center';c.direction='rtl';c.fillText('أ. بارق',w/2,66)})}));badge.position.set(-.1,.42,.15);badge.rotation.y=.25;body.add(badge);
  const arm=(s)=>{const a=new T.Group();a.position.set(.22*s,.52,0);const up=cyl(.055,.05,.5,suit,12);up.position.y=-.25;a.add(up);const hd=sph(.055,skin,12);hd.position.y=-.52;a.add(hd);body.add(a);return a};
  TCH.armL=arm(-1);TCH.armR=arm(1);TCH.armR.rotation.z=.15;TCH.armL.rotation.z=-.12;
  const stick=cyl(.008,.008,.7,M(0x8b5a2b),8);stick.position.set(0,-.55,.2);stick.rotation.x=1.2;TCH.armR.add(stick);
  const head=new T.Group();head.position.y=.6+.19;body.add(head);TCH.head=head;
  const hd=sph(.19,skin,28);hd.scale.set(1,1.08,1);head.add(hd);
  const hair=sph(.198,M(0x16100b,{roughness:.9}),28);hair.scale.set(1.04,.68,1.04);hair.position.set(0,.09,-.02);head.add(hair);
  const ear=s=>{const e=sph(.045,skin,12);e.position.set(.19*s,0,0);e.scale.z=.6;head.add(e)};ear(1);ear(-1);
  const eye=s=>{const w=sph(.035,M(0xffffff),12);w.position.set(.065*s,.03,.165);head.add(w);const p=sph(.018,dark,10);p.position.set(.065*s,.03,.195);head.add(p);return p};
  TCH.eyes=[eye(1),eye(-1)];
  const brow=s=>{const b=box(.07,.014,.02,dark);b.position.set(.065*s,.09,.18);b.rotation.z=-.15*s;head.add(b);return b};TCH.brows=[brow(1),brow(-1)];
  const gl=s=>{const r=new T.Mesh(new T.TorusGeometry(.045,.006,8,20),M(0xaeb6bf,{metalness:.6}));r.position.set(.065*s,.03,.19);head.add(r)};gl(1);gl(-1);
  const br=box(.04,.007,.007,M(0xaeb6bf,{metalness:.6}));br.position.set(0,.035,.2);head.add(br);
  const nose=sph(.035,M(0xc98d56),12);nose.position.set(0,-.02,.2);nose.scale.set(.9,1,1.2);head.add(nose);
  const beard=sph(.188,dark,24);beard.scale.set(1.02,.55,.98);beard.position.set(0,-.11,.012);head.add(beard);
  const mus=new T.Mesh(new T.TorusGeometry(.06,.018,8,16,Math.PI),dark);mus.position.set(0,-.06,.2);mus.rotation.z=Math.PI;head.add(mus);
  const mouth=new T.Mesh(new T.TorusGeometry(.04,.011,8,16,Math.PI),M(0xffffff));mouth.position.set(0,-.095,.205);mouth.rotation.z=Math.PI;head.add(mouth);TCH.mouth=mouth;
  shadow(g);TCH.talk=0;TCH.mood='happy';TCH.headTop=new T.Vector3();
}
function animTeacher(dt,t){if(!TCH.g)return;
  TCH.body.rotation.z=Math.sin(t*1.2)*.02;TCH.head.rotation.y=Math.sin(t*.7)*.15+.1;
  const talk=TCH.talk>0;if(talk)TCH.talk-=dt;
  TCH.mouth.scale.y=talk?.6+Math.abs(Math.sin(t*14))*1.2:1;
  const angry=TCH.mood==='angry',wow=TCH.mood==='wow';
  TCH.armR.rotation.x=talk?-1.2+Math.sin(t*5)*.25:-.1;TCH.armR.rotation.z=talk?.4:.15;
  TCH.armL.rotation.x=angry&&talk?-.6+Math.sin(t*9)*.3:0;
  TCH.head.rotation.z=angry&&talk?Math.sin(t*12)*.12:0;
  TCH.brows[0].rotation.z=angry?.45:wow?-.4:-.15;TCH.brows[1].rotation.z=angry?-.45:wow?.4:.15;
  TCH.brows.forEach(b=>b.position.y=wow?.11:.09);
  TCH.head.getWorldPosition(TCH.headTop);TCH.headTop.y+=.22;
}
W.teacherSay=(ms,mood)=>{TCH.talk=ms/1000;TCH.mood=mood||'happy'};
/* speech bubble positioning */
const tmp=new T.Vector3();
function placeBubble(){const b=W.bubbleEl;if(!b||b.hidden)return;tmp.copy(TCH.headTop).project(C);
  const vis=tmp.z<1&&tmp.x>-1.2&&tmp.x<1.2&&tmp.y>-1.2&&tmp.y<1.3;
  if(!vis){b.classList.add('dock');b.style.left='';b.style.top='';return}
  b.classList.remove('dock');const x=(tmp.x+1)/2*innerWidth,y=(1-tmp.y)/2*innerHeight;
  const bw=b.offsetWidth,bh=b.offsetHeight;let L=x-bw+40,Tp=y-bh-14;L=Math.max(8,Math.min(innerWidth-bw-8,L));Tp=Math.max(56,Tp);b.style.left=L+'px';b.style.top=Tp+'px'}

/* ---------------- hand ---------------- */
const HAND={};
function buildHand(){const g=new T.Group(),sk=M(0xe0ac7a),sl=M(0x2f6fd6);
  const palm=box(.075,.022,.085,sk);g.add(palm);
  const f=(x,l,z0,ang)=>{const c=cyl(.0095,.009,l,sk,8);c.rotation.x=Math.PI/2;c.position.set(x,-.004,-.0425-l/2+z0);c.rotation.z=0;g.add(c);return c};
  HAND.index=f(.026,.07,0);f(.009,.045,.012).rotation.x=Math.PI/2+.9;f(-.009,.043,.012).rotation.x=Math.PI/2+.9;f(-.026,.038,.014).rotation.x=Math.PI/2+.9;
  const th=cyl(.01,.01,.045,sk,8);th.position.set(.045,-.002,.005);th.rotation.set(Math.PI/2,0,-.8);g.add(th);
  const sleeve=cyl(.04,.045,.16,sl,12);sleeve.rotation.x=Math.PI/2;sleeve.position.z=.12;g.add(sleeve);
  g.scale.setScalar(.9);g.visible=false;shadow(g);S.add(g);HAND.g=g;HAND.target=new T.Vector3(0,TOP+.12,.3);HAND.press=0;g.position.copy(HAND.target);
}
function animHand(dt){const g=HAND.g;if(!g)return;g.position.lerp(HAND.target,.35);
  if(HAND.press>0)HAND.press-=dt*4;const p=Math.max(0,HAND.press);
  g.rotation.set(-.35-p*.5,0,0);g.position.y-=p*.03}
W.handTo=(p,lift=.05)=>{HAND.g.visible=true;HAND.target.set(p.x+.01,p.y+lift,p.z+.075)};
W.handPress=()=>{HAND.press=1};

/* ---------------- terminals ---------------- */
const hitMat=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
function terminal(parent,devId,t,x,y,z,pol){
  const col=pol==='+'?0xd62f3a:pol==='-'?0x1b1b1b:0xc9a227;
  const g=new T.Group();g.position.set(x,y,z);
  const post=cyl(.013,.015,.03,M(0xb8b8b8,{metalness:.8,roughness:.3}),10);post.position.y=.015;g.add(post);
  const cap=cyl(.022,.022,.018,M(col,{roughness:.4}),18);cap.position.y=.035;g.add(cap);
  const hit=sph(.045,hitMat,8);hit.position.y=.03;g.add(hit);
  parent.add(g);const id=devId+'.'+t;W.terms[id]={g,cap,devId,t,col};hit.userData={kind:'term',id};W.pick.push(hit);return g}
W.termPos=(id,v=new T.Vector3())=>{W.terms[id].cap.getWorldPosition(v);v.y+=.008;return v};
const _p=new T.Vector3();
W.termAt=(cx,cy,skip)=>{let best=null,bd=Math.max(30,Math.min(innerWidth,innerHeight)*.05);
  for(const id in W.terms){if(id===skip)continue;W.terms[id].cap.getWorldPosition(_p);_p.project(C);if(_p.z>1)continue;
    const x=(_p.x+1)/2*innerWidth,y=(1-_p.y)/2*innerHeight,d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;best=id}}return best};
let hovT=null;W.setHover=id=>{if(hovT===id)return;if(hovT&&W.terms[hovT]){W.terms[hovT].cap.scale.setScalar(1);if(hovT!==W.selId)W.terms[hovT].cap.material.emissive.setHex(0)}
  hovT=id;if(id&&W.terms[id]){W.terms[id].cap.scale.setScalar(1.6);if(id!==W.selId)W.terms[id].cap.material.emissive.setHex(0x44ff88)}};

/* ---------------- wires ---------------- */
const WCOL=[0xd62f3a,0x1b1b1b,0x2f6fd6,0xf4c20d,0x1f9d57,0xff7a00];let wci=0;
function wireCurve(a,b){const mid=a.clone().add(b).multiplyScalar(.5);const d=a.distanceTo(b);mid.y=Math.max(a.y,b.y)+.04+d*.12;
  const q1=a.clone().lerp(mid,.5);q1.y=mid.y-.01;const q2=b.clone().lerp(mid,.5);q2.y=mid.y-.01;return new T.CatmullRomCurve3([a,q1,mid,q2,b])}
W.addWire=function(a,b,thick){const pa=W.termPos(a),pb=W.termPos(b);const col=thick?0xb87333:WCOL[wci++%WCOL.length];
  const m=new T.Mesh(new T.TubeGeometry(wireCurve(pa,pb),40,thick?.011:.0065,8),M(col,{roughness:.45,metalness:thick?.6:0,emissive:0x000000}));
  m.castShadow=true;S.add(m);const w={a,b,m,thick};m.userData={kind:'wire',w};W.pick.push(m);W.wires.push(w);return w};
W.removeWire=function(w){S.remove(w.m);w.m.geometry.dispose();W.pick.splice(W.pick.indexOf(w.m),1);W.wires.splice(W.wires.indexOf(w),1)};
W.refreshWires=function(){W.wires.forEach(w=>{w.m.geometry.dispose();w.m.geometry=new T.TubeGeometry(wireCurve(W.termPos(w.a),W.termPos(w.b)),40,w.thick?.011:.0065,8)})};
W.glowWires=v=>W.wires.forEach(w=>w.m.material.emissive.setHex(v?0x661100:0));
let rubber=null;
W.rubber=function(fromId,to){if(rubber){S.remove(rubber);rubber.geometry.dispose();rubber=null}if(!fromId)return;
  rubber=new T.Mesh(new T.TubeGeometry(wireCurve(W.termPos(fromId),to),20,.005,6),M(0xffb347,{emissive:0x553300}));S.add(rubber)};

/* ---------------- devices ---------------- */
const B={};W.B=B;
function meterFace(kind){return ctex(256,190,(g,w,h)=>drawMeter(g,w,h,kind,0,1))}
function drawMeter(g,w,h,kind,val,max){g.fillStyle='#f7f3e8';g.fillRect(0,0,w,h);g.strokeStyle='#333';g.lineWidth=3;
  const cx=w/2,cy=h*.78,r=h*.62;g.beginPath();g.arc(cx,cy,r,Math.PI*1.15,Math.PI*1.85);g.stroke();
  for(let i=0;i<=10;i++){const a=Math.PI*1.15+i*Math.PI*.07;g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a)*(r-(i%5?10:18)),cy+Math.sin(a)*(r-(i%5?10:18)));g.stroke()}
  g.fillStyle='#333';g.font='700 15px Arial';g.textAlign='center';['0',(max/2)+'',max+''].forEach((s,i)=>{const a=Math.PI*1.15+i*Math.PI*.35;g.fillText(s,cx+Math.cos(a)*(r-32),cy+Math.sin(a)*(r-32)+5)});
  g.fillStyle=kind==='A'?'#d62f3a':'#2f6fd6';g.font='800 34px Arial';g.fillText(kind,cx,cy-r*.38);
  const fr=Math.max(-.08,Math.min(1.05,val/max)),a=Math.PI*1.15+fr*Math.PI*.7;g.strokeStyle='#c0392b';g.lineWidth=3.5;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6));g.stroke();
  g.fillStyle='#222';g.beginPath();g.arc(cx,cy,7,0,7);g.fill();
  g.fillStyle='#0b1626';g.fillRect(w/2-62,h-38,124,30);g.fillStyle='#ffd36b';g.font='700 21px "Courier New",monospace';g.fillText((Math.abs(val)<10?val.toFixed(2):val.toFixed(1))+' '+kind,w/2,h-16)}
B.meter=(d,kind)=>{const g=new T.Group();const body=box(.16,.12,.1,M(kind==='A'?0xb3261e:0x1f4f9a));body.position.y=.06;g.add(body);
  const tex=meterFace(kind);const face=new T.Mesh(new T.PlaneGeometry(.14,.104),new T.MeshBasicMaterial({map:tex}));face.position.set(0,.068,.0505);g.add(face);
  const slope=box(.16,.02,.1,M(0x222222));slope.position.set(0,.005,0);g.add(slope);
  terminal(g,d.id,'a',.05,.0,.075,'+');terminal(g,d.id,'b',-.05,.0,.075,'-');
  const pl=label('+',{size:40,color:'#ff5c7a',bg:'rgba(0,0,0,0)',h:.035});pl.position.set(.05,.07,.1);g.add(pl);const nl=label('−',{size:40,color:'#ddd',bg:'rgba(0,0,0,0)',h:.035});nl.position.set(-.05,.07,.1);g.add(nl);
  d.face=tex;d.max=d.max||(kind==='A'?3:15);d.show=v=>{drawMeter(tex.userData.g,256,190,kind,v,d.max);tex.needsUpdate=true};d.show(0);return g};
B.am=d=>B.meter(d,'A');B.vm=d=>B.meter(d,'V');
B.bat=d=>{const g=new T.Group(),big=d.E>=12;const w=big?.3:.2,h=big?.2:.13,dp=big?.18:.12;
  const body=box(w,h,dp,M(big?0x1b1b1b:0x2f5d3a,{roughness:.5}));body.position.y=h/2;g.add(body);
  const lid=box(w+.01,.02,dp+.01,M(big?0x333333:0x234a2e));lid.position.y=h+.01;g.add(lid);
  const st=new T.Mesh(new T.PlaneGeometry(w*.8,h*.5),new T.MeshBasicMaterial({map:ctex(256,128,(c,W2,H)=>{c.fillStyle=big?'#f4c20d':'#fff';c.fillRect(0,0,W2,H);c.fillStyle='#111';c.font=`800 52px Arial`;c.textAlign='center';c.fillText(d.E+'V',W2/2,62);c.font=`700 26px ${FONT}`;c.direction='rtl';c.fillText(big?'بطارية سيارة 🚗':'بطارية',W2/2,108)})}));
  st.position.set(0,h*.5,dp/2+.001);g.add(st);
  if(big){const hd=new T.Mesh(new T.TorusGeometry(.06,.008,8,16,Math.PI),M(0x111111));hd.position.set(0,h+.02,0);g.add(hd)}
  terminal(g,d.id,'a',w*.32,h+.02,0,'+');terminal(g,d.id,'b',-w*.32,h+.02,0,'-');
  const p=label('+',{size:40,color:'#ff5c7a',bg:'rgba(0,0,0,0)',h:.04});p.position.set(w*.32,h+.1,0);g.add(p);const n=label('−',{size:40,color:'#ccc',bg:'rgba(0,0,0,0)',h:.04});n.position.set(-w*.32,h+.1,0);g.add(n);
  d.spark=sparks(g,new T.Vector3(0,h+.05,0));return g};
B.cell=d=>{const g=new T.Group();const base=box(.2,.02,.07,M(0x6b4423));base.position.y=.01;g.add(base);
  const body=cyl(.028,.028,.13,M(0x1f9d57),20);body.rotation.z=Math.PI/2;body.position.y=.05;g.add(body);
  const cap=cyl(.01,.01,.012,M(0xcccccc,{metalness:.8}),10);cap.rotation.z=Math.PI/2;cap.position.set(.071,.05,0);g.add(cap);
  const lb=label('1.5V',{size:34,h:.03});lb.position.set(0,.1,0);g.add(lb);
  terminal(g,d.id,'a',.09,.02,0,'+');terminal(g,d.id,'b',-.09,.02,0,'-');
  return g};
B.sw=d=>{const g=new T.Group();const base=box(.16,.02,.07,M(0x6b4423));base.position.y=.01;g.add(base);
  const hinge=new T.Group();hinge.position.set(-.05,.04,0);g.add(hinge);const lev=box(.11,.008,.016,M(0xc9a227,{metalness:.7}));lev.position.x=.055;hinge.add(lev);
  const knob=sph(.014,M(0x111111));knob.position.x=.11;hinge.add(knob);
  const clip=box(.01,.02,.02,M(0xc9a227,{metalness:.7}));clip.position.set(.06,.035,0);g.add(clip);
  terminal(g,d.id,'a',-.05,.02,.025);terminal(g,d.id,'b',.06,.02,.025);
  const hit=box(.17,.06,.08,hitMat);hit.position.y=.04;hit.userData={kind:'sw',id:d.id};g.add(hit);W.pick.push(hit);
  d.vis=()=>{hinge.rotation.z=d.on?0:1.0};d.vis();return g};
B.bulb=d=>{const g=new T.Group();const base=box(.11,.025,.09,M(0x6b4423));base.position.y=.0125;g.add(base);
  const sock=cyl(.022,.025,.04,M(0x888888,{metalness:.7}),16);sock.position.y=.045;g.add(sock);
  const gm=new T.MeshStandardMaterial({color:0xfff6d5,transparent:true,opacity:.55,roughness:.1,emissive:0xffcc55,emissiveIntensity:0});
  const glass=sph(.045,gm,24);glass.position.y=.1;g.add(glass);
  const fil=new T.Mesh(new T.TorusGeometry(.012,.002,6,12,Math.PI),new T.MeshBasicMaterial({color:0x553300}));fil.position.y=.095;g.add(fil);
  const L=new T.PointLight(0xffd27a,0,1.4);L.position.y=.12;g.add(L);
  terminal(g,d.id,'a',.035,.025,.03);terminal(g,d.id,'b',-.035,.025,.03);
  glass.userData={kind:'bulb',id:d.id};W.pick.push(glass);
  d.glow=b=>{const on=d.on!==false;glass.visible=on;fil.visible=on;gm.emissiveIntensity=on?Math.min(2.2,b*1.6):0;fil.material.color.setHex(b>.08&&on?0xffee88:0x553300);L.intensity=on?Math.min(1.6,b*1.2):0};d.glow(0);
  if(d.lbl){const l=label(d.lbl,{size:34,h:.03});l.position.set(0,.18,0);g.add(l)}return g};
B.res=d=>{const g=new T.Group();[-.07,.07].forEach(x=>{const s=box(.03,.03,.05,M(0x6b4423));s.position.set(x,.015,0);g.add(s)});
  const body=cyl(.016,.016,.1,M(0xe8d5a3),16);body.rotation.z=Math.PI/2;body.position.y=.045;g.add(body);
  [-.03,-.012,.006,.028].forEach((x,i)=>{const r=cyl(.0168,.0168,.006,M([0x8b4513,0x111111,0xd62f3a,0xc9a227][(i+d.R)%4]),16);r.rotation.z=Math.PI/2;r.position.set(x,.045,0);g.add(r)});
  const leg=cyl(.002,.002,.15,M(0xaaaaaa,{metalness:.8}),6);leg.rotation.z=Math.PI/2;leg.position.y=.045;g.add(leg);
  terminal(g,d.id,'a',.07,.03,0);terminal(g,d.id,'b',-.07,.03,0);
  const l=label(d.lbl||'R = ؟',{size:34,h:.03});l.position.set(0,.1,0);g.add(l);return g};
B.fan=d=>{const g=new T.Group();const base=cyl(.07,.08,.025,M(0x1f6f78),20);base.position.y=.0125;g.add(base);
  const pole=cyl(.012,.012,.18,M(0xcccccc,{metalness:.6}),10);pole.position.y=.11;g.add(pole);
  const mot=sph(.035,M(0x1f6f78));mot.position.set(0,.21,0);mot.scale.z=1.3;g.add(mot);
  const rot=new T.Group();rot.position.set(0,.21,.05);g.add(rot);for(let i=0;i<3;i++){const bl=box(.025,.09,.004,M(0x9ad0ff,{transparent:true,opacity:.85}));bl.position.y=.05;const p=new T.Group();p.rotation.z=i*2.094;p.add(bl);rot.add(p)}
  const cage=new T.Mesh(new T.TorusGeometry(.11,.003,6,30),M(0xdddddd,{metalness:.6}));cage.position.copy(rot.position);g.add(cage);
  terminal(g,d.id,'a',.045,.025,.04);terminal(g,d.id,'b',-.045,.025,.04);
  let w=0;d.spin=p=>{d.p=p};W.anim.push(dt=>{w+=(Math.min(40,(d.p||0)*1.6)-w)*dt*1.5;rot.rotation.z+=w*dt});
  const l=label('مروحة',{size:32,h:.028});l.position.set(0,.36,0);g.add(l);return g};
B.kettle=d=>{const g=new T.Group();const plate=cyl(.07,.075,.02,M(0x222222),24);plate.position.y=.01;g.add(plate);
  const body=cyl(.055,.065,.16,M(0xf2f2f2,{roughness:.3}),24);body.position.y=.1;g.add(body);
  const lid=cyl(.04,.05,.02,M(0x333333),20);lid.position.y=.19;g.add(lid);
  const sp=cyl(.012,.018,.07,M(0xf2f2f2),10);sp.position.set(.07,.14,0);sp.rotation.z=-1;g.add(sp);
  const hd=new T.Mesh(new T.TorusGeometry(.045,.01,8,16,Math.PI),M(0x333333));hd.position.set(-.07,.11,0);hd.rotation.z=Math.PI/2;g.add(hd);
  const led=sph(.008,M(0x330000,{emissive:0xff2200,emissiveIntensity:0}));led.position.set(0,.03,.07);g.add(led);
  terminal(g,d.id,'a',.05,.02,.06);terminal(g,d.id,'b',-.05,.02,.06);
  const steam=[];for(let i=0;i<10;i++){const s=sph(.012,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}),8);s.position.set(.1,.18,0);g.add(s);steam.push({s,t:Math.random()})}
  const cup=new T.Group();const c1=cyl(.03,.025,.05,M(0xffffff),16);c1.position.y=.025;cup.add(c1);const cf=cyl(.027,.027,.004,M(0x4b2a14),16);cf.position.y=.048;cup.add(cf);
  const ch=new T.Mesh(new T.TorusGeometry(.015,.004,6,12),M(0xffffff));ch.position.set(.034,.028,0);cup.add(ch);cup.position.set(.13,0,.05);cup.visible=false;g.add(cup);d.cup=cup;
  const tl=label('🌡 20°C',{size:30,h:.028});tl.position.set(0,.27,0);g.add(tl);d.tl=tl;
  d.T=20;d.heat=(p,dt)=>{d.T=Math.max(20,Math.min(100,d.T+p*dt*0.09-(d.T-20)*dt*.01));led.material.emissiveIntensity=p>1?1:0;
    const hot=Math.max(0,(d.T-60)/40);steam.forEach(o=>{o.t+=dt*(.4+hot);if(o.t>1)o.t=0;o.s.position.set(.1+o.t*.03,.18+o.t*.15,Math.sin(o.t*9)*.01);o.s.material.opacity=hot*(1-o.t)*.7;o.s.scale.setScalar(1+o.t*2)})};
  d.setT=()=>{const t=Math.round(d.T);if(t!==d._t){d._t=t;g.remove(d.tl);d.tl=label('🌡 '+t+'°C',{size:30,h:.028});d.tl.position.set(0,.27,0);g.add(d.tl)}};
  const l=label('كتلي القهوة ☕',{size:30,h:.028});l.position.set(0,.31,0);g.add(l);return g};
B.nich=d=>{const g=new T.Group(),Lm=.9;const bd=box(Lm+.12,.02,.12,M(0xc59a63));bd.position.y=.01;g.add(bd);
  const sc=new T.Mesh(new T.PlaneGeometry(Lm,.04),new T.MeshBasicMaterial({map:ctex(1024,48,(c,w,h)=>{c.fillStyle='#f7e9c6';c.fillRect(0,0,w,h);c.fillStyle='#333';c.font='700 18px Arial';c.textAlign='center';for(let i=0;i<=100;i++){const x=i/100*(w-20)+10;c.fillRect(x,0,2,i%10?8:16);if(i%10===0)c.fillText(i,x,40)}})}));
  sc.rotation.x=-Math.PI/2;sc.position.set(0,.021,.035);g.add(sc);
  const x0=-Lm/2;[x0,-x0].forEach(x=>{const p=cyl(.008,.008,.05,M(0x888888,{metalness:.8}),8);p.position.set(x,.045,-.02);g.add(p)});
  const wr=cyl(d.thick?.004:.0018,d.thick?.004:.0018,Lm,M(0x9a9aa8,{metalness:.8,emissive:0xff4400,emissiveIntensity:0}),8);wr.rotation.z=Math.PI/2;wr.position.set(0,.065,-.02);g.add(wr);d.wire=wr;
  terminal(g,d.id,'a',x0-.04,.02,-.02);
  const clip=new T.Group();g.add(clip);const cb=box(.03,.025,.03,M(0xd62f3a));cb.position.set(0,.075,-.02);clip.add(cb);
  const jaw=box(.006,.02,.026,M(0x999999,{metalness:.8}));jaw.position.set(0,.06,-.02);clip.add(jaw);
  terminal(clip,d.id,'b',0,.088,-.02);
  const hit=box(.06,.08,.07,hitMat);hit.position.set(0,.07,-.02);hit.userData={kind:'clip',id:d.id};clip.add(hit);W.pick.push(hit);
  const ll=label('L = 100 cm',{size:32,h:.03});ll.position.set(0,.16,-.02);clip.add(ll);d.ll=ll;
  d.L=d.L||100;d.x0=x0;d.Lm=Lm;d.clip=clip;d.setL=L=>{d.L=Math.max(5,Math.min(100,Math.round(L)));clip.position.x=x0+d.L/100*Lm;clip.remove(d.ll);d.ll=label('L = '+d.L+' cm',{size:32,h:.03});d.ll.position.set(0,.16,-.02);clip.add(d.ll)};d.setL(d.L);
  const l=label('سلك نيكروم',{size:30,h:.028});l.position.set(-.33,.11,-.06);g.add(l);return g};
B.nich2=d=>{const g=new T.Group(),Lm=.9;d.terms=['a1','b1','a2','b2'];const bd=box(Lm+.14,.02,.2,M(0xc59a63));bd.position.y=.01;g.add(bd);
  [[-.05,d.r1||.0018,'1',d.n1||'رفيع'],[.05,d.r2||.0045,'2',d.n2||'سميك']].forEach(([z,r,n,nm])=>{const wr=cyl(r,r,Lm,M(0x9a9aa8,{metalness:.8}),10);wr.rotation.z=Math.PI/2;wr.position.set(0,.05,z);g.add(wr);
    terminal(g,d.id,'a'+n,-Lm/2-.03,.02,z);terminal(g,d.id,'b'+n,Lm/2+.03,.02,z);const l=label('نيكروم '+nm,{size:30,h:.028});l.position.set(0,.1,z);g.add(l)});return g};
B.rh=d=>{const g=new T.Group(),Lm=.34,x0=-Lm/2;
  [x0-.03,-x0+.03].forEach(x=>{const s=box(.03,.09,.06,M(0x2b2b2b));s.position.set(x,.045,0);g.add(s)});
  const tube=new T.Mesh(new T.CylinderGeometry(.028,.028,Lm,24,1,true),new T.MeshStandardMaterial({map:ctex(256,64,(c,w,h)=>{c.fillStyle='#c9a46b';c.fillRect(0,0,w,h);c.strokeStyle='#8a5a20';c.lineWidth=3;for(let i=0;i<w;i+=7){c.beginPath();c.moveTo(i,0);c.lineTo(i+3,h);c.stroke()}}),metalness:.3,roughness:.5}));
  tube.rotation.z=Math.PI/2;tube.position.y=.05;g.add(tube);
  const bar=cyl(.005,.005,Lm+.06,M(0x999999,{metalness:.8}),8);bar.rotation.z=Math.PI/2;bar.position.set(0,.1,0);g.add(bar);
  terminal(g,d.id,'a',x0-.03,.09,.02);
  const clip=new T.Group();g.add(clip);const cb=box(.035,.03,.04,M(0x1f4f9a));cb.position.set(0,.1,0);clip.add(cb);
  const jaw=box(.008,.025,.012,M(0x999999,{metalness:.8}));jaw.position.set(0,.08,0);clip.add(jaw);
  const hit=box(.07,.09,.08,hitMat);hit.position.set(0,.09,0);hit.userData={kind:'clip',id:d.id};clip.add(hit);W.pick.push(hit);
  terminal(g,d.id,'b',-x0+.03,.09,.02);
  d.L=d.L||100;d.x0=x0;d.Lm=Lm;d.clip=clip;d.setL=L=>{d.L=Math.max(5,Math.min(100,Math.round(L)));clip.position.x=x0+d.L/100*Lm};d.setL(d.L);
  const l=label('ريوستات (مقاومة متغيرة)',{size:30,h:.028});l.position.set(0,.17,0);g.add(l);return g};
/* sparks + smoke */
function sparks(parent,at){const ps=[];for(let i=0;i<26;i++){const s=sph(i<16?.006:.02,new T.MeshBasicMaterial({color:i<16?0xffd34d:0x666666,transparent:true,opacity:0}),6);parent.add(s);ps.push({s,v:new T.Vector3(),t:2,sm:i>=16})}
  let on=false;W.anim.push(dt=>{ps.forEach(p=>{if(p.t<1.2){p.t+=dt;p.s.position.addScaledVector(p.v,dt);if(!p.sm)p.v.y-=2.5*dt;p.s.material.opacity=Math.max(0,(p.sm?.5:1)*(1-p.t/1.2));if(p.sm)p.s.scale.setScalar(1+p.t*2)}else if(on){p.t=Math.random()*.3;p.s.position.copy(at);p.v.set((Math.random()-.5)*(p.sm?.06:.8),p.sm?.12+Math.random()*.08:Math.random()*.9,(Math.random()-.5)*(p.sm?.06:.8))}else p.s.material.opacity=0})});
  return v=>{on=v}}

W.clearDevs=function(){Object.values(W.devs).forEach(d=>{S.remove(d.g)});W.devs={};W.terms={};[...W.wires].forEach(W.removeWire);W.pick.length=0;W.rubber(null)};
W.addDev=function(d){const g=B[d.type](d);g.position.set(d.x,TOP,d.z);g.rotation.y=d.ry||0;S.add(shadow(g));d.g=g;W.devs[d.id]=d;return d};

/* ---------------- input ---------------- */
function bindInput(el){let down=null,drag=false,clipDrag=null,wireFrom=null;
  const setM=e=>{mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mouse,C)};
  const hitAll=()=>ray.intersectObjects(W.pick,false);
  const tableP=()=>{const p=new T.Vector3();return ray.ray.intersectPlane(W.tablePlane,p)?p:null};
  el.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,yaw:W.look.ty,pitch:W.look.tp};drag=false;setM(e);
    const t=W.termAt(e.clientX,e.clientY);
    if(t){wireFrom=t;el.setPointerCapture(e.pointerId);W.onTermDown&&W.onTermDown(t);return}
    const h=hitAll()[0];if(h&&h.object.userData.kind==='clip'){clipDrag=W.devs[h.object.userData.id];el.setPointerCapture(e.pointerId)}});
  el.addEventListener('pointermove',e=>{setM(e);const p=tableP();
    const t=W.termAt(e.clientX,e.clientY,wireFrom);W.setHover(t);W.onHoverTerm&&W.onHoverTerm(t,e.clientX,e.clientY);
    if(t)W.handTo(W.termPos(t),.05);else if(p&&Math.abs(p.x)<1.4&&Math.abs(p.z)<.75)W.handTo(p,.07);
    if(W.onHover&&p)W.onHover(p,t);
    if(down&&Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)>8)drag=true;
    if(wireFrom)return;
    if(clipDrag&&down&&p){const lp=clipDrag.g.worldToLocal(p.clone());clipDrag.setL((lp.x-clipDrag.x0)/clipDrag.Lm*100);W.refreshWires();W.onChange&&W.onChange();return}
    if(down&&drag){const dx=e.clientX-down.x,dy=e.clientY-down.y;W.look.ty=Math.max(-1.5,Math.min(1.5,down.yaw-dx*.004));W.look.tp=Math.max(-.85,Math.min(.5,down.pitch+dy*.003))}});
  el.addEventListener('pointerup',e=>{const wasDrag=drag;down=null;drag=false;W.handPress();
    if(wireFrom){const t=W.termAt(e.clientX,e.clientY,wireFrom);const f=wireFrom;wireFrom=null;W.onTermUp&&W.onTermUp(f,t,wasDrag);return}
    if(clipDrag){clipDrag=null;W.onClipEnd&&W.onClipEnd();return}if(wasDrag)return;setM(e);
    const h=hitAll()[0];if(W.onPick)W.onPick(h?h.object.userData:null,h?h.point:null)});
  el.addEventListener('pointerleave',()=>{W.setHover(null);W.onHoverTerm&&W.onHoverTerm(null)});
  el.addEventListener('wheel',e=>{e.preventDefault();W.zoom(e.deltaY>0?3:-3)},{passive:false});
}
W.zoom=d=>{W.fovZ=Math.max(-26,Math.min(12,(W.fovZ||0)+d));resize()};
})();
