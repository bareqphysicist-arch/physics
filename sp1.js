window.SP={};{
const S=window.SP;
S.V=6;S.R=6;
S.L={
 s:{loop:'70,90 690,90 690,330 70,330 70,90',sock:[[230,90],[380,90],[530,90]],am:[70,210],bat:[300,330],sw:[500,330]},
 p:{sock:[[380,80],[380,170],[380,260]],am:[70,265],bat:[300,360],sw:[500,360]}
};
S.tray=[[250,470],[380,470],[510,470]];
const W='#9fb3c4';
S.w=(pts,c,wd)=>`<polyline points="${pts}" fill="none" stroke="${c||W}" stroke-width="${wd||6}" stroke-linejoin="round" stroke-linecap="round"/>`;
S.flow=(pts,k)=>`<polyline class="flow" data-k="${k}" points="${pts}" fill="none" stroke="#ffd36b" stroke-width="3" stroke-dasharray="4 16" stroke-linecap="round" opacity="0"/>`;
S.defs=`<defs>
<radialGradient id="halo"><stop offset="0" stop-color="#ffe680" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient>
<radialGradient id="glass" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".55" stop-color="#d9e7f0" stop-opacity=".55"/><stop offset="1" stop-color="#9cb4c4" stop-opacity=".75"/></radialGradient>
<linearGradient id="metal" x1="0" x2="1"><stop offset="0" stop-color="#8d969f"/><stop offset=".45" stop-color="#e7ebef"/><stop offset="1" stop-color="#6c747c"/></linearGradient>
<linearGradient id="cell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a59"/><stop offset=".35" stop-color="#6d8194"/><stop offset="1" stop-color="#1e2a36"/></linearGradient>
<linearGradient id="copper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c27a"/><stop offset=".5" stop-color="#c77b2b"/><stop offset="1" stop-color="#7a4314"/></linearGradient>
</defs>`;
S.bulb=(id,x,y,b,sel)=>{b=Math.max(0,Math.min(1,b));
 return `<g class="drag" data-b="${id}" transform="translate(${x},${y})">
 <circle r="70" fill="url(#halo)" opacity="${(b*0.95).toFixed(2)}"/>
 <rect x="-12" y="14" width="24" height="20" rx="3" fill="url(#metal)"/>
 <line x1="-12" y1="20" x2="12" y2="22" stroke="#5b636b" stroke-width="2"/><line x1="-12" y1="26" x2="12" y2="28" stroke="#5b636b" stroke-width="2"/>
 <circle r="25" cy="-4" fill="url(#glass)" stroke="${sel?'#eea356':'#cfe0ec'}" stroke-width="${sel?4:1.5}"/>
 <circle r="25" cy="-4" fill="#ffd54a" opacity="${(b*0.85).toFixed(2)}"/>
 <path d="M-7,14 L-7,-2 L-4,-9 L-1,-2 L2,-9 L5,-2 L7,-9 L7,14" fill="none" stroke="${b>0.02?'#fff6c8':'#6b6b6b'}" stroke-width="2"/>
 <ellipse cx="-9" cy="-15" rx="6" ry="9" fill="#fff" opacity=".55"/>
 <circle r="36" fill="transparent"/></g>`};
S.socket=(i,x,y,hint)=>`<g data-s="${i}"><circle cx="${x}" cy="${y}" r="30" fill="${hint?'rgba(238,163,86,.18)':'transparent'}" stroke="${hint?'#eea356':'none'}" stroke-width="3" stroke-dasharray="6 6"/>
 <ellipse cx="${x}" cy="${y+30}" rx="20" ry="6" fill="#0a1520"/><rect x="${x-16}" y="${y+18}" width="32" height="12" rx="3" fill="#24384a"/></g>`;
S.gap=(x,y)=>`<g data-s-gap="1"><circle cx="${x-28}" cy="${y}" r="6" fill="#ff7a7a"/><circle cx="${x+28}" cy="${y}" r="6" fill="#ff7a7a"/>
 <text x="${x}" y="${y-30}" text-anchor="middle" font-size="14" fill="#ff9c9c" font-weight="700">مفتوح</text></g>`;
S.battery=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-62" y="-22" width="112" height="44" rx="10" fill="url(#cell)"/>
 <rect x="-62" y="-22" width="34" height="44" rx="10" fill="url(#copper)"/><rect x="50" y="-9" width="12" height="18" rx="3" fill="url(#metal)"/>
 <text x="12" y="7" text-anchor="middle" font-size="18" fill="#fff" font-weight="800">${S.V}V</text>
 <text x="70" y="-14" font-size="20" fill="#ff7a7a" font-weight="800">+</text><text x="-80" y="-12" font-size="22" fill="#7fb0f0" font-weight="800">−</text>
 <text x="0" y="46" text-anchor="middle" font-size="15" fill="#cfe0ec" font-weight="600">بطارية</text></g>`;
S.sw=(x,y,on)=>`<g data-sw="1" style="cursor:pointer" transform="translate(${x},${y})"><rect x="-50" y="-36" width="100" height="62" fill="transparent"/>
 <rect x="-44" y="6" width="88" height="14" rx="5" fill="#5b3b22"/><circle cx="-30" cy="0" r="7" fill="url(#metal)"/><circle cx="30" cy="0" r="7" fill="url(#metal)"/>
 <line x1="-30" y1="0" x2="${on?34:12}" y2="${on?-2:-32}" stroke="url(#copper)" stroke-width="7" stroke-linecap="round"/>
 <circle cx="${on?34:12}" cy="${on?-2:-32}" r="6" fill="#1b2833"/>
 <text x="0" y="44" text-anchor="middle" font-size="15" fill="${on?'#8ef0b0':'#ffb347'}" font-weight="700">${on?'المفتاح مغلق':'اضغطوا لغلق المفتاح'}</text></g>`;
S.ammeter=(x,y,I,short)=>{const a=-60+Math.min(I,3)/3*120;const r=a*Math.PI/180;
 return `<g transform="translate(${x},${y})"><rect x="-42" y="-40" width="84" height="80" rx="14" fill="#f4f1ea" stroke="#c0392b" stroke-width="4"/>
 <path d="M-28,8 A30,30 0 0 1 28,8" fill="none" stroke="#999" stroke-width="2"/>
 <line x1="0" y1="14" x2="${(30*Math.sin(r)).toFixed(1)}" y2="${(14-30*Math.cos(r)).toFixed(1)}" stroke="${short?'#d62f3a':'#1b2833'}" stroke-width="3"/>
 <circle cy="14" r="4" fill="#c0392b"/><text y="-22" text-anchor="middle" font-size="13" fill="#c0392b" font-weight="800">A</text>
 <text y="33" text-anchor="middle" font-size="13" fill="${short?'#d62f3a':'#1b2833'}" font-weight="800" direction="ltr">${short?'MAX!':I.toFixed(2)}</text></g>`};
}
