/* GAMBAR KERJA: buka denah DXF, PDF, atau foto ; ukur panjang, luas, jumlah ; hasilnya masuk ke volume uraian.
   File gambarnya tidak disimpan (bisa besar) ; yang disimpan di proyek hanya hasil ukur p.gk = {u:[...], sk:{kunci file: meter per satuan}} */
const GK={f:null,d:null,pdf:null,bmp:null,v:null,alat:'geser',pts:[],skT:null,ly:'',dbl:{},ra:{},sat:null,muat:0};
const GSAT={'':['Otomatis',0],mm:['Milimeter',.001],cm:['Sentimeter',.01],m:['Meter',1],in:['Inci',.0254],ft:['Kaki',.3048]};
const INSU={1:'in',2:'ft',4:'mm',5:'cm',6:'m'};

/* ---------- pembaca DXF (ASCII) ---------- */
function bacaDXF(txt){
  if(/^AutoCAD Binary DXF/.test(txt))throw{pesan:'Ini DXF biner. Simpan ulang dari AutoCAD sebagai DXF ASCII.'};
  const L=txt.split(/\r\n|\r|\n/),P=[];for(let i=0;i+1<L.length;i+=2){const c=parseInt(L[i],10);if(!isNaN(c))P.push([c,L[i+1].trim()])}
  if(!P.some(x=>x[0]===0&&x[1]==='SECTION'))throw{pesan:'File ini bukan DXF yang bisa dibaca.'};
  const hdr={},blok={},ents=[];let i=0;
  /* satu entitas = pasangan kode sampai kode 0 berikutnya. POLYLINE mengumpulkan VERTEX sampai SEQEND */
  const entitas=(akhir,ke)=>{while(i<P.length&&!(P[i][0]===0&&akhir.includes(P[i][1]))){if(P[i][0]!==0){i++;continue}const t=P[i][1],g=[];i++;while(i<P.length&&P[i][0]!==0)g.push(P[i++]);
      if(t==='POLYLINE'){const vs=[];while(i<P.length&&P[i][1]==='VERTEX'){i++;const h=[];while(i<P.length&&P[i][0]!==0)h.push(P[i++]);vs.push(h)}if(i<P.length&&P[i][1]==='SEQEND'){i++;while(i<P.length&&P[i][0]!==0)i++}const e=ent('POLYLINE',g);if(e){e.v=vs.filter(h=>!(num(h,70)&16&&num(h,70)&128&&!num(h,10))).map(h=>({x:num(h,10),y:num(h,20),b:num(h,42)}));ke.push(e)}continue}
      const e=ent(t,g);if(e)ke.push(e)}};
  while(i<P.length){if(P[i][0]===0&&P[i][1]==='SECTION'){const nm=P[i+1]?.[1];i+=2;
      if(nm==='HEADER'){while(i<P.length&&!(P[i][0]===0&&P[i][1]==='ENDSEC')){if(P[i][0]===9&&P[i+1])hdr[P[i][1]]=P[i+1][1];i++}}
      else if(nm==='ENTITIES')entitas(['ENDSEC'],ents);
      else if(nm==='BLOCKS'){while(i<P.length&&!(P[i][0]===0&&P[i][1]==='ENDSEC')){if(P[i][0]===0&&P[i][1]==='BLOCK'){i++;const g=[];while(i<P.length&&P[i][0]!==0)g.push(P[i++]);const b={n:str(g,2),x:num(g,10),y:num(g,20),e:[]};entitas(['ENDBLK','ENDSEC'],b.e);if(P[i]?.[1]==='ENDBLK'){i++;while(i<P.length&&P[i][0]!==0)i++}if(b.n)blok[b.n]=b}else i++}}
      else while(i<P.length&&!(P[i][0]===0&&P[i][1]==='ENDSEC'))i++}
    i++}
  return{hdr,blok,ents:ents.filter(e=>!e.ps)}}
const num=(g,c,d=0)=>{for(const x of g)if(x[0]===c){const v=parseFloat(x[1]);return isFinite(v)?v:d}return d},str=(g,c,d='')=>{for(const x of g)if(x[0]===c)return x[1];return d},gSemua=(g,c)=>g.filter(x=>x[0]===c).map(x=>parseFloat(x[1])||0);
function ent(t,g){const e={t,ly:str(g,8,'0'),ps:num(g,67)===1};
  switch(t){
    case'LINE':return{...e,a:[num(g,10),num(g,20)],b:[num(g,11),num(g,21)]};
    case'LWPOLYLINE':{const v=[];for(const[c,s]of g){const x=parseFloat(s)||0;if(c===10)v.push({x,y:0,b:0});else if(c===20&&v.length)v.at(-1).y=x;else if(c===42&&v.length)v.at(-1).b=x}return{...e,v,c:num(g,70)&1}}
    case'POLYLINE':return{...e,c:num(g,70)&1};
    case'ARC':return{...e,o:[num(g,10),num(g,20)],r:num(g,40),a0:num(g,50),a1:num(g,51)};
    case'CIRCLE':return{...e,o:[num(g,10),num(g,20)],r:num(g,40)};
    case'ELLIPSE':return{...e,o:[num(g,10),num(g,20)],m:[num(g,11),num(g,21)],k:num(g,40,1),p0:num(g,41,0),p1:num(g,42,2*Math.PI)};
    case'SPLINE':{const xs=gSemua(g,10),ys=gSemua(g,20),fx=gSemua(g,11),fy=gSemua(g,21),u=fx.length>1?[fx,fy]:[xs,ys];return u[0].length>1?{...e,v:u[0].map((x,i)=>({x,y:u[1][i]||0,b:0})),c:num(g,70)&1}:null}
    case'INSERT':return{...e,n:str(g,2),o:[num(g,10),num(g,20)],sx:num(g,41,1)||1,sy:num(g,42,1)||1,r:num(g,50)};
    case'DIMENSION':{const n=str(g,2);return n?{...e,t:'INSERT',n,o:[0,0],sx:1,sy:1,r:0,dim:1}:null}
    case'TEXT':case'MTEXT':{let s=t==='MTEXT'?g.filter(x=>x[0]===3||x[0]===1).map(x=>x[1]).join(''):str(g,1);s=s.replace(/\\[PpNn]/g,' ').replace(/\\[A-Za-z][^;]*;/g,'').replace(/[{}]/g,'').replace(/%%[cC]/g,'Ø').replace(/%%[dD]/g,'°').replace(/%%[pP]/g,'±').trim();return s?{...e,o:[num(g,10),num(g,20)],h:num(g,40,1)||1,r:num(g,50),s:s.slice(0,80)}:null}
    default:return null}}
/* titik-titik polyline, busur (bulge) dipecah agar luas dan gambarnya benar */
function titikP(v,c){const o=[];const n=v.length;for(let i=0;i<n;i++){const a=v[i];o.push([a.x,a.y]);if(!c&&i===n-1)break;const b=v[(i+1)%n];if(a.b){const th=4*Math.atan(a.b),dx=b.x-a.x,dy=b.y-a.y,ch=Math.hypot(dx,dy);if(ch>0){const r=ch/(2*Math.sin(th/2)),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,d=r*Math.cos(th/2),cx=mx-dy/ch*d,cy=my+dx/ch*d,s0=Math.atan2(a.y-cy,a.x-cx),k=Math.max(2,Math.ceil(Math.abs(th)/(Math.PI/18)));for(let j=1;j<k;j++){const s=s0+th*j/k;o.push([cx+Math.abs(r)*Math.cos(s),cy+Math.abs(r)*Math.sin(s)])}}}}return o}
const panjangT=(t,c)=>{let s=0;for(let i=1;i<t.length;i++)s+=Math.hypot(t[i][0]-t[i-1][0],t[i][1]-t[i-1][1]);if(c&&t.length>2)s+=Math.hypot(t[0][0]-t.at(-1)[0],t[0][1]-t.at(-1)[1]);return s},
  luasT=t=>{let s=0;for(let i=0;i<t.length;i++){const a=t[i],b=t[(i+1)%t.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2};
const busur=(o,r,a0,a1)=>{let d=a1-a0;while(d<=0)d+=360;const k=Math.max(4,Math.ceil(d/10)),t=[];for(let j=0;j<=k;j++){const s=(a0+d*j/k)*Math.PI/180;t.push([o[0]+r*Math.cos(s),o[1]+r*Math.sin(s)])}return t};
/* susun gambar: Path2D per layer, ukuran per layer, titik untuk snap, batas gambar */
function susunDXF(D){const L={},snap=[],bb=[Infinity,Infinity,-Infinity,-Infinity],tx=[],seg={};
  const lay=n=>L[n]??={n,pj:0,ls:0,nt:0,nc:0,blk:{},p:new Path2D(),bb:[Infinity,Infinity,-Infinity,-Infinity]},kot=(x,y)=>{if(x<bb[0])bb[0]=x;if(y<bb[1])bb[1]=y;if(x>bb[2])bb[2]=x;if(y>bb[3])bb[3]=y},
    garis=(p,t,c)=>{if(t.length<2)return;p.moveTo(t[0][0],t[0][1]);for(let i=1;i<t.length;i++)p.lineTo(t[i][0],t[i][1]);if(c)p.closePath()};
  /* blok: Path2D per layer dalam koordinat blok, memo ; layer 0 di dalam blok ikut layer INSERT */
  const memo={},jalan=new Set();
  function blokP(n,dalam){if(memo[n])return memo[n];const b=D.blok[n];if(!b||jalan.has(n)||dalam>8)return null;jalan.add(n);const o={L:{},bb:[Infinity,Infinity,-Infinity,-Infinity]};
    const lp=k=>o.L[k]??=new Path2D(),k2=(x,y)=>{if(x<o.bb[0])o.bb[0]=x;if(y<o.bb[1])o.bb[1]=y;if(x>o.bb[2])o.bb[2]=x;if(y>o.bb[3])o.bb[3]=y};
    for(const e of b.e){const t=bentuk(e);if(t){garis(lp(e.ly),t.t,t.c);for(const q of t.t)k2(q[0],q[1])}else if(e.t==='INSERT'){const c=blokP(e.n,dalam+1);if(c){const m=matriks(e,D.blok[e.n]);for(const k in c.L){lp(k==='0'?e.ly:k).addPath(c.L[k],m)}sudut(c.bb,m).forEach(q=>k2(q[0],q[1]))}}}
    jalan.delete(n);return memo[n]=o}
  for(const e of D.ents){const t=bentuk(e),l=lay(e.ly);
    if(t){garis(l.p,t.t,t.c);const pj=t.pj??panjangT(t.t,t.c);l.pj+=pj;if(t.c&&t.t.length>2&&t.luas!==0){l.ls+=t.luas??luasT(t.t);l.nc++}for(const q of t.t){kot(q[0],q[1]);const B=l.bb;if(q[0]<B[0])B[0]=q[0];if(q[1]<B[1])B[1]=q[1];if(q[0]>B[2])B[2]=q[0];if(q[1]>B[3])B[3]=q[1];if(snap.length<4e5&&!t.halus)snap.push(q[0],q[1])}
      if(t.lurus){const S=seg[e.ly]??=[];for(let i=1;i<t.t.length;i++)S.push([t.t[i-1],t.t[i]]);if(t.c)S.push([t.t.at(-1),t.t[0]])}}
    else if(e.t==='INSERT'){const c=blokP(e.n,0);if(!e.dim){l.nt++;l.blk[e.n]=(l.blk[e.n]||0)+1;snap.push(e.o[0],e.o[1])}if(c){const m=matriks(e,D.blok[e.n]);for(const k in c.L)lay(k==='0'?e.ly:k).p.addPath(c.L[k],m);if(isFinite(c.bb[0]))sudut(c.bb,m).forEach(q=>kot(q[0],q[1]))}}
    else if(e.s&&tx.length<4000){tx.push(e);kot(e.o[0],e.o[1])}}
  if(!isFinite(bb[0]))throw{pesan:'Tidak ada garis yang bisa digambar di file ini.'};
  return{L,snap:new Float64Array(snap),bb,tx,seg}}
function bentuk(e){switch(e.t){
  case'LINE':return{t:[e.a,e.b],lurus:1};
  case'LWPOLYLINE':case'POLYLINE':if(!e.v||e.v.length<2)return null;{const lurus=!e.v.some(v=>v.b);return{t:titikP(e.v,e.c),c:e.c,lurus}}
  case'SPLINE':return{t:e.v.map(v=>[v.x,v.y]),c:e.c,halus:1};
  case'ARC':{let d=e.a1-e.a0;while(d<=0)d+=360;return{t:busur(e.o,e.r,e.a0,e.a1),pj:Math.PI*e.r*d/180,halus:1}}
  case'CIRCLE':return{t:busur(e.o,e.r,0,360),c:1,pj:2*Math.PI*e.r,luas:Math.PI*e.r*e.r,halus:1};
  case'ELLIPSE':{const mr=Math.hypot(...e.m),rot=Math.atan2(e.m[1],e.m[0]),k=48,t=[];let d=e.p1-e.p0;while(d<=0)d+=2*Math.PI;for(let j=0;j<=k;j++){const s=e.p0+d*j/k,x=mr*Math.cos(s),y=mr*e.k*Math.sin(s);t.push([e.o[0]+x*Math.cos(rot)-y*Math.sin(rot),e.o[1]+x*Math.sin(rot)+y*Math.cos(rot)])}return{t,c:Math.abs(d-2*Math.PI)<1e-6,halus:1}}
  default:return null}}
const matriks=(e,b)=>{const r=e.r*Math.PI/180,c=Math.cos(r),s=Math.sin(r),bx=b?.x||0,by=b?.y||0;return new DOMMatrix([c*e.sx,s*e.sx,-s*e.sy,c*e.sy,e.o[0]-(c*e.sx*bx-s*e.sy*by),e.o[1]-(s*e.sx*bx+c*e.sy*by)])},
  sudut=(bb,m)=>[[bb[0],bb[1]],[bb[2],bb[1]],[bb[2],bb[3]],[bb[0],bb[3]]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]);
/* dinding yang digambar dua garis sejajar: bagian garis yang punya pasangan sejajar 5 sampai 35 cm */
function garisGanda(S,u,maks=.35){if(!S||!S.length||S.length>6000)return 0;let tot=0,ps=0;const A=S.map(([a,b])=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return{a,b,l,ux:dx/l,uy:dy/l}}).filter(s=>s.l*u>.2);
  for(const s of A){tot+=s.l;for(const q of A){if(q===s||Math.abs(s.ux*q.uy-s.uy*q.ux)>.035)continue;const d=Math.abs((q.a[0]-s.a[0])*s.uy-(q.a[1]-s.a[1])*s.ux)*u;if(d<.05||d>maks)continue;const t0=(q.a[0]-s.a[0])*s.ux+(q.a[1]-s.a[1])*s.uy,t1=(q.b[0]-s.a[0])*s.ux+(q.b[1]-s.a[1])*s.uy,ov=Math.min(s.l,Math.max(t0,t1))-Math.max(0,Math.min(t0,t1));if(ov>.5*Math.min(s.l,q.l)){ps+=s.l;break}}}
  return tot?ps/tot:0}

/* ---------- membuka file ---------- */
async function bukaGK(f){const nm=f.name,ek=nm.toLowerCase().split('.').pop();GK.lbr=null;GK.o=null;GK.muat=1;render();
  try{if(ek==='dwg')throw{pesan:'File DWG perlu disimpan sebagai DXF dulu. Di AutoCAD pilih Save As, lalu jenis file DXF.'};
    if(ek==='dxf'){const D=bacaDXF(await f.text()),G=susunDXF(D);GK.d={...G,unit:INSU[+D.hdr.$INSUNITS]||''};GK.f={nm,j:'dxf',pg:1,np:1};GK.pdf=GK.bmp=null;GK.dbl={};GK.ra={};GK.sat=null}
    else if(ek==='pdf'){await muat('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js','pdfjsLib');await muat('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js','pdfjsWorker');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      GK.pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}).promise;GK.f={nm,j:'pdf',pg:1,np:GK.pdf.numPages};GK.d=null;await halPDF(1)}
    else if(/^(png|jpe?g|webp|gif|bmp)$/.test(ek)||f.type.startsWith('image/')){GK.bmp=await createImageBitmap(f);GK.f={nm,j:'img',pg:1,np:1,w:GK.bmp.width,h:GK.bmp.height};GK.d=GK.pdf=null}
    else throw{pesan:'Pilih file DXF, PDF, atau gambar JPG/PNG.'};
    GK.v=null;GK.pts=[];GK.skT=null;GK.ly='';GK.alat='geser';toast(`${nm} dibuka`)}
  catch(e){console.warn(e);toast(e?.pesan||(e?.net?'Pustaka pembaca PDF tidak bisa dimuat. Periksa koneksi internet.':'File ini tidak bisa dibuka.'))}
  GK.muat=0;render(1)}
async function halPDF(n){const pg=await GK.pdf.getPage(n),v1=pg.getViewport({scale:1}),r=Math.min(4,4200/Math.max(v1.width,v1.height)),v=pg.getViewport({scale:r}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;GK.bmp=c;GK.f={...GK.f,pg:n,w:v1.width,h:v1.height,r}}

/* ---------- koordinat dan skala ---------- */
const kunciGK=()=>GK.f?GK.f.nm+(GK.f.j==='pdf'?'#'+GK.f.pg:''):'',
  yBalik=()=>GK.f?.j==='dxf'?-1:1,
  /* meter per satuan gambar: DXF dari satuan file, lainnya dari skala yang diatur member */
  skGK=(p=me())=>{const k=kunciGK();if(p.gk?.sk?.[k])return p.gk.sk[k];if(GK.f?.j==='dxf'){const u=GK.sat??GK.d.unit;if(u)return GSAT[u][1];const w=Math.max(GK.d.bb[2]-GK.d.bb[0],GK.d.bb[3]-GK.d.bb[1]);return w>3000?.001:w>300?.01:1}return 0},
  satDXF=()=>{const u=GK.sat??GK.d?.unit;if(u)return u;const w=Math.max(GK.d.bb[2]-GK.d.bb[0],GK.d.bb[3]-GK.d.bb[1]);return w>3000?'mm':w>300?'cm':'m'},
  batasGK=()=>GK.f.j==='dxf'?GK.d.bb:GK.f.j==='pdf'?[0,0,GK.f.w,GK.f.h]:[0,0,GK.f.w,GK.f.h],
  layar=(x,y)=>[x*GK.v.s+GK.v.x,y*GK.v.s*yBalik()+GK.v.y],gbr=(X,Y)=>[(X-GK.v.x)/GK.v.s,(Y-GK.v.y)/(GK.v.s*yBalik())];
function pasGK(c){const b=batasGK(),w=c.clientWidth,h=c.clientHeight,s=Math.min((w-40)/(b[2]-b[0]||1),(h-40)/(b[3]-b[1]||1));GK.v={s,x:w/2-s*(b[0]+b[2])/2,y:h/2-s*yBalik()*(b[1]+b[3])/2}}
/* nilai hasil ukur dari titik-titik dalam satuan gambar */
const nilaiU=(j,pts,sk)=>j==='n'?pts.length:j==='pj'?panjangT(pts)*sk:j==='ls'?luasT(pts)*sk*sk:0;
const SATU={pj:"m'",ls:'m²',n:'bh'},NAMAJ={pj:'Panjang',ls:'Luas',n:'Jumlah'};

/* ---------- menggambar ---------- */
const warnaL=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h} 70% ${matchMedia('(prefers-color-scheme:dark)').matches?65:38}%)`};
function gambarGK(){const c=$('#gkv');if(!c||!GK.f)return;const dpr=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}if(!GK.v)pasGK(c);
  const x=c.getContext('2d'),V=GK.v,yb=yBalik(),gelap=matchMedia('(prefers-color-scheme:dark)').matches&&GK.f.j==='dxf';x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle=gelap?'#0d181e':'#fff';x.fillRect(0,0,w,h);
  x.save();x.setTransform(dpr*V.s,0,0,dpr*V.s*yb,dpr*V.x,dpr*V.y);
  if(GK.f.j==='dxf'){x.lineWidth=1/V.s;for(const l of Object.values(GK.d.L)){x.strokeStyle=GK.ly&&GK.ly!==l.n?(gelap?'#3a4a52':'#c9d2d6'):warnaL(l.n);x.lineWidth=(GK.ly===l.n?2.2:1)/V.s;x.stroke(l.p)}
    if(GK.d.tx.length){x.fillStyle=gelap?'#9fb3bd':'#58707c';for(const t of GK.d.tx){if(t.h*V.s<4)continue;x.save();x.translate(t.o[0],t.o[1]);x.rotate(t.r*Math.PI/180);x.scale(1,-1);x.font=`${t.h}px sans-serif`;x.fillText(t.s,0,0);x.restore()}}}
  else if(GK.bmp){const r=GK.f.j==='pdf'?GK.f.r:1;x.imageSmoothingQuality='high';x.drawImage(GK.bmp,0,0,GK.bmp.width/r,GK.bmp.height/r)}
  x.restore();
  /* hasil ukur yang tersimpan untuk file ini, lalu yang sedang dibuat */
  const k=kunciGK(),p=me(),U=(p.gk?.u||[]).filter(u=>u.fk===k&&u.pts?.length);
  const tanda=(pts,j,wr,tebal,tutup)=>{if(!pts.length)return;x.strokeStyle=wr;x.fillStyle=wr;x.lineWidth=tebal;x.lineJoin='round';
    if(j==='n'){for(const q of pts){const[a,b]=layar(...q);x.beginPath();x.arc(a,b,6,0,7);x.globalAlpha=.25;x.fill();x.globalAlpha=1;x.stroke()}return}
    x.beginPath();pts.forEach((q,i)=>{const[a,b]=layar(...q);i?x.lineTo(a,b):x.moveTo(a,b)});if(j==='ls'&&tutup)x.closePath();if(j==='ls'){x.globalAlpha=.16;x.fill();x.globalAlpha=1}x.stroke();for(const q of pts){const[a,b]=layar(...q);x.fillRect(a-3,b-3,6,6)}};
  for(const u of U)tanda(u.pts,u.j,u.id===GK.pilih?'#e8590c':'#0b7a9b',u.id===GK.pilih?3:2,1);
  if(GK.alat!=='geser'&&GK.pts.length){const j=GK.alat==='skala'?'pj':GK.alat;tanda(GK.pts.concat(GK.kursor&&GK.alat!=='n'?[GK.kursor]:[]),j,'#d6336c',2.4,0)}
  if(GK.snap){const[a,b]=layar(...GK.snap);x.strokeStyle='#d6336c';x.lineWidth=1.5;x.strokeRect(a-6,b-6,12,12)}}
let gkRaf=0;const gambarLagi=()=>{if(!gkRaf)gkRaf=requestAnimationFrame(()=>{gkRaf=0;gambarGK()})};

/* titik terdekat di gambar DXF dalam 10 piksel */
function cariSnap(X,Y){const d=GK.d;if(!d)return null;const[gx,gy]=gbr(X,Y),r=10/GK.v.s,S=d.snap;let best=null,bd=r*r;for(let i=0;i<S.length;i+=2){const dx=S[i]-gx,dy=S[i+1]-gy,q=dx*dx+dy*dy;if(q<bd){bd=q;best=[S[i],S[i+1]]}}return best}
/* layar sentuh dan tetikus: geser, perbesar, tambah titik */
function pasangGK(){const c=$('#gkv');if(!c||c.dataset.siap)return;c.dataset.siap=1;const P=new Map();let awal=null,pinch=null,gerak=0;
  const pos=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);P.set(e.pointerId,pos(e));gerak=0;if(P.size===2){const[a,b]=[...P.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v:{...GK.v}};awal=null}else awal={p:pos(e),v:{...GK.v},b:e.button}});
  c.addEventListener('pointermove',e=>{const q=pos(e);if(P.has(e.pointerId))P.set(e.pointerId,q);
    if(pinch&&P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],k=d/pinch.d,v=pinch.v;GK.v={s:v.s*k,x:m[0]-(pinch.m[0]-v.x)*k,y:m[1]-(pinch.m[1]-v.y)*k};gerak=9;gambarLagi();return}
    if(awal){const dx=q[0]-awal.p[0],dy=q[1]-awal.p[1];if(Math.hypot(dx,dy)>5)gerak=1;if(gerak){GK.v={...awal.v,x:awal.v.x+dx,y:awal.v.y+dy};gambarLagi();return}}
    if(GK.alat!=='geser'&&e.pointerType!=='touch'){GK.snap=cariSnap(...q);GK.kursor=GK.snap||gbr(...q);gambarLagi()}});
  const lepas=e=>{const q=P.get(e.pointerId);P.delete(e.pointerId);if(pinch){if(P.size<2)pinch=null;awal=null;return}
    if(awal&&!gerak&&GK.alat!=='geser'&&awal.b===0&&q){const s=cariSnap(...q);tambahTitik(s||gbr(...q))}awal=null};
  c.addEventListener('pointerup',lepas);c.addEventListener('pointercancel',e=>{P.delete(e.pointerId);pinch=null;awal=null});
  c.addEventListener('pointerleave',()=>{GK.kursor=GK.snap=null;gambarLagi()});
  c.addEventListener('dblclick',e=>{e.preventDefault();if(GK.alat==='pj'||GK.alat==='ls'){GK.pts.pop();selesaiUkur()}});
  c.addEventListener('wheel',e=>{e.preventDefault();const[X,Y]=pos(e),k=Math.exp(-e.deltaY*(e.deltaMode?.05:.0015)),v=GK.v;GK.v={s:v.s*k,x:X-(X-v.x)*k,y:Y-(Y-v.y)*k};gambarLagi()},{passive:false});
  c.addEventListener('contextmenu',e=>e.preventDefault());
  c.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();selesaiUkur()}else if(e.key==='Escape'){GK.pts=[];render()}else if(e.key==='Backspace'){e.preventDefault();GK.pts.pop();render()}else if(e.key==='+'||e.key==='='){zoomGK(1.25)}else if(e.key==='-'){zoomGK(.8)}});
  new ResizeObserver(gambarLagi).observe(c)}
function zoomGK(k){const c=$('#gkv');if(!c||!GK.v)return;const X=c.clientWidth/2,Y=c.clientHeight/2,v=GK.v;GK.v={s:v.s*k,x:X-(X-v.x)*k,y:Y-(Y-v.y)*k};gambarLagi()}
function tambahTitik(q){GK.pts.push(q);if(GK.alat==='skala'&&GK.pts.length===2){GK.skT={d:panjangT(GK.pts)};render();requestAnimationFrame(()=>$('#gksk')?.focus());return}render()}
/* hasil ukur baru masuk ke proyek */
function selesaiUkur(){const j=GK.alat,pts=GK.pts;if(!['pj','ls','n'].includes(j))return;if(pts.length<(j==='n'?1:j==='ls'?3:2)){toast(j==='ls'?'Klik paling sedikit tiga sudut':j==='pj'?'Klik paling sedikit dua titik':'Klik titik yang dihitung');return}
  const sk=skGK(),fk=kunciGK();ubah(p=>{const g=p.gk??={u:[],sk:{}},n=g.u.filter(u=>u.j===j).length+1,u={id:uid(),nm:`${NAMAJ[j]} ${n}`,j,pts:pts.map(q=>[+q[0].toFixed(4),+q[1].toFixed(4)]),fk,v:r2(nilaiU(j,pts,sk)),k:'',to:''};g.u.push(u);GK.pilih=u.id});GK.pts=[];render(1);toast(sk?'Hasil ukur ditambahkan di bawah gambar':'Hasil ukur disimpan. Atur skala supaya angkanya benar')}
/* skala baru: semua hasil ukur dari file yang sama ikut dihitung ulang */
function aturSkala(m){const fk=kunciGK();ubah(p=>{const g=p.gk??={u:[],sk:{}};g.sk??={};if(m)g.sk[fk]=m;else delete g.sk[fk];const sk=skGK(p);for(const u of g.u){if(u.fk!==fk)continue;if(u.pts)u.v=r2(nilaiU(u.j,u.pts,sk));else if(u.src&&GK.d){const[,ly,j]=u.src.split(':'),l=GK.d.L[ly];if(l&&j!=='n')u.v=r2(j==='pj'?l.pj*sk/((GK.dbl[ly]??garisGanda(GK.d.seg[ly],sk)>.6)?2:1):l.ls*sk*sk)}}})}

/* ---------- ke volume uraian ---------- */
/* tebakan uraian tujuan dari nama ukuran atau layer */
const TEBAK=[[/dinding|tembok|wall|bata|hebel/i,'pj','ddg'],[/lantai|floor|keramik|ruang|room|granit/i,'ls','lt'],[/plafon|plafond|ceiling/i,'ls','rpl'],[/jendela|window|\bjd\b|\bj\d/i,'n','jdl'],[/pintu|door|\bpt\b|\bp\d/i,'n','pkm'],[/pondasi|fondasi|foundation|footing/i,'pj','pond'],[/kolom|column|col\b/i,'n',/Beton kolom/],[/sloof|sloop/i,'pj',/Beton sloof/],[/atap|roof/i,'ls','rat'],[/lisplank/i,'pj','lsp']];
function tebakTujuan(nm,j,p=me()){for(const[re,jj,pr]of TEBAK)if(re.test(nm)){const it=p.divs.flatMap(d=>d.items).find(i=>typeof pr==='string'?i.pr===pr:pr.test(i.n));return{j:jj,to:it?it.id:''}}return{j,to:''}}
/* baris volume dari hasil ukur: penampang (lebar, tinggi, tebal) diambil dari baris lama uraian itu */
function barisGK(u,r0={}){const kali=String(u.k||'').trim(),f=[r0.f,kali].filter(x=>x&&String(x).trim()).join('*'),k='Gambar: '+u.nm,v=nx(u.v,4);
  if(u.j==='pj')return{k,p:v,x:'',l:r0.l||'',t:r0.t||'',b:r0.b||'',n:'',f,gk:u.id};
  if(u.j==='ls')return{k,p:v,x:'',l:'',t:'',b:r0.b||'',n:'',f,gk:u.id};
  return{k,p:r0.p||'',x:r0.x||'',l:r0.l||'',t:r0.t||'',b:r0.b||'',n:v,f,gk:u.id}}
/* isi volume baru: baris dari ukuran yang sama diganti ; baris isian biasa lain dihapus ; baris terhubung dan tulangan tetap.
   t0 menyimpan penampang baris lama supaya pembaruan berikutnya tetap memakai lebar, tinggi, dan tebal yang sama */
function volGK(it,u){const i=it.vol.findIndex(r=>r.gk===u.id),r=i>=0?null:it.vol.find(r=>polos(r)&&!r.m&&!r.gk),t0=i>=0?it.vol[i].t0||{}:r?{p:r.p||'',x:r.x||'',l:r.l||'',t:r.t||'',b:r.b||'',f:r.f||''}:it.vol.find(r=>r.gk&&r.t0)?.t0||{},b={...barisGK(u,t0),t0};
  return i>=0?it.vol.map((r,k)=>k===i?b:r):[...it.vol.filter(r=>!polos(r)||r.gk||TETAP.test(r.k||'')),b]}
const TETAP=/telapak|tangga|bordes/i;
const volBaru=(vol)=>r2(Math.max(0,vol.reduce((s,r)=>s+rowVal(r).v,0)));
function masukGK(ids){let n=0,L=[];ubah(p=>{for(const u of p.gk.u){if(!ids.includes(u.id)||!u.to)continue;const it=p.divs.flatMap(d=>d.items).find(i=>i.id===u.to);if(!it||!(u.v>0))continue;it.vol=volGK(it,u);n++;L.push(it.n)}},{manual:1});
  if(n)toast(n>1?`${n} hasil ukur masuk ke volume`:`Masuk ke volume ${L[0]}`,'Batalkan',X.undo);else toast('Pilih uraian tujuan dulu')}

/* ---------- halaman ---------- */
const ALAT=[['geser','Geser'],['skala','Skala'],['pj','Panjang'],['ls','Luas'],['n','Jumlah']];
const PETUNJUK={geser:'Seret untuk menggeser, putar roda tetikus atau cubit layar untuk memperbesar.',skala:'Klik dua ujung garis yang ukurannya Anda ketahui, misalnya garis ukuran 4.000.',pj:'Klik titik-titik di sepanjang dinding atau garis. Klik dua kali atau tekan Selesai.',ls:'Klik sudut-sudut ruang berurutan. Klik dua kali atau tekan Selesai.',n:'Klik setiap pintu, jendela, atau kolom yang dihitung, lalu tekan Selesai.'};
const SKALA=[20,50,75,100,125,150,200,250,500,1000];
function halGK(p){const g=p.gk||{u:[],sk:{}},U=g.u||[],f=GK.f,sk=f?skGK(p):0,fk=kunciGK();
  const buka=`<label class="b${f?'':' p'}" style="position:relative">${f?'Ganti gambar':'Buka gambar kerja'}<input type="file" id="gkf" accept=".dxf,.dwg,.pdf,image/*" class="sr"></label>`;
  let o=hd('Gambar Kerja','Buka denah DXF dari AutoCAD, PDF, atau foto gambar kerja. Ukur panjang, luas, dan jumlah, lalu masukkan ke volume uraian.',buka);
  if(GK.muat)o+=`<p class="nt">Membuka gambar…</p>`;
  else if(!f)o+=`<section class="gkk"><ol class="gkl"><li><b>Buka gambar.</b> File DXF dari AutoCAD (Save As, lalu DXF), PDF gambar kerja, atau foto denah.</li><li><b>Atur skala.</b> DXF sudah memakai satuan gambarnya. Untuk PDF, pilih skala cetak seperti 1:100, atau klik dua ujung garis yang ukurannya diketahui.</li><li><b>Ukur.</b> Klik di sepanjang dinding, sudut ruang, atau setiap pintu. Pada DXF, panjang dan luas per layer langsung terhitung.</li><li><b>Masukkan ke volume.</b> Pilih uraian tujuan. Uraian yang terhubung, seperti plesteran dan cat, ikut berubah.</li></ol><p class="mut" style="margin-top:12px">File DWG belum bisa dibaca langsung. Simpan dulu sebagai DXF dari AutoCAD. Gambarnya tidak disimpan di MesaRAB, hanya hasil ukurnya.</p></section>`;
  else{const t=GK.alat,ukur=t!=='geser',np=GK.pts.length;
    o+=`<div class="gkb"><div class="seg" role="group" aria-label="Alat">${ALAT.map(([k,n])=>`<button type="button" data-act="gkAlat" data-a="${k}" aria-pressed="${t===k}">${n}</button>`).join('')}</div>
      <div class="row" style="gap:6px">${f.np>1?`<label class="gkp">Halaman <select id="gkpg" aria-label="Halaman PDF">${Array.from({length:f.np},(_,i)=>`<option ${i+1===f.pg?'selected':''}>${i+1}</option>`).join('')}</select></label>`:''}${B('gkZ','+','1.25','i','aria-label="Perbesar" title="Perbesar"')}${B('gkZ','−','0.8','i','aria-label="Perkecil" title="Perkecil"')}${B('gkPas','Pas')}</div></div>
      ${kartuGK(1)}
      ${f.j==='pdf'&&GK.lbr?.length&&!GK.lbr[0].dxf?`<div class="gkst" role="group" aria-label="Halaman gambar kerja">${GK.lbr.map(s=>`<button type="button" data-act="gkPg" data-a="${s.pg}" ${s.pg===f.pg?'aria-current="page"':''}>${s.th?`<img src="${s.th}" alt="">`:''}<span>Hal. ${s.pg}${s.judul?' · '+h(s.judul):''}</span></button>`).join('')}</div>`:''}
      <div id="gkw" data-beku><canvas id="gkv" tabindex="0" aria-label="Gambar kerja ${h(f.nm)}"></canvas></div>
      <div class="gks"><p>${ukur&&np?`<b>${t==='skala'?'Skala':NAMAJ[t]}: ${t==='n'?np+' titik':t==='skala'?nx(panjangT(GK.pts)*(sk||0),3)+' m':sk?nf(nilaiU(t,GK.pts,sk),2)+' '+SATU[t]:np+' titik'}</b> · `:''}${PETUNJUK[t]}</p><div class="row" style="gap:6px">${ukur&&np&&t!=='skala'?B('gkSel','Selesai','','p')+B('gkUndo','Hapus titik'):''}${ukur&&np?B('gkBatal','Batal'):''}</div></div>
      ${GK.skT?`<form id="gkfs" class="gkt"><label><span>Panjang garis itu sebenarnya (m)</span><input id="gksk" name="m" inputmode="decimal" required placeholder="Misalnya 4"></label><button class="b p">Pakai skala</button>${B('gkBatal','Batal')}</form>`:''}
      <div class="gkt"><span>Skala</span>${f.j==='dxf'?`<label>Satuan gambar <select id="gksat" aria-label="Satuan gambar">${Object.entries(GSAT).filter(([k])=>k).map(([k,[n]])=>`<option value="${k}" ${k===satDXF()?'selected':''}>${n}${k===GK.d.unit?' (dari file)':''}</option>`).join('')}</select></label>`:f.j==='pdf'?`<label>Skala cetak <select id="gkcetak" aria-label="Skala cetak"><option value="">Pilih skala</option>${SKALA.map(n=>{const m=.0254/72*n;return`<option value="${n}" ${g.sk?.[fk]&&Math.abs(g.sk[fk]-m)<1e-9?'selected':''}>1:${n}</option>`}).join('')}</select></label>`:''}<span class="mut">${sk?f.j==='dxf'?`1 satuan gambar = ${nx(sk,4)} m`:f.j==='pdf'?`1 cm di kertas = ${nx(sk*72/2.54,3)} m`:`1 piksel = ${nx(sk,4)} m`:'<b class="wr">Belum diatur.</b> Pakai alat Skala atau pilih skala cetak.'}</span>${g.sk?.[fk]?B('gkSkX','Hapus skala'):''}</div>`;
    if(f.j==='dxf')o+=tabelLayer(p,sk);}
  o+=daftarGK(p,U);return o}
function tabelLayer(p,sk){const L=Object.values(GK.d.L).filter(l=>l.pj||l.ls||l.nt).sort((a,b)=>a.n.localeCompare(b.n));if(!L.length)return'';
  const baris=l=>{const ra=GK.ra[l.n]??=garisGanda(GK.d.seg[l.n],sk),ga=GK.dbl[l.n]??(GK.dbl[l.n]=ra>.6),pj=l.pj*sk/(ga?2:1),bl=Object.entries(l.blk).sort((a,b)=>b[1]-a[1]);
    return`<tr${GK.ly===l.n?' class="on"':''}><td><button type="button" class="lk" data-act="gkLy" data-a="${h(l.n)}"><i style="background:${warnaL(l.n)}"></i>${h(l.n)}</button></td><td class="r">${l.pj?`${nf(pj,2)} m'${ra>.3||/dinding|tembok|wall/i.test(l.n)?`<label class="gkg"><input type="checkbox" data-gkd="${h(l.n)}" ${ga?'checked':''}> garis ganda</label>`:''}`:'–'}</td><td class="r">${l.ls?nf(l.ls*sk*sk,2)+' m²':'–'}</td><td>${bl.length?bl.slice(0,3).map(([n,c])=>`${c} × ${h(n)}`).join('<br>')+(bl.length>3?`<br>dan ${bl.length-3} blok lain`:''):l.nc?`${l.nc} bentuk tertutup`:'–'}</td>
      <td class="r"><div class="row" style="gap:4px;justify-content:flex-end">${l.pj?B('gkAmbil','+ Panjang',l.n+'|pj','s'):''}${l.ls?B('gkAmbil','+ Luas',l.n+'|ls','s'):''}${l.nt||l.nc?B('gkAmbil','+ Jumlah',l.n+'|n','s'):''}</div></td></tr>`};
  return`<section style="margin-top:26px"><div class="row" style="justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap"><div><h2>Isi gambar per layer</h2><p class="mut" style="margin-top:4px">Klik nama layer untuk menyorotnya di gambar. Garis ganda: dinding yang digambar dua garis dihitung sekali.</p></div>${B('gkOto','Ambil otomatis dari layer','','p')}</div>
    <div class="scroll" style="margin-top:12px"><table class="gkx"><thead><tr><th>Layer</th><th class="r">Panjang garis</th><th class="r">Luas tertutup</th><th>Blok atau bentuk</th><th></th></tr></thead><tbody>${L.map(baris).join('')}</tbody></table></div></section>`}
function daftarGK(p,U){if(!U.length)return GK.f?`<section style="margin-top:26px"><h2>Hasil ukur</h2><p class="mut" style="margin-top:6px">Belum ada. Pilih alat Panjang, Luas, atau Jumlah, lalu klik di gambar${GK.f.j==='dxf'?', atau ambil dari tabel layer':''}.</p></section>`:'';
  const G=p.divs.map((d,i)=>[`${abjad(i)}. ${d.n}`,d.items.map(x=>[x.id,`${NX[x.id]} ${x.n}`])]).filter(x=>x[1].length),fk=kunciGK();
  const baris=(u,i)=>{const it=IX[u.to],b=`gk/u/${i}/`,c=it&&volI(it.id),
      sesudah=it?volBaru(volGK(it,u)):0,su=it?(C.A[it.a]?.u||it.u||''):'',dari=u.fk&&u.fk!==fk?`<small class="mut">${h(u.fk)}</small>`:u.src?`<small class="mut">Layer ${h(u.src.split(':')[1])}</small>`:'',masuk=it?.vol.some(r=>r.gk===u.id);
    return`<div class="gku${u.id===GK.pilih?' on':''}" id="gk-${h(u.id)}"><div class="gk1">${I(b+'nm',u.nm,'text',{l:'Nama hasil ukur',ph:'Nama'})}<div class="gkn"><b>${nf(u.v,2)}</b> ${SATU[u.j]}${dari}</div></div>
      <div class="gk2"><label><span>Masuk ke uraian</span><select id="i-${h(b)}to" data-s="${h(b)}to" data-t="text" aria-label="Masuk ke uraian"><option value="">Pilih uraian</option>${G.map(([t,L])=>`<optgroup label="${h(t)}">${L.map(([a,n])=>`<option value="${h(a)}" ${a===u.to?'selected':''}>${h(n)}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="gkk2"><span>Dikali</span>${I(b+'k',u.k||'','text',{l:'Dikali',ph:u.j==='pj'?'tinggi':u.j==='ls'?'tebal':'1'})}</label></div>
      <div class="gk3"><span class="mut">${it?`Volume ${NX[it.id]}: ${nf(c?.v??0,2)} → <b>${nf(sesudah,2)}</b> ${h(su)}${masuk?' · sudah masuk':''}`:'Pilih uraian supaya volumenya bisa diisi.'}</span><div class="row" style="gap:6px">${B('gkMasuk',masuk?'Perbarui volume':'Masukkan ke volume',u.id,it?'p':'','' + (it&&u.v>0?'':'disabled'))}${u.pts?.length&&u.fk===fk?B('gkLihat','Lihat',u.id):''}${ib('gkHapus','x','Hapus hasil ukur',u.id)}</div></div></div>`};
  return`<section style="margin-top:26px"><div class="row" style="justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap"><div><h2>Hasil ukur</h2><p class="mut" style="margin-top:4px">Lebar, tinggi, dan tebal diambil dari baris volume uraian tujuan, jadi cukup panjang, luas, atau jumlahnya. Isi Dikali kalau perlu, misalnya tinggi dinding.</p></div>${U.some(u=>u.to&&u.v>0)?B('gkSemua','Masukkan semua'):''}</div><div class="gkd">${U.map(baris).join('')}</div></section>`}

/* ---------- aksi ---------- */
Object.assign(XI,{
  gkAlat:a=>{GK.alat=a;GK.pts=[];GK.skT=null;render();$('#gkv')?.focus({preventScroll:true})},
  gkZ:a=>zoomGK(+a),gkPas:()=>{const c=$('#gkv');if(c){pasGK(c);gambarLagi()}},
  gkSel:()=>selesaiUkur(),gkUndo:()=>{GK.pts.pop();render()},gkBatal:()=>{GK.pts=[];GK.skT=null;render()},
  gkSkX:()=>{aturSkala(0);render(1)},
  gkLy:a=>{GK.ly=GK.ly===a?'':a;render();gambarLagi()},
  gkAmbil:a=>{const i=a.lastIndexOf('|'),ly=a.slice(0,i),j=a.slice(i+1);ambilLayer([[ly,j]]);render(1)},
  gkOto:()=>{const L=[];for(const l of Object.values(GK.d.L))for(const[re,j]of TEBAK.map(x=>[x[0],x[1]]))if(re.test(l.n)){const jj=j==='n'&&!l.nt&&!l.nc?(l.ls?'ls':'pj'):j==='ls'&&!l.ls?null:j==='pj'&&!l.pj?null:j;if(jj)L.push([l.n,jj]);break}
    if(!L.length){toast('Nama layer tidak dikenali. Tambahkan dari tabel layer satu per satu');return}ambilLayer(L);render(1)},
  gkMasuk:a=>{masukGK([a]);render(1)},gkSemua:()=>{masukGK((me().gk?.u||[]).filter(u=>u.to&&u.v>0).map(u=>u.id));render(1)},
  gkHapus:a=>{ubah(p=>{p.gk.u=p.gk.u.filter(u=>u.id!==a)});toast('Hasil ukur dihapus. Volume yang sudah terisi tetap','Batalkan',X.undo);render(1)},
  gkLihat:a=>{const u=me().gk.u.find(x=>x.id===a),c=$('#gkv');if(!u||!c)return;GK.pilih=a;const xs=u.pts.map(q=>q[0]),ys=u.pts.map(q=>q[1]),b=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],w=c.clientWidth,hh=c.clientHeight,s=Math.min(GK.v.s*4,(w-80)/Math.max(b[2]-b[0],1e-6),(hh-80)/Math.max(b[3]-b[1],1e-6));GK.v={s,x:w/2-s*(b[0]+b[2])/2,y:hh/2-s*yBalik()*(b[1]+b[3])/2};render();c.scrollIntoView({block:'center',behavior:tenang()?'auto':'smooth'})}});
/* hasil ukur dari layer DXF ; mengambil lagi layer yang sama memperbarui angkanya */
function ambilLayer(L){const sk=skGK(),fk=kunciGK();ubah(p=>{const g=p.gk??={u:[],sk:{}};for(const[ly,j]of L){const l=GK.d.L[ly];if(!l)continue;const ga=GK.dbl[ly]??(GK.ra[ly]??=garisGanda(GK.d.seg[ly],sk))>.6,v=r2(j==='pj'?l.pj*sk/(ga?2:1):j==='ls'?l.ls*sk*sk:l.nt||l.nc),src=`ly:${ly}:${j}`,ada=g.u.find(u=>u.src===src&&u.fk===fk);
    if(ada){ada.v=v;continue}const t=tebakTujuan(ly,j,p);g.u.push({id:uid(),nm:`${ly} (${NAMAJ[j].toLowerCase()})`,j,v,src,fk,k:'',to:t.j===j?t.to:''})}});toast(`${L.length} hasil ukur dari layer ditambahkan`)}
/* dipanggil sesudah render halaman */
function gkPasang(){if(!GK.f)return;pasangGK();gambarLagi()}
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='gkf'){const f=t.files[0];t.value='';if(f)bukaGK(f);return}
  if(t.id==='gkpg'){const n=+t.value;GK.muat=1;render();halPDF(n).then(()=>{GK.v=null;GK.pts=[];GK.muat=0;render(1)}).catch(()=>{GK.muat=0;toast('Halaman ini tidak bisa dibuka');render(1)});return}
  if(t.id==='gksat'){GK.sat=t.value;GK.dbl={};GK.ra={};aturSkala(0);render(1);return}
  if(t.id==='gkcetak'){const n=+t.value;aturSkala(n?.0254/72*n:0);render(1);return}
  if(t.dataset.gkd!==undefined){GK.dbl[t.dataset.gkd]=t.checked;render(1)}},true);
document.addEventListener('submit',e=>{if(e.target.id!=='gkfs')return;e.preventDefault();e.stopImmediatePropagation();const m=parseNum(new FormData(e.target).get('m'));if(!(m>0)||!GK.skT?.d){toast('Isi panjang sebenarnya dalam meter');return}aturSkala(m/GK.skT.d);GK.skT=null;GK.pts=[];GK.alat='pj';render(1);toast('Skala diatur. Sekarang ukur panjang, luas, atau jumlah')},true);

/* ---------- IMPOR GAMBAR KERJA dari halaman Proyek: pilih file, volume langsung terisi ----------
   Satu file bisa berisi beberapa lembar (halaman PDF). Tiap lembar: jenis (denah lantai k, rencana pondasi, atap, plafon),
   skala, dan ukuran per layer. Peran layer ditebak dari namanya ; member bisa menggantinya di jendela hasil baca */
const GPERAN=[['plafon','Plafon',/plafon|plafond|ceiling/i,'ls'],['dinding','Dinding',/dinding|tembok|wall|bata|hebel/i,'pj'],['lantai','Lantai atau ruang',/lantai|floor|keramik|ruang|room|granit|area/i,'ls'],['jendela','Jendela',/jendela|window|^jd/i,'n'],['pintu','Pintu',/pintu|door|^pt\b|^pi\b/i,'n'],['pondasi','Pondasi',/pondasi|fondasi|foundation|footing|fond/i,'pj'],['kolom','Kolom',/kolom|column|^col/i,'n'],['sloof','Sloof',/sloof|sloop|tie.?beam/i,'pj'],['atap','Atap',/atap|roof/i,'ls'],['lisplank','Lisplank',/lisplank|fascia/i,'pj']];
const GPR=Object.fromEntries(GPERAN.map(x=>[x[0],x]));
const tebakPeran=n=>GPERAN.find(x=>x[2].test(n))?.[0]||'';
const JENIS=[['d1','Denah lantai 1'],['d2','Denah lantai 2'],['d3','Denah lantai 3'],['d4','Denah lantai 4'],['pond','Rencana pondasi'],['atap','Rencana atap'],['plaf','Rencana plafon'],['lain','Tidak dihitung']];
/* jenis lembar dari judulnya */
function jenisLembar(t){const T=t.toUpperCase().replace(/\s+/g,' ');
  if(/(RENCANA|DENAH|DETAIL)\s*(PONDASI|FONDASI|SLOOF)|FOUNDATION PLAN/.test(T))return'pond';
  if(/(RENCANA|DENAH)\s*(RANGKA\s*)?ATAP|ROOF PLAN/.test(T))return'atap';
  if(/(RENCANA|DENAH)\s*PLAFO|CEILING PLAN/.test(T))return'plaf';
  const m=T.match(/DENAH\s*(?:LANTAI|LT\.?)\s*(\d|I{1,3}V?|DASAR|SATU|DUA|TIGA|ATAS)/);if(m){const k={DASAR:1,SATU:1,I:1,DUA:2,II:2,ATAS:2,TIGA:3,III:3,IV:4}[m[1]]||+m[1]||1;return'd'+Math.min(4,k)}
  if(/TAMPAK|POTONGAN|DETAIL|SITUASI|SITE PLAN|PERSPEKTIF|ELEVATION|SECTION|DAFTAR|COVER|SAMPUL/.test(T))return'lain';
  if(/DENAH|FLOOR PLAN|LAYOUT/.test(T))return'd1';return'?'}
const skalaTeks=t=>{const c={};for(const m of t.matchAll(/(?:SKALA|SCALE|SKL)\s*[:.=]?\s*1\s*[:\/]\s*(\d{1,4})/gi))c[m[1]]=(c[m[1]]||0)+2;for(const m of t.matchAll(/\b1\s*:\s*(20|25|50|75|100|125|150|200|250|300|500)\b/g))c[m[1]]=(c[m[1]]||0)+1;const k=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return k?+k:0};
/* baca vektor satu halaman PDF: garis per layer (optional content), dalam satuan pt */
async function lembarPDF(pdf,n,oc){const pg=await pdf.getPage(n),[tc,ol]=await Promise.all([pg.getTextContent(),pg.getOperatorList()]),teks=tc.items.map(x=>x.str).join(' '),O=pdfjsLib.OPS,L={},seg={};
  const lay=k=>L[k]??={n:k,pj:0,ls:0,nt:0,nc:0,nb:0,blk:{},bb:[Infinity,Infinity,-Infinity,-Infinity]};
  let m=[1,0,0,1,0,0];const st=[],mc=[],kali=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]],tr=(x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
  const G={seg:[],busur:[],isi:[],tutup:[]};let sub=[],cur=null;const nmOC=v=>{const id=typeof v==='string'?v:v?.id;if(!id)return null;try{return oc?.getGroup(id)?.name||null}catch{return null}},
    lyr=()=>{for(let i=mc.length-1;i>=0;i--)if(mc[i])return mc[i];return'(tanpa layer)'};
  const fA=ol.fnArray,aA=ol.argsArray;
  for(let i=0;i<fA.length;i++){const f=fA[i],a=aA[i];
    if(f===O.save)st.push(m);else if(f===O.restore)m=st.pop()||m;else if(f===O.transform)m=kali(m,a);
    else if(f===O.paintFormXObjectBegin){st.push(m);if(a?.[0])m=kali(m,a[0])}else if(f===O.paintFormXObjectEnd)m=st.pop()||m;
    else if(f===O.beginMarkedContentProps)mc.push(a?.[0]==='OC'?nmOC(a[1]):null);else if(f===O.beginMarkedContent)mc.push(null);else if(f===O.endMarkedContent)mc.pop();
    else if(f===O.constructPath){const[ops,c]=a;let k=0;for(const o of ops){
        if(o===O.moveTo){cur={t:[tr(c[k],c[k+1])],c:0,b:0};sub.push(cur);k+=2}
        else if(o===O.lineTo){if(!cur){cur={t:[],c:0,b:0};sub.push(cur)}cur.t.push(tr(c[k],c[k+1]));k+=2}
        else if(o===O.curveTo||o===O.curveTo2||o===O.curveTo3){const nk=o===O.curveTo?6:4;if(cur&&cur.t.length){const p0=cur.t.at(-1);let c1,c2,q;
          if(o===O.curveTo){c1=tr(c[k],c[k+1]);c2=tr(c[k+2],c[k+3]);q=tr(c[k+4],c[k+5])}else if(o===O.curveTo2){c1=p0;c2=tr(c[k],c[k+1]);q=tr(c[k+2],c[k+3])}else{c1=tr(c[k],c[k+1]);q=tr(c[k+2],c[k+3]);c2=q}
          for(let j=1;j<=6;j++){const u=j/6,v=1-u,A=v*v*v,Bb=3*v*v*u,Cc=3*v*u*u,Dd=u*u*u;cur.t.push([A*p0[0]+Bb*c1[0]+Cc*c2[0]+Dd*q[0],A*p0[1]+Bb*c1[1]+Cc*c2[1]+Dd*q[1]])}cur.b=1}k+=nk}
        else if(o===O.rectangle){const[x,y,w,h]=c.slice(k,k+4);sub.push(cur={t:[tr(x,y),tr(x+w,y),tr(x+w,y+h),tr(x,y+h)],c:1,b:0});k+=4}
        else if(o===O.closePath){if(cur)cur.c=1}}}
    else if(f===O.endPath){sub=[];cur=null}
    else if(f>=O.stroke&&f<=O.closeEOFillStroke||f===O.fill||f===O.eoFill){const garis=f!==O.fill&&f!==O.eoFill,diisi=f!==O.stroke&&f!==O.closeStroke,l=lay(lyr());
      for(const s of sub){const t=s.t;if(t.length<2)continue;{let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const q of t){if(q[0]<x0)x0=q[0];if(q[1]<y0)y0=q[1];if(q[0]>x1)x1=q[0];if(q[1]>y1)y1=q[1]}const w=x1-x0,hh=y1-y0,uj=t.length>3&&Math.hypot(t[0][0]-t.at(-1)[0],t[0][1]-t.at(-1)[1])<.05,tt=(s.c||uj)&&t.length>2;
          if(s.b&&garis&&!tt&&G.busur.length<2e4)G.busur.push([w,hh,(x0+x1)/2,(y0+y1)/2]);if(tt&&diisi&&G.isi.length<2e4)G.isi.push([w,hh,(x0+x1)/2,(y0+y1)/2]);if(tt&&G.tutup.length<5e3){const a=luasT(t);if(a>1)G.tutup.push([a,panjangT(t,1),w,hh])}
          if(garis&&!s.b&&G.seg.length<24e4)for(let j=1;j<t.length;j++)G.seg.push(t[j-1][0],t[j-1][1],t[j][0],t[j][1])}
        const ujung=t.length>3&&Math.hypot(t[0][0]-t.at(-1)[0],t[0][1]-t.at(-1)[1])<.05,tutup=(s.c||ujung)&&t.length>2&&luasT(t)>1e-3;if(garis)l.pj+=panjangT(t,tutup);if(tutup){l.ls+=luasT(t);l.nc++}else if(s.b&&garis)l.nb++;
        const B=l.bb;for(const q of t){if(q[0]<B[0])B[0]=q[0];if(q[1]<B[1])B[1]=q[1];if(q[0]>B[2])B[2]=q[0];if(q[1]>B[3])B[3]=q[1]}
        if(garis&&!s.b){const S=seg[l.n]??=[];if(S.length<6001)for(let j=1;j<t.length;j++)S.push([t[j-1],t[j]])}}
      sub=[];cur=null}}
  const tx=tc.items.filter(x=>x.str&&x.str.trim()).map(x=>{const[a,b,c,d,e,f]=x.transform,s=Math.hypot(a,b)||1;return{s:x.str.trim(),x:e,y:f,ux:a/s,uy:b/s,h:Math.hypot(c,d)||s,w:x.width||0}}),v=pg.view;
  G.seg=new Float32Array(G.seg);let th='';try{const v0=pg.getViewport({scale:1}),vv=pg.getViewport({scale:320/Math.max(v0.width,v0.height)}),c=document.createElement('canvas');c.width=Math.round(vv.width);c.height=Math.round(vv.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vv}).promise;th=c.toDataURL('image/jpeg',.72)}catch{}
  pg.cleanup();return{pg:n,th,teks,judul:judulLembar(teks),jenis:jenisLembar(teks),skN:skalaTeks(teks),...(()=>{const u=skalaUkuran(tx,G.seg);return{skD:u.N,dimL:u.L}})(),L,seg,G,tx,pw:v[2]-v[0],ph:v[3]-v[1],lay:!!oc&&Object.keys(L).some(k=>k!=='(tanpa layer)')}}
/* skala dari angka ukuran: angka 4000 di dekat garis ukuran yang sejajar dengannya. Satuan angka (mm, cm, m) dipilih yang menghasilkan skala baku */
function skalaUkuran(tx,S){const R=[],DL=[];for(const t of tx){const st=t.s.replace(/\s/g,'');let v;if(/^\d{1,3}(\.\d{3})+$/.test(st))v=+st.replace(/\./g,'');else if(/^\d+([.,]\d{1,3})?$/.test(st))v=parseFloat(st.replace(',','.'));else continue;if(!(v>0))continue;
    const cx=t.x+t.ux*t.w/2,cy=t.y+t.uy*t.w/2;let best=null,bd=Infinity,bi=0;
    for(let i=0;i<S.length;i+=4){const dx=S[i+2]-S[i],dy=S[i+3]-S[i+1],L=Math.hypot(dx,dy);if(L<t.w*1.05)continue;const ex=dx/L,ey=dy/L;if(Math.abs(ex*t.uy-ey*t.ux)>.03)continue;
      const px=cx-S[i],py=cy-S[i+1],al=px*ex+py*ey;if(al<L*.15||al>L*.85)continue;const d=Math.abs(px*ey-py*ex);if(d<t.h*2.2&&d<bd){bd=d;best=L;bi=i}}
    if(best){R.push(v/best);const dx=S[bi+2]-S[bi],dy=S[bi+3]-S[bi+1],L=Math.hypot(dx,dy);let th=Math.atan2(dy,dx);if(th<0)th+=Math.PI;if(th>=Math.PI-1e-9)th-=Math.PI;DL.push([Math.round(th*180/Math.PI)%180,-S[bi]*Math.sin(th)+S[bi+1]*Math.cos(th)])}}
  if(R.length<2)return{N:0,L:DL};const K=[1e-3,1e-2,1],cnt={};for(const r of R)for(const k of K){const N=r*k*72/.0254,b=SKALA.reduce((a,x)=>Math.abs(Math.log(x/N))<Math.abs(Math.log(a/N))?x:a);if(Math.abs(Math.log(b/N))<.06)cnt[b]=(cnt[b]||0)+1}
  const b=Object.keys(cnt).sort((a,c)=>cnt[c]-cnt[a])[0];return{N:b&&cnt[b]>=2&&cnt[b]>=R.length*.4?+b:0,L:DL}}
/* pasangan garis sejajar berjarak dMin..dMaks meter: panjang sumbu (dalam pt) dan batasnya */
function sejajar(S,u,dMin,dMaks,lMin=.3,buang=()=>0,DL=[]){const A=[];for(let i=0;i<S.length;i+=4){const dx=S[i+2]-S[i],dy=S[i+3]-S[i+1],L=Math.hypot(dx,dy);if(L*u<lMin||buang(S[i],S[i+1],S[i+2],S[i+3]))continue;let th=Math.atan2(dy,dx);if(th<0)th+=Math.PI;if(th>=Math.PI-1e-9)th-=Math.PI;const ex=Math.cos(th),ey=Math.sin(th),t0=S[i]*ex+S[i+1]*ey,t1=S[i+2]*ex+S[i+3]*ey,kk=Math.round(th*180/Math.PI)%180,rr=-S[i]*ey+S[i+1]*ex;
    if(DL.some(([k,r])=>k===kk&&Math.abs(r-rr)<.6))continue;A.push({k:kk,r:rr,a:Math.min(t0,t1),b:Math.max(t0,t1),x0:S[i],y0:S[i+1],x1:S[i+2],y1:S[i+3]})}
  const B={};for(const s of A)(B[s.k]??=[]).push(s);for(const k in B)B[k].sort((p,q)=>p.r-q.r);
  /* tiap pasangan menghasilkan potongan sumbu ; sumbu yang berimpit (kusen jendela di dalam dinding, garis tepi dan garis sloof pondasi) digabung sekali */
  const m0=dMin/u,m1=dMaks/u,tol=Math.max(dMaks/2,.12)/u,C=[];
  for(const s of A){for(const k of[s.k,(s.k+1)%180,(s.k+179)%180]){const L=B[k];if(!L)continue;let lo=0,hi=L.length;while(lo<hi){const md=lo+hi>>1;L[md].r<s.r-m1?lo=md+1:hi=md}
      for(let j=lo;j<L.length&&L[j].r<=s.r+m1;j++){const q=L[j],d=Math.abs(q.r-s.r);if(q===s||d<m0||q.r<s.r)continue;const a=Math.max(s.a,q.a),b=Math.min(s.b,q.b);if(b-a>.5*Math.min(s.b-s.a,q.b-q.a))C.push({k:s.k,c:(s.r+q.r)/2,a,b,d})}}}
  const K={};for(const x of C)(K[x.k]??=[]).push(x);let tot=0;const bb=[Infinity,Infinity,-Infinity,-Infinity],sg=[];
  for(const k in K){const th=k*Math.PI/180,ex=Math.cos(th),ey=Math.sin(th),L=K[k].sort((p,q)=>p.c-q.c);let i=0;
    while(i<L.length){let j=i;const G=[L[i]];while(j+1<L.length&&L[j+1].c-L[j].c<tol){j++;G.push(L[j])}i=j+1;
      /* gabungan selang sepanjang sumbu dalam satu kelompok */
      G.sort((p,q)=>p.a-q.a);let a=G[0].a,b=G[0].b;const c=G.reduce((s,x)=>s+x.c,0)/G.length,tb=G.reduce((s,x)=>s+x.d,0)/G.length,tutup=(a,b)=>{tot+=b-a;if((b-a)*u>=.25)sg.push([a*ex-c*ey,a*ey+c*ex,b*ex-c*ey,b*ey+c*ex,tb]);for(const t of[a,b]){const x=t*ex-c*ey,y=t*ey+c*ex;if(x<bb[0])bb[0]=x;if(y<bb[1])bb[1]=y;if(x>bb[2])bb[2]=x;if(y>bb[3])bb[3]=y}};
      for(const x of G.slice(1)){if(x.a<=b)b=Math.max(b,x.b);else{tutup(a,b);a=x.a;b=x.b}}tutup(a,b)}}
  return{pj:tot,bb,sg}}
/* zona kop: tabel di sisi kanan atau bawah lembar, ditandai letak judul lembar */
function kopZona(s){const J=s.tx.filter(t=>/DENAH|RENCANA|TAMPAK|POTONGAN|DETAIL|NAMA GAMBAR|JUDUL|PROYEK|DIGAMBAR|DIPERIKSA/i.test(t.s)),Z=[];
  for(const t of J){if(t.x>s.pw*.6)Z.push(['x',t.x-s.pw*.05]);else if(t.y<s.ph*.3)Z.push(['y',t.y+s.ph*.05])}
  return(x0,y0,x1,y1)=>Z.some(([a,v])=>a==='x'?Math.min(x0,x1)>v:Math.max(y0,y1)<v)}
/* lapisan bacaan untuk halaman tanpa layer: dari garis sejajar, busur, bentuk terisi, dan notasi */
const NOT={pintu:/^(P|PJ|PI|PT|PD|PU|PK|PM)\s*[-.]?\s*\d{1,2}[A-Z]?$/i,jendela:/^(J|JD|JE|JN|JS|BV|V)\s*[-.]?\s*\d{1,2}[A-Z]?$/i,kolom:/^(K|KL|KU|KS|C)\s*[-.]?\s*\d{1,2}[A-Z]?$/i};
function lapisNotasi(s,u,j){const key=u+'|'+j;if(s.ln?.key===key)return s.ln;const L={},P={},add=(n,o,r)=>{L[n]={n,pj:0,ls:0,nt:0,nc:0,nb:0,blk:{},bb:[Infinity,Infinity,-Infinity,-Infinity],...o};P[n]=r};
  if(u&&/^d\d$/.test(j)){const kz=kopZona(s),w=sejajar(s.G.seg,u,.08,.32,.3,kz,s.dimL);if(w.pj){add('Dinding (garis sejajar)',{pj:w.pj,bb:w.bb,sg:w.sg},'dinding');add('Batas sumbu dinding (perkiraan luas)',{ls:(w.bb[2]-w.bb[0])*(w.bb[3]-w.bb[1]),bb:w.bb},'lantai')}
    const nb=s.G.busur.filter(([a,b])=>a*u>.5&&a*u<1.3&&b*u>.5&&b*u<1.3&&a/b>.7&&a/b<1.4).length,np=s.tx.filter(t=>NOT.pintu.test(t.s)).length,nj=s.tx.filter(t=>NOT.jendela.test(t.s)).length,nk=s.tx.filter(t=>NOT.kolom.test(t.s)).length,
      kk=s.G.isi.filter(([a,b])=>a*u>.1&&a*u<.6&&b*u>.1&&b*u<.6&&a/b>.6&&a/b<1.7).length;
    if(np)add('Notasi pintu (P1, PJ1, …)',{nt:np},'pintu');if(nb)add('Busur pintu',{nt:nb},np?'':'pintu');if(nj)add('Notasi jendela (J1, BV1, …)',{nt:nj},'jendela');if(nk)add('Notasi kolom (K1, …)',{nt:nk},nk>=kk?'kolom':'');if(kk)add('Kotak kolom terisi',{nt:kk},kk>nk?'kolom':'')}
  else if(u&&j==='pond'){const po=sejajar(s.G.seg,u,.12,1,.3,kopZona(s),s.dimL);if(po.pj)add('Jalur pondasi (garis sejajar)',{pj:po.pj,bb:po.bb,sg:po.sg},'pondasi')}
  else if(u&&(j==='atap'||j==='plaf')){const pa=s.pw*s.ph,T=s.G.tutup.filter(([a,,w,h])=>a<pa*.5&&w<s.pw*.9&&h<s.ph*.9&&a*u*u>4).sort((x,y)=>y[0]-x[0]);if(T[0]){if(j==='atap'){add('Garis luar atap',{ls:T[0][0]},'atap');add('Keliling atap',{pj:T[0][1]},'lisplank')}else add('Garis luar plafon',{ls:T[0][0]},'plafon')}}
  return s.ln={key,L,P}}
/* layer sebuah lembar dan perannya: layer asli, atau bacaan notasi untuk halaman tanpa layer */
const lapisL=(s,o)=>s.lay?{L:s.L,P:{}}:lapisNotasi(s,mpuL(s,o),o.lb[s.pg].jenis);
const peranL=(s,o)=>({...lapisL(s,o).P,...o.lb[s.pg].peran});
const judulLembar=t=>(t.toUpperCase().match(/(DENAH[^,;|]{0,30}|RENCANA[^,;|]{0,30}|TAMPAK[^,;|]{0,20}|POTONGAN[^,;|]{0,20}|DETAIL[^,;|]{0,24}|SITUASI[^,;|]{0,20})/)?.[1]||'').replace(/\s*SKALA.*$/,'').replace(/\s+/g,' ').trim().slice(0,40);
/* meter per satuan lembar */
const mpuL=(s,o)=>s.dxf?skGK():(o.sk[s.pg]||0)*.0254/72;
/* nilai satu layer untuk perannya dalam meter ; pintu: blok, lalu busur ; lainnya: blok, lalu bentuk tertutup */
function nilaiLy(s,ly,r,u,o){const l=lapisL(s,o).L[ly];if(!l||!u)return 0;const j=GPR[r][3];if(j==='pj'){const k=s.pg+'|'+ly+'|'+r,ga=GK.dbl[k]??(GK.ra[k]??=s.lay||s.dxf?garisGanda(s.seg[ly],u,r==='pondasi'?1.5:.35):0)>.6;return l.pj*u/(ga?2:1)}if(j==='ls')return l.ls*u*u;return l.nt||(r==='pintu'?l.nb||l.nc:l.nc)}
/* isian volume dari semua lembar: {key, nm, j, v, to, on, dari} */
function isianImpor(p,o){const its=p.divs.flatMap(d=>d.items),pr=(k,i=0)=>its.filter(x=>x.pr===k)[i],nm=re=>its.find(x=>re.test(x.n)),V={},D={},F=(r,k,v,d)=>{(V[r]??={})[k]=(V[r][k]||0)+v;((D[r]??={})[k]??=new Set).add(d)};
  for(const s of GK.lbr){const z=o.lb[s.pg];if(!z||z.jenis==='lain')continue;const u=mpuL(s,o);if(!u)continue;const lt=/^d\d$/.test(z.jenis)?+z.jenis[1]:0;
    for(const[ly,r]of Object.entries(peranL(s,o))){if(!r||!GPR[r])continue;const v=nilaiLy(s,ly,r,u,o);if(v>0)F(r,lt,v,s.dxf?'layer '+ly:`hal. ${s.pg}`)}}
  const sum=r=>Object.values(V[r]||{}).reduce((a,b)=>a+b,0),dr=(r,k)=>[...(k==null?Object.values(D[r]||{}).flatMap(x=>[...x]):[...(D[r]?.[k]||[])])].filter((x,i,a)=>a.indexOf(x)===i).join(', ');
  const R=[],tambah=(key,n,j,v,it,dari,on=1)=>{if(it&&v>0)R.push({key,nm:n,j,v:r2(v),to:it.id,on,dari})};
  for(const k of[1,2,3,4]){const d=V.dinding?.[k],l=V.lantai?.[k],sfx=(p.q?.n||1)>1||k>1?' lantai '+k:'';if(d)tambah('dinding'+k,'Dinding'+sfx,'pj',d,pr('ddg',k-1),dr('dinding',k));if(l)tambah('lantai'+k,sfx?'Luas lantai '+k:'Luas lantai','ls',l,pr('lt',k-1),dr('lantai',k))}
  if(V.plafon)tambah('plafon','Plafon','ls',sum('plafon'),pr('rpl'),dr('plafon'));else if(V.lantai?.[1]&&(p.q?.n||1)===1)tambah('plafon','Plafon','ls',V.lantai[1],pr('rpl'),'luas lantai');
  /* jalur pondasi dan sloof: dari layer pondasi, atau panjang dinding lantai dasar */
  const jp0=sum('pondasi'),jp=jp0||V.dinding?.[1]||0,dj=jp0?dr('pondasi'):'panjang dinding lantai 1';
  if(jp){tambah('galian','Jalur galian pondasi','pj',jp,pr('gali1'),dj);tambah('pasir','Jalur pasir bawah pondasi','pj',jp,nm(/^Urugan pasir bawah pondasi/),dj);tambah('aanst','Jalur aanstamping','pj',jp,pr('aanst'),dj);tambah('pondasi','Jalur pondasi','pj',jp,pr('pond'),dj)}
  const sl=sum('sloof');if(sl||jp)tambah('sloof','Sloof','pj',sl||jp,nm(/^Beton sloof/),sl?dr('sloof'):dj);
  /* jumlah pintu dan jendela adalah jumlah seluruh bangunan: denah lantai atas saja tidak langsung dipakai */
  const semuaLt=GK.lbr.length>1;if(V.pintu)tambah('pintu','Pintu','n',sum('pintu'),pr('pkm'),dr('pintu'),semuaLt||V.pintu[1]>0);
  if(V.jendela)tambah('jendela','Jendela','n',sum('jendela'),pr('jdl'),dr('jendela'),semuaLt||V.jendela[1]>0);
  const ko=V.kolom?.[1]||V.kolom?.[0];if(ko)tambah('kolom','Kolom','n',ko,nm(/^Beton kolom/),dr('kolom',V.kolom?.[1]?1:0));
  if(V.atap)tambah('atap','Atap','ls',sum('atap'),pr('rat'),dr('atap'));if(V.lisplank)tambah('lisplank','Lisplank','pj',sum('lisplank'),pr('lsp'),dr('lisplank'));
  return R}
/* proyek baru dari gambar: template rumah dengan panjang, lebar, dan jumlah lantai dari lembar denah */
/* UKURAN BANGUNAN dari semua lembar: panjang dan lebar dari denah, jumlah lantai dari denah, tinggi lantai dari elevasi
   di potongan atau tampak, kamar tidur dan kamar mandi dari nama ruang, jenis bangunan dari judul */
const RKT=/^(K\.?\s*T(IDUR)?|KAMAR(\s*TIDUR)?|KMR\.?\s*TIDUR|R\.?\s*TIDUR|R\.?\s*TDR|BED\s*ROOM|MASTER\s*BED(ROOM)?)(\s*(UTAMA|ANAK|TAMU|\d+))?$/i,RKM=/^(K\.?\s*M(ANDI)?|KAMAR\s*MANDI|WC|TOILET|KM\s*\/\s*WC|WC\s*\/\s*KM|LAVATORY|BATH\s*ROOM)(\s*\d+)?$/i;
const teksL=s=>s.dxf?GK.d.tx.map(t=>({s:t.s})):s.tx||[];
function ukuranGambar(o){const r={},src={};let b=[Infinity,Infinity,-Infinity,-Infinity],u=0,nL=1,kt=0,km=0;const lev=[];
  for(const s of GK.lbr){const z=o.lb[s.pg];if(!z)continue;const T=teksL(s);
    for(const t of T){const m=t.s.match(/(?:^|[^\d])(±|\+|-)\s*(\d{1,2}[.,]\d{2,3})(?!\d)/);if(m){const v=parseFloat(m[2].replace(',','.'))*(m[1]==='-'?-1:1);if(v>=-2&&v<=40)lev.push(Math.round(v*100)/100)}}
    if(!/^d\d$/.test(z.jenis))continue;const k=+z.jenis[1];nL=Math.max(nL,k);for(const t of T){if(RKT.test(t.s.trim()))kt++;else if(RKM.test(t.s.trim()))km++}
    if(k!==1||u)continue;const uu=mpuL(s,o);if(!uu)continue;const pr0=peranL(s,o),LL=lapisL(s,o).L,ada=Object.values(pr0).includes('lantai');
    for(const[ly,rr]of Object.entries(pr0))if(ada?rr==='lantai':rr==='dinding'){const q=LL[ly]?.bb;if(q&&isFinite(q[0])){b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])];u=uu}}}
  r.n=nL;src.n=nL>1?`${nL} lembar denah`:'denah';
  if(isFinite(b[0])){const w=(b[2]-b[0])*u,d=(b[3]-b[1])*u;r.P=Math.round(Math.min(80,Math.max(3,Math.max(w,d)))*100)/100;r.L=Math.round(Math.min(60,Math.max(3,Math.min(w,d)))*100)/100;src.P=src.L='denah lantai 1'}
  /* tinggi lantai: selisih elevasi yang paling sering, 2,6 sampai 5,5 m */
  const L=[...new Set(lev)].sort((a,b)=>a-b),c={};for(let i=1;i<L.length;i++){const d=Math.round((L[i]-L[i-1])*20)/20;if(d>=2.6&&d<=5.5)c[d]=(c[d]||0)+1}const hb=Object.keys(c).sort((a,b)=>c[b]-c[a]||a-b)[0];if(hb){r.h=+hb;src.h='elevasi di gambar'}
  if(kt){r.kt=kt;src.kt='nama ruang di denah'}if(km){r.km=km;src.km='nama ruang di denah'}
  const semua=GK.lbr.map(s=>s.dxf?'':s.teks||'').join(' ').toUpperCase();r.jenis=/\bKOS(T|-KOSAN)?\b|INDEKOS/.test(semua)?'kost':/\bRUKO\b/.test(semua)?'ruko':/GUDANG|WAREHOUSE/.test(semua)?'gudang':/\bKANTOR\b|OFFICE/.test(semua)?'kantor':'rumah';src.jenis=r.jenis==='rumah'?'bawaan':'judul gambar';
  return{r,src}}
/* ukuran yang dipakai: hasil baca, lalu ubahan member di jendela impor */
function qDariGambar(o,dasar){const{r:r0,src}=ukuranGambar(o),r=dasar?Object.fromEntries(Object.entries(r0).filter(([k])=>src[k]&&src[k]!=='bawaan')):r0,n=(o.q.n??r.n)||1,q0=dasar?clone(dasar):tplQ(n>1?'r2':'r1'),q={...q0,...(dasar?{}:{pondasi:n>1?'kombi':'batu'}),...r,...o.q};
  if(!r.kt&&o.q.kt==null&&!dasar)delete q.kt;if(!r.km&&o.q.km==null&&!dasar)delete q.km;const z={...q0,...q};z.n=n;z.dur=durasi(z);return sehatQ(z)}
function stateImpor(){const lb={},sk={},cnt={};for(const s of GK.lbr){const n=s.skN||s.skD;if(n)cnt[n]=(cnt[n]||0)+1}const sk0=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||0;for(const s of GK.lbr){const peran={};for(const l of Object.values(s.L))if(l.pj||l.ls||l.nt||l.nc)peran[l.n]=tebakPeran(l.n);if(!s.dxf)sk[s.pg]=s.skN||s.skD||sk0;const u=sk[s.pg]*.0254/72,j0=s.jenis==='?'?(s.lay?(Object.values(peran).some(r=>r==='dinding'||r==='lantai')?'d1':'lain'):(u&&lapisNotasi(s,u,'d1').P['Dinding (garis sejajar)']?'d1':'lain')):s.jenis;lb[s.pg]={jenis:s.dxf?'d1':j0,peran:s.lay||s.dxf?peran:{}}}
  return{t:'gkImpor',fk:GK.f.nm,lb,sk,baru:me().contoh||!me().divs.length?1:0,susun:0,q:{},off:{},to:{},buka:{}}}
/* pengaturan analisa disimpan selama file yang sama terbuka, jadi ubahan skala dan jenis lembar tidak hilang */
const ambilO=()=>{if(!GK.o||GK.o.fk!==GK.f.nm||GK.o.pid!==S.cur){GK.o=stateImpor();GK.o.pid=S.cur}return GK.o};
function bukaImpor(){S.dlg=ambilO();render(1)}
/* baca semua halaman file yang dibuka di Gambar Kerja, kalau belum dianalisa */
async function siapLbr(){if(GK.lbr?.length)return 1;if(!GK.f){toast('Import gambar kerja dulu');return 0}
  if(GK.f.j==='pdf'&&GK.pdf){try{const oc=await GK.pdf.getOptionalContentConfig().catch(()=>null),L=[];for(let n=1;n<=GK.pdf.numPages;n++){toast(`Menganalisa halaman ${n} dari ${GK.pdf.numPages}…`);L.push(await lembarPDF(GK.pdf,n,oc))}GK.lbr=L;GK.o=null;toast(`${L.length} halaman teranalisa`);return 1}catch(e){console.warn(e);toast('PDF ini tidak bisa dianalisa.');return 0}}
  if(GK.f.j==='dxf'&&GK.d){GK.lbr=[{pg:1,dxf:1,judul:'',jenis:'d1',L:GK.d.L,seg:GK.d.seg,lay:1}];GK.o=null;return 1}
  toast('Foto belum bisa dianalisa otomatis. Atur skala, lalu ukur di gambar');return 0}
/* ringkasan analisa untuk kartu gambar terimpor */
function ringGK(){if(!GK.lbr?.length)return'';const o=ambilO(),k=JSON.stringify([GK.f.nm,o.sk,o.lb,o.q]);if(GK.rgK===k)return GK.rg;
  const{r}=ukuranGambar(o),n=GK.lbr.filter(x=>/^d\d$/.test(o.lb[x.pg]?.jenis)).length,q={...r,...o.q};
  GK.rgK=k;return GK.rg=[q.P&&q.L?`${nx(q.P)} × ${nx(q.L)} m`:'',`${q.n||1} lantai`,q.h?`tinggi ${nx(q.h)} m`:'',n?`${n} denah`:'denah belum dikenali'].filter(Boolean).join(' · ')}
function kartuGK(gk){if(!GK.f||GK.f.j==='img'||GK.muat)return gk&&GK.f?.j==='img'?'':'';const ana=GK.lbr?.length,rg=ana?ringGK():'';
  return`<div class="gkkt" role="region" aria-label="Gambar kerja terimpor"><div class="gkkt1"><b>${h(GK.f.nm)}</b><small>${ana?`${GK.f.j==='pdf'?GK.lbr.length+' halaman teranalisa · ':''}${h(rg)}`:'Belum dianalisa. Tekan Analisa ukuran untuk membaca semua halaman.'}</small></div>
    <div class="row">${B('gkAnalisa','Analisa ukuran')}${ana&&gk?B('gkModel','Model elemen 3D'):''}${B('gkGen','Generate volume','','p')}</div></div>`}
const projekImpor=o=>{if(o.baru)return proyek(namaT0(GK.f.nm.replace(/\.[^.]+$/,'')),qDariGambar(o));const c=me();if(!o.susun||c.q.int)return c;const q=qDariGambar(o,c.q),D=rancang(q);return{...c,q,divs:D,besi:D.besi}};
/* ukuran bangunan: dipakai untuk menyusun semua uraian ; tiap angka bisa diubah */
function ukuranImpor(o,p,cur){const{src}=ukuranGambar(o),q=p.q,f=(k,l,v,ext='')=>`<label><span>${l}</span><input data-gq="${k}" value="${h(nx(v))}" inputmode="decimal" aria-label="${l}">${ext}<small>${o.q[k]!=null?'diubah':src[k]||'bawaan template'}</small></label>`,nu=p.divs.reduce((a,d)=>a+d.items.length,0);
  const pil=!o.baru?`<label class="gkc" style="margin-top:12px"><input type="checkbox" data-gsu ${o.susun?'checked':''}><span><b>Susun ulang semua uraian dari ukuran bangunan di gambar</b><small>Uraian di ${h(cur.nama)} diganti susunan baru. Tanpa ini, hanya volume yang terukur di gambar yang diganti.</small></span></label>`:'';
  if(!o.baru&&!o.susun)return pil;
  return`${pil}<h3 style="margin:16px 0 6px">Ukuran bangunan</h3><div class="gkq"><label><span>Jenis</span><select data-gq="jenis" aria-label="Jenis bangunan">${Object.entries(OPT.jenis).map(([k,v])=>`<option value="${k}" ${q.jenis===k?'selected':''}>${v[0]}</option>`).join('')}</select><small>${o.q.jenis?'diubah':src.jenis||'bawaan'}</small></label>${f('P','Panjang (m)',q.P)}${f('L','Lebar (m)',q.L)}<label><span>Jumlah lantai</span><select data-gq="n" aria-label="Jumlah lantai">${[1,2,3,4].map(n=>`<option ${q.n===n?'selected':''}>${n}</option>`).join('')}</select><small>${o.q.n!=null?'diubah':src.n||'bawaan'}</small></label>${f('h','Tinggi lantai (m)',q.h)}${f('kt','Kamar tidur',q.kt)}${f('km','Kamar mandi',q.km)}</div>
    <p class="mut" style="font-size:14px;margin-top:8px">Semua ${nu} uraian pekerjaan, dari persiapan sampai pembersihan akhir, dihitung dari ukuran ini. Volume di bawah diambil langsung dari gambar dan menggantikan angka rumusnya. Uraian yang terhubung ikut menyesuaikan.</p>`}
D_.gkImpor=o=>{if(!GK.lbr?.length)return'';const p=projekImpor(o);pakai(p);const R=isianImpor(p,o),cur=me(),G=p.divs.map((d,i)=>[`${abjad(i)}. ${d.n}`,d.items.map(x=>[x.id,`${NX[x.id]} ${x.n}`])]),q=o.baru?p.q:null,pdf=!GK.lbr[0].dxf,tanpa=GK.lbr.filter(s=>!s.dxf&&!s.lay).length;
  const isi=(s,l,u)=>[l.pj&&u&&`${nf(l.pj*u/((s.lay||s.dxf)&&((GK.dbl[s.pg+'|'+l.n]??(GK.ra[s.pg+'|'+l.n]??=garisGanda(s.seg[l.n],u)))>.6)?2:1),2)} m'`,l.ls&&u&&`${nf(l.ls*u*u,2)} m²`,(l.nt||l.nc||l.nb)&&[l.nt&&l.nt+' blok',!l.nt&&l.nc&&l.nc+' bentuk',!l.nt&&l.nb&&l.nb+' busur'].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  const layer=(s,z,u)=>{const LL=lapisL(s,o).L,PP=peranL(s,o),L=Object.values(LL).filter(l=>l.pj||l.ls||l.nt||l.nc).sort((a,b)=>!!PP[b.n]-!!PP[a.n]||a.n.localeCompare(b.n));if(!s.lay&&!s.dxf&&!u)return'<p class="mut">Pilih skala dulu supaya garis dinding bisa dikenali.</p>';return L.length?`<div class="gkly">${L.map(l=>`<label><span><i style="background:${warnaL(l.n)}"></i><b>${h(l.n)}</b><small>${isi(s,l,u)}</small></span><select data-gp="${s.pg}|${h(l.n)}" aria-label="Peran layer ${h(l.n)}"><option value="">Abaikan</option>${GPERAN.map(([k,n])=>`<option value="${k}" ${PP[l.n]===k?'selected':''}>${n}</option>`).join('')}</select></label>`).join('')}</div>`:'<p class="mut">Tidak ada garis.</p>'};
  const lembar=s=>{const z=o.lb[s.pg],u=mpuL(s,o),hit=z.jenis!=='lain',buka=o.buka[s.pg]??bukaAwal(o,s);
    return`<div class="gkh${hit?'':' off'}"><div class="gkh1">${s.th?`<button type="button" class="gkth" data-act="gkTh" data-a="${s.pg}" aria-label="Lihat halaman ${s.pg}" aria-expanded="${o.besar===s.pg}"><img src="${s.th}" alt=""></button>`:''}<b>Hal. ${s.pg}</b><span>${h(s.judul||'Tanpa judul')}${s.lay?'':' <small class="mut">tanpa layer, dibaca dari garis dan notasi</small>'}</span><select data-gj="${s.pg}" aria-label="Jenis lembar ${s.pg}">${JENIS.map(([k,n])=>`<option value="${k}" ${z.jenis===k?'selected':''}>${n}</option>`).join('')}</select>${hit?`<select data-gs="${s.pg}" aria-label="Skala lembar ${s.pg}"><option value="">Pilih skala</option>${SKALA.map(n=>`<option value="${n}" ${o.sk[s.pg]===n?'selected':''}>1:${n}</option>`).join('')}</select>${B('gkBl',buka?'Tutup layer':'Lihat layer',String(s.pg),'s')}`:''}</div>${o.besar===s.pg?`<div class="gkbig"><img src="${s.thB||s.th}" alt="Halaman ${s.pg}, ${h(s.judul||'tanpa judul')}">${B('gkKeHal','Ukur di Gambar Kerja',String(s.pg))}</div>`:''}${hit&&!u?'<p class="wr" style="font-size:14px;margin-top:6px">Skala belum terbaca. Pilih skala cetak lembar ini.</p>':hit&&!s.skN&&o.sk[s.pg]&&!s.dxf?`<p class="mut" style="font-size:14px;margin-top:6px">${s.skD&&o.sk[s.pg]===s.skD?'Skala dicocokkan dari angka ukuran di gambar.':'Skala tidak tertulis, mengikuti halaman lain. Periksa lagi.'}</p>`:''}${hit&&buka?layer(s,z,u):''}</div>`};
  const out=`<div class="dg gki"><div class="vt"><h2>Analisa ukuran gambar kerja</h2>${tutup()}</div><p class="mut" style="margin:2px 0 14px">${h(GK.f.nm)}${pdf?` · ${GK.lbr.length} halaman, ${GK.lbr.filter(s=>o.lb[s.pg].jenis!=='lain').length} dihitung`:` · satuan ${GSAT[satDXF()][0].toLowerCase()}`}. Periksa jenis lembar, skala, dan peran layer, lalu tekan Generate volume.</p>
    ${cur.q.int?'':`<div class="row gko"><label><input type="radio" name="gkb" value="1" ${o.baru?'checked':''}> Proyek baru dari gambar${q?` <small class="mut">${nx(q.P)} × ${nx(q.L)} m, ${q.n} lantai</small>`:''}</label><label><input type="radio" name="gkb" value="0" ${o.baru?'':'checked'}> Masukkan ke ${h(cur.nama)}</label></div>`}
    ${tanpa?`<p class="nt" style="margin-top:12px">${tanpa} halaman tidak punya layer. Halaman itu dibaca dari angka ukuran, garis dinding yang sejajar, busur pintu, dan notasi seperti P1, J1, dan K1. Hasilnya perkiraan, jadi periksa angkanya. Ekspor PDF dengan "Include layer information" memberi hasil paling tepat.</p>`:''}
    <div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:16px 0 6px"><h3>${pdf?'Lembar gambar':'Layer di gambar'}</h3>${pdf?'':`<label class="gkp">Gambar ini <select data-gj="1" aria-label="Jenis gambar">${JENIS.filter(x=>x[0]!=='lain').map(([k,n])=>`<option value="${k}" ${o.lb[1].jenis===k?'selected':''}>${n}</option>`).join('')}</select></label>`}</div>${pdf?`<div class="gkhs">${GK.lbr.map(lembar).join('')}</div>`:layer(GK.lbr[0],o.lb[1],mpuL(GK.lbr[0],o))}
    ${cur.q.int?'':ukuranImpor(o,p,cur)}
    <h3 style="margin:18px 0 6px">${o.baru||o.susun?'Volume langsung dari gambar':'Volume yang akan diisi'}</h3>${R.length?`<div class="gkr">${R.map(r=>{const on=o.off[r.key]===undefined?r.on:!o.off[r.key],to=!o.baru&&o.to[r.key]||r.to,it=IX[to];return`<div class="gkri${on?'':' off'}"><label class="gkc"><input type="checkbox" data-gi="${r.key}" ${on?'checked':''}><span><b>${r.nm} ${nf(r.v,2)} ${SATU[r.j]}</b><small>dari ${h(r.dari)}</small></span></label>${o.baru?`<span class="gkto">${it?h(NX[to]+' '+it.n):''}</span>`:`<select data-gt="${r.key}" aria-label="Uraian tujuan ${r.nm}">${G.map(([t,L])=>`<optgroup label="${h(t)}">${L.map(([a,n])=>`<option value="${h(a)}" ${a===to?'selected':''}>${h(n)}</option>`).join('')}</optgroup>`).join('')}</select>`}</div>`}).join('')}</div>`:`<p class="nt">Belum ada yang bisa dihitung. Pilih jenis lembar, skala, dan peran layer di atas, misalnya layer dinding sebagai Dinding.</p>`}
    <p class="mut" style="font-size:14px;margin-top:12px">Lebar, tinggi, dan tebal tetap dari baris volume lama. Uraian yang terhubung, seperti plesteran, cat, urugan, dan bekisting, ikut berubah.</p>
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px;flex-wrap:wrap">${B('gkKeHal','Buka di Gambar Kerja')}${B('gkModel','Model elemen 3D')}${B('gkImpor','Generate volume','','p',R.length||o.baru||o.susun?'':'disabled')}</div></div>`;
  pakai(cur);return out};
Object.assign(XI,{
  gkKeHal:a=>{S.dlg=null;ke('gambarkerja');if(a&&GK.pdf&&+a!==GK.f.pg)XI.gkPg(a);else render(1)},
  gkTh:a=>{const o=S.dlg,n=+a;o.besar=o.besar===n?0:n;render(1);const s=GK.lbr.find(x=>x.pg===n);if(o.besar&&s&&!s.thB&&GK.pdf)GK.pdf.getPage(n).then(async pg=>{const v0=pg.getViewport({scale:1}),vv=pg.getViewport({scale:Math.min(3,1600/Math.max(v0.width,v0.height))}),c=document.createElement('canvas');c.width=Math.round(vv.width);c.height=Math.round(vv.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vv}).promise;s.thB=c.toDataURL('image/jpeg',.8);render(1)}).catch(()=>{})},
  gkPg:a=>{const n=+a;if(!GK.pdf||n===GK.f.pg){render(1);return}GK.muat=1;render();halPDF(n).then(()=>{GK.v=null;GK.pts=[];GK.muat=0;render(1)}).catch(()=>{GK.muat=0;toast('Halaman ini tidak bisa dibuka');render(1)})},
  gkBl:a=>{const o=S.dlg;o.buka[a]=!(o.buka[a]??bukaAwal(o,GK.lbr.find(s=>s.pg===+a)));render(1)},
  gkImpor:()=>{const o=S.dlg;if(!o||!GK.lbr)return;let p=me();
    if(!o.baru&&o.susun&&!p.q.int){const q=qDariGambar(o,p.q);ubah(x=>{x.q=q;const D=rancang(q);x.divs=D;x.besi=D.besi;x.ubah=false});pilih(p.id);p=me()}
    if(o.baru){const n=proyek(namaT0(GK.f.nm.replace(/\.[^.]+$/,'')),qDariGambar(o)),z=Object.values(S.P).filter(x=>!x.q.int).sort((a,b)=>!!a.contoh-!!b.contoh||b.upd-a.upd)[0];if(z)Object.assign(n,clone({hg:z.hg,res:z.res,ah:z.ah,set:z.set}));S.P[n.id]=n;masukMode('fis');pilih(n.id);p=n}
    pakai(p);const R=isianImpor(p,o).filter(r=>o.off[r.key]===undefined?r.on:!o.off[r.key]).map(r=>({...r,to:!o.baru&&!o.susun&&o.to[r.key]||r.to})),fk=GK.f.nm,semua=o.baru||o.susun,nu=p.divs.reduce((a,d)=>a+d.items.length,0);S.dlg=null;
    if(!R.length){if(semua){simpanLokal();antre(p.id);ke('volume');toast(`${nu} uraian disusun dari ukuran bangunan di gambar`,'Batalkan',X.undo)}render(1);return}
    ubah(q=>{const g=q.gk??={u:[],sk:{}};if(!GK.lbr[0].dxf)for(const[pg,n]of Object.entries(o.sk))if(n)g.sk[fk+'#'+pg]=.0254/72*n;
      for(const r of R){const src=`imp:${r.key}`;g.u=g.u.filter(u=>!(u.src===src&&u.fk===fk));const u={id:uid(),nm:r.nm,j:r.j,v:r.v,src,fk,k:'',to:r.to};g.u.push(u);const it=q.divs.flatMap(d=>d.items).find(i=>i.id===r.to);if(it)it.vol=volGK(it,u)}},{manual:1});
    if(o.baru){simpanLokal();antre(p.id)}ke('volume');scrollTo(0,0);render(1);toast(semua?`${nu} uraian dihitung, ${R.length} langsung dari ukuran di gambar`:`${R.length} volume terisi dari ${GK.f.nm}`,'Batalkan',X.undo)}});
/* daftar layer langsung terbuka kalau hanya satu lembar yang dihitung */
const bukaAwal=(o,s)=>o.lb[s.pg].jenis!=='lain'&&GK.lbr.filter(x=>o.lb[x.pg].jenis!=='lain').length<2;
const namaT0=a=>{let n=a||'Proyek dari gambar',i=1;while(Object.values(S.P).some(p=>p.nama===n))n=`${a} ${++i}`;return n};
/* impor: DXF dibaca sebagai satu lembar denah ; PDF dibaca semua halamannya */
async function imporFile(f){const ek=f.name.toLowerCase().split('.').pop();
  if(ek==='pdf'){GK.muat=1;render();try{await muat('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js','pdfjsLib');await muat('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js','pdfjsWorker');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}).promise,oc=await pdf.getOptionalContentConfig().catch(()=>null),L=[];
      for(let n=1;n<=pdf.numPages;n++){toast(`Membaca halaman ${n} dari ${pdf.numPages}…`);L.push(await lembarPDF(pdf,n,oc))}
      GK.pdf=pdf;GK.f={nm:f.name,j:'pdf',pg:1,np:pdf.numPages};GK.d=null;GK.dbl={};GK.ra={};await halPDF(L.find(s=>s.jenis!=='lain')?.pg||1);GK.v=null;GK.pts=[];GK.alat='geser';GK.lbr=L;GK.o=null;GK.muat=0;toast(`${L.length} halaman terbaca`);bukaImpor()}
    catch(e){console.warn(e);GK.muat=0;toast(e?.net?'Pustaka pembaca PDF tidak bisa dimuat. Periksa koneksi internet.':'PDF ini tidak bisa dibaca.');render(1)}return}
  await bukaGK(f);if(!GK.f||GK.f.nm!==f.name)return;
  if(ek==='dxf'&&GK.d){GK.lbr=[{pg:1,dxf:1,judul:'',jenis:'d1',L:GK.d.L,seg:GK.d.seg,lay:1}];GK.o=null;bukaImpor()}
  else{ke('gambarkerja');render(1);toast('Foto belum bisa dibaca otomatis. Atur skala, lalu ukur di gambar')}}
document.addEventListener('change',e=>{const t=e.target,o=S.dlg;
  if(t.id==='gki'){const f=t.files[0];t.value='';if(f)imporFile(f);return}
  if(!o||o.t!=='gkImpor')return;
  if(t.name==='gkb'){o.baru=+t.value;o.to={};render(1);return}
  if(t.dataset.gsu!==undefined){o.susun=t.checked?1:0;o.to={};render(1);return}
  if(t.dataset.gq){const k=t.dataset.gq;if(k==='jenis')o.q.jenis=t.value;else{const v=parseNum(t.value),B={P:[3,80],L:[3,60],n:[1,4],h:[2.4,10],kt:[0,60],km:[0,60]}[k];if(v>=B[0]&&v<=B[1])o.q[k]=['n','kt','km'].includes(k)?Math.round(v):v}render(1);return}
  if(t.dataset.gp!==undefined){const i=t.dataset.gp.indexOf('|');o.lb[t.dataset.gp.slice(0,i)].peran[t.dataset.gp.slice(i+1)]=t.value;render(1);return}
  if(t.dataset.gj){const z=o.lb[t.dataset.gj];z.jenis=t.value;const s=GK.lbr.find(x=>x.pg===+t.dataset.gj);if(s&&!s.lay&&!s.dxf)z.peran={};o.off={};render(1);return}
  if(t.dataset.gs){o.sk[t.dataset.gs]=+t.value||0;render(1);return}
  if(t.dataset.gi){o.off[t.dataset.gi]=!t.checked;render(1);return}
  if(t.dataset.gt){o.to[t.dataset.gt]=t.value;render(1)}},true);

/* MODEL ELEMEN dari gambar kerja, cara kerja BIM: tiap dinding, kolom, bukaan, dan ruang jadi elemen dengan ukuran,
   letak, dan uraian RAB yang memakainya ; dinding dibangun ke atas setinggi lantai dan ditumpuk per lantai */
const RUANG=/^(R\.?\s*[A-Z]|RUANG|RUANGAN|KAMAR|K\.?\s*(T|M)\b|KT\b|KM\b|DAPUR|TERAS|GARASI|CARPORT|GUDANG|MUS(H)?OLA|BALKON|SELASAR|TANGGA|WC|TOILET|FOYER|LOBBY|LOBI|PANTRY|TAMAN|LAUNDRY|CUCI|JEMUR|DUCT|SHAFT|HALL|KORIDOR|BED\s*ROOM|LIVING|DINING|KITCHEN)/i;
function dindingSg(s,o,u){if(!s.lay&&!s.dxf)return lapisNotasi(s,u,o.lb[s.pg].jenis).L['Dinding (garis sejajar)']?.sg||[];
  const PP=peranL(s,o),ly=Object.keys(PP).filter(l=>PP[l]==='dinding').sort(),key=u+'|'+ly.join('|');if(s.wm?.key===key)return s.wm.v;
  const F=[];let pj=0;for(const l of ly)for(const[a,b]of s.seg?.[l]||[]){F.push(a[0],a[1],b[0],b[1]);pj+=Math.hypot(b[0]-a[0],b[1]-a[1])}
  const w=sejajar(F,u,.05,.4,.25);let v=w.sg;
  /* dinding digambar satu garis: garisnya sendiri jadi sumbu, tebal 15 cm */
  if(w.pj<pj*.25){v=[];for(let i=0;i<F.length;i+=4)if(Math.hypot(F[i+2]-F[i],F[i+3]-F[i+1])*u>=.25)v.push([F[i],F[i+1],F[i+2],F[i+3],.15/u])}
  s.wm={key,v};return v}
const notasiL=(s,re)=>{const T=s.dxf?GK.d.tx||[]:s.tx||[],c={};for(const t of T){const n=t.s.trim().toUpperCase().replace(/\s*[-.]\s*/,'').replace(/\s+/g,'');if(re.test(t.s.trim()))c[n]=(c[n]||0)+1}return c};
function modelGK(o){const p=projekImpor(o);pakai(p);const R=isianImpor(p,o),q=p.q||{},h0=+q.h||3.5,LT=[],rk={},nm=to=>{const it=IX[to];return it?NX[to]+' '+it.n:''};
  for(const r of R)rk[r.key]=r;
  const KT={};for(const key in rk){const r=rk[key];if(!IX[r.to])continue;const S=[...bergantung(r.to)].filter(x=>x!==r.to&&IX[x]);KT[key]={u:nm(r.to),n:S.length,l:S.map(nm)}}const kait=key=>KT[key]||null;
  for(const s of GK.lbr){const z=o.lb[s.pg];if(!z||!/^d\d$/.test(z.jenis))continue;const k=+z.jenis[1],u=mpuL(s,o);if(!u)continue;
    const W=dindingSg(s,o,u),bb=[Infinity,Infinity,-Infinity,-Infinity];for(const w of W){bb[0]=Math.min(bb[0],w[0],w[2]);bb[1]=Math.min(bb[1],w[1],w[3]);bb[2]=Math.max(bb[2],w[0],w[2]);bb[3]=Math.max(bb[3],w[1],w[3])}
    if(!W.length)continue;
    const ko=(s.G?.isi||[]).filter(([a,b,x,y])=>a*u>.1&&a*u<.6&&b*u>.1&&b*u<.6&&a/b>.6&&a/b<1.7&&x>=bb[0]-.5/u&&x<=bb[2]+.5/u&&y>=bb[1]-.5/u&&y<=bb[3]+.5/u);
    const ru=(s.dxf?GK.d.tx||[]:s.tx||[]).map(t=>t.s.trim()).filter(t=>t.length<28&&RUANG.test(t)&&!NOT.pintu.test(t)&&!NOT.jendela.test(t)&&!NOT.kolom.test(t));
    const L=LT.find(x=>x.k===k);const e={k,pg:s.pg,u,bb,W,ko,pi:notasiL(s,NOT.pintu),je:notasiL(s,NOT.jendela),kn:notasiL(s,NOT.kolom),ru};if(L)continue;LT.push(e)}
  LT.sort((a,b)=>a.k-b.k);pakai(me());if(LT.length===1&&GK.lbr.length===1){const e=LT[0],f=(c,r)=>{if(!Object.keys(c).length&&rk[r]){c[r==='pintu'?'P':'J']=rk[r].v;e.dariL=1}};f(e.pi,'pintu');f(e.je,'jendela')}
  return{LT,h:h0,R:rk,kait,atap:!!rk.atap,q}}
const SATU2={pj:"m'",ls:'m²',n:'bh'};
D_.gkModel=d=>{const o=d.o;if(!GK.lbr?.length||!o)return'';const M=modelGK(o),{LT,h:H}=M;d.M=M;
  const bar=(el,kd,uk,jm,kt)=>`<tr><td>${el}</td><td>${kd}</td><td>${uk}</td><td class="n">${jm}</td><td>${kt?`${h(kt.u)}${kt.n?`<details class="gkmk"><summary>dan ${kt.n} uraian terhubung</summary><ul>${kt.l.map(x=>`<li>${h(x)}</li>`).join('')}</ul></details>`:''}`:'<span class="mut">—</span>'}</td></tr>`;
  const tipe=(c,nmE)=>Object.entries(c).sort((a,b)=>a[0].localeCompare(b[0],'id',{numeric:true})).map(([t,n])=>`${t} × ${n}`).join(', ')||'—';
  const lt=e=>{const m=e.u,pj=e.W.reduce((a,w)=>a+Math.hypot(w[2]-w[0],w[3]-w[1]),0)*m,tb=e.W.length?e.W.reduce((a,w)=>a+w[4]*Math.hypot(w[2]-w[0],w[3]-w[1]),0)/e.W.reduce((a,w)=>a+Math.hypot(w[2]-w[0],w[3]-w[1]),0)*m:0,
      sfx=LT.length>1||e.k>1?' lantai '+e.k:'',np=Object.values(e.pi).reduce((a,b)=>a+b,0),nj=Object.values(e.je).reduce((a,b)=>a+b,0),nk=e.ko.length||Object.values(e.kn).reduce((a,b)=>a+b,0)||(e.k===1&&M.R.kolom?.v)||0,
      kw=e.ko.length?e.ko.reduce((a,c)=>a+c[0],0)/e.ko.length*m:0,kd=e.ko.length?e.ko.reduce((a,c)=>a+c[1],0)/e.ko.length*m:0,ls=M.R['lantai'+e.k]?.v,ru={};for(const r of e.ru){const n=r.toUpperCase().replace(/\s+/g,' ');ru[n]=(ru[n]||0)+1}
    const W=e.W.map((w,i)=>{const l=Math.hypot(w[2]-w[0],w[3]-w[1])*m;return[i,l,w[4]*m]}).sort((a,b)=>b[1]-a[1]);
    return`<section class="gkme" aria-label="Lantai ${e.k}"><h3>Lantai ${e.k} <small class="mut">dari hal. ${e.pg}${e.k>1?`, peil +${nx(r2((e.k-1)*H))} m`:''}</small></h3>
      <div class="tbw"><table class="gkmt"><thead><tr><th>Elemen</th><th>Kode</th><th>Ukuran</th><th class="n">Jumlah</th><th>Uraian di RAB</th></tr></thead><tbody>
      ${bar('Dinding',`D${e.k}`,`${W.length} ruas, tebal rata-rata ${nf(tb,2)} m, tinggi ${nf(H,2)} m`,`${nf(pj,2)} m' · ${nf(pj*H,2)} m²`,M.kait('dinding'+e.k))}
      ${nk?bar('Kolom',`K${e.k}`,kw?`${nf(kw,2)} × ${nf(kd,2)} m, tinggi ${nf(H,2)} m`:`tinggi ${nf(H,2)} m`,`${nk} bh${kw?` · ${nf(nk*kw*kd*H,3)} m³`:''}`,e.k===1?M.kait('kolom'):null):''}
      ${np?bar('Pintu',tipe(e.pi),e.dariL?'dari blok di layer pintu':'menurut notasi di denah',`${np} bh`,M.kait('pintu')):''}
      ${nj?bar('Jendela',tipe(e.je),e.dariL?'dari blok di layer jendela':'menurut notasi di denah',`${nj} bh`,M.kait('jendela')):''}
      ${ls?bar('Lantai',`L${e.k}`,`${nf((e.bb[2]-e.bb[0])*m,2)} × ${nf((e.bb[3]-e.bb[1])*m,2)} m batas sumbu`,`${nf(ls,2)} m²`,M.kait('lantai'+e.k)):''}
      </tbody></table></div>
      ${Object.keys(ru).length?`<p class="gkru"><b>Ruang:</b> ${Object.entries(ru).map(([n,c])=>h(n)+(c>1?' × '+c:'')).join(', ')}</p>`:''}
      <details class="gkmd"><summary>Daftar ${W.length} ruas dinding</summary><div class="tbw"><table class="gkmt"><thead><tr><th>Kode</th><th class="n">Panjang</th><th class="n">Tebal</th><th class="n">Luas bidang</th></tr></thead><tbody>${W.map(([i,l,t],j)=>`<tr><td>D${e.k}.${String(j+1).padStart(2,'0')}</td><td class="n">${nf(l,2)} m</td><td class="n">${nf(t,2)} m</td><td class="n">${nf(l*H,2)} m²</td></tr>`).join('')}</tbody></table></div></details></section>`};
  const lain=[M.R.pondasi&&bar('Pondasi','PD',`jalur dari ${h(M.R.pondasi.dari)}`,`${nf(M.R.pondasi.v,2)} m'`,M.kait('pondasi')),M.R.sloof&&bar('Sloof','S',`jalur dari ${h(M.R.sloof.dari)}`,`${nf(M.R.sloof.v,2)} m'`,M.kait('sloof')),M.R.atap&&bar('Atap','A',`bidang dari ${h(M.R.atap.dari)}`,`${nf(M.R.atap.v,2)} m²`,M.kait('atap')),M.R.lisplank&&bar('Lisplank','LP','keliling atap',`${nf(M.R.lisplank.v,2)} m'`,M.kait('lisplank')),M.R.plafon&&bar('Plafon','PL',`dari ${h(M.R.plafon.dari)}`,`${nf(M.R.plafon.v,2)} m²`,M.kait('plafon'))].filter(Boolean);
  const v=d.v||0;
  return`<div class="dg gki gkm"><div class="vt"><h2>Model elemen</h2>${tutup()}</div>
    <p class="mut" style="margin:2px 0 12px">${h(GK.f.nm)} · ${LT.length} lantai, tinggi lantai ${nf(H,2)} m. Setiap elemen dibaca dari garis dan notasi gambar, lalu dihubungkan ke uraian RAB yang memakai volumenya.</p>
    ${LT.length?`<div class="row gkmv" role="group" aria-label="Lantai yang ditampilkan">${[['0','Semua'],...LT.map(e=>[String(e.k),'Lantai '+e.k])].map(([a,n])=>`<button type="button" class="b s" data-act="gkMv" data-a="${a}" aria-pressed="${String(v)===a}">${n}</button>`).join('')}${M.atap?`<label class="gkc"><input type="checkbox" data-gma ${d.na?'':'checked'}><span>Atap</span></label>`:''}</div>
    <div id="gkm3" class="gkm3" data-beku role="img" aria-label="Model 3D dinding, kolom, dan lantai dari gambar kerja"><p class="mut">Menyiapkan model 3D…</p></div><p class="mut" style="font-size:13px;margin-top:6px">Seret untuk memutar, gulir atau cubit untuk memperbesar.</p>
    ${LT.map(lt).join('')}`:'<p class="nt">Belum ada denah dengan garis dinding yang terbaca. Pilih jenis lembar denah dan skalanya di hasil baca.</p>'}
    ${lain.length?`<section class="gkme"><h3>Struktur bawah dan atas</h3><div class="tbw"><table class="gkmt"><thead><tr><th>Elemen</th><th>Kode</th><th>Ukuran</th><th class="n">Jumlah</th><th>Uraian di RAB</th></tr></thead><tbody>${lain.join('')}</tbody></table></div></section>`:''}
    <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">${B('gkMKembali','Kembali ke analisa')}${B('gkMHitung','Generate volume','','p')}</div></div>`};
/* tampilan 3D */
function gkM3Lepas(){const m=GK.m3;if(!m)return;cancelAnimationFrame(m.raf);try{m.r.dispose();m.s.traverse(x=>{x.geometry?.dispose();x.material?.dispose?.()})}catch{}GK.m3=null}
function gkModel3(){const el=$('#gkm3'),d=S.dlg,M=d?.M;if(!el||!M)return;
  if(typeof THREE==='undefined'){if(!GK.m3t){GK.m3t=1;muat('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js','THREE').then(()=>{GK.m3t=0;render(1)}).catch(()=>{GK.m3t=0;el.innerHTML='<p class="wr">Model 3D tidak bisa dimuat. Periksa sambungan internet.</p>'})}return}
  const key=JSON.stringify([M.LT.map(e=>[e.k,e.W.length,e.u,e.ko.length]),M.h,d.v||0,!!d.na]);if(GK.m3?.el===el&&GK.m3.key===key)return;
  let m=GK.m3;if(!m||m.el!==el){gkM3Lepas();el.innerHTML='';const cv=document.createElement('canvas');cv.tabIndex=0;cv.setAttribute('aria-label','Model 3D, seret untuk memutar');el.appendChild(cv);
    let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch{el.innerHTML='<p class="wr">Peramban ini tidak bisa menampilkan 3D.</p>';return}r.setPixelRatio(Math.min(2,devicePixelRatio||1));
    const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,500);s.add(new THREE.HemisphereLight('#f4faff','#b8c2c8',1.6));const dl=new THREE.DirectionalLight('#fff4e2',2.2);dl.position.set(20,30,14);s.add(dl);
    m=GK.m3={el,cv,r,s,cam,g:new THREE.Group(),th:-.95,ph:.52,z:1,c:new THREE.Vector3()};s.add(m.g);
    const P=new Map();let d0=0;const lukis=()=>{cancelAnimationFrame(m.raf);m.raf=requestAnimationFrame(()=>gkM3Gambar())};m.lukis=lukis;
    cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch{}if(P.size===2){const[a,b]=[...P.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
    cv.addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;if(P.size===2){P.set(e.pointerId,[e.clientX,e.clientY]);const[x,y]=[...P.values()],dd=Math.hypot(x[0]-y[0],x[1]-y[1]);if(d0)m.z=Math.min(4,Math.max(.25,m.z*d0/dd));d0=dd;lukis();return}
      m.th-=(e.clientX-a[0])*.008;m.ph=Math.min(1.5,Math.max(.08,m.ph+(e.clientY-a[1])*.006));P.set(e.pointerId,[e.clientX,e.clientY]);lukis()});
    const lepas=e=>{P.delete(e.pointerId);d0=0};cv.addEventListener('pointerup',lepas);cv.addEventListener('pointercancel',lepas);
    cv.addEventListener('wheel',e=>{e.preventDefault();m.z=Math.min(4,Math.max(.25,m.z*Math.exp(e.deltaY*.0012)));lukis()},{passive:false});
    cv.addEventListener('keydown',e=>{const k={ArrowLeft:[.15,0],ArrowRight:[-.15,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(k){e.preventDefault();m.th+=k[0];m.ph=Math.min(1.5,Math.max(.08,m.ph+k[1]));lukis()}else if(e.key==='+'||e.key==='-'){m.z*=e.key==='+'?.85:1.18;lukis()}});
    new ResizeObserver(()=>lukis()).observe(el)}
  m.key=key;while(m.g.children.length){const x=m.g.children.pop();x.geometry?.dispose();x.material?.dispose?.()}
  const H=M.h,sel=+(d.v||0),mDd=new THREE.MeshStandardMaterial({color:'#ece6da',roughness:.9}),mK=new THREE.MeshStandardMaterial({color:'#02435F',roughness:.7}),mL=new THREE.MeshStandardMaterial({color:'#cfd6da',roughness:.95}),mA=new THREE.MeshStandardMaterial({color:'#b5643c',roughness:.8,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false}),mE=new THREE.LineBasicMaterial({color:'#5b6b73'});
  const bb=new THREE.Box3();let top=null;
  for(const e of M.LT){if(sel&&e.k!==sel)continue;const u=e.u,x0=e.bb[0],y0=e.bb[1],z0=(e.k-1)*H,G=new THREE.Group();
    const kot=(w,hh,d,x,y,z,ry,mt)=>{const g=new THREE.BoxGeometry(w,hh,d),me=new THREE.Mesh(g,mt);me.position.set(x,y,z);me.rotation.y=ry;G.add(me);const ed=new THREE.LineSegments(new THREE.EdgesGeometry(g),mE);ed.position.copy(me.position);ed.rotation.y=ry;G.add(ed)};
    for(const w of e.W){const ax=(w[0]-x0)*u,ay=(w[1]-y0)*u,bx=(w[2]-x0)*u,by=(w[3]-y0)*u,l=Math.hypot(bx-ax,by-ay),t=Math.max(.08,Math.min(.4,w[4]*u));kot(l+t,H-.12,t,(ax+bx)/2,z0+.12+(H-.12)/2,-(ay+by)/2,Math.atan2(by-ay,bx-ax),mDd)}
    for(const c of e.ko){const cw=c[0]*u,cd=c[1]*u;kot(cw+.01,H,cd+.01,(c[2]-x0)*u,z0+H/2,-(c[3]-y0)*u,0,mK)}
    const W=(e.bb[2]-x0)*u,D=(e.bb[3]-y0)*u;kot(W+.3,.12,D+.3,W/2,z0+.06,-D/2,0,mL);
    m.g.add(G);bb.expandByObject(G);if(!top||e.k>top.k)top={k:e.k,W,D,z:z0+H}}
  if(top&&M.atap&&!d.na&&(!sel||sel===M.LT.at(-1).k)){const o=.6,W=top.W+2*o,D=top.D+2*o,pa=Math.tan(Math.PI/6),z=top.z,x0=-o,y0=o,pan=W>=D,hh=Math.min(W,D)/2*pa,
      v=pan?[[x0,z,y0],[x0+W,z,y0],[x0+W,z,y0-D],[x0,z,y0-D],[x0+D/2,z+hh,y0-D/2],[x0+W-D/2,z+hh,y0-D/2]]:[[x0,z,y0],[x0+W,z,y0],[x0+W,z,y0-D],[x0,z,y0-D],[x0+W/2,z+hh,y0-W/2],[x0+W/2,z+hh,y0-D+W/2]],
      f=pan?[[0,1,5],[0,5,4],[2,3,4],[2,4,5],[1,2,5],[3,0,4]]:[[0,1,4],[1,2,5],[1,5,4],[2,3,5],[3,0,4],[3,4,5]],g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(f.flat().flatMap(i=>v[i]),3));g.computeVertexNormals();const ma=new THREE.Mesh(g,mA);m.g.add(ma,new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:'#8a4a2a'})));bb.expandByObject(ma)}
  if(bb.isEmpty())return;bb.getCenter(m.c);m.rd=bb.getSize(new THREE.Vector3()).length()/2*1.05;gkM3Gambar()}
function gkM3Gambar(){const m=GK.m3;if(!m||!m.el.isConnected)return;const w=m.el.clientWidth||600,hh=m.el.clientHeight||360;m.r.setSize(w,hh,false);m.cam.aspect=w/hh;m.cam.updateProjectionMatrix();
  const hv=m.cam.fov*Math.PI/360,hz=Math.atan(Math.tan(hv)*m.cam.aspect),R=m.rd/Math.sin(Math.min(hv,hz))*m.z;m.cam.position.set(m.c.x+R*Math.cos(m.ph)*Math.cos(m.th),m.c.y+R*Math.sin(m.ph),m.c.z-R*Math.cos(m.ph)*Math.sin(m.th));m.cam.lookAt(m.c);m.r.render(m.s,m.cam)}
Object.assign(XI,{
  gkModel:()=>{if(!GK.lbr?.length)return;if(S.dlg?.t!=='gkImpor')bukaImpor();S.dlg={t:'gkModel',o:S.dlg,v:0};render(1)},
  gkMv:a=>{S.dlg.v=+a;render(1)},
  gkHasil:()=>{if(GK.lbr?.length)bukaImpor()},
  gkAnalisa:async()=>{if(await siapLbr())bukaImpor()},
  gkGen:async()=>{if(!await siapLbr())return;const o=ambilO(),p=projekImpor(o);pakai(p);const R=isianImpor(p,o);pakai(me());
    if(!R.length&&!o.baru&&!o.susun){bukaImpor();toast('Ukuran belum bisa dihitung. Periksa jenis lembar dan skala di hasil analisa.');return}S.dlg=o;XI.gkImpor()},
  gkMKembali:()=>{S.dlg=S.dlg.o;render(1)},
  gkMHitung:()=>{S.dlg=S.dlg.o;XI.gkImpor()}});
document.addEventListener('change',e=>{const t=e.target;if(t.matches?.('[data-gma]')&&S.dlg?.t==='gkModel'){S.dlg.na=!t.checked;render(1)}});
