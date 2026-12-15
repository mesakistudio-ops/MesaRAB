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
const DIM=['n','p','l','t','f'];
function rowVal(r){let v=1,any=0,bad=0;for(const k of DIM){const x=ev(r[k]);if(x.bad)bad=1;if(!x.e){v*=x.v;any=1}}return{v:any&&!bad?(r.m?-v:v):0,bad}}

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
  const K=harga(p),{R,A,hr,hp}=K,need={},used={};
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
  return{...K,divs,sum,smk,sub,ppn,tot,bulat,need:N,gt,used,kosong:N.filter(x=>x.no&&x.q>0),luas:p.q?p.q.P*p.q.L*p.q.n:0}}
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
  bentuk:{pelana:'Pelana',limas:'Limas'},
  pintu:{'3.11.1.12':'Plywood rangkap','3.11.1.17':'Engineering wood','3.11.1.11':'Panel kayu'},
  kloset:{'3.18.3.1':'Duduk','3.18.3.2':'Jongkok'}};
const mutuOpt=q=>Object.fromEntries(Object.keys(BT[q.beton]).map(m=>[m,`f'c ${m} MPa`]));
const PRE={hemat:{nm:'Hemat',beton:'manual',mutu:20,dinding:'3.6.1.9',lantai:'3.9.8.4',plafon:'3.5.2.2.1',atap:'3.1.3.8',pintu:'3.11.1.12',kloset:'3.18.3.2'},
  standar:{nm:'Standar',beton:'molen',mutu:21,dinding:'3.6.1.8',lantai:'3.9.8.6',plafon:'3.5.2.1',atap:'3.1.3.7',pintu:'3.11.1.12',kloset:'3.18.3.1'},
  premium:{nm:'Premium',beton:'ready',mutu:25,dinding:'3.6.4.2',lantai:'3.9.5.3',plafon:'3.5.2.1',atap:'3.1.1.4',pintu:'3.11.1.17',kloset:'3.18.3.1'}};
const Q0={jenis:'kost',P:15,L:9,n:2,h:3.5,s:3.5,kt:8,km:8,pondasi:'kombi',beton:'molen',mutu:21,dinding:'3.6.1.8',lantai:'3.9.8.6',plafon:'3.5.2.1',atap:'3.1.3.7',bentuk:'pelana',pintu:'3.11.1.12',kloset:'3.18.3.1',dur:26,ah:{}};
/* nilai pilihan versi lama */
const QL={beton:{'D.07':'molen','D.05':'manual','D.08':'ready'},dinding:{'E.01':'3.6.1.8','E.03':'3.6.4.2','E.04':'3.6.5.2'},lantai:{'F.01':'3.9.8.6','F.02':'3.9.5.3'},plafon:{'G.02':'3.5.2.1','G.04':'3.5.2.1'},atap:{'H.02':'3.1.3.7','H.03':'3.1.3.8','H.04':'3.1.1.4'},kloset:{'J.01':'3.18.3.1','J.02':'3.18.3.2'}};
const sehatQ=q=>{q={...Q0,...q,ah:{...(q?.ah||{})}};delete q.bek;for(const k in QL)q[k]=QL[k][q[k]]||q[k];for(const k of['jenis','pondasi','beton','dinding','lantai','plafon','atap','bentuk','pintu','kloset'])if(!OPT[k][q[k]])q[k]=Q0[k];if(!BT[q.beton][q.mutu])q.mutu=21;return q};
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
function rancang(q){
  const g=grid(q),S=STR(q.n),{P,L,n,h,kt,km}=q,F=n>1,kombi=q.pondasi==='kombi',dak=q.atap==='dak',gud=q.jenis==='gudang';
  const R=(k,n,p,l,t,f,m)=>({k,n:z(n),p:z(p),l:z(l),t:z(t),f:z(f),...(m?{m:1}:{})}),z=x=>x===undefined||x===''?'':typeof x==='number'?nx(x,3):x;
  const I=(n,a,...vol)=>({id:uid(),n,a:ahPeran(q,a),pr:a,vol}),cm=x=>x/100,sk=([b,t])=>r2(2*(cm(b)+cm(t))-.1);
  const luas=(L,re)=>r2(L.filter(i=>re.test(i.n)).reduce((s,i)=>s+i.vol.reduce((a,r)=>a+rowVal(r).v,0),0));
  const lt=i=>n>1?` lantai ${i+1}`:'',each=f=>Array.from({length:n},(_,i)=>f(i));
  const pu=gud||q.jenis==='ruko'?0:1,rd=gud||q.jenis==='ruko'?1:0,pk=kt+(gud?0:n),J=gud?4:kt+2*n;
  const hw=r2(h-(F?.35:.2)),LK=P*L*n,tg=n-1,ft=S.ft[0],Af=`${nx(P,3)}+1,6`,Bf=`${nx(L,3)}+1,6`,N=x=>nx(x,3),D=[],bln=Math.max(1,Math.round(q.dur/4.3));
  D.push(['Pekerjaan persiapan',[
    I('Pembersihan lapangan','bersih',R('Luas bangunan + 1 m keliling',1,`${N(P)}+2`,`${N(L)}+2`)),
    I('Pengukuran dan pemasangan bouwplank','bouw',R('Sisi panjang',2,`${N(P)}+2`),R('Sisi lebar',2,`${N(L)}+2`)),
    I('Air kerja dan listrik kerja','kerja',R('Selama pelaksanaan',bln)),
    ...(F?[I('Scaffolding','scaf',R('Keliling bangunan ÷ bidang 3,06 m², 2 bulan',2,g.ext,n*h,'','1/3,06'))]:[])]]);
  const tp=kombi?1.5:0;
  D.push(['Pekerjaan tanah dan pondasi',[
    I('Galian tanah pondasi batu belah','gali1',R('Jalur pondasi',1,g.G,'(0,8+0,7)/2',.75)),
    ...(kombi?[I('Galian tanah pondasi telapak','gali2',R(`Telapak ${N(ft)} × ${N(ft)} m + ruang kerja`,g.K,`${N(ft)}+0,4`,`${N(ft)}+0,4`,tp))]:[]),
    I('Urugan pasir bawah pondasi','pasir',R('Jalur pondasi',1,g.G,.7,.05),...(kombi?[R('Bawah telapak',g.K,`${N(ft)}+0,2`,`${N(ft)}+0,2`,.05)]:[])),
    I('Pasangan batu kosong (aanstamping)','aanst',R('Jalur pondasi',1,g.G,.7,.15)),
    I('Pondasi batu belah','pond',R('Trapesium atas 0,3 bawah 0,6',1,g.G,'(0,3+0,6)/2',.6)),
    I('Urugan kembali bekas galian','kembali',R('⅓ galian jalur pondasi',1,g.G,'(0,8+0,7)/2',.75,'1/3'),...(kombi?[R('⅔ galian telapak',g.K,`${N(ft)}+0,4`,`${N(ft)}+0,4`,tp,'2/3')]:[])),
    I('Urugan tanah peninggian lantai','tanah',R('Luas lantai dasar',1,P,L,.2)),
    I('Pemadatan tanah urugan','padat',R('Luas lantai dasar',1,P,L,.2)),
    I('Urugan pasir bawah lantai','pasir',R('Luas lantai dasar',1,P,L,.05))]]);
  const E=[],bj=(d,s)=>d<12?(s?'sP':'tP'):(s?'sS':'tS');
  const besi=(nm,rows)=>{const m={};rows.forEach(([d,r,s])=>(m[bj(d,s)]??=[]).push(r));const k=Object.entries(m);k.forEach(([a,r])=>E.push(I(`Tulangan ${nm}${k.length>1?(a==='tP'||a==='sP'?' < 12 mm':' ≥ 12 mm'):''}`,a,...r)))};
  const tul=(len,cnt,[b,t,j,d])=>[[d,R(`Utama ${j}D${d}, sambungan 10%`,j,len,'','',`1,1*d(${d})`)],[8,R('Begel Ø8–150 mm',`${N(cnt)}/0,15`,sk([b,t]),'','','d(8)')]];
  if(kombi){const nb=Math.ceil(ft/.15)+1;E.push(I('Lantai kerja bawah telapak','lk',R('Telapak + 10 cm keliling',g.K,`${N(ft)}+0,2`,`${N(ft)}+0,2`,.05)),
    I('Beton pondasi telapak','beton',R(`Telapak ${N(ft*100)} × ${N(ft*100)} × ${N(S.ft[1]*100)} cm`,g.K,ft,ft,S.ft[1])));
    besi('pondasi telapak',[[S.ft[2],R(`D${S.ft[2]}–150, dua arah`,`${g.K}*2*${nb}`,`${N(ft)}+0,2`,'','',`d(${S.ft[2]})`),1]]);
    E.push(I('Bekisting pondasi telapak','bT',R('Keliling telapak',g.K,`4*${N(ft)}`,'',S.ft[1])))}
  const blk=(nm,len,s,b,ket,pl)=>{E.push(I(`Beton ${nm} ${s[0]}/${s[1]}`,'beton',R(ket,1,len,cm(s[0]),cm(s[1]))));besi(nm,tul(len,len,s));E.push(I(`Bekisting ${nm}`,b,R('Dua sisi samping'+(pl?' dan bawah':''),1,len,pl?`2*${N(cm(s[1]))}+${N(cm(s[0]))}`:`2*${N(cm(s[1]))}`)))};
  blk('sloof',g.G,S.sl,'bS','Seluruh jalur dinding');
  const hk=`${n}*${N(h)}${kombi?'+1,2':''}`,ko=S.ko;
  E.push(I(`Beton kolom ${ko[0]}/${ko[1]}`,'beton',R(`${g.K} kolom`,g.K,hk,cm(ko[0]),cm(ko[1]))));
  besi('kolom',[[ko[3],R(`Utama ${ko[2]}D${ko[3]}, sambungan 15%`,`${g.K}*${ko[2]}`,hk,'','',`1,15*d(${ko[3]})`)],[8,R('Begel Ø8–150 mm',`${g.K}*(${hk})/0,15`,sk(ko),'','','d(8)')]]);
  E.push(I('Bekisting kolom','bK',R('Empat sisi',g.K,hk,`4*${N(cm(ko[0]))}`)));
  E.push(I('Kolom praktis 11/11','prak',R('Tiap 3 m dinding dalam',Math.max(2,Math.round(g.di*n/3)),h)));
  if(F){blk('balok lantai',g.G*tg,S.ba,'bB',`Jalur balok ${N(g.G)} m × ${tg} lantai`,1);
    E.push(I('Beton plat lantai 12 cm','beton',R('Luas plat',tg,P,L,.12),R('Lubang tangga',tg,3,2,.12,'',1)));besi('plat lantai',[[10,R('Ø10–150 dua arah, dua lapis',`${tg}*4/0,15`,P,L,'','1,05*d(10)'),1]]);
    E.push(I('Bekisting plat lantai','bP',R('Bidang bawah plat',tg,P,L),R('Lubang tangga',tg,3,2,'','',1)),
      I('Beton tangga dan bordes','beton',R('Plat miring',`2*${tg}`,2.6,1,.14),R('Bordes',tg,2.1,1,.14),R('Anak tangga',`18*${tg}`,1,'0,28*0,18/2')));
    besi('tangga',[[13,R('Utama D13–150',tg,'(2*2,6+2,1)','1/0,15','','2*1,1*d(13)'),1],[8,R('Pembagi Ø8–200',tg,'(2*2,6+2,1)/0,2',1,'','2*d(8)'),1]]);
    E.push(I('Bekisting tangga','bG',R('Bidang bawah',tg,'2*2,6+2,1',1),R('Sisi dan tanjakan',`18*${tg}`,1,.18)))}
  blk('ring balok',g.G,S.ri,'bB','Jalur dinding lantai teratas');
  if(dak){E.push(I('Beton dak atap 10 cm','beton',R('Luas dak',1,P,L,.1)));besi('dak atap',[[8,R('Ø8–150 dua arah, dua lapis','4/0,15',P,L,'','1,05*d(8)'),1]]);E.push(I('Bekisting dak atap','bP',R('Bidang bawah dak',1,P,L)))}
  E.push(I('Pemadatan beton dengan vibrator','vib',R('Seluruh beton struktur',1,luas(E,/^Beton/))),I('Bongkar bekisting','bong',R('Seluruh bekisting',1,luas(E,/^Bekisting/))));
  D.push(['Pekerjaan struktur beton',E]);
  const bg=(t,i)=>Math.round(t/n*(i+1))-Math.round(t/n*i),pj=i=>({pu:i?0:pu,rd:i?0:rd,pk:bg(pk,i),km:bg(km,i),J:bg(J,i)});
  const buka=(o,s)=>[o.pu&&R('Pintu utama',s*o.pu,1.6,'',2.2,'',1),o.rd&&R('Rolling door',s*o.rd,gud?4:3,'',gud?3.5:2.7,'',1),o.pk&&R('Pintu kamar/ruang',s*o.pk,.9,'',2.1,'',1),o.km&&R('Pintu KM',s*o.km,.7,'',2,'',1),o.J&&R('Jendela',s*o.J,1.2,'',1.4,'',1)].filter(Boolean);
  const wall=(i,s)=>[R('Dinding luar',s,g.ext,'',hw),g.di&&R('Dinding dalam',s,g.di,'',hw),pj(i).km&&R('Sekat KM',s*pj(i).km,3.5,'',2.4)].filter(Boolean).concat(buka(pj(i),s));
  const W=[];each(i=>{W.push(I('Pasangan dinding'+lt(i),'ddg',...wall(i,1)))});
  each(i=>W.push(I('Plesteran dinding'+lt(i),'plst',...wall(i,2))));
  each(i=>W.push(I('Acian dinding'+lt(i),'aci',...wall(i,2),...(pj(i).km?[R('Bidang keramik KM',pj(i).km,7,'',1.8,'',1)]:[]))));
  if(km)W.push(I('Keramik dinding KM tinggi 1,8 m','kdd',R('Keliling KM 1,5 × 2 m',km,7,'',1.8),R('Pintu KM',km,.7,'',1.8,'',1)));
  D.push(['Pekerjaan dinding',W]);
  const pl=r2((g.ext+2*g.di)*n-pk*1.8-km*.7);
  D.push(['Pekerjaan lantai',[I('Rabat beton lantai dasar 5 cm','lk',R('Luas lantai dasar',1,P,L,.05)),
    ...(gud?[]:[...each(i=>I('Penutup lantai'+lt(i),'lt',R('Luas lantai',1,P,L),...(pj(i).km?[R('Area KM',pj(i).km,1.5,2,'','',1)]:[]),...(i?[R('Lubang tangga',1,3,2,'','',1)]:[]))),
    ...(km?[I('Lantai KM antislip','ltk',R('KM 1,5 × 2 m',km,1.5,2))]:[]),I('Plint lantai','plint',R('Keliling ruang dikurangi pintu',1,pl))])]]);
  if(!gud)D.push(['Pekerjaan plafon',[I('Rangka plafon','rpl',R('Luas plafon',n,P,L)),I('Penutup plafon','plf',R('Luas plafon',n,P,L)),I('List plafon','lis',R('Keliling ruang',n,r2(g.ext+2*g.di)))]]);
  const lu=q.bentuk==='limas',ms='Bidang atap miring 30°, teritis 0,8 m';
  D.push(['Pekerjaan atap',dak?[I('Waterproofing dak','wp',R('Luas dak',1,P,L),R('Naik parapet 20 cm',1,g.ext,'',.2)),I('Talang tegak PVC 3 inci','pb',R('Empat titik',4,n*h))]:
    [I('Rangka atap','rat',R(ms,1,Af,Bf,'','1/0,866')),I('Penutup atap','atp',R(ms,1,Af,Bf,'','1/0,866')),
     I(lu?'Nok dan jurai':'Nok atap','nok',lu?R('Nok',1,Math.max(.5,Math.abs(P-L))):R('Nok',1,Math.max(P,L)+1.6),...(lu?[R('Jurai',4,r2((Math.min(P,L)/2+.8)*Math.sqrt(2+1/3)))]:[])),
     I('Lisplank','lsp',R('Keliling tritisan',2,`${N(P)}+${N(L)}+3,2`)),I('Talang horizontal','tal',R('Sisi datar atap',2,Math.max(P,L)+1.6))]]);
  const O=[I('Kusen pintu dan jendela','kus',...(pu?[R('Pintu utama',pu,'2*2,2+1,6')]:[]),...(pk?[R('Pintu kamar/ruang',pk,'2*2,1+0,9')]:[]),R('Jendela 1,2 × 1,4 m',J,'2*1,2+3*1,4'))];
  if(pu)O.push(I('Pintu utama dobel','ptu',R('Daun 1,6 × 2,2 m',pu,1.6,'',2.2)));if(rd)O.push(I('Rolling door','roll',R('Bukaan depan',1,gud?4:3,'',gud?3.5:2.7)));
  if(pk)O.push(I('Pintu kamar dan ruang','pkm',R('Daun 0,9 × 2,1 m',pk,.9,'',2.1)));if(km)O.push(I('Pintu KM','pkmm',R('Unit',km)));
  if(pu+pk)O.push(I('Kunci tanam','kun',R('Tiap pintu',pu+pk)),I('Engsel pintu','eng',...(pu?[R('Pintu utama',6*pu)]:[]),...(pk?[R('3 buah tiap pintu',3*pk)]:[])));
  O.push(I('Jendela kaca rangka aluminium','jdl',R('1,2 × 1,4 m',J,1.2,'',1.4)),I('Engsel jendela','ejd',R('2 daun, 2 engsel',J,4)),I('Kait angin','kait',R('2 buah tiap jendela',J,2)));
  D.push(['Pekerjaan pintu dan jendela',O]);
  const gr=Math.ceil(km/5);
  if(km)D.push(['Pekerjaan sanitasi dan plambing',[I('Kloset','klo',R('Tiap KM',km)),I('Shower set','shw',R('Tiap KM',km)),I('Kran air ½ inci','krn',R('Tiap KM',km),R('Dapur dan halaman',2)),I('Floor drain','fd',R('Tiap KM',km)),
    I('Wastafel','wst',R('Per lantai',n)),I('Pipa air bersih ½ inci','pa',R('Cabang tiap KM',km,8),R('Pipa utama',1,`${N(P)}+${N(L)}+${N(n*h)}`)),I('Pipa air kotor 4 inci','pk',R('Cabang tiap KM',km,3),R('Ke septic tank',1,`${N(P)}+${N(n*h)}`)),I('Pipa air bekas 3 inci','pb',R('Cabang tiap KM',km,4),R('Ke resapan',1,`${N(P)}+${N(n*h)}`)),
    I('Septic tank biofilter','sep',R('1 unit per 5 KM',gr)),I('Sumur resapan','res',R('Unit',gr)),I('Tandon air','tdn',R('1 unit per 5 KM',gr)),I('Pompa air','pmp',R('Unit',1))]]);
  const tl=gud?Math.ceil(LK/25):kt+km+5*n+2*Math.max(0,n-1),sk2=gud?6:`${kt}*2+4*${n}`;
  D.push(['Pekerjaan listrik',[I('Instalasi titik lampu','ilp',R(gud?'1 titik per 25 m²':'Kamar, KM, ruang bersama, teras',tl)),I('Lampu LED','lmp',R('Tiap titik',tl)),I('Saklar','skl',R('6 dari 10 titik lampu',Math.ceil(tl*.6))),I('Instalasi stop kontak','isk',R(gud?'Dinding':'2 per kamar, 4 per lantai',sk2)),I('Stop kontak','stk',R('Tiap titik',sk2)),I('Box MCB','mcb',R('Per lantai',n)),I('Grounding','gnd',R('Unit',1))]]);
  D.push(['Pekerjaan pengecatan',[I('Cat dinding luar','cl',R('Dinding luar',n,g.ext,'',hw),R('Jendela',J,1.2,'',1.4,'',1),...(pu?[R('Pintu utama',1,1.6,'',2.2,'',1)]:[])),
    I('Cat dinding dalam','cd',R('Sisi dalam dinding luar',n,g.ext,'',hw),...(g.di?[R('Dinding dalam dua sisi',2*n,g.di,'',hw)]:[]),R('Jendela',J,1.2,'',1.4,'',1),...(pk?[R('Pintu dua sisi',2*pk,.9,'',2.1,'',1)]:[])),
    ...(!gud?[I('Cat plafon','cp',R('Luas plafon',n,P,L))]:[]),...(dak?[]:[I('Cat lisplank','cls',R('Keliling tritisan',2,`${N(P)}+${N(L)}+3,2`,'',.2))])]]);
  D.push(['Pekerjaan akhir',[I('Pembersihan akhir dan serah terima','akhir',R('Luas bangunan',n,P,L))]]);
  /* waktu: [mulai, lama] sebagai bagian dari durasi */
  const T={'Pekerjaan persiapan':[0,.1],'Pekerjaan tanah dan pondasi':[.04,.18],'Pekerjaan struktur beton':[.14,.38],'Pekerjaan dinding':[.34,.36],'Pekerjaan atap':[.5,.18],'Pekerjaan pintu dan jendela':[.6,.25],'Pekerjaan sanitasi dan plambing':[.5,.35],'Pekerjaan listrik':[.5,.38],'Pekerjaan plafon':[.64,.2],'Pekerjaan lantai':[.66,.24],'Pekerjaan pengecatan':[.76,.2],'Pekerjaan akhir':[.95,.05]};
  return D.map(([n,items])=>{items=items.filter(i=>i.vol.length);const[a,b]=T[n],s=Math.min(q.dur,Math.floor(a*q.dur)+1),w=Math.max(1,Math.min(q.dur-s+1,Math.round(b*q.dur)));return{id:uid(),n,s,w,items}})}
/* analisa versi lama -> SE 47/2026, hanya yang satuannya sama */
const LAMA={'A.01':'1.1.3.1','A.02':'1.1.4.2','A.03':'1.1.1.2','B.01':'1.2.1.1.1','B.02':'1.2.1.1.4','B.03':'1.3.1.1','B.04':'1.3.1.2','B.05':'1.3.1.4','B.06':'1.3.2.1','C.01':'2.2.2.1.1','C.02':'2.2.2.1.6','C.03':'2.2.2.1.8','D.01':'2.2.1.4.1','D.02':'2.2.1.4.3','D.03':'2.2.1.4.4','D.04':'2.2.1.4.5','D.05':'2.2.1.4.6','D.06':'2.2.1.5.6','D.07':'2.2.1.5.5','D.08':'2.2.1.6.6','D.09':'2.2.1.1.4.a','D.10':'2.2.1.3.1','D.11':'2.2.1.3.2','D.12':'2.2.1.3.3','D.13':'2.2.1.3.4','D.14':'2.2.1.3.5','E.01':'3.6.1.8','E.02':'3.6.1.9','E.03':'3.6.4.2','E.04':'3.6.2.6','E.05':'3.7.4','E.06':'3.7.3','E.07':'3.7.8','E.08':'3.10.1.4','F.01':'3.9.8.6','F.02':'3.9.5.3','F.03':'3.9.8.10','F.04':'3.9.8.19','F.05':'7.1.1.1','G.01':'3.5.3.1','G.02':'3.5.2.1','G.03':'3.5.2.6','H.01':'2.1.1.1','H.02':'3.1.3.7','H.03':'3.1.3.8','H.04':'3.1.1.4','H.05':'3.1.3.14','H.06':'3.3.6','H.07':'3.3.2','H.08':'3.4.3','I.01':'3.11.3.1','I.07':'3.12.3','I.08':'3.11.1.1','J.01':'3.18.3.1','J.02':'3.18.3.2','J.03':'3.18.1.1','J.04':'3.18.6.2.1','J.06':'3.18.6.1','J.07':'6.4.1.1','J.08':'6.4.1.22','J.09':'6.4.1.21','J.11':'6.2.4.1','J.12':'6.1.1.7','J.13':'6.1.2.9','K.02':'5.1.5.13','K.03':'5.1.2.24','M.01':'3.8.10.1','M.02':'3.8.10.2','M.03':'3.8.20.1','M.04':'3.8.10.2'};
const baruDari=it=>{if(it.a==='D.15'){const n=it.n.toLowerCase();return C_(/telapak|pondasi/.test(n)?'2.2.1.3.1':/sloof/.test(n)?'2.2.1.3.2':/kolom/.test(n)?'2.2.1.3.3':/tangga/.test(n)?'2.2.1.3.7':/plat|dak/.test(n)?'2.2.1.3.5':'2.2.1.3.4')}return LAMA[it.a]&&C_(LAMA[it.a])};
/* analisa lama yang tetap ditawarkan karena tidak ada di SE 47/2026 */
const LUAR=['A.04','A.05','J.10','N.01','G.04','I.02','I.03'];
const durasi=q=>Math.max(8,Math.min(60,Math.round(9+q.P*q.L*q.n*.05+q.n*2)));
function proyek(nama,q,o={}){return{id:uid(),v:2,nama,lokasi:'',pemilik:'',tahun:String(new Date().getFullYear()),penyusun:'',periksa:'',setuju:'',upd:Date.now(),
  set:{buk:10,ppn:11,smkk:true,fu:1,fb:1,fa:1,bh:1,bt:1000},q:clone(q),hg:{},res:{},ah:{},real:{},
  smkk:SMKK.map((n,i)=>({n,u:['set','kali','set','ls','OB','set','ls','OJ','ls'][i],v:[1,2,10,1,0,1,1,0,1][i],h:[500000,350000,375000,2500000,5500000,850000,600000,750000,1500000][i]})),
  divs:q?rancang(q):[],...o}}
