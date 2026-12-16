/* ---------- Gambar isometrik terurai ---------- */
/* kelompok RAB yang masuk ke tiap bagian gambar */
const BAGI={tanah:/tanah/,struktur:/struktur/,dinding:/dinding|pintu/,finis:/lantai|plafon|pengecatan/,atap:/atap/};
function rumah(q,c,divs,W){
  const {P,L,n,h}=q,g=grid(q),C=.866,H=W<560?Math.max(330,W*.98):Math.min(590,W*.78),lw=W<560?122:200,pts=[],el=[];
  const iso=(x,y,z)=>{const p=[(x-y)*C,(x+y)*.5-z];pts.push(p);return p};
  const po=(a,f,o='')=>el.push({a:a.map(p=>iso(...p)),f,o}),ln=(a,s,w,o='')=>el.push({a:a.map(p=>iso(...p)),s,w,o});
  const w1='#f8fcfe',w2='#c9d9e1',d1='#0a2b3b',gl='#7fb9d3',gl2='#5b96b1',k1='#bccad1',k2='#93a5ae',k3='#dbe5ea',at1='#3a90b5',at2='#24708f',gp=Math.max(1,Math.max(P,L)*.1)+.5;
  const box=(x0,y0,x1,y1,z0,z1,a,b,t)=>{po([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],a);po([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],b);po([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],t)};
  const anc=[];
  /* tanah + pondasi */
  po([[-1.6,-1.6,-1.1],[P+1.6,-1.6,-1.1],[P+1.6,L+1.6,-1.1],[-1.6,L+1.6,-1.1]],'#01303f');
  const sx=P/g.a,sy=L/g.b,F=.28;
  if(q.pondasi==='kombi')for(let i=0;i<=g.a;i++)for(let j=0;j<=g.b;j++){const r=Math.min(.75,q.n*.2+.25);box(i*sx-r,j*sy-r,i*sx+r,j*sy+r,-1.1,-.75,'#aebdc5','#8799a2','#d0dce2')}
  const st=[];for(let j=0;j<=g.b;j++)st.push([-F,j*sy-F,P+F,j*sy+F]);for(let i=0;i<=g.a;i++)st.push([i*sx-F,-F,i*sx+F,L+F]);
  st.sort((a,b)=>a[0]+a[1]+a[2]+a[3]-b[0]-b[1]-b[2]-b[3]).forEach(s=>{po([[s[0],s[3],-.6],[s[2],s[3],-.6],[s[2],s[3],0],[s[0],s[3],0]],k2);po([[s[2],s[1],-.6],[s[2],s[3],-.6],[s[2],s[3],0],[s[2],s[1],0]],'#778a94')});
  st.forEach(s=>po([[s[0],s[1],0],[s[2],s[1],0],[s[2],s[3],0],[s[0],s[3],0]],k1));
  anc.push([[P+F,L*.25,-.3],'Tanah dan pondasi','tanah']);
  ln([[0,L+1.6,-1.1],[P,L+1.6,-1.1]],'#fff',1.5);ln([[P+1.6,0,-1.1],[P+1.6,L,-1.1]],'#fff',1.5);
  const dm=[[iso(P/2,L+1.6,-1.1),`${nx(P,2)} m`,-1],[iso(P+1.6,L/2,-1.1),`${nx(L,2)} m`,1]];
  let z=gp;const side=q.jenis==='ruko'||q.jenis==='gudang';
  for(let f=0;f<n;f++){
    [[0,L],[P,L],[P,0]].forEach(([x,y])=>ln([[x,y,z-gp+(f?0:0)],[x,y,z]],'#ffffff',1,'stroke-dasharray="3 4" opacity=".75"'));
    box(-.12,-.12,P+.12,L+.12,z,z+.3,k1,k2,k3);const z0=z+.3,z1=z+h;
    po([[0,L,z0],[P,L,z0],[P,L,z1],[0,L,z1]],w1);po([[P,0,z0],[P,L,z0],[P,L,z1],[P,0,z1]],w2);
    const qd=(sd,a,b,c0,c1,fl)=>po(sd?[[P,a,z0+c0],[P,b,z0+c0],[P,b,z0+c1],[P,a,z0+c1]]:[[a,L,z0+c0],[b,L,z0+c0],[b,L,z0+c1],[a,L,z0+c1]],fl);
    const win=(sd,m,w=1.2)=>{qd(sd,m-w/2-.1,m+w/2+.1,.8,2.4,sd?'#a6bac4':'#cddbe3');qd(sd,m-w/2,m-.04,.9,2.3,sd?gl2:gl);qd(sd,m+.04,m+w/2,.9,2.3,sd?gl2:gl)},door=(sd,m,w)=>qd(sd,m-w/2,m+w/2,0,2.15,sd?'#073f57':'#0b5878');
    if(side){const s=q.jenis==='gudang'?Math.min(4,L*.5):Math.min(3.2,L*.72);
      if(!f){qd(1,L/2-s/2,L/2+s/2,0,Math.min(h-.8,q.jenis==='gudang'?3.5:2.7),'#7c9099');for(let i=1;i<6;i++){const t=i*(Math.min(h-.8,q.jenis==='gudang'?3.5:2.7))/6;ln([[P,L/2-s/2,z0+t],[P,L/2+s/2,z0+t]],'#617680',1)}}
      else{win(1,L*.3,Math.min(1.4,L*.3));win(1,L*.7,Math.min(1.4,L*.3))}
      for(let i=0;i<g.a;i++)if(q.jenis==='gudang')win(0,(i+.5)*sx,Math.min(1.6,sx*.5));
    }else{for(let i=0;i<g.a;i++){const m=(i+.5)*sx;if(q.jenis==='kost'){door(0,m-sx*.24,Math.min(.9,sx*.3));win(0,m+sx*.2,Math.min(1.1,sx*.34))}else if(!f&&i===Math.floor(g.a/2))door(0,m,Math.min(1.6,sx*.6));else win(0,m,Math.min(1.5,sx*.5))}
      for(let j=0;j<g.b;j++)win(1,(j+.5)*sy,Math.min(1.2,sy*.4))}
    po([[0,0,z1],[P,0,z1],[P,L,z1],[0,L,z1]],d1);
    const T=.16,iw=[];if(g.di>1){for(let i=1;i<g.a;i++)iw.push([i*sx-T/2,0,i*sx+T/2,L]);for(let j=1;j<g.b;j++)if(j%2||g.b>3)iw.push([0,j*sy-T/2,P,j*sy+T/2])}
    iw.push([0,0,P,T],[0,0,T,L],[0,L-T,P,L],[P-T,0,P,L]);iw.forEach(s=>po([[s[0],s[1],z1],[s[2],s[1],z1],[s[2],s[3],z1],[s[0],s[3],z1]],'#eaf2f6'));
    if(!f)anc.push([[P+.12,L*.2,z+.15],'Struktur beton','struktur']);
    if(f===n-1)anc.push([[P,L*.08,z0+h*.72],'Dinding, pintu, jendela','dinding']);
    if(!f)anc.push([[P,L*.08,z0+h*(n>1?.5:.3)],'Lantai, plafon, cat','finis']);
    z=z1+gp}
  [[0,L],[P,L],[P,0]].forEach(([x,y])=>ln([[x,y,z-gp],[x,y,z]],'#ffffff',1,'stroke-dasharray="3 4" opacity=".75"'));
  if(q.atap==='dak'){box(-.2,-.2,P+.2,L+.2,z,z+.55,k1,k2,'#b3c2ca');po([[.2,.2,z+.55],[P-.2,.2,z+.55],[P-.2,L-.2,z+.55],[.2,L-.2,z+.55]],'#7f939d');anc.push([[P,L*.1,z+.3],'Atap','atap'])}
  else if(q.bentuk==='miring'){const k=.268,o=.8,t=L*k;po([[P,0,z],[P,L,z],[P,L,z+t]],w2);po([[0,L,z],[P,L,z],[P,L,z+t],[0,L,z+t]],w1);po([[-o,-o,z-o*k],[P+o,-o,z-o*k],[P+o,L+o,z+t+o*k],[-o,L+o,z+t+o*k]],at1);ln([[-o,L+o,z+t+o*k],[P+o,L+o,z+t+o*k],[P+o,-o,z-o*k]],'#f8fcfe',2.5);anc.push([[P+o,L*.35,z+L*.35*k],'Atap','atap'])}
  else{const sw=L>P,A=sw?L:P,B=sw?P:L,o=.8,m=B/2,hr=(m+o)*.577,V=(u,v,k)=>sw?[v,u,k]:[u,v,k],li=q.bentuk==='limas',r0=li?Math.min(A/2,m):-o,r1=li?Math.max(A/2,A-m):A+o;
    const R0=V(r0,m,z+hr),R1=V(r1,m,z+hr),fA=sw?at2:at1,fB=sw?at1:at2;
    po([V(-o,-o,z),V(A+o,-o,z),R1,R0],'#012433');
    if(li)po([V(-o,-o,z),V(-o,B+o,z),R0],'#02293a');
    if(!li)po([V(A,0,z),V(A,B,z),V(A,m,z+m*.577)],sw?w1:w2);else po([V(A+o,-o,z),V(A+o,B+o,z),R1],fB);
    po([V(-o,B+o,z),V(A+o,B+o,z),R1,R0],fA);
    const rb=Math.round((A+2*o)/1.1);for(let i=1;i<rb;i++){const u=-o+(A+2*o)*i/rb,t=li?Math.min(1,(u+o)/(r0+o),(A+o-u)/(A+o-r1)):1;ln([V(u,B+o,z),V(u,B+o-(m+o)*t,z+hr*t)],sw?'#3a90b5':'#57a6c8',1)}
    ln([V(-o,B+o,z),V(A+o,B+o,z)],'#f8fcfe',2.5);if(li)ln([V(A+o,-o,z),V(A+o,B+o,z)],'#c9d9e1',2.5);else ln([V(A+o,B+o,z),R1],'#c9d9e1',2.5);
    anc.push([sw?V(A*.1,m+(m+o)*.6,z+hr*.4):[P+(li?.3:.8),L*.35,z+hr*.4],'Atap','atap'])}
  const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=Math.min((W-lw-6)/(x1-x0),(H-36)/(y1-y0)),ox=2,oy=(H-30-(y1-y0)*k)/2+6;
  const S=([x,y])=>[((x-x0)*k+ox).toFixed(1),((y-y0)*k+oy).toFixed(1)];
  const la=anc.map(([p,t,key])=>{const s=S(iso(...p)).map(Number);let v=0;divs.forEach((d,i)=>{if(BAGI[key].test(d.n))v+=c.divs[i].t});return{s,t,key,v,y:s[1]}}).sort((a,b)=>a.y-b.y);
  const gap=W<560?50:54;for(let i=0;i<la.length;i++)la[i].y=Math.max(la[i].y,i?la[i-1].y+gap:20);
  let over=la.at(-1).y-(H-28);if(over>0){la.at(-1).y-=over;for(let i=la.length-2;i>=0;i--)la[i].y=Math.min(la[i].y,la[i+1].y-gap)}
  const lx=W-lw+12,fs=W<560?13:15;
  const wrap=t=>W<560&&t.length>15?[t.slice(0,t.lastIndexOf(' ',15)),t.slice(t.lastIndexOf(' ',15)+1)]:[t];
  return`<svg viewBox="0 0 ${W} ${H.toFixed(0)}" height="${H.toFixed(0)}" role="img" aria-label="Gambar isometrik terurai bangunan ${P} × ${L} m, ${n} lantai, dengan biaya tiap bagian">`+
   el.map(e=>e.f?`<polygon points="${e.a.map(p=>S(p).join()).join(' ')}" fill="${e.f}" ${e.o}/>`:`<polyline points="${e.a.map(p=>S(p).join()).join(' ')}" fill="none" stroke="${e.s}" stroke-width="${e.w}" ${e.o}/>`).join('')+
   dm.map(([p,t,s])=>{const a=S(p);return`<text x="${+a[0]+s*8}" y="${+a[1]+18}" fill="#fff" font-size="15" font-weight="600" text-anchor="${s<0?'end':'start'}">${t}</text>`}).join('')+
   la.map(l=>{const w=wrap(l.t);return`<g data-act="kebagian" data-a="${l.key}"><rect x="${lx-6}" y="${l.y-20}" width="${lw-8}" height="44" fill="transparent"/><polyline points="${l.s[0]},${l.s[1]} ${lx-16},${l.y} ${lx-5},${l.y}" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="${l.s[0]}" cy="${l.s[1]}" r="3.5" fill="#fff"/><text x="${lx}" y="${l.y+(w.length>1?-6:1)}" fill="#fff" font-size="${fs}">${w.map((t,i)=>`<tspan x="${lx}" dy="${i?fs+1:0}">${t}</tspan>`).join('')}<tspan x="${lx}" dy="${fs+3}" font-weight="700" font-size="${fs+2}">${rpS(l.v)}</tspan></text></g>`}).join('')+'</svg>'}
