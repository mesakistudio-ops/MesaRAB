/* ---------- Angka dan rumus ---------- */
const nf=(v,d=0)=>(+v||0).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
const nx=(v,d=4)=>(+v||0).toLocaleString('id-ID',{maximumFractionDigits:d,useGrouping:false});
const rp=v=>'Rp '+nf(v);
const rpS=v=>{const a=Math.abs(v);return a>=1e9?'Rp '+nf(v/1e9,2)+' M':a>=1e6?'Rp '+nf(v/1e6,a>=1e8?0:1)+' jt':'Rp '+nf(v)};
const bl=v=>Math.round(+v.toPrecision(13)),r2=v=>bl(v*100)/100;
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* harga: titik = ribuan, koma = desimal */
function parseNum(s){s=String(s??'').replace(/rp|\s/gi,'');if(!s)return 0;if(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'');return parseFloat(s.replace(',','.'))||0}
/* ekspresi volume: 3,5*2+1 ; (0,3+0,6)/2 ; d(13) = berat besi kg/m */
function ev(src){
  let s=String(src??'').trim();if(!s)return{e:1,v:0};
  s=s.replace(/,/g,'.').replace(/[×x]/gi,'*').replace(/[:÷]/g,'/').replace(/−/g,'-').replace(/\s+/g,'');
  const t=s.match(/\d*\.?\d+|[a-z]+|[-+*/()^]/gi)||[];if(t.join('')!==s)return{bad:1,v:0};
  let i=0,bad=0;
  const atom=()=>{const k=t[i++];if(k==='('){const v=add();if(t[i++]!==')')bad=1;return v}
    if(k==='-')return-atom();if(k==='+')return atom();
    if(/^[\d.]/.test(k||''))return+k;
    const f=(k||'').toLowerCase();if(f==='pi')return Math.PI;
    if(['d','sqrt','akar'].includes(f)&&t[i]==='('){i++;const v=add();if(t[i++]!==')')bad=1;return f==='d'?.006165*v*v:Math.sqrt(v)}
    bad=1;return 0};
  const pow=()=>{const a=atom();return t[i]==='^'?(i++,a**pow()):a};
  const mul=()=>{let a=pow();while(t[i]==='*'||t[i]==='/')a=t[i++]==='*'?a*pow():a/pow();return a};
  const add=()=>{let a=mul();while(t[i]==='+'||t[i]==='-')a=t[i++]==='+'?a+mul():a-mul();return a};
  const v=add();return bad||i<t.length||!isFinite(v)?{bad:1,v:0}:{v}}
/* baris volume: p sumbu Y, x sumbu X, l lebar, t tinggi, b tebal ; n banyak ; f faktor
   panjang = sumbu Y + sumbu X ; u = panjang x lebar x tinggi x tebal yang terisi ; c = banyaknya ukuran (1 m', 2 m2, 3 m3) */
const UKUR=['p','x','l','t','b'],DIM=[...UKUR,'n','f'];
/* PEMBESIAN: kebutuhan besi per m3 beton, dihitung untuk tiap 1 m' elemen.
   a penampang m2 ; tulangan: d diameter, j panjang per m' ; beugel: db diameter, pb panjang per buah, jb jumlah per m'
   berat per m' = j x kg(d) + pb x jb x kg(db) ; berat per m3 = berat per m' / volume per m' (penampang x 1) */
const KGM={22:35.8/12,19:2.223,16:1.578,14:1.209,13:1.04,12:.888,10:.617,8:.395,6:.22},kgm=d=>KGM[d]??.006165*d*d;
function elemenBesi(e){let a0=0,S=0,P=0,bad=0;const L=(e.R||[]).map(r=>{const g=k=>{const x=ev(r[k]);if(x.bad)bad=1;return x.e||x.bad?null:x.v},a=g('a')??a0;a0||=a;
    const d=g('d')||0,j=g('j')||0,db=g('db')||0,lb=(g('pb')||0)*(g('jb')||0),u=j*kgm(d),b=lb*kgm(db),q=w=>a>0?w/a:0;
    S+=(d>=12?q(u):0)+(db>=12?q(b):0);P+=(d<12?q(u):0)+(db<12?q(b):0);return{a,d,j,db,lb,u,b,m:u+b,q:q(u+b)}});
  return{L,S,P,q:S+P,bad}}
/* baris tulangan di RAB: volume beton (vi uraian beton, atau vb diisi sendiri) x besi per m3 elemen e ; c: S >= 12 mm, P < 12 mm */
let EB={},VB={},TOT={};
/* baris jumlah otomatis (tot): seluruh beton struktur atau seluruh bekisting, tidak termasuk lantai kerja dan rabat */
const JML={beton:['beton struktur','m³',['beton'],/^(1 m³ )?beton\b/i,/lantai kerja|rabat|pracetak|aspal/i],bekisting:['bekisting','m²',['bT','bS','bK','bB','bP','bG'],/bekisting/i,/bongkar/i]};
const anggota=(it,k,A)=>{const[,u,pr,ya,bkn]=JML[k];return pr.includes(it.pr)||ya.test(it.n)&&!bkn.test(it.n)&&it.pr!=='bong'&&it.pr!=='vib'&&(!A[it.a]?it.u===u:A[it.a].u===u)};
function jumlahV(p,k){const A=ahOf(p),o={v:0,L:[],id:[]};p.divs.forEach((d,i)=>d.items.forEach((it,j)=>{if(it.vol.some(r=>r.tot)||!anggota(it,k,A))return;o.v+=r2(Math.max(0,it.vol.reduce((s,r)=>s+rowVal(r).v,0)));o.L.push(abjad(i)+'.'+(j+1));o.id.push(it.id)}));o.v=r2(o.v);return o}
function pakai(p){EB={};for(const e of p.besi||[])EB[e.id]=elemenBesi(e);VB={};const cari=new Set();p.divs.forEach(d=>d.items.forEach(i=>i.vol.forEach(r=>r.vi&&cari.add(r.vi))));
  if(cari.size)p.divs.forEach(d=>d.items.forEach(i=>{if(cari.has(i.id))VB[i.id]=r2(Math.max(0,i.vol.reduce((s,r)=>s+(r.e===undefined&&!r.tot?rowVal(r).v:0),0)))}));
  TOT={};for(const k in JML)if(p.divs.some(d=>d.items.some(i=>i.vol.some(r=>r.tot===k))))TOT[k]=jumlahV(p,k)}
function besiVal(r){const E=EB[r.e],x=ev(r.vb),V=r.vi?VB[r.vi]:x.v,q=E?r.c==='S'?E.S:r.c==='P'?E.P:E.q:0,bad=r.e&&!E||r.vi&&V===undefined||!r.vi&&x.bad||E?.bad?1:0;
  return{besi:1,V:V||0,q,bad,v:bad?0:(r.m?-1:1)*V*q,u:0,c:0}}
const besiA=a=>!!a&&SAT0(a.u)==='kg'&&/penulangan|baja tulangan|besi tulangan/i.test(a.n)&&!/wire ?mesh|menaikkan|mengangkut|anyaman/i.test(a.n),SAT0=u=>String(u||'').toLowerCase();
const adaBesi=(it,a)=>it.vol.some(r=>r.e!==undefined)||besiA(a);
function rowVal(r){if(r.e!==undefined)return besiVal(r);if(r.tot){const v=TOT[r.tot]?.v||0;return{v:r.m?-v:v,u:0,c:0,bad:0}}let pj=0,ap=0,u=1,v=1,c=0,any=0,bad=0;for(const k of DIM){const x=ev(r[k]);if(x.bad)bad=1;if(x.e)continue;any=1;if(k==='p'||k==='x'){pj+=x.v;ap=1}else if(k==='n'||k==='f')v*=x.v;else{u*=x.v;c++}}
  if(ap){u*=pj;c++}v*=u;return{v:any&&!bad?(r.m?-v:v):0,u:c&&!bad?u:0,c,bad}}

/* ---------- Perhitungan proyek ---------- */
const resOf=p=>({...RES,...p.res});
const ahOf=p=>({...AH,...p.ah});
const FK={u:'fu',b:'fb',a:'fa'};
/* r.x: harga turunan. /7:L01 = upah harian dibagi 7 jam ; *1.25:L02 ; @CK.x = jumlah harga analisa lain */
function harga(p){
  const R=resOf(p),A=ahOf(p),G={},H={};
  const hr=id=>{if(id in G)return G[id].v;const r=R[id];if(!r)return 0;G[id]={v:0,no:1};const o=p.hg[id];let v=0,no=0;
    if(o==null&&r.x){const m=/^([/*])([\d.]+):(.+)$/.exec(r.x);
      if(m){v=m[1]==='/'?hr(m[3])/+m[2]:hr(m[3])*+m[2];no=G[m[3]]?.no||0}else{const d=r.x.slice(1);if(A[d]){const g=hp(d);v=g.d;no=g.no?1:0}else no=1}}
    else{const b=o??r.p;no=b==null?1:0;v=(b||0)*(p.set[FK[r.t]]||1)}
    G[id]={v:bl(v),no};return G[id].v};
  const hp=id=>{if(H[id])return H[id];const a=A[id];if(!a)return{u:0,b:0,a:0,d:0,e:0,f:0,no:0};H[id]={u:0,b:0,a:0,d:0,e:0,f:0,no:1};
    const g={u:0,b:0,a:0};let no=0;for(const[k,c]of a.k){const r=R[k];if(!r)continue;g[r.t]+=c*hr(k);if(G[k].no)no++}
    const d=g.u+g.b+g.a,e=d*p.set.buk/100,q=p.set.bh||1;return H[id]={...g,d,e,f:bl((d+e)/q)*q,no}};
  return{R,A,hr,hp,no:id=>(hr(id),!!G[id]?.no)}}
function calc(p){
  pakai(p);const K=harga(p),{R,A,hr,hp}=K,need={},used={};
  /* kebutuhan: analisa di dalam analisa diurai, upah per jam dijadikan hari */
  const butuh=(id,v,z=0)=>{if(z>6)return;const r=R[id];if(r?.x&&p.hg[id]==null){if(r.x[0]==='@'&&A[r.x.slice(1)])return tambah(r.x.slice(1),v,0,z+1);const m=/^\/7:(.+)/.exec(r.x);if(m)return butuh(m[1],v/7,z+1)}if(r)need[id]=(need[id]||0)+v};
  const tambah=(id,v,n=0,z=0)=>{const s=used[id]??={v:0,c:0};s.v+=v;s.c+=n;for(const k of A[id].k)butuh(k[0],k[1]*v,z)};
  let sum=0;
  const divs=p.divs.map(d=>{let t=0;const items=d.items.map(it=>{
    let v=0,bad=0;for(const r of it.vol){const x=rowVal(r);v+=x.v;bad|=x.bad}
    v=r2(Math.max(0,v));const a=A[it.a],g=a?hp(it.a):null,h=g?g.f:(it.a?0:it.h||0),j=bl(v*h);t+=j;
    if(a)tambah(it.a,v,1);
    return{v,h,j,bad,u:a?a.u:it.u,a,no:g?g.no:0,hilang:!!it.a&&!a}});sum+=t;return{t,items}});
  const smk=p.set.smkk?p.smkk.reduce((s,x)=>s+bl((+x.v||0)*(+x.h||0)),0):0;
  const sub=sum+smk,ppn=bl(sub*p.set.ppn/100),tot=sub+ppn,q=p.set.bt||1,bulat=Math.floor(tot/q)*q;
  const N=Object.entries(need).map(([id,q])=>{const h=hr(id);return{id,r:R[id],q,h,j:q*h,no:K.no(id)}}).sort((a,b)=>b.j-a.j||b.q-a.q);
  const gt={u:0,b:0,a:0};N.forEach(x=>gt[x.r.t]+=x.j);
  return{...K,divs,sum,smk,sub,ppn,tot,bulat,need:N,gt,used,kosong:N.filter(x=>x.no&&x.q>0),luas:p.q?.int?luasI(p.q):p.q?p.q.P*p.q.L*p.q.n:0}}
function terbilang(n){n=Math.floor(Math.abs(n));const s=['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
  const f=n=>n<12?s[n]:n<20?f(n-10)+' belas':n<100?f(n/10|0)+' puluh '+f(n%10):n<200?'seratus '+f(n-100):n<1e3?f(n/100|0)+' ratus '+f(n%100):n<2e3?'seribu '+f(n-1e3):n<1e6?f(Math.floor(n/1e3))+' ribu '+f(n%1e3):n<1e9?f(Math.floor(n/1e6))+' juta '+f(n%1e6):n<1e12?f(Math.floor(n/1e9))+' miliar '+f(n%1e9):f(Math.floor(n/1e12))+' triliun '+f(n%1e12);
  const t=(n?f(n):'nol').replace(/\s+/g,' ').trim();return t[0].toUpperCase()+t.slice(1)+' rupiah'}
const abjad=i=>String.fromCharCode(65+i%26);
const romawi=n=>{let r='';for(const[v,s]of[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){r+=s;n-=v}return r};

/* ---------- Kurva S ---------- */
function jadwal(p,c){const W=Math.max(1,...p.divs.map(d=>(+d.s||1)+(+d.w||1)-1)),wk=Array(W).fill(0);
  p.divs.forEach((d,i)=>{const b=c.sum?c.divs[i].t/c.sum*100:0,w=Math.max(1,+d.w||1);for(let k=0;k<w;k++)wk[(+d.s||1)-1+k]+=b/w});
  let a=0;return{W,wk,cum:wk.map(x=>a+=x)}}

/* ---------- RAB otomatis dari ukuran bangunan ---------- */
const BT={molen:{17:'2.2.1.5.3',20:'2.2.1.5.4',21:'2.2.1.5.5',25:'2.2.1.5.6',28:'2.2.1.5.7',30:'2.2.1.5.8'},manual:{17:'2.2.1.4.4',20:'2.2.1.4.5',21:'2.2.1.4.6'},ready:{17:'2.2.1.6.3',20:'2.2.1.6.4',21:'2.2.1.6.5',25:'2.2.1.6.6',28:'2.2.1.6.7',30:'2.2.1.6.8'}};
const OPT={
  jenis:{rumah:['Rumah tinggal',.75],kost:['Rumah kost',.95],ruko:['Ruko',.35],kantor:['Kantor',.6],gudang:['Gudang',.05]},
  pondasi:{batu:'Batu belah menerus',kombi:'Telapak dan batu belah'},
  beton:{molen:'Molen di lokasi',manual:'Manual',ready:'Ready mix'},
  dinding:{'3.6.1.8':'Bata merah 1 : 4','3.6.1.9':'Bata merah 1 : 5','3.6.4.2':'Bata ringan 10 cm','3.6.2.6':'Conblock HB10','3.6.5.2':'Batako 1 : 4'},
  lantai:{'3.9.8.4':'Keramik 30×30','3.9.8.6':'Keramik 40×40','3.9.4.3':'Homogeneous tile 60×60','3.9.5.3':'Granit 60×60'},
  plafon:{'3.5.2.1':'Gypsum 9 mm','3.5.2.2.1':'GRC 4 mm','3.5.2.3.2':'Kayu lapis 4 mm'},
  atap:{'3.1.3.7':'Genteng metal','3.1.3.8':'Metal menerus (spandek)','3.1.1.4':'Genteng beton','3.1.1.1':'Genteng palentong',dak:'Dak beton'},
  bentuk:{pelana:'Pelana',limas:'Limas',miring:'Miring satu arah'},
  pintu:{'3.11.1.12':'Plywood rangkap','3.11.1.17':'Engineering wood','3.11.1.11':'Panel kayu'},
  kloset:{'3.18.3.1':'Duduk','3.18.3.2':'Jongkok'}};
const mutuOpt=q=>Object.fromEntries(Object.keys(BT[q.beton]).map(m=>[m,`f'c ${m} MPa`]));
const PRE={hemat:{nm:'Hemat',beton:'manual',mutu:20,dinding:'3.6.1.9',lantai:'3.9.8.4',plafon:'3.5.2.2.1',atap:'3.1.3.8',pintu:'3.11.1.12',kloset:'3.18.3.2'},
  standar:{nm:'Standar',beton:'molen',mutu:21,dinding:'3.6.1.8',lantai:'3.9.8.6',plafon:'3.5.2.1',atap:'3.1.3.7',pintu:'3.11.1.12',kloset:'3.18.3.1'},
  premium:{nm:'Premium',beton:'ready',mutu:25,dinding:'3.6.4.2',lantai:'3.9.5.3',plafon:'3.5.2.1',atap:'3.1.1.4',pintu:'3.11.1.17',kloset:'3.18.3.1'}};
const Q0={jenis:'kost',P:15,L:9,n:2,h:3.5,s:3.5,kt:8,km:8,pondasi:'kombi',beton:'molen',mutu:21,dinding:'3.6.1.8',lantai:'3.9.8.6',plafon:'3.5.2.1',atap:'3.1.3.7',bentuk:'pelana',pintu:'3.11.1.12',kloset:'3.18.3.1',dur:26,ah:{}};
/* nilai pilihan versi lama */
const QL={beton:{'D.07':'molen','D.05':'manual','D.08':'ready'},dinding:{'E.01':'3.6.1.8','E.03':'3.6.4.2','E.04':'3.6.5.2'},lantai:{'F.01':'3.9.8.6','F.02':'3.9.5.3'},plafon:{'G.02':'3.5.2.1','G.04':'3.5.2.1'},atap:{'H.02':'3.1.3.7','H.03':'3.1.3.8','H.04':'3.1.1.4'},kloset:{'J.01':'3.18.3.1','J.02':'3.18.3.2'}};
const sehatQ=q=>{if(q?.int)return sehatI(q);q={...Q0,...q,ah:{...(q?.ah||{})}};delete q.bek;for(const k in QL)q[k]=QL[k][q[k]]||q[k];for(const k of['jenis','pondasi','beton','dinding','lantai','plafon','atap','bentuk','pintu','kloset'])if(!OPT[k][q[k]])q[k]=Q0[k];if(!BT[q.beton][q.mutu])q.mutu=21;return q};
/* peran pekerjaan -> AHSP bawaan ; bisa diganti pengguna lewat q.ah */
const C_=c=>'CK.'+c;
const PERAN=[['Persiapan',[['bersih','Pembersihan lapangan','1.1.3.1'],['bouw','Bouwplank','1.1.4.2'],['kerja','Air dan listrik kerja','A.04'],['scaf','Scaffolding','A.05']]],
 ['Tanah dan pondasi',[['gali1','Galian sampai 1 m','1.2.1.1.1'],['gali2','Galian 1 sampai 2 m','1.2.1.1.4'],['pasir','Urugan pasir','1.3.1.2'],['aanst','Batu kosong','2.2.2.1.1'],['pond','Pondasi batu belah','2.2.2.1.6'],['kembali','Urugan kembali','1.3.1.1'],['tanah','Urugan tanah','1.3.1.4'],['padat','Pemadatan tanah','1.3.3.1']]],
 ['Beton',[['lk','Lantai kerja','2.2.1.4.1'],['beton','Beton struktur',q=>BT[q.beton][q.mutu]],['vib','Pemadatan beton','2.2.1.8.2'],['tS','Tulangan ≥ 12 mm balok dan kolom','2.2.1.1.4.a'],['tP','Tulangan < 12 mm balok dan kolom','2.2.1.1.3'],['sS','Tulangan ≥ 12 mm plat','2.2.1.1.2.a'],['sP','Tulangan < 12 mm plat','2.2.1.1.1'],['bT','Bekisting telapak','2.2.1.3.1'],['bS','Bekisting sloof','2.2.1.3.2'],['bK','Bekisting kolom','2.2.1.3.3'],['bB','Bekisting balok','2.2.1.3.4'],['bP','Bekisting plat','2.2.1.3.5'],['bG','Bekisting tangga','2.2.1.3.7'],['bong','Bongkar bekisting','2.2.1.3.9'],['prak','Kolom praktis','2.2.1.10.1']]],
 ['Dinding dan lantai',[['ddg','Dinding',q=>q.dinding],['plst','Plesteran','3.7.4'],['aci','Acian','3.7.8'],['kdd','Keramik dinding KM','3.10.1.4'],['lt','Penutup lantai',q=>q.lantai],['ltk','Lantai KM','3.9.8.10'],['plint','Plint',q=>({'3.9.8.4':'3.9.8.18','3.9.8.6':'3.9.8.19','3.9.4.3':'3.9.4.6','3.9.5.3':'3.9.5.6'})[q.lantai]]]],
 ['Plafon dan atap',[['rpl','Rangka plafon','3.5.3.1'],['plf','Penutup plafon',q=>q.plafon],['lis','List plafon','3.5.2.6'],['rat','Rangka atap',q=>q.bentuk==='limas'?'2.1.1.2':'2.1.1.1'],['atp','Penutup atap',q=>q.atap==='dak'?'3.1.3.7':q.atap],['nok','Nok',q=>({'3.1.1.4':'3.1.1.8','3.1.1.1':'3.1.1.5'})[q.atap]||'3.1.3.14'],['lsp','Lisplank','3.3.6'],['tal','Talang','3.3.2'],['wp','Waterproofing dak','3.4.3']]],
 ['Pintu dan jendela',[['kus','Kusen','3.11.3.1'],['ptu','Pintu utama','3.11.1.11'],['pkm','Pintu kamar',q=>q.pintu],['pkmm','Pintu KM','3.11.1.19'],['roll','Rolling door','3.11.1.1'],['kun','Kunci','3.11.4.2'],['eng','Engsel pintu','3.11.4.5'],['jdl','Jendela','3.11.1.6'],['ejd','Engsel jendela','3.11.4.15'],['kait','Kait angin','3.11.4.18']]],
 ['Sanitasi',[['klo','Kloset',q=>q.kloset],['shw','Shower','3.18.6.9'],['krn','Kran','3.18.6.2.1'],['fd','Floor drain','3.18.6.1'],['wst','Wastafel','3.18.1.1'],['pa','Pipa air bersih','6.4.1.1'],['pk','Pipa air kotor','6.4.1.22'],['pb','Pipa air bekas','6.4.1.21'],['sep','Septic tank','J.10'],['res','Sumur resapan','6.2.4.1'],['tdn','Tandon air','6.1.1.7'],['pmp','Pompa air','6.1.2.9']]],
 ['Listrik',[['ilp','Instalasi titik lampu','5.3.1.1'],['lmp','Lampu','5.3.1.23'],['skl','Saklar','5.1.5.1'],['isk','Instalasi stop kontak','5.1.5.13'],['stk','Stop kontak','5.1.5.9'],['mcb','Box MCB','5.1.2.24'],['gnd','Grounding','5.2.21']]],
 ['Pengecatan dan akhir',[['cl','Cat dinding luar','3.8.10.2'],['cd','Cat dinding dalam','3.8.10.1'],['cp','Cat plafon','3.8.20.1'],['cls','Cat lisplank','3.8.10.2'],['akhir','Pembersihan akhir','N.01']]]];
const PR={};PERAN.forEach(g=>g[1].forEach(r=>PR[r[0]]=r));
const bawaan=(q,k)=>{let d=PR[k][2];if(typeof d==='function')d=d(q);return/^\d/.test(d)?C_(d):d};
let AHP={}; // analisa milik proyek yang sedang dibuka
const ahPeran=(q,k)=>{const a=q.ah?.[k];return a&&(AH[a]||AHP[a])?a:bawaan(q,k)};
const STR=n=>n<2?{sl:[15,20,4,10],ko:[20,20,4,12],ri:[15,20,4,10],ft:[.8,.2,10]}:n<3?{sl:[20,30,6,13],ko:[30,30,8,13],ba:[20,35,6,13],ri:[15,25,4,12],ft:[1.2,.3,13]}:{sl:[25,35,6,16],ko:[35,35,8,16],ba:[25,40,6,16],ri:[20,25,4,13],ft:[1.5,.35,16]};
function grid(q){const a=Math.max(1,Math.ceil(q.P/q.s)),b=Math.max(1,Math.ceil(q.L/q.s)),G=q.P*(b+1)+q.L*(a+1),ext=2*(q.P+q.L);
  return{a,b,K:(a+1)*(b+1),G,ext,di:r2((G-ext)*OPT.jenis[q.jenis][1])}}
function rancang(q){if(q.int)return rancangI(q);
  const g=grid(q),S=STR(q.n),{P,L,n,h,kt,km}=q,F=n>1,kombi=q.pondasi==='kombi',dak=q.atap==='dak',gud=q.jenis==='gudang';
  const z=x=>x===undefined||x===''?'':typeof x==='number'?nx(x,3):x;
  const R=(k,o={},m)=>({k,p:z(o.p),x:z(o.x),l:z(o.l),t:z(o.t),b:z(o.b),n:z(o.n??1),f:z(o.f),...(m?{m:1}:{})});
  /* sumbu Y = panjang bangunan, sumbu X = lebar bangunan. Banyaknya sama: satu baris, sumbu Y + sumbu X */
  const AX=(k,ny,nx,o={})=>ny===nx?[R(k,{...o,p:P,x:L,n:ny})]:[R(k+', sumbu Y',{...o,p:P,n:ny}),R(k+', sumbu X',{...o,x:L,n:nx})];
  const I=(n,a,...vol)=>({id:uid(),n,a:ahPeran(q,a),pr:a,vol}),cm=x=>x/100,sk=([b,t])=>r2(2*(cm(b)+cm(t))-.1);
  const lt=i=>n>1?` lantai ${i+1}`:'',each=f=>Array.from({length:n},(_,i)=>f(i));
  const pu=gud||q.jenis==='ruko'?0:1,rd=gud||q.jenis==='ruko'?1:0,pk=kt+(gud?0:n),J=gud?4:kt+2*n;
  const hw=r2(h-(F?.35:.2)),LK=P*L*n,tg=n-1,ft=S.ft[0],N=x=>nx(x,3),Af=`${N(P)}+1,6`,Bf=`${N(L)}+1,6`,D=[],bln=Math.max(1,Math.round(q.dur/4.3));
  const jy=g.b+1,jx=g.a+1,jalur=(k,o)=>AX(k,jy,jx,o),lt0={p:P,l:L};
  D.push(['Pekerjaan persiapan',[
    I('Pembersihan lapangan','bersih',R('Luas bangunan + 1 m keliling',{p:`${N(P)}+2`,l:`${N(L)}+2`})),
    I('Pengukuran dan pemasangan bouwplank','bouw',R('Keliling bangunan + 1 m',{n:2,p:`${N(P)}+2`,x:`${N(L)}+2`})),
    I('Air kerja dan listrik kerja','kerja',R('Selama pelaksanaan',{n:bln})),
    ...(F?[I('Scaffolding','scaf',...AX('Bidang ÷ 3,06 m², 2 bulan','2*2','2*2',{t:n*h,f:'1/3,06'}))]:[])]]);
  const tp=kombi?1.5:0,fa=d=>`${N(ft)}+${d}`;
  D.push(['Pekerjaan tanah dan pondasi',[
    I('Galian tanah pondasi batu belah','gali1',...jalur('Jalur pondasi',{l:'(0,8+0,7)/2',t:.75})),
    ...(kombi?[I('Galian tanah pondasi telapak','gali2',R(`Telapak ${N(ft)} × ${N(ft)} m + ruang kerja`,{n:g.K,p:fa('0,4'),l:fa('0,4'),t:tp}))]:[]),
    I('Urugan pasir bawah pondasi','pasir',...jalur('Jalur pondasi',{l:.7,b:.05}),...(kombi?[R('Bawah telapak',{n:g.K,p:fa('0,2'),l:fa('0,2'),b:.05})]:[])),
    I('Pasangan batu kosong (aanstamping)','aanst',...jalur('Jalur pondasi',{l:.7,b:.15})),
    I('Pondasi batu belah','pond',...jalur('Trapesium atas 0,3 bawah 0,6',{l:'(0,3+0,6)/2',t:.6})),
    I('Urugan kembali bekas galian','kembali',...jalur('⅓ galian jalur pondasi',{l:'(0,8+0,7)/2',t:.75,f:'1/3'}),...(kombi?[R('⅔ galian telapak',{n:g.K,p:fa('0,4'),l:fa('0,4'),t:tp,f:'2/3'})]:[])),
    I('Urugan tanah peninggian lantai','tanah',R('Luas lantai dasar',{...lt0,b:.2})),
    I('Pemadatan tanah urugan','padat',R('Luas lantai dasar',{...lt0,b:.2})),
    I('Urugan pasir bawah lantai','pasir',R('Luas lantai dasar',{...lt0,b:.05}))]]);
  /* ib: uraian beton yang volumenya dipakai ; el: baris elemen di Pembesian */
  const E=[],BE=[],besi=(nm,ib,n,el,plat)=>{const e={id:uid(),n,R:el},x=elemenBesi(e),k=['S','P'].filter(c=>x[c]>0);BE.push(e);k.forEach(c=>E.push(I(`Tulangan ${nm}${k.length>1?c==='P'?' < 12 mm':' ≥ 12 mm':''}`,(plat?'s':'t')+c,{k:ib.n,vi:ib.id,vb:'',e:e.id,c:k.length>1?c:''})))};
  const tb=o=>{E.push(o);return o},bl=o=>({k:'',a:'',d:'',j:'',db:'',pb:'',jb:'',...o}),bgl=(b,t)=>`((${b}-0,04)+(${t}-0,04))*2+0,03*2`;
  /* pelat per 1 m lebar: dua lapis, lapis pertama bertekuk di tepi */
  const pelat=(t,d,db=d)=>[bl({k:'Lapis 1',a:`${t}*1`,d:z(d),j:'1/0,15',db:z(db),pb:`0,03*2+(1-0,04)+(${t}-0,04)*2*2`,jb:'1/0,15'}),bl({k:'Lapis 2',d:z(d),j:`${t}/0,15`,db:z(db),pb:'0,03*2+(1-0,04)*2',jb:'1/0,15'})];
  const batang=([b,t,j,d],k='Tulangan dan beugel')=>[bl({k,a:`${N(cm(b))}*${N(cm(t))}`,d:z(d),j:z(j),db:'8',pb:bgl(N(cm(b)),N(cm(t))),jb:'1/0,15'})];
  if(kombi){E.push(I('Lantai kerja bawah telapak','lk',R('Telapak + 10 cm keliling',{n:g.K,p:fa('0,2'),l:fa('0,2'),b:.05})),
    I('Beton pondasi telapak','beton',R(`Telapak ${N(ft*100)} × ${N(ft*100)} × ${N(S.ft[1]*100)} cm`,{n:g.K,p:ft,l:ft,b:S.ft[1]})));
    {const[,tf,d]=S.ft,w=N(ft),o={d:z(d),j:`${w}/0,15`,db:z(d),jb:'1/0,15*2'};besi('pondasi telapak',E.at(-1),`Pondasi telapak ${N(ft*100)} × ${N(ft*100)} × ${N(tf*100)}`,[bl({k:'Lapis 1',a:`${w}*${N(tf)}`,...o,pb:`0,03*2+(${w}-0,04)+(${N(tf)}-0,04)*2`}),bl({k:'Lapis 2',...o,pb:`0,03*2+(${w}-0,04)`})],1)}
    E.push(I('Bekisting pondasi telapak','bT',R('Keliling telapak',{n:`2*${g.K}`,p:ft,x:ft,t:S.ft[1]})))}
  const blk=(nm,tl,s,b,pl)=>{const ib=tb(I(`Beton ${nm} ${s[0]}/${s[1]}`,'beton',...AX('Jalur '+nm,jy*tl,jx*tl,{l:cm(s[0]),t:cm(s[1])})));besi(nm,ib,`${nm[0].toUpperCase()+nm.slice(1)} ${s[0]}/${s[1]}`,batang(s));E.push(I(`Bekisting ${nm}`,b,...AX('Dua sisi samping'+(pl?' dan bawah':''),jy*tl,jx*tl,{l:pl?`2*${N(cm(s[1]))}+${N(cm(s[0]))}`:`2*${N(cm(s[1]))}`})))};
  blk('sloof',1,S.sl,'bS');
  const hk=`${n}*${N(h)}${kombi?'+1,2':''}`,ko=S.ko;
  besi('kolom',tb(I(`Beton kolom ${ko[0]}/${ko[1]}`,'beton',R(`${g.K} kolom`,{n:g.K,t:hk,l:cm(ko[0]),b:cm(ko[1])}))),`Kolom ${ko[0]}/${ko[1]}`,batang(ko));
  E.push(I('Bekisting kolom','bK',R('Empat sisi',{n:g.K,t:hk,l:`4*${N(cm(ko[0]))}`})));
  E.push(I('Kolom praktis 11/11','prak',R('Tiap 3 m dinding dalam',{n:Math.max(2,Math.round(g.di*n/3)),t:h})));
  if(F){blk('balok lantai',tg,S.ba,'bB',1);const lub={n:tg,p:3,l:2};
    E.push(I('Beton plat lantai 12 cm','beton',R('Luas plat',{...lt0,n:tg,b:.12}),R('Lubang tangga',{...lub,b:.12},1)));besi('plat lantai',E.at(-1),'Plat lantai 12 cm',pelat('0,12',10),1);
    E.push(I('Bekisting plat lantai','bP',R('Bidang bawah plat',{...lt0,n:tg}),R('Lubang tangga',lub,1)),
      I('Beton tangga dan bordes','beton',R('Plat miring',{n:`2*${tg}`,p:2.6,l:1,b:.14}),R('Bordes',{n:tg,p:2.1,l:1,b:.14}),R('Anak tangga',{n:`18*${tg}`,p:1,l:.28,t:'0,18/2'})));
    besi('tangga',E.at(-1),'Tangga dan bordes',[bl({k:'Anak tangga',a:'1*0,28',d:'13',j:'6',db:'8',pb:bgl('0,28','0,18'),jb:'1/0,15'}),bl({k:'Plat tangga',a:'0,14*1',d:'13',j:'1/0,15',db:'8',pb:'0,03*2+(1-0,04)+(0,14-0,04)*2*2',jb:'1/0,15'})],1);
    E.push(I('Bekisting tangga','bG',R('Bidang bawah',{n:tg,p:'2*2,6+2,1',l:1}),R('Sisi dan tanjakan',{n:`18*${tg}`,l:1,t:.18})))}
  blk('ring balok',1,S.ri,'bB');
  if(dak){E.push(I('Beton dak atap 10 cm','beton',R('Luas dak',{...lt0,b:.1})));besi('dak atap',E.at(-1),'Dak atap 10 cm',pelat('0,1',8),1);E.push(I('Bekisting dak atap','bP',R('Bidang bawah dak',lt0)))}
  E.push(I('Pemadatan beton dengan vibrator','vib',{k:'Seluruh beton struktur',tot:'beton'}),I('Bongkar bekisting','bong',{k:'Seluruh bekisting',tot:'bekisting'}));
  D.push(['Pekerjaan struktur beton',E]);
  const bg=(t,i)=>Math.round(t/n*(i+1))-Math.round(t/n*i),pj=i=>({pu:i?0:pu,rd:i?0:rd,pk:bg(pk,i),km:bg(km,i),J:bg(J,i)});
  const rdl=gud?4:3,rdt=gud?3.5:2.7;
  const buka=(o,s)=>[o.pu&&R('Pintu utama',{n:s*o.pu,l:1.6,t:2.2},1),o.rd&&R('Rolling door',{n:s*o.rd,l:rdl,t:rdt},1),o.pk&&R('Pintu kamar/ruang',{n:s*o.pk,l:.9,t:2.1},1),o.km&&R('Pintu KM',{n:s*o.km,l:.7,t:2},1),o.J&&R('Jendela',{n:s*o.J,l:1.2,t:1.4},1)].filter(Boolean);
  const luar=(s,k='Dinding luar')=>AX(k,2*s,2*s,{t:hw});
  const wall=(i,s)=>[...luar(s),g.di&&R('Dinding dalam, kedua arah',{n:s,p:g.di,t:hw}),pj(i).km&&R('Sekat KM',{n:s*pj(i).km,p:3.5,t:2.4})].filter(Boolean).concat(buka(pj(i),s));
  const W=[];each(i=>{W.push(I('Pasangan dinding'+lt(i),'ddg',...wall(i,1)))});
  each(i=>W.push(I('Plesteran dinding'+lt(i),'plst',...wall(i,2))));
  each(i=>W.push(I('Acian dinding'+lt(i),'aci',...wall(i,2),...(pj(i).km?[R('Bidang keramik KM',{n:pj(i).km,p:7,t:1.8},1)]:[]))));
  if(km)W.push(I('Keramik dinding KM tinggi 1,8 m','kdd',R('Keliling KM 1,5 × 2 m',{n:km,p:7,t:1.8}),R('Pintu KM',{n:km,l:.7,t:1.8},1)));
  D.push(['Pekerjaan dinding',W]);
  const pl=r2((g.ext+2*g.di)*n-pk*1.8-km*.7);
  D.push(['Pekerjaan lantai',[I('Rabat beton lantai dasar 5 cm','lk',R('Luas lantai dasar',{...lt0,b:.05})),
    ...(gud?[]:[...each(i=>I('Penutup lantai'+lt(i),'lt',R('Luas lantai',lt0),...(pj(i).km?[R('Area KM',{n:pj(i).km,p:1.5,l:2},1)]:[]),...(i?[R('Lubang tangga',{p:3,l:2},1)]:[]))),
    ...(km?[I('Lantai KM antislip','ltk',R('KM 1,5 × 2 m',{n:km,p:1.5,l:2}))]:[]),I('Plint lantai','plint',R('Keliling ruang dikurangi pintu',{p:pl}))])]]);
  if(!gud)D.push(['Pekerjaan plafon',[I('Rangka plafon','rpl',R('Luas plafon',{...lt0,n})),I('Penutup plafon','plf',R('Luas plafon',{...lt0,n})),I('List plafon','lis',R('Keliling ruang',{n,p:r2(g.ext+2*g.di)}))]]);
  const lu=q.bentuk==='limas',mi=q.bentuk==='miring',ms=`Bidang atap miring ${mi?15:30}°, teritis 0,8 m`,bA={p:Af,l:Bf,f:mi?'1/0,966':'1/0,866'},ls=o=>[R('Keliling tritisan',{n:2,p:Af,x:Bf,...o})],pj2=P>=L,sm=v=>pj2?{p:v}:{x:v};
  D.push(['Pekerjaan atap',dak?[I('Waterproofing dak','wp',R('Luas dak',lt0),...AX('Naik parapet 20 cm',2,2,{t:.2})),I('Talang tegak PVC 3 inci','pb',R('Empat titik',{n:4,t:n*h}))]:
    [I('Rangka atap','rat',R(ms,bA)),I('Penutup atap','atp',R(ms,bA)),
     I(lu?'Nok dan jurai':'Nok atap','nok',...(mi?[]:[lu?R('Nok',sm(Math.max(.5,Math.abs(P-L)))):R('Nok',sm(Math.max(P,L)+1.6))]),...(lu?[R('Jurai',{n:4,p:r2((Math.min(P,L)/2+.8)*Math.sqrt(2+1/3))})]:[])),
     I('Lisplank','lsp',...ls()),I('Talang horizontal','tal',R('Sisi datar atap',{n:mi?1:2,...sm(Math.max(P,L)+1.6)}))]]);
  const O=[I('Kusen pintu dan jendela','kus',...(pu?[R('Pintu utama',{n:pu,p:'2*2,2+1,6'})]:[]),...(pk?[R('Pintu kamar/ruang',{n:pk,p:'2*2,1+0,9'})]:[]),R('Jendela 1,2 × 1,4 m',{n:J,p:'2*1,2+3*1,4'}))];
  if(pu)O.push(I('Pintu utama dobel','ptu',R('Daun 1,6 × 2,2 m',{n:pu,l:1.6,t:2.2})));if(rd)O.push(I('Rolling door','roll',R('Bukaan depan',{l:rdl,t:rdt})));
  if(pk)O.push(I('Pintu kamar dan ruang','pkm',R('Daun 0,9 × 2,1 m',{n:pk,l:.9,t:2.1})));if(km)O.push(I('Pintu KM','pkmm',R('Unit',{n:km})));
  if(pu+pk)O.push(I('Kunci tanam','kun',R('Tiap pintu',{n:pu+pk})),I('Engsel pintu','eng',...(pu?[R('Pintu utama',{n:6*pu})]:[]),...(pk?[R('3 buah tiap pintu',{n:`3*${pk}`})]:[])));
  O.push(I('Jendela kaca rangka aluminium','jdl',R('1,2 × 1,4 m',{n:J,l:1.2,t:1.4})),I('Engsel jendela','ejd',R('2 daun, 2 engsel',{n:`4*${J}`})),I('Kait angin','kait',R('2 buah tiap jendela',{n:`2*${J}`})));
  D.push(['Pekerjaan pintu dan jendela',O]);
  const gr=Math.ceil(km/5),u1=(k,n)=>R(k,{n}),pp=(k,n,p)=>R(k,{n,p});
  if(km)D.push(['Pekerjaan sanitasi dan plambing',[I('Kloset','klo',u1('Tiap KM',km)),I('Shower set','shw',u1('Tiap KM',km)),I('Kran air ½ inci','krn',u1('Tiap KM',km),u1('Dapur dan halaman',2)),I('Floor drain','fd',u1('Tiap KM',km)),
    I('Wastafel','wst',u1('Per lantai',n)),I('Pipa air bersih ½ inci','pa',pp('Cabang tiap KM',km,8),pp('Pipa utama',1,`${N(P)}+${N(L)}+${N(n*h)}`)),I('Pipa air kotor 4 inci','pk',pp('Cabang tiap KM',km,3),pp('Ke septic tank',1,`${N(P)}+${N(n*h)}`)),I('Pipa air bekas 3 inci','pb',pp('Cabang tiap KM',km,4),pp('Ke resapan',1,`${N(P)}+${N(n*h)}`)),
    I('Septic tank biofilter','sep',u1('1 unit per 5 KM',gr)),I('Sumur resapan','res',u1('Unit',gr)),I('Tandon air','tdn',u1('1 unit per 5 KM',gr)),I('Pompa air','pmp',u1('Unit',1))]]);
  const tl=gud?Math.ceil(LK/25):kt+km+5*n+2*Math.max(0,n-1),sk2=gud?6:`${kt}*2+4*${n}`;
  D.push(['Pekerjaan listrik',[I('Instalasi titik lampu','ilp',u1(gud?'1 titik per 25 m²':'Kamar, KM, ruang bersama, teras',tl)),I('Lampu LED','lmp',u1('Tiap titik',tl)),I('Saklar','skl',u1('6 dari 10 titik lampu',Math.ceil(tl*.6))),I('Instalasi stop kontak','isk',u1(gud?'Dinding':'2 per kamar, 4 per lantai',sk2)),I('Stop kontak','stk',u1('Tiap titik',sk2)),I('Box MCB','mcb',u1('Per lantai',n)),I('Grounding','gnd',u1('Unit',1))]]);
  const jn=R('Jendela',{n:J,l:1.2,t:1.4},1);
  D.push(['Pekerjaan pengecatan',[I('Cat dinding luar','cl',...luar(n),jn,...(pu?[R('Pintu utama',{l:1.6,t:2.2},1)]:[])),
    I('Cat dinding dalam','cd',...luar(n,'Sisi dalam dinding luar'),...(g.di?[R('Dinding dalam dua sisi',{n:2*n,p:g.di,t:hw})]:[]),{...jn},...(pk?[R('Pintu dua sisi',{n:2*pk,l:.9,t:2.1},1)]:[])),
    ...(!gud?[I('Cat plafon','cp',R('Luas plafon',{...lt0,n}))]:[]),...(dak?[]:[I('Cat lisplank','cls',...ls({t:.2}))])]]);
  D.push(['Pekerjaan akhir',[I('Pembersihan akhir dan serah terima','akhir',R('Luas bangunan',{...lt0,n}))]]);
  /* waktu: [mulai, lama] sebagai bagian dari durasi */
  const T={'Pekerjaan persiapan':[0,.1],'Pekerjaan tanah dan pondasi':[.04,.18],'Pekerjaan struktur beton':[.14,.38],'Pekerjaan dinding':[.34,.36],'Pekerjaan atap':[.5,.18],'Pekerjaan pintu dan jendela':[.6,.25],'Pekerjaan sanitasi dan plambing':[.5,.35],'Pekerjaan listrik':[.5,.38],'Pekerjaan plafon':[.64,.2],'Pekerjaan lantai':[.66,.24],'Pekerjaan pengecatan':[.76,.2],'Pekerjaan akhir':[.95,.05]};
  const hasil=D.map(([n,items])=>{items=items.filter(i=>i.vol.length);const[a,b]=T[n],s=Math.min(q.dur,Math.floor(a*q.dur)+1),w=Math.max(1,Math.min(q.dur-s+1,Math.round(b*q.dur)));return{id:uid(),n,s,w,items}});hasil.besi=BE;return hasil}
/* analisa versi lama -> SE 47/2026, hanya yang satuannya sama */
const LAMA={'A.01':'1.1.3.1','A.02':'1.1.4.2','A.03':'1.1.1.2','B.01':'1.2.1.1.1','B.02':'1.2.1.1.4','B.03':'1.3.1.1','B.04':'1.3.1.2','B.05':'1.3.1.4','B.06':'1.3.2.1','C.01':'2.2.2.1.1','C.02':'2.2.2.1.6','C.03':'2.2.2.1.8','D.01':'2.2.1.4.1','D.02':'2.2.1.4.3','D.03':'2.2.1.4.4','D.04':'2.2.1.4.5','D.05':'2.2.1.4.6','D.06':'2.2.1.5.6','D.07':'2.2.1.5.5','D.08':'2.2.1.6.6','D.09':'2.2.1.1.4.a','D.10':'2.2.1.3.1','D.11':'2.2.1.3.2','D.12':'2.2.1.3.3','D.13':'2.2.1.3.4','D.14':'2.2.1.3.5','E.01':'3.6.1.8','E.02':'3.6.1.9','E.03':'3.6.4.2','E.04':'3.6.2.6','E.05':'3.7.4','E.06':'3.7.3','E.07':'3.7.8','E.08':'3.10.1.4','F.01':'3.9.8.6','F.02':'3.9.5.3','F.03':'3.9.8.10','F.04':'3.9.8.19','F.05':'7.1.1.1','G.01':'3.5.3.1','G.02':'3.5.2.1','G.03':'3.5.2.6','H.01':'2.1.1.1','H.02':'3.1.3.7','H.03':'3.1.3.8','H.04':'3.1.1.4','H.05':'3.1.3.14','H.06':'3.3.6','H.07':'3.3.2','H.08':'3.4.3','I.01':'3.11.3.1','I.07':'3.12.3','I.08':'3.11.1.1','J.01':'3.18.3.1','J.02':'3.18.3.2','J.03':'3.18.1.1','J.04':'3.18.6.2.1','J.06':'3.18.6.1','J.07':'6.4.1.1','J.08':'6.4.1.22','J.09':'6.4.1.21','J.11':'6.2.4.1','J.12':'6.1.1.7','J.13':'6.1.2.9','K.02':'5.1.5.13','K.03':'5.1.2.24','M.01':'3.8.10.1','M.02':'3.8.10.2','M.03':'3.8.20.1','M.04':'3.8.10.2'};
const baruDari=it=>{if(it.a==='D.15'){const n=it.n.toLowerCase();return C_(/telapak|pondasi/.test(n)?'2.2.1.3.1':/sloof/.test(n)?'2.2.1.3.2':/kolom/.test(n)?'2.2.1.3.3':/tangga/.test(n)?'2.2.1.3.7':/plat|dak/.test(n)?'2.2.1.3.5':'2.2.1.3.4')}return LAMA[it.a]&&C_(LAMA[it.a])};
/* analisa lama yang tetap ditawarkan karena tidak ada di SE 47/2026 */
const LUAR=['A.04','A.05','J.10','N.01','G.04','I.02','I.03'];
const durasi=q=>Math.max(8,Math.min(60,Math.round(9+q.P*q.L*q.n*.05+q.n*2)));
function proyek(nama,q,o={}){const D=q?rancang(q):[];return{id:uid(),v:5,nama,lokasi:'',pemilik:'',tahun:String(new Date().getFullYear()),penyusun:'',periksa:'',setuju:'',upd:Date.now(),
  set:{buk:10,ppn:11,smkk:!q?.int,fu:1,fb:1,fa:1,bh:1,bt:1000},q:clone(q),hg:{},res:{},ah:{},real:{},
  smkk:SMKK.map((n,i)=>({n,u:['set','kali','set','ls','OB','set','ls','OJ','ls'][i],v:[1,2,10,1,0,1,1,0,1][i],h:[500000,350000,375000,2500000,5500000,850000,600000,750000,1500000][i]})),
  divs:D,besi:D.besi||[],...o}}
