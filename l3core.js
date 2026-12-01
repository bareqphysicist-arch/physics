/* l3core.js — circuit solver for the 3D chapter-3 lab (pure JS, no THREE) */
(function(G){
const RAM=0.02, RVM=1e6, RSW=1e-3;
function elemR(d){
  switch(d.type){
    case 'am': return RAM;
    case 'vm': return RVM;
    case 'sw': return d.on?RSW:null;
    case 'bulb': return d.on===false?null:d.R;
    case 'nich': return Math.max(0.05,d.k*d.L);
    case 'rh': return Math.max(0.5,d.k*d.L);
    default: return d.R;
  }
}
const isSrc=d=>d.type==='bat'||d.type==='cell';
function solve(devs,wires){
  const par={};
  const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
  const terms=[];
  devs.forEach(d=>(d.terms||['a','b']).forEach(t=>{const k=d.id+'.'+t;par[k]=k;terms.push(k)}));
  wires.forEach(w=>{if(par[w.a]!==undefined&&par[w.b]!==undefined){const x=f(w.a),y=f(w.b);if(x!==y)par[x]=y}});
  const idx={};let n=0;terms.forEach(t=>{const r=f(t);if(idx[r]===undefined)idx[r]=n++;});
  const node={};terms.forEach(t=>node[t]=idx[f(t)]);
  const Gm=[...Array(n)].map(()=>new Float64Array(n)),Iv=new Float64Array(n);
  const addG=(i,j,g)=>{Gm[i][i]+=g;Gm[j][j]+=g;Gm[i][j]-=g;Gm[j][i]-=g};
  devs.forEach(d=>{
    const i=node[d.id+'.a'],j=node[d.id+'.b'];
    if(isSrc(d)){const r=d.r||0.05,E=d.E*(d.flip?-1:1);if(i!==j){addG(i,j,1/r);Iv[i]+=E/r;Iv[j]-=E/r}return}
    if(d.type==='nich2'){
      [['a1','b1',d.k1],['a2','b2',d.k2]].forEach(([p,q,k])=>{const x=node[d.id+'.'+p],y=node[d.id+'.'+q];if(x!==y)addG(x,y,1/(k*d.L))});return}
    const R=elemR(d);if(R==null||i===j)return;addG(i,j,1/R);
  });
  for(let k=0;k<n;k++)Gm[k][k]+=1e-9;
  const s=devs.find(isSrc);const g0=s?node[s.id+'.b']:0;
  const m=n-1,map=[];for(let k=0;k<n;k++)if(k!==g0)map.push(k);
  const A=map.map(r=>map.map(c=>Gm[r][c])),B=map.map(r=>Iv[r]);
  for(let c=0;c<m;c++){let p=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;
    [A[c],A[p]]=[A[p],A[c]];[B[c],B[p]]=[B[p],B[c]];const v=A[c][c]||1e-30;
    for(let r=c+1;r<m;r++){const f2=A[r][c]/v;if(!f2)continue;for(let k=c;k<m;k++)A[r][k]-=f2*A[c][k];B[r]-=f2*B[c]}}
  const X=new Float64Array(m);for(let r=m-1;r>=0;r--){let s2=B[r];for(let k=r+1;k<m;k++)s2-=A[r][k]*X[k];X[r]=s2/(A[r][r]||1e-30)}
  const Vn=new Float64Array(n);map.forEach((k,i)=>Vn[k]=X[i]);
  const V={},I={};
  devs.forEach(d=>{
    if(d.type==='nich2'){[['1','a1','b1',d.k1],['2','a2','b2',d.k2]].forEach(([s3,p,q,k])=>{const v=Vn[node[d.id+'.'+p]]-Vn[node[d.id+'.'+q]];V[d.id+s3]=v;I[d.id+s3]=v/(k*d.L)});return}
    const v=Vn[node[d.id+'.a']]-Vn[node[d.id+'.b']];V[d.id]=v;
    if(isSrc(d)){const E=d.E*(d.flip?-1:1),r=d.r||0.05;I[d.id]=(E-v)/r}
    else{const R=elemR(d);I[d.id]=R==null?0:v/R}
  });
  return {node,V,I,n,same:(p,q)=>node[p]===node[q]};
}
G.L3core={solve,RAM,RVM};
if(typeof module!=='undefined')module.exports=G.L3core;
})(typeof window!=='undefined'?window:globalThis);
