
/* ---------- Model 3D bangunan (three.js), dibentuk dari ukuran dan spesifikasi ---------- */
const M3={st:'',key:'',t:0,yaw:.66,pit:.36,zoom:1,L:[]};
const WA={tembok:'#f4f1ea',dalam:'#ffffff',beton:'#b9c4c9',pelat:'#cfd8db',kusen:'#5b4636',kaca:'#8fc3da',roll:'#8d9ba3',lis:'#ffffff',batu:'#8b8378',telapak:'#a9b5ba',rumput:'#86ad63',paving:'#d6d1c6',batang:'#7a5a3c',daun:'#74a84f',daun2:'#8cbd62',rel:'#43545d',tangki:'#e0913a',
  atap:{'3.1.3.7':'#7d3f36','3.1.3.8':'#8fa6b2','3.1.1.4':'#6b4a3f','3.1.1.1':'#b8603d',dak:'#a7b2b7'},pintu:{'3.11.1.12':'#b98a5a','3.11.1.17':'#8a5a36','3.11.1.11':'#6f4526'},lantai:{'3.9.8.4':'#e6dfcf','3.9.8.6':'#e3e8ea','3.9.4.3':'#d8cdb9','3.9.5.3':'#8f9498'}};
/* kumpulan bidang dan garis satu bagian bangunan */
function bagian(){const F={},E=[],G=[];
  const tri=(m,a,b,c)=>(F[m]??=[]).push(...a,...b,...c),garis=(a,b)=>E.push(...a,...b),alur=(a,b)=>G.push(...a,...b);
  /* arah: sisi luar bidang, supaya cahaya dan bayangannya benar */
  const poli=(m,P,tepi=1,arah)=>{if(arah){const[a,b,c]=P,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[0]*arah[0]+n[1]*arah[1]+n[2]*arah[2]<0)P=[...P].reverse()}for(let i=1;i<P.length-1;i++)tri(m,P[0],P[i],P[i+1]);if(tepi)P.forEach((p,i)=>garis(p,P[(i+1)%P.length]))};
  const kotak=(m,x0,y0,z0,x1,y1,z1,tepi=1)=>{const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y0,z1],d=[x0,y0,z1],e=[x0,y1,z0],f=[x1,y1,z0],g=[x1,y1,z1],h=[x0,y1,z1];
    [[a,b,c,d],[h,g,f,e],[c,g,h,d],[a,e,f,b],[b,f,g,c],[d,h,e,a]].forEach(P=>poli(m,P,0));if(tepi)[[a,b],[b,c],[c,d],[d,a],[e,f],[f,g],[g,h],[h,e],[a,e],[b,f],[c,g],[d,h]].forEach(l=>garis(...l))};
  const bola=(m,cx,cy,cz,r)=>{const n=9,k=6,p=(i,j)=>{const a=i/n*6.2832,b=j/k*Math.PI;return[cx+r*Math.sin(b)*Math.cos(a),cy+r*Math.cos(b),cz+r*Math.sin(b)*Math.sin(a)]};for(let i=0;i<n;i++)for(let j=0;j<k;j++){tri(m,p(i+1,j+1),p(i+1,j),p(i,j));tri(m,p(i,j+1),p(i+1,j+1),p(i,j))}};
  return{F,E,G,tri,garis,alur,poli,kotak,bola}}
/* dinding lurus dengan bukaan ; ax x: sejajar panjang di z=c, ax z: sejajar lebar di x=c */
function tembok(g,ax,c,a0,a1,y0,y1,op=[],t=.14,m='tembok'){const K=(mm,u0,u1,v0,v1,d0,d1,e)=>ax==='x'?g.kotak(mm,u0,v0,c+d0,u1,v1,c+d1,e):g.kotak(mm,c+d0,v0,u0,c+d1,v1,u1,e),h=t/2;let u=a0;
  op=op.filter(o=>o.a>a0+.04&&o.b<a1-.04&&o.b-o.a>.25).sort((x,y)=>x.a-y.a);
  for(const o of op){if(o.a<u+.02)continue;const s=y0+(o.s||0),e=Math.min(y1-.08,y0+o.e);K(m,u,o.a,y0,y1,-h,h,0);if(o.s)K(m,o.a,o.b,y0,s,-h,h,0);K(m,o.a,o.b,e,y1,-h,h,0);u=o.b;const f=.07,D=h+.03;
    if(o.j==='roll'){K('roll',o.a,o.b,s,e,-.03,.03);for(let y=s+.28;y<e;y+=.28)for(const d of[-.035,.035])ax==='x'?g.garis([o.a,y,c+d],[o.b,y,c+d]):g.garis([c+d,y,o.a],[c+d,y,o.b])}
    else{K('kusen',o.a,o.a+f,s,e,-D,D);K('kusen',o.b-f,o.b,s,e,-D,D);K('kusen',o.a+f,o.b-f,e-f,e,-D,D);if(o.j!=='pintu')K('kusen',o.a+f,o.b-f,s,s+f,-D,D);
      K(o.j==='pintu'?'pintu':'kaca',o.a+f,o.b-f,s+(o.j==='pintu'?0:f),e-f,-.025,.025);const n=o.j==='pintu'?(o.b-o.a>1.3?2:1):Math.max(2,Math.round((o.b-o.a)/.75));for(let i=1;i<n;i++){const q=o.a+(o.b-o.a)*i/n;K(o.j==='pintu'?'pintu':'kusen',q-.025,q+.025,s+(o.j==='pintu'?0:f),e-f,-.05,.05)}}}
  K(m,u,a1,y0,y1,-h,h,0);const P=(q,y,d)=>ax==='x'?[q,y,c+d]:[c+d,y,q];for(const d of[-h,h]){g.garis(P(a0,y0,d),P(a1,y0,d));g.garis(P(a0,y1,d),P(a1,y1,d));g.garis(P(a0,y0,d),P(a0,y1,d));g.garis(P(a1,y0,d),P(a1,y1,d))}for(const q of[a0,a1])g.garis(P(q,y1,-h),P(q,y1,h))}
/* seluruh bagian: tanah, dasar, lantai 1..n, atap */
function bentuk3(q){if(q.int)return bentukI(q);
  const{P,L,n,h,jenis}=q,g=grid(q),sx=P/g.a,sy=L/g.b,P0=.3,T=.07,B=[],S=STR(n),kw=S.ko[0]/100/2,muka=jenis==='ruko'||jenis==='gudang';
  const jd=(m,w,s,e)=>({a:m-w/2,b:m+w/2,s,e,j:'jendela'}),pt=(m,w,e=2.15)=>({a:m-w/2,b:m+w/2,s:0,e,j:'pintu'}),rl=(m,w,e)=>({a:m-w/2,b:m+w/2,s:0,e,j:'roll'}),baris=(k,s,f)=>Array.from({length:k},(_,i)=>f((i+.5)*s,i)).flat().filter(Boolean);
  const tn=bagian(),x0=-3.2,x1=P+3.2,z0=-2.6,z1=L+4.2;tn.kotak('rumput',x0,-.35,z0,x1,-.02,z1);
  if(muka)tn.kotak('paving',P,-.05,0,x1,.01,L);else tn.kotak('paving',jenis==='rumah'?P/2-1.3:0,-.05,L,jenis==='rumah'?P/2+1.3:P,.01,z1);
  const pohon=(x,z,r)=>{tn.kotak('batang',x-.09,-.02,z-.09,x+.09,1.5,z+.09,0);tn.bola('daun',x,1.5+r*.7,z,r);tn.bola('daun2',x+r*.5,1.4+r*1.25,z+r*.2,r*.66)};pohon(-2,muka?L+2.4:L+2.6,1);pohon(muka?-2:P+2,-1.4,1.1);
  const ds=bagian(),jl=(a,b,c,d)=>{ds.kotak('batu',a,-.85,b,c,-.12,d);};
  if(q.pondasi==='kombi')for(let i=0;i<=g.a;i++)for(let j=0;j<=g.b;j++){const r=S.ft[0]/2;ds.kotak('telapak',i*sx-r,-1.15,j*sy-r,i*sx+r,-1.15+S.ft[1],j*sy+r);ds.kotak('beton',i*sx-kw,-.85,j*sy-kw,i*sx+kw,.02,j*sy+kw)}
  for(let j=0;j<=g.b;j++)jl(-.25,j*sy-.25,P+.25,j*sy+.25);for(let i=0;i<=g.a;i++)for(let j=0;j<g.b;j++)jl(i*sx-.25,j*sy+.25,i*sx+.25,(j+1)*sy-.25);
  const sl=S.sl[0]/200;for(let j=0;j<=g.b;j++)ds.kotak('beton',-sl,-.12,j*sy-sl,P+sl,.1,j*sy+sl);for(let i=0;i<=g.a;i++)for(let j=0;j<g.b;j++)ds.kotak('beton',i*sx-sl,-.12,j*sy+sl,i*sx+sl,.1,(j+1)*sy-sl);
  const sel=jenis==='kost'&&L>5?Math.min(1.4,L*.2):0,zf=L-sel,kisi=g.di>1;
  for(let f=0;f<n;f++){const b=bagian(),y0=P0+f*h,y1=y0+h-.16;b.kotak('pelat',-.12,f?y0-.16:0,-.12,P+.12,y0-.02,L+.12);b.kotak('lantai',.02,y0-.02,.02,P-.02,y0,L-.02,0);
    for(let i=0;i<=g.a;i++)for(let j=0;j<=g.b;j++)b.kotak('beton',i*sx-kw,y0,j*sy-kw,i*sx+kw,y1,j*sy+kw);
    const w=Math.min(1.5,sx*.5),t1=Math.min(h-.75,2.35);
    if(muka){const gd=jenis==='gudang',rw=gd?Math.min(4,L*.5):Math.max(1.4,sy-.5),rh=Math.min(h-.7,gd?3.5:2.7);
      tembok(b,'z',P,0,L,y0,y1,f?baris(g.b,sy,m=>jd(m,Math.min(2.2,sy-.8),.7,t1+.15)):gd?[rl(L/2,rw,rh)]:baris(g.b,sy,m=>rl(m,rw,rh)));
      const at=gd?baris(g.a,sx,m=>jd(m,Math.min(1.8,sx*.55),h-1.35,h-.65)):[];tembok(b,'x',L,0,P,y0,y1,at);tembok(b,'x',0,0,P,y0,y1,at);tembok(b,'z',0,0,L,y0,y1,f||gd?[]:[pt(L*.25,.9)]);
      if(!gd)b.kotak('pelat',P+.05,y0+rh+.15,-.1,P+1.1,y0+rh+.27,L+.1)}
    else{const tg=Math.floor(g.a/2),kn=jenis==='kantor',lebar=Math.min(sx-.6,2.8);
      const dp=jenis==='kost'?baris(g.a,sx,m=>[pt(m-sx*.23,Math.min(.95,sx*.34)),jd(m+sx*.2,Math.min(1.2,sx*.36),.9,t1)]):kn?baris(g.a,sx,(m,i)=>!f&&i===tg?pt(m,Math.min(1.9,sx*.65),2.4):jd(m,lebar,.6,t1+.15)):baris(g.a,sx,(m,i)=>!f&&i===tg?pt(m,Math.min(1.6,sx*.6),2.25):jd(m,w,.8,t1));
      tembok(b,'x',zf,0,P,y0,y1,dp);tembok(b,'x',0,0,P,y0,y1,baris(g.a,sx,m=>jd(m,kn?lebar:Math.min(1.1,sx*.35),kn?.6:1,kn?t1+.15:t1)));
      const ss=baris(g.b,sy,m=>m+.7<zf?jd(m,kn?Math.min(2.4,sy-.7):Math.min(1.2,sy*.4),kn?.6:.9,kn?t1+.15:t1):0);tembok(b,'z',P,0,zf,y0,y1,ss);tembok(b,'z',0,0,zf,y0,y1,ss);
      if(sel&&f){b.kotak('rel',0,y0+.95,L-.09,P,y0+1.02,L-.02);b.kotak('rel',0,y0+.12,L-.075,P,y0+.16,L-.035);const k=Math.round(P/.55);for(let i=0;i<=k;i++)b.kotak('rel',P*i/k-.015,y0,L-.07,P*i/k+.015,y0+.95,L-.04,0);for(const x of[0,P])b.kotak('rel',x-.03,y0+.95,zf,x+.03,y0+1.02,L-.05)}
      if(!f&&!sel){const m=(tg+.5)*sx,c=kn?1.7:1.35;b.kotak('pelat',m-c,0,L+.1,m+c,.15,L+.95);b.kotak('pelat',m-c-.1,y0+2.55,L+.05,m+c+.1,y0+2.67,L+1.25);if(kn||c*2+.4<P)for(const s of[-1,1])b.kotak('lis',m+s*c-.06,.15,L+1.05,m+s*c+.06,y0+2.55,L+1.17)}
      if(!f&&sel)b.kotak('pelat',0,0,L+.1,P,.15,L+.5)}
    /* sekat dalam mengikuti garis kolom */
    if(kisi&&jenis!=='gudang'){const d=Math.min(.9,sy*.4);let sisa=g.di;for(let i=1;i<g.a&&sisa>0;i++){tembok(b,'z',i*sx,T,zf-T,y0,y1-.02,jenis==='kost'?[]:[{...pt(Math.min(zf-1,(g.b-.5)*sy),d),s:0}],.1,'dalam');sisa-=zf}
      for(let j=1;j<g.b&&sisa>0;j++)if(j*sy<zf-.8){tembok(b,'x',j*sy,T,P-T,y0,y1-.02,baris(g.a,sx,m=>pt(m,d)),.1,'dalam');sisa-=P}}
    if(f===n-1){const r=S.ri[0]/200;for(const z of[0,L])b.kotak('beton',-r,y1,z-r,P+r,y0+h,z+r);for(const x of[0,P])b.kotak('beton',x-r,y1,r,x+r,y0+h,L-r);if(sel)b.kotak('tembok',0,y1-.25,L-T,P,y1,L+T)}
    B.push(b)}
  const at=bagian(),y=P0+n*h,dak=q.atap==='dak';let puncak=y;
  if(dak){at.kotak('pelat',-.3,y,-.3,P+.3,y+.14,L+.3);const p=.55;for(const[a,b,c,d]of[[-.3,-.3,P+.3,-.16],[-.3,L+.16,P+.3,L+.3],[-.3,-.16,-.16,L+.16],[P+.16,-.16,P+.3,L+.16]])at.kotak('tembok',a,y+.14,b,c,y+.14+p,d);at.kotak('atap',-.16,y+.14,-.16,P+.16,y+.17,L+.16,0);puncak=y+.7;
    if(q.km){const cx=P*.18,cz=L*.25,r=.55,k=14,c=(i,v)=>[cx+r*Math.cos(i/k*6.2832),v,cz+r*Math.sin(i/k*6.2832)];at.kotak('beton',cx-.65,y+.17,cz-.65,cx+.65,y+.62,cz+.65);const a=y+.62,b=a+1.25;for(let i=0;i<k;i++){at.poli('tangki',[c(i,a),c(i+1,a),c(i+1,b),c(i,b)],0);at.garis(c(i,b),c(i+1,b))}at.poli('tangki',Array.from({length:k},(_,i)=>c(i,b)),0);puncak=b}}
  else{const sw=L>P,A=sw?L:P,W=sw?P:L,o=.8,V=(u,v,k)=>sw?[v,k,u]:[u,k,v],th=.12,m=W/2,gen=q.atap==='3.1.1.4'||q.atap==='3.1.1.1'||q.atap==='3.1.3.7';
    /* bidang miring tebal ; E1,E2 tepi bawah, T1,T2 tepi atas */
    const bidang=(p,rib=1)=>{const a=p.map(([u,v,k])=>V(u,v,k+th)),b=p.map(([u,v,k])=>V(u,v,k));at.poli('atap',a,1,[0,1,0]);at.poli('lis',b,0,[0,-1,0]);p.forEach((_,i)=>{const j=(i+1)%p.length;at.poli('lis',[b[i],b[j],a[j],a[i]])});return a};
    const campur=(a,b,s)=>a.map((x,i)=>x+(b[i]-x)*s),naik=v=>[v[0],v[1]+.012,v[2]];
    /* alur penutup: metal menerus searah kemiringan, genteng ditambah baris mendatar */
    const pola=(e1,e2,t2,t1,w,r)=>{const k=Math.max(2,Math.round(w/(gen?.9:.6)));for(let i=1;i<k;i++){const s=i/k,a=campur(e1,e2,s);let b;if(r){const l=w,ua=r[0]/l,ub=r[1]/l,f=Math.min(1,ua?s/ua:1,ub?(1-s)/ub:1),tt=s<ua?t1:s>1-ub?t2:campur(t1,t2,(s-ua)/Math.max(1e-6,1-ua-ub));b=f<1?campur(s<ua?e1:e2,tt,f):tt}else b=campur(t1,t2,s);at.alur(naik(a),naik(b))}
      if(gen){const len=Math.hypot(...e1.map((x,i)=>x-t1[i]).filter((_,i)=>1)),nn=Math.max(3,Math.round(len/.55));for(let i=1;i<nn;i++)at.alur(naik(campur(e1,t1,i/nn)),naik(campur(e2,t2,i/nn)))}};
    if(q.bentuk==='miring'){const k=Math.tan(Math.PI/12),y2=y+W*k,a=bidang([[-o,-o,y-o*k],[A+o,-o,y-o*k],[A+o,W+o,y2+o*k],[-o,W+o,y2+o*k]]);pola(a[0],a[1],a[2],a[3],A+2*o);
      const s=sw?sx:sx,nb=sw?g.b:g.a,sb=A/nb,tt=W*k,op=tt>1?baris(nb,sb,c=>jd(c,Math.min(1.6,sb*.5),tt-.85,tt-.3)):[];tembok(at,sw?'z':'x',W,0,A,y,y2,op);
      for(const u of[0,A])for(const d of[-T,T])at.poli('tembok',[V(u+d,0,y),V(u+d,W,y),V(u+d,W,y2)],1,V(d,0,0));puncak=y2+o*k}
    else{const k=Math.tan(Math.PI/6),li=q.bentuk==='limas',hr=m*k,yb=y-o*k,r0=li?Math.min(A/2,m):-o,r1=li?Math.max(A/2,A-m):A+o,yt=y+hr;puncak=yt+th;
      for(const s of[0,1]){const e=s?W+o:-o,a=bidang([[-o,e,yb],[A+o,e,yb],[r1,m,yt],[r0,m,yt]]);pola(a[0],a[1],a[2],a[3],A+2*o,li?[r0+o,A+o-r1]:null)}
      if(li)for(const s of[0,1]){const e=s?A+o:-o,r=s?r1:r0,a=bidang([[e,-o,yb],[e,W+o,yb],[r,m,yt]]);const kk=Math.max(2,Math.round((W+2*o)/(gen?.9:.6)));for(let i=1;i<kk;i++){const f=i/kk,b=1-Math.abs(2*f-1);at.alur(naik(campur(a[0],a[1],f)),naik(campur(f<.5?a[0]:a[1],a[2],b)))}if(gen)for(let i=1,z=Math.round((m+o)/.48);i<z;i++)at.alur(naik(campur(a[0],a[2],i/z)),naik(campur(a[1],a[2],i/z)))}
      else for(const u of[0,A])for(const d of[-T,T])at.poli('tembok',[V(u+d,0,y),V(u+d,W,y),V(u+d,m,yt)],1,V(d,0,0));
      const c0=V(r0,m-.13,yt+th-.03),c1=V(r1,m+.13,yt+th+.06);if(r1-r0>.1)at.kotak('nok',Math.min(c0[0],c1[0]),c0[1],Math.min(c0[2],c1[2]),Math.max(c0[0],c1[0]),c1[1],Math.max(c0[2],c1[2]))}}
  return{tn,ds,B,at,puncak,g,x0,x1,z0,z1}}

function m3Buat(){const el=document.createElement('div');el.className='m3i';el.innerHTML='<canvas tabindex="0" role="img"></canvas><svg aria-hidden="true"></svg><div class="m3l"></div>';
  const cv=el.firstChild,r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.5,400),hm=new THREE.HemisphereLight('#f4faff','#c2ccd1',1.75),mt=new THREE.DirectionalLight('#fff4e2',2.5);mt.castShadow=true;mt.shadow.mapSize.set(2048,2048);mt.shadow.bias=-.0004;mt.shadow.normalBias=.09;s.add(hm,mt,mt.target);
  Object.assign(M3,{el,cv,r,s,cam,mt,isi:new THREE.Group()});s.add(M3.isi);
  const jari=new Map();let jr=0;
  cv.addEventListener('pointerdown',e=>{jari.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}jr=0});
  cv.addEventListener('pointermove',e=>{const a=jari.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];jari.set(e.pointerId,[e.clientX,e.clientY]);
    if(jari.size>1){const[p,q]=[...jari.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(jr)m3Zoom(d/jr);jr=d}else m3Putar(-dx*.008,dy*.006)});
  const lepas=e=>{jari.delete(e.pointerId);jr=0};cv.addEventListener('pointerup',lepas);cv.addEventListener('pointercancel',lepas);
  cv.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();m3Zoom(Math.exp(-e.deltaY*.004))}},{passive:false});
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){e.preventDefault();m3Putar(...k)}else if(e.key==='+'||e.key==='=')m3Zoom(1.15);else if(e.key==='-')m3Zoom(1/1.15)});
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();M3.st='gagal';el.remove();render()})}
const m3Putar=(a,b)=>{M3.yaw+=a;M3.pit=Math.max(.06,Math.min(1.35,M3.pit+b));m3Antre()},m3Zoom=f=>{M3.zoom=Math.max(.6,Math.min(4,M3.zoom*f));m3Antre()};
let m3raf=0;const m3Antre=()=>{m3raf||=requestAnimationFrame(()=>{m3raf=0;m3Gambar()})};
function m3Isi(q){const D=bentuk3(q);M3.isi.traverse(o=>{o.geometry?.dispose()});M3.isi.clear();M3.mat??={};const W=k=>D.wa?.[k]?D.wa[k]:k==='atap'?WA.atap[q.atap]||WA.atap['3.1.3.7']:k==='nok'?'#'+new THREE.Color(WA.atap[q.atap]||'#7d3f36').multiplyScalar(.7).getHexString():k==='pintu'?WA.pintu[q.pintu]||'#b98a5a':k==='lantai'?WA.lantai[q.lantai]||'#e3e8ea':WA[k];
  const mat=k=>{const w=W(k);return M3.mat[w+(k==='kaca')]??=new THREE.MeshLambertMaterial({color:w,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,...(k==='kaca'?{emissive:'#1d4a5c',emissiveIntensity:.5}:{})})};
  const gl=M3.mat.garis??=new THREE.LineBasicMaterial({color:'#16323f',transparent:true,opacity:.62}),al=new THREE.LineBasicMaterial({color:'#000000',transparent:true,opacity:.2});
  const jadi=b=>{const g=new THREE.Group();for(const k in b.F){const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(b.F[k],3));e.computeVertexNormals();const m=new THREE.Mesh(e,mat(k));m.castShadow=k!=='rumput'&&k!=='paving';m.receiveShadow=true;g.add(m)}
    for(const[a,m]of[[b.E,gl],[b.G,al]])if(a.length){const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.add(new THREE.LineSegments(e,m))}M3.isi.add(g);return g};
  M3.D=D;M3.gr=[D.tn,D.ds,...D.B,D.at].map(jadi);if(q.int){M3.jk=[];return}const{P,L,n,h}=q,c=.3;
  /* titik label biaya: [bagian ke-, titik, nama, kunci] */
  M3.jk=[[n+2,q.atap==='dak'?[P+.3,.3+n*h+.4,L*.3]:[P+.5,.3+n*h+.12,L*.4],'Atap','atap'],[n+1,[P+.07,c+(n-1)*h+h*.72,L*.12],'Dinding, pintu, jendela','dinding'],[2,[P,c+(n>1?h*.45:h*.25),L*.12],'Lantai, plafon, cat','finis'],[2,[P+.12,.15,L*.3],'Struktur beton','struktur'],[1,[P+.25,-.5,L*.45],'Tanah dan pondasi','tanah']]}
function m3Gambar(){const{q,W,H,D,r,cam,t}=M3;if(!D||!M3.el.isConnected)return;const{P,L,n}=q,gap=Math.max(2.3,Math.max(P,L)*.13+.9)*t,naik=i=>i===0?0:i===1?1.16*t:1.16*t+gap*(i-1);M3.gr.forEach((g,i)=>{g.position.y=naik(i);if(i===1)g.visible=t>.02});
  const top=D.puncak+naik(n+2),lw=M3.lw*t,a=M3.yaw,b=M3.pit+.1*t,d=new THREE.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),rt=new THREE.Vector3(Math.cos(a),0,-Math.sin(a)),up=new THREE.Vector3().crossVectors(d,rt);
  /* bingkai: geser dan jauhkan kamera sampai seluruh tapak dan bangunan masuk */
  /* ruangan: dinding yang menghadap kamera disembunyikan */
  D.sisi?.forEach((s,i)=>{if(s)M3.gr[i+2].visible=s[0]*d.x+s[1]*d.z<.02});const e=D.sisi?.1:.9,ti=[[D.x0,-.35,D.z0],[D.x1,-.35,D.z0],[D.x1,-.35,D.z1],[D.x0,-.35,D.z1],[-e,top,-e],[P+e,top,-e],[P+e,top,L+e],[-e,top,L+e]].map(v=>new THREE.Vector3(...v)),ct=new THREE.Vector3(P/2,top/2,L/2),VW=W-lw,ty=Math.tan(cam.fov*Math.PI/360),tx=ty*VW/H;let jarak=60;
  for(let z=0;z<6;z++){let a0=9,a1=-9,b0=9,b1=-9;for(const v of ti){const w=v.clone().sub(ct),k=jarak-w.dot(d),X=w.dot(rt)/k/tx,Y=w.dot(up)/k/ty;a0=Math.min(a0,X);a1=Math.max(a1,X);b0=Math.min(b0,Y);b1=Math.max(b1,Y)}
    ct.addScaledVector(rt,(a0+a1)/2*tx*jarak).addScaledVector(up,(b0+b1)/2*ty*jarak);jarak*=Math.max((a1-a0)/2/.98,(b1-b0)/2/.95)}
  cam.aspect=VW/H;cam.setViewOffset(VW,H,0,0,W,H);cam.position.copy(ct).addScaledVector(d,jarak/M3.zoom);cam.lookAt(ct);cam.near=Math.max(.3,jarak/M3.zoom-80);cam.far=jarak/M3.zoom+120;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const R=Math.hypot(P+6,L+6,top)*.62;const C=[P/2,top/2,L/2];M3.mt.target.position.set(...C);M3.mt.position.set(C[0]+R*1.15,C[1]+R*1.25,C[2]+R*1.5);const k=M3.mt.shadow.camera;k.left=k.bottom=-R;k.right=k.top=R;k.near=.1;k.far=R*4.5;k.updateProjectionMatrix();
  r.render(M3.s,cam);
  const px=p=>{const v=new THREE.Vector3(...p).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};let sv='',ht='';
  /* ukuran panjang dan lebar, di sisi yang menghadap kamera */
  const jr=D.jr||1.5,uz=Math.cos(a)>=0?L+jr:-jr,ux=Math.sin(a)>=0?P+jr:-jr;for(const[p1,p2,x]of[[[0,0,uz],[P,0,uz],nx(P,2)],[[ux,0,0],[ux,0,L],nx(L,2)]]){const A=px(p1),C=px(p2);sv+=`<path d="M${A.map(v=>v.toFixed(1))}L${C.map(v=>v.toFixed(1))}" stroke="#fff" stroke-width="1.5"/>`;for(const s of[A,C])sv+=`<circle cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="2.5" fill="#fff"/>`;ht+=`<span class="u" style="left:${((A[0]+C[0])/2).toFixed(1)}px;top:${((A[1]+C[1])/2).toFixed(1)}px">${x} m</span>`}
  if(t>.6&&M3.lw){const la=M3.jk.map(([i,p,nm,key])=>{const s=px([p[0],p[1]+naik(i),p[2]]);return{s,nm,key,y:s[1]}}).sort((x,y)=>x.y-y.y),j=W<560?52:56;la.forEach((l,i)=>l.y=Math.max(l.y,i?la[i-1].y+j:26));let o=la.at(-1).y-(H-30);if(o>0){la.at(-1).y-=o;for(let i=la.length-2;i>=0;i--)la[i].y=Math.min(la[i].y,la[i+1].y-j)}
    const lx=W-M3.lw+14;for(const l of la){sv+=`<path d="M${l.s[0].toFixed(1)},${l.s[1].toFixed(1)}L${lx-16},${l.y.toFixed(1)}H${lx-5}" stroke="#fff" stroke-width="1.5" fill="none"/><circle cx="${l.s[0].toFixed(1)}" cy="${l.s[1].toFixed(1)}" r="3.5" fill="#fff"/>`;ht+=`<button type="button" data-act="kebagian" data-a="${l.key}" style="left:${lx}px;top:${l.y.toFixed(1)}px;width:${M3.lw-16}px">${l.nm}<b>${rpS(M3.by[l.key])}</b></button>`}}
  const sg=M3.el.children[1];sg.setAttribute('viewBox',`0 0 ${W} ${H}`);sg.innerHTML=sv;M3.el.children[2].innerHTML=ht}
/* dipanggil setelah halaman digambar */
function m3Pasang(q,c,divs){const w=$('#m3c');if(!w)return;if(!M3.st){M3.st='muat';let ok=0;try{const k=document.createElement('canvas');ok=k.getContext('webgl2')||k.getContext('webgl');ok?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
    if(!ok){M3.st='gagal';return}muat('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js','THREE').then(()=>{m3Buat();M3.st='ada';render()}).catch(e=>{console.warn('Model 3D tidak tersedia',e);M3.st='gagal';render()});return}
  if(q.int){const r=q.R[S.rg||0];if(!r)return;q={int:1,P:r.P,L:r.L,n:1,h:r.T,r}}if(M3.st!=='ada')return;if(M3.el.parentNode!==w)w.append(M3.el);
  const W=w.clientWidth,H=Math.round(q.int?Math.min(620,W*.92):W<560?Math.max(330,W*.98):Math.min(590,W*.78)),by={};for(const k in BAGI)by[k]=divs.reduce((s,d,i)=>s+(BAGI[k].test(d.n)?c.divs[i].t:0),0);
  if(W!==M3.W||H!==M3.H){M3.W=W;M3.H=H;M3.lw=W<560?124:196;M3.el.style.height=H+'px';M3.r.setSize(W,H,false)}M3.by=by;
  const key=q.int?JSON.stringify([q.P,q.L,q.h,q.r]):[q.jenis,q.P,q.L,q.n,q.h,q.s,q.km>0,q.pondasi,q.atap,q.bentuk,q.pintu,q.lantai].join();M3.q=q;if(key!==M3.key){M3.key=key;m3Isi(clone(q))}
  M3.cv.setAttribute('aria-label',q.int?`Model 3D ${q.r.n} ${nx(q.P,2)} × ${nx(q.L,2)} m. Geser untuk memutar.`:`Model 3D ${OPT.jenis[q.jenis][0].toLowerCase()} ${nx(q.P,2)} × ${nx(q.L,2)} m, ${q.n} lantai, atap ${q.atap==='dak'?'datar':OPT.bentuk[q.bentuk].toLowerCase()}. Geser untuk memutar.`);
  const ke=S.m3t&&!q.int?1:0;if(M3.t!==ke&&!M3.jln){if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden)M3.t=ke;else{const a=M3.t,t0=performance.now();M3.jln=1;const l=n=>{const x=Math.min(1,(n-t0)/650),tj=S.m3t&&!q.int?1:0;M3.t=a+(tj-a)*(x<.5?2*x*x:1-(2-2*x)**2/2);m3Gambar();if(x<1&&M3.el.isConnected)requestAnimationFrame(l);else{M3.t=tj;M3.jln=0;m3Antre()}};requestAnimationFrame(l)}}
  m3Gambar()}
