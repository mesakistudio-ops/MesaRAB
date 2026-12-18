const D_={},XI={};
/* ========== RAB INTERIOR ==========
   Proyek interior memakai p.q = {int:1, dur, trip, air, akhir, R:[ruangan]}. Halaman lain (Rekap, RAB, Volume, AHSP, Harga) sama dengan konstruksi fisik. */
/* ---------- Harga bahan interior (contoh) ---------- */
`I01|b|Pelapis dalam lemari, melamin putih|m²|38000
I02|b|Edging PVC 22 mm|m|4500
I03|b|Engsel sendok slow motion|buah|24000
I04|b|Rel laci double track 45 cm|set|65000
I05|b|Handle / tarikan|buah|28000
I06|b|Kaki kabinet plastik, bisa disetel|buah|7500
I07|b|Sekrup kayu dan paku tembak|kg|45000
I08|b|Rel pintu geser lemari 2 daun|set|350000
I09|b|Pipa gantungan baju|m|32000
I10|b|HPL 122 × 244 cm|lembar|165000
I11|b|Granit meja dapur tebal 2 cm|m²|850000
I12|b|Solid surface 12 mm|m²|1650000
I13|b|Bak cuci piring stainless 1 lubang|unit|550000
I14|b|Kran cuci piring|buah|275000
I15|b|Lantai vinyl SPC 4 mm|m²|185000
I16|b|Lantai vinyl LVT 3 mm|m²|120000
I17|b|Lantai kayu laminated 8 mm|m²|145000
I18|b|Alas busa lantai 2 mm|m²|12000
I19|b|Panel WPC bergaris|m²|165000
I20|b|Panel PVC motif marmer 3 mm|m²|95000
I21|b|List profil dinding polyurethane|m|28000
I22|b|Busa lapis 3 cm|m²|75000
I23|b|Kain pelapis / kulit sintetis|m²|85000
I24|b|Kain gorden blackout|m²|75000
I25|b|Kain vitrase|m²|45000
I26|b|Rel gorden lengkap|m|65000
I27|b|Roller blind|m²|185000
I28|b|LED strip 12 V|m|45000
I29|b|Profil aluminium LED|m|38000
I30|b|Adaptor LED 12 V|buah|120000
I31|b|Cat duco|kg|125000
I32|b|Thinner|liter|28000
I33|b|Dempul kayu|kg|35000
I34|b|Aksesori kaca frameless (patch fitting, engsel lantai)|set|1450000
I35|b|Angkut furnitur dari bengkel|trip|450000
I36|b|Lem panel|tube|48000
I38|b|Busa tebal 10 cm|m²|210000
I37|a|Alat pertukangan kayu (gergaji meja, trimmer, kompresor)|hari|125000`.split('\n').forEach(r=>{const[i,t,n,u,p]=r.split('|');RES[i]={id:i,t,n,u,p:+p,in:1}});

/* ---------- AHSP Interior ----------
   Furnitur dihitung dari luas papan: b multipleks 18 mm, s 9 mm, y 6 mm, h HPL, d pelapis dalam (m²) ; e edging (m) ; eg engsel, rl rel, hd handle, kk kaki.
   1 lembar 122 × 244 cm = 2,977 m², sisa potong 10%. Upah tukang 0,32 OH per m² papan 18 mm. Ini koefisien awal MesaRAB, bukan dari SE DJBK. */
DV.IN={1:'Kitchen set',2:'Lemari dan rak',3:'Meja, kabinet TV, tempat tidur',4:'Panel dan pelapis dinding',5:'Lantai interior',6:'Plafon dan lampu',7:'Partisi dan sekat',8:'Gorden',9:'Umum'};
const r3=v=>Math.round(v*1000)/1000,upahI=t=>[['L01',r3(t/2),'Pekerja'],['L02',r3(t),'Tukang kayu'],['L03',r3(t/10)],['L04',r3(t/20)]];
const papan=o=>{const{b=0,s=0,y=0,h=0,d=0,e=0,eg=0,rl=0,hd=0,kk=0,x=[]}=o,t=.32*b+.16*(s+y)+.05*h,lb=m=>r3(m*1.1/2.977);
  return[...upahI(t),b&&['C0012',lb(b)],s&&['M14',lb(s)],y&&['C0295',lb(y),'Plywood 6 mm, 122 × 244 cm'],h&&['I10',lb(h)],d&&['I01',r3(d*1.1)],e&&['I02',r3(e*1.05)],['C0458',r3(.25*(h+d))],['I07',r3(.05*(b+s+y))],eg&&['I03',eg],rl&&['I04',rl],hd&&['I05',hd],kk&&['I06',kk],...x,['I37',r3(t/4)]].filter(Boolean)};
/* kode|nama pendek|nama lengkap|satuan|panjang dan tinggi awal, lalu komponennya */
const INT=[
 ['1.01','Kabinet bawah dapur','Kabinet bawah dapur, pintu ayun dan 1 ambalan, tinggi 80 cm, dalam 58 cm, multipleks HPL','m',3,0,papan({b:2.97,y:.72,h:.9,d:3.96,e:8.3,eg:4,hd:2,kk:4})],
 ['1.02','Kabinet laci dapur','Kabinet bawah dapur, 3 laci, tinggi 80 cm, dalam 58 cm, multipleks HPL','m',1,0,papan({b:3.68,y:2.07,h:.9,d:6.73,e:15.5,rl:3,hd:3,kk:4})],
 ['1.03','Kabinet atas dapur','Kabinet atas dapur, pintu ayun dan 1 ambalan, tinggi 70 cm, dalam 33 cm, multipleks HPL','m',3,0,papan({b:2.12,y:.7,h:1.1,d:2.8,e:8.2,eg:4,hd:2})],
 ['1.04','Kabinet tinggi dapur','Kabinet tinggi dapur (pantry, oven), dalam 58 cm, multipleks HPL','m²',.6,2.2,papan({b:3.51,y:1,h:1.1,d:5.5,e:9.2,eg:3.6,hd:.91,kk:1.8})],
 ['1.05','Meja dapur granit','Meja dapur granit tebal 2 cm, lebar 60 cm','m',3,0,[...upahI(.6).map(x=>x[0]==='L02'?[x[0],x[1],'Tukang batu']:x),['I11',.69],['M01',3],['M02',.006],['M79',.2]]],
 ['1.06','Meja dapur solid surface','Meja dapur solid surface 12 mm, lebar 60 cm','m',3,0,[...upahI(.8),['I12',.69],['C0012',r3(.6*1.1/2.977)],['M79',.4],['M65',1],['I37',.2]]],
 ['1.07','Bak cuci piring dan kran','Bak cuci piring stainless 1 lubang dan kran, terpasang','unit',0,0,[['L01',.3],['L02',.5,'Tukang pipa'],['L03',.05],['L04',.025],['I13',1],['I14',1],['M99',.1],['M79',.3]]],
 ['1.08','Kabinet kulkas','Kabinet kulkas, panel samping dan kabinet atas, dalam 60 cm, multipleks HPL','m²',.9,2.1,papan({b:1.6,y:.4,h:1.2,d:1.2,e:4,eg:1,hd:.5})],
 ['2.01','Lemari pakaian pintu ayun','Lemari pakaian pintu ayun, dalam 58 cm, multipleks HPL','m²',2,2.4,papan({b:3.04,y:1,h:1.2,d:4.5,e:8.2,eg:3.3,hd:.83,rl:.4,kk:1.7,x:[['I09',.35]]})],
 ['2.02','Lemari pakaian pintu geser','Lemari pakaian pintu geser, dalam 60 cm, multipleks HPL','m²',2,2.4,papan({b:3.1,y:1,h:1.2,d:4.5,e:7.4,hd:.4,rl:.4,kk:1.7,x:[['I08',.21],['I09',.35]]})],
 ['2.03','Rak buku terbuka','Rak buku terbuka, dalam 30 cm, multipleks HPL','m²',1.2,2.2,papan({b:1.48,y:1,h:4,e:4.9})],
 ['2.04','Ambalan dinding','Ambalan dinding, lebar 25 cm, multipleks HPL','m',1.2,0,papan({b:.6,h:.7,e:2.2})],
 ['2.05','Kabinet rendah / rak sepatu','Kabinet rendah atau rak sepatu, tinggi 100 cm, dalam 35 cm, multipleks HPL','m',1.2,0,papan({b:3.08,y:.9,h:1.35,d:4,e:10,eg:4,hd:2,kk:4})],
 ['2.06','Kabinet bawah tangga','Kabinet bawah tangga, dalam 60 cm, multipleks HPL','m²',2,1.1,papan({b:3,y:1,h:1.2,d:4.2,e:8,eg:3,hd:1,rl:.3,kk:1.5})],
 ['2.07','Rak etalase kaca','Rak etalase pintu kaca, tinggi 220 cm, dalam 30 cm, multipleks HPL','m',1.2,0,papan({b:2.6,y:2.2,h:5,d:1.5,e:10,eg:8,hd:2,x:[['C0554',1.9]]})],
 ['3.01','Kabinet TV','Kabinet TV gantung, tinggi 35 cm, dalam 40 cm, multipleks HPL','m',2,0,papan({b:1.43,y:.35,h:1.05,d:1.5,e:6,eg:2,hd:1})],
 ['3.02','Meja kerja','Meja kerja dengan 1 laci, lebar 60 cm, tinggi 75 cm, multipleks HPL','m',1.4,0,papan({b:1.65,y:.3,h:2.6,d:.8,e:5,rl:.7,hd:.7})],
 ['3.03','Meja rias','Meja rias gantung dengan 1 laci, lebar 45 cm, multipleks HPL','m',1,0,papan({b:1.2,y:.4,h:1.6,d:.8,e:4.5,rl:1,hd:1})],
 ['3.04','Tempat tidur 160 × 200 cm','Tempat tidur 160 × 200 cm tanpa kasur, multipleks HPL','unit',0,0,papan({b:6.9,h:3,e:14})],
 ['3.05','Dudukan sofa berlaci','Dudukan sofa (base seating) berlaci, tinggi 40 cm, dalam 70 cm, multipleks HPL','m',2,0,papan({b:2.4,y:.8,h:1.6,d:2,e:6,rl:1,hd:1,kk:4})],
 ['3.06','Busa dan kain dudukan','Busa tebal 10 cm berlapis kain untuk dudukan atau sandaran','m²',2,.7,[...upahI(.4).map(x=>x[0]==='L02'?[x[0],x[1],'Tukang jok']:x),['I38',1.05],['I23',1.6],['C0458',.2]]],
 ['4.01','Panel dinding / backdrop TV','Panel dinding atau backdrop TV, multipleks 9 mm HPL dengan rangka','m²',2.4,2.6,papan({b:.35,s:1,h:1.1,e:1.5})],
 ['4.02','Panel WPC bergaris','Panel dinding WPC bergaris dengan rangka hollow','m²',2,2.6,[...upahI(.2),['I19',1.08],['M42',1.8],['I07',.05],['I36',.3]]],
 ['4.03','Panel PVC motif marmer','Panel dinding PVC motif marmer 3 mm, ditempel','m²',2,2.6,[...upahI(.15),['I20',1.1],['I36',.5]]],
 ['4.04','Wainscoting list profil','Wainscoting dinding dari list profil, belum termasuk cat','m²',2,1,[...upahI(.3),['I21',3.5],['I36',.4],['I07',.03]]],
 ['4.05','Sandaran tempat tidur berlapis','Sandaran tempat tidur atau panel dinding berlapis busa dan kain','m²',1.8,1.2,[...upahI(.4),['M14',r3(1.1/2.977)],['I22',1.05],['I23',1.3],['C0458',.3],['I07',.08],['I37',.08]]],
 ['4.06','Cat duco','Cat duco pada bidang kayu atau panel','m²',1,1,[['L01',.1],['L02',.25,'Tukang cat'],['L03',.025],['L04',.013],['I33',.2],['I31',.25],['I32',.35],['M65',1],['I37',.08]]],
 ['4.07','Pembungkus kolom','Pembungkus kolom keliling 1,2 m, multipleks 9 mm HPL, dihitung per m tinggi','m',3,0,papan({b:.25,s:1.2,h:1.3,e:4.2})],
 ['5.01','Lantai vinyl SPC','Lantai vinyl SPC 4 mm dengan alas busa','m²',0,0,[['L01',.06],['L02',.12],['L03',.012],['L04',.006],['I15',1.05],['I18',1.05]]],
 ['5.02','Lantai vinyl LVT','Lantai vinyl LVT 3 mm, dilem','m²',0,0,[['L01',.08],['L02',.15],['L03',.015],['L04',.008],['I16',1.05],['C0458',.25]]],
 ['5.03','Lantai laminated','Lantai kayu laminated 8 mm dengan alas busa','m²',0,0,[['L01',.07],['L02',.14,'Tukang kayu'],['L03',.014],['L04',.007],['I17',1.05],['I18',1.05]]],
 ['6.01','Plafon bertingkat','Plafon bertingkat (drop / up ceiling) gypsum, lebar 60 cm, beda tinggi 15 cm','m',10,0,[...upahI(.3).map(x=>x[0]==='L02'?['L02',x[1]]:x),['M42',3.2],['M40',.31],['M41',.1],['M44',.25]]],
 ['6.02','Lampu LED strip','Lampu LED strip tersembunyi dengan profil aluminium','m',6,0,[['L01',.04],['L02',.08,'Tukang listrik'],['L03',.008],['L04',.004],['I28',1.05],['I29',1.05],['I30',.2],['E01',.5]]],
 ['7.01','Partisi kaca tempered','Partisi kaca tempered 10 mm tanpa rangka','m²',2,2.4,[['L01',.5],['L02',.5,'Tukang kaca'],['L03',.05],['L04',.025],['C0299',1.05],['I34',.15],['M79',.4]]],
 ['7.02','Partisi HPL dua muka','Partisi rangka hollow, multipleks 9 mm HPL dua muka','m²',2,2.6,papan({s:2.1,h:2.1,e:1.5,x:[['M42',3.2]]})],
 ['7.03','Sekat kisi-kisi','Sekat kisi-kisi multipleks HPL','m²',1.2,2.6,papan({b:.9,h:1.9,e:12})],
 ['8.01','Gorden blackout','Gorden kain blackout lipit 2 kali, dengan rel','m²',1.8,2.2,[['L01',.05],['L02',.15,'Tukang jahit'],['L03',.015],['L04',.005],['I24',2.2],['I26',.45]]],
 ['8.02','Vitrase','Vitrase lipit 2 kali, dengan rel','m²',1.8,2.2,[['L01',.05],['L02',.12,'Tukang jahit'],['L03',.012],['L04',.005],['I25',2.2],['I26',.45]]],
 ['8.03','Roller blind','Roller blind, terpasang','m²',1.8,1.6,[['L01',.03],['L02',.06],['L03',.006],['L04',.003],['I27',1.05]]],
 ['9.01','Mobilisasi dan demobilisasi','Mobilisasi dan demobilisasi, termasuk angkut furnitur dari bengkel ke ruangan','trip',0,0,[['L01',2],['L04',.1],['I35',1]]]];
const PDK={};for(const[kode,s,n,u,p,t,k]of INT){const id='IN.'+kode;AH[id]={id,bid:'IN',kode,n,u,k,s:'I'};PDK[id]={n:s,p,t}}
SRC.I='AHSP Interior MesaRAB, koefisien awal dari luas bahan, bukan dari SE DJBK. Periksa dan sesuaikan dengan bengkel Anda';

/* ---------- Pilihan pekerjaan tiap ruangan ---------- */
const CKo=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[/^IN/.test(k)?k:'CK.'+k,v]));
const OPI={
  lt:CKo({'IN.5.01':'Vinyl SPC 4 mm','IN.5.02':'Vinyl LVT 3 mm','IN.5.03':'Laminated 8 mm','3.9.9.5':'Engineering wood','3.9.9.4':'Parquet kayu solid','3.9.8.6':'Keramik 40×40','3.9.8.10':'Keramik KM antislip','3.9.4.3':'Homogeneous tile 60×60','3.9.5.3':'Granit 60×60','3.9.9.2':'Karpet'}),
  pn:CKo({'3.9.9.8':'Vinyl','3.9.9.6':'Kayu 10 cm','3.9.8.19':'Keramik','3.9.4.6':'Homogeneous tile','3.9.5.6':'Granit'}),
  dd:CKo({'3.8.10.1':'Cat tembok baru','3.8.11.1':'Cat ulang tembok lama','3.10.5.1':'Wallpaper'}),
  kd:CKo({'3.10.1.4':'Keramik 20×20','3.10.2.3':'Homogeneous tile 60×60'}),
  pl:CKo({'3.5.2.1':'Gypsum 9 mm','3.5.2.2.1':'GRC 4 mm','3.5.1.3':'Akustik 60×120'}),
  ls:CKo({'3.5.2.6':'Gypsum','3.5.2.5':'Kayu profil'}),
  cp:CKo({'3.8.20.1':'Cat plafon'}),
  lp:CKo({'5.3.1.47':'Downlight LED 9 W','5.3.1.48':'Downlight LED 17 W','5.3.1.72':'Downlight slim 10 W','5.3.1.23':'Fitting dan LED 9 W'}),
  pd:CKo({'3.11.1.17':'Engineering wood','3.11.1.12':'Plywood rangkap','3.11.1.11':'Panel kayu','3.11.1.5':'Kaca rangka aluminium'}),
  bl:CKo({'1.6.15':'Vinyl','1.6.14':'Parket'}),
  bp:CKo({'1.6.13':'Dengan rangka','1.6.43':'Tanpa rangka'})};
/* kelompok RAB interior, susunannya: persiapan ; arsitektur (dinding, lantai, pintu, plafon, home decor) ; interior per ruangan ; listrik ; plambing ; akhir */
const KI={siap:['Pekerjaan persiapan','',0,.12],ddg:['Pekerjaan dinding dan finishing','A',.1,.6],lt:['Pekerjaan lantai dan finishing','A',.5,.3],pt:['Pekerjaan kusen, pintu, dan jendela','A',.45,.25],plf:['Pekerjaan finishing plafon','A',.15,.4],dek:['Pekerjaan home decor','A',.85,.15],int:['','I',.35,.55],lst:['Pemasangan instalasi listrik, stop kontak, dan lampu','M',.1,.75],ab:['Pemasangan jaringan air bersih','P',.15,.6],ak:['Pemasangan jaringan air kotor dan air bekas','P',.15,.6],akhir:['Pekerjaan akhir','',.95,.05]},
  UKI=['siap','ddg','lt','pt','plf','dek','int','lst','ab','ak','akhir'],
  GI={A:'Pekerjaan arsitektur',I:'Pekerjaan interior',M:'Pekerjaan mekanikal dan elektrikal',P:'Pekerjaan plambing dan sanitasi'},
  KF={int:'Interior ruangan ini',ddg:'Dinding dan partisi',lt:'Lantai',pt:'Pintu dan jendela',plf:'Plafon',dek:'Home decor',lst:'Listrik dan lampu',ab:'Air bersih',ak:'Air kotor'};
/* kelompok bawaan furnitur menurut AHSP-nya */
const kelF=f=>{const a=f.a&&(AH[f.a]||AHP[f.a]);if(KF[f.g])return f.g;if(a?.bid==='IN'){const k=a.kode;return k==='1.07'?'ab':k==='4.05'||k==='4.07'?'int':k==='6.02'?'lst':({4:'ddg',5:'lt',6:'plf',7:'ddg',8:'dek'})[k[0]]||'int'}if(a?.bid==='CK'){const k=a.kode;return/^3\.11\./.test(k)?'pt':/^3\.(6|7|10|8\.10|8\.11)\b/.test(k)?'ddg':/^3\.9\./.test(k)?'lt':/^3\.(5|8\.20)\b/.test(k)?'plf':/^5\./.test(k)?'lst':/^(3\.18|6\.[12])/.test(k)?'ab':'int'}return'int'};
/* pekerjaan -> [nama di RAB, kelompok] */
const PKI={bl:['Bongkar lantai lama','siap'],bp:['Bongkar plafon lama','siap'],lt:['Lantai','lt'],pn:['Plint lantai','lt'],kd:['Keramik dinding','ddg'],dd:['Dinding','ddg'],pd:['Daun pintu','pt'],ks:['Kusen pintu','pt'],en:['Engsel pintu','pt'],ku:['Kunci pintu','pt'],rp:['Rangka plafon','plf'],pl:['Plafon','plf'],ls:['List plafon','plf'],cp:['Cat plafon','plf'],il:['Instalasi titik lampu','lst'],lp:['Lampu','lst'],sl:['Saklar','lst'],ik:['Instalasi stop kontak','lst'],st:['Stop kontak','lst'],ab:['Pipa air bersih 3/4 inci','ab'],ak:['Pipa air bekas 2 inci','ak']};
const W0={bl:'',bp:'',lt:'IN.5.01',pn:'CK.3.9.9.8',kd:'',dd:'CK.3.8.10.1',rp:'CK.3.5.3.1',pl:'CK.3.5.2.1',ls:'CK.3.5.2.6',cp:'CK.3.8.20.1',il:'CK.5.3.1.1',lp:'CK.5.3.1.47',sl:'CK.5.1.5.1',ik:'CK.5.1.5.13',st:'CK.5.1.5.9',pd:'',ks:'CK.3.11.3.1',en:'CK.3.11.4.5',ku:'CK.3.11.4.2',ab:'CK.6.4.1.2',ak:'CK.6.4.1.19'};
const PREI={hemat:{nm:'Hemat',lt:'CK.3.9.8.6',pn:'CK.3.9.8.19',dd:'CK.3.8.10.1',pl:'CK.3.5.2.1',lp:'CK.5.3.1.23'},standar:{nm:'Standar',lt:'IN.5.01',pn:'CK.3.9.9.8',dd:'CK.3.8.10.1',pl:'CK.3.5.2.1',lp:'CK.5.3.1.47'},premium:{nm:'Premium',lt:'CK.3.9.9.5',pn:'CK.3.9.9.6',dd:'CK.3.10.5.1',pl:'CK.3.5.2.1',lp:'CK.5.3.1.48'}};
/* jenis ruangan: nama, panjang, lebar, tinggi, lampu, saklar, stop kontak, pekerjaan khusus, furnitur awal */
const JR={tamu:['Ruang tamu',4,3,3,4,1,3,{},[['3.01',2.4],['4.01',2.4,2.6],['8.01',1.8,2.2]]],keluarga:['Ruang keluarga',4,4,3,6,1,4,{},[['3.01',2.4],['4.01',2.4,2.6],['8.01',1.8,2.2]]],
  tidur:['Kamar tidur',3.5,3,3,4,1,3,{},[['2.01',1.8,2.4],['3.04'],['4.05',1.8,1.2],['8.01',1.6,2.2]]],dapur:['Dapur',3,2.5,3,4,1,4,{lt:'CK.3.9.4.3',pn:'CK.3.9.4.6'},[['1.01',3],['1.05',3],['1.07'],['1.03',3]]],
  makan:['Ruang makan',3,3,3,4,1,2,{},[['2.05',1.5]]],kerja:['Ruang kerja',3,3,3,4,1,4,{},[['3.02',1.6],['2.03',1.2,2.2],['8.03',1.5,1.5]]],tangga:['Bawah tangga / gudang',2,1.5,2.5,1,1,1,{},[['2.06',2,1.1]]],
  mandi:['Kamar mandi',2,1.5,2.7,1,1,0,{lt:'CK.3.9.8.10',pn:'',kd:'CK.3.10.1.4'},[['3.03',.8]]],toko:['Toko atau kafe',6,4,3.2,10,2,6,{},[['2.03',3,2.2],['4.02',3,2.6]]],lain:['Ruangan',3,3,3,2,1,2,{},[]]};
const furB=(a,o={})=>{const d=PDK[a]||{},A=AH[a]||AHP[a];return{id:uid(),a,n:d.n||A?.n||'Furnitur',p:d.p||(A&&/^m[²2]?$/.test(A.u)?1:0),t:d.t||(A&&/^m[²2]$/.test(A.u)?1:0),j:1,...o}};
const ruangB=(j,o={})=>{const[n,P,L,T,tl,sk,ss,w,f]=JR[j];return{id:uid(),j,n,P,L,T,pt:1,pl:j==='mandi'?.7:.8,jd:j==='mandi'?0:1,jl:1.2,jt:1.4,tk:j==='mandi'?1.8:1.5,ab:j==='dapur'||j==='mandi'?4:0,ak:j==='dapur'||j==='mandi'?4:0,tl,sk,ss,w:{...W0,...w},f:f.map(([k,p,t])=>furB('IN.'+k,{...(p?{p}:{}),...(t?{t}:{})})),...o}};
const batas=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.max(a,Math.min(b,v)):d};
const luasI=q=>r2(q.R.reduce((s,r)=>s+r.P*r.L,0));
const durasiI=q=>Math.max(2,Math.min(40,Math.round(2+luasI(q)*.07+q.R.reduce((s,r)=>s+r.f.length,0)*.3)));
function sehatI(q){const R=(Array.isArray(q.R)?q.R:[]).map(r=>{const j=JR[r.j]?r.j:'lain',w={...W0,...(r.w||{})},b=Math.round;for(const k in w)if(!(k in W0)||typeof w[k]!=='string')delete w[k];
    return{id:r.id||uid(),j,n:String(r.n??JR[j][0]),P:batas(r.P,.5,60,3),L:batas(r.L,.5,60,3),T:batas(r.T,1.8,12,3),pt:b(batas(r.pt,0,20,1)),pl:batas(r.pl,.5,6,.8),jd:b(batas(r.jd,0,30,0)),jl:batas(r.jl,.3,12,1.2),jt:batas(r.jt,.3,6,1.4),tk:batas(r.tk,.1,12,1.5),tl:b(batas(r.tl,0,200,0)),sk:b(batas(r.sk,0,50,0)),ss:b(batas(r.ss,0,200,0)),ab:batas(r.ab,0,500,0),ak:batas(r.ak,0,500,0),w,
      f:(Array.isArray(r.f)?r.f:[]).map(f=>({id:f.id||uid(),a:typeof f.a==='string'&&f.a?f.a:null,n:String(f.n??''),p:batas(f.p,0,200,0),t:batas(f.t,0,12,0),j:batas(f.j,0,9999,1),...(KF[f.g]?{g:f.g}:{}),...(f.a?{}:{u:String(f.u||'unit'),h:Math.max(0,+f.h||0),...(f.ax?{ax:String(f.ax)}:{})})}))}});
  const o={int:1,R,trip:Math.round(batas(q.trip,0,50,1)),air:q.air?1:0,akhir:q.akhir===0?0:1,dur:0};o.dur=Math.round(batas(q.dur,1,104,0))||durasiI(o);return o}
const contohQ=()=>sehatI({int:1,R:[ruangB('tamu'),ruangB('tidur',{n:'Kamar tidur utama'}),ruangB('dapur')],trip:1,dur:8});

/* ---------- Ruangan menjadi uraian RAB ---------- */
const satuF=u=>/^m[²2]$/.test(u)?2:/^m'?$/.test(u)?1:0;
function rancangI(q){const z=v=>v===undefined||v===''?'':typeof v==='number'?nx(v,3):v,R=(k,o={},m)=>({k,p:z(o.p),x:z(o.x),l:z(o.l),t:z(o.t),b:'',n:z(o.n??1),f:'',...(o.ru?{ru:o.ru}:{}),...(m?{m:1}:{})}),D={},total=q.R.reduce((s,r)=>s+r.P*r.L,0),nmR=r=>r.n||JR[r.j][0];
  const taruh=(k,it,n)=>{const d=D[k]??={id:'i.'+k,n:n||KI[k][0],items:[]};d.items.push(it);return it},ada={};
  /* pekerjaan yang sama di beberapa ruangan menjadi satu uraian, volumenya dirinci per ruangan */
  const nm=(k,a)=>{const s=OPI[k]?.[a];return k==='dd'?(s==='Wallpaper'?'Wallpaper dinding':s||'Pelapis dinding'):k==='cp'?'Cat plafon':k==='kd'?'Dinding '+(s||'keramik').toLowerCase():k==='lp'&&s?s:k==='bl'||k==='bp'?PKI[k][0]+(s?` (${s.toLowerCase()})`:''):PKI[k][0]+(s?' '+s[0].toLowerCase()+s.slice(1):'')};
  if(q.trip&&total)taruh('siap',{id:'siap.mob',n:'Mobilisasi dan demobilisasi',a:'IN.9.01',pr:'u',vol:[R('Angkut material dan furnitur',{n:q.trip})]});if(q.air)taruh('siap',{id:'siap.air',n:'Air kerja dan listrik kerja',a:'A.04',pr:'u',vol:[R('Selama pelaksanaan',{n:Math.max(1,Math.round(q.dur/4.3))})]});
  const F={};
  q.R.forEach(r=>{const{P,L,T}=r,w=r.w,ru=r.id,N=nmR(r);
    const A=(k,...vol)=>{vol=vol.filter(Boolean);if(!w[k]||!vol.length)return;const id=k+'.'+w[k],it=ada[id]??=taruh(PKI[k][1],{id,n:nm(k,w[k]),a:w[k],pr:k,vol:[]});it.vol.push(...vol)},V=(t,o,m)=>R(N+(t?', '+t:''),{...o,ru},m),
      /* baris terhubung ke pekerjaan k di ruangan yang sama */
      H=(t,k,o={},m)=>({k:N+(t?', '+t:''),iv:k+'.'+w[k],g:o.g||'',f:z(o.f),ru,...(m?{m:1}:{})}),luas=()=>V('',{p:P,l:L}),kel=(o={})=>V('keliling',{n:2,p:P,x:L,...o});
    A('bl',luas());A('bp',luas());A('lt',luas());const pd=w.pd&&r.pt;A('pn',kel(),r.pt&&(w.pd?H('pintu','pd',{g:'n',f:r.pl},1):V('pintu',{n:r.pt,p:r.pl},1)));
    const tk=w.kd?Math.min(r.tk,T):0,penuh=tk>=T-.01,tp=Math.min(2.1,T),td=Math.min(tk,tp),jen=r.jd?{n:r.jd,l:r.jl,t:Math.min(r.jt,T)}:0;
    if(!penuh)A('dd',kel({t:T}),r.pt&&V('pintu',{n:r.pt,l:r.pl,t:tp},1),jen&&V('jendela',jen,1),tk&&H('bidang keramik','kd',{},1));
    A('kd',kel({t:tk}),r.pt&&V('pintu',{n:r.pt,l:r.pl,t:td},1),penuh&&jen&&V('jendela',jen,1));
    if(pd){A('pd',V('daun pintu',{n:r.pt,l:r.pl,t:tp}));A('ks',H('2 tiang dan ambang tiap pintu','pd',{g:'n',f:`2*${nx(tp)}+${nx(r.pl)}`}));A('en',H('3 buah tiap pintu','pd',{g:'n',f:3}));A('ku',H('tiap pintu','pd',{g:'n'}))}
    if(w.pl)A('rp',luas());A('pl',w.rp?H('','rp'):luas());A('ls',kel());A('cp',w.pl?H('','pl'):luas());
    const u=(k,n)=>n&&A(k,V('',{n}));u('il',r.tl);if(r.tl)A('lp',w.il?H('tiap titik','il'):V('',{n:r.tl}));u('sl',r.sk);u('ik',r.ss);if(r.ss)A('st',w.ik?H('tiap titik','ik'):V('',{n:r.ss}));if(r.ab)A('ab',V('',{p:r.ab}));if(r.ak)A('ak',V('',{p:r.ak}));
    r.f.forEach(f=>{const a=f.a&&(AH[f.a]||AHP[f.a]),s=satuF(f.a?a?.u:f.u),g=kelF(f),it={id:r.id+'.f.'+f.id,n:(f.n||PDK[f.a]?.n||'Furnitur')+(g==='int'?'':', '+N),a:f.a,pr:'f',...(f.a?{}:{u:f.u,h:f.h}),vol:[R(s===2?'Panjang × tinggi':s===1?'Panjang':'Jumlah',{n:f.j,...(s?{p:f.p}:{}),...(s===2?{t:f.t}:{}),ru})]};
      if(g==='int')(F[r.id]??=[]).push(it);else taruh(g,it)})});
  if(q.akhir&&total)taruh('akhir',{id:'akhir.b',n:'Pembersihan akhir dan serah terima',a:'N.01',pr:'z',vol:q.R.map(r=>R(nmR(r),{p:r.P,l:r.L}))});
  const H=[],n=q.R.filter(r=>F[r.id]).length;let i=0;const jw=(d,a,b)=>{d.s=Math.min(q.dur,1+Math.floor(a*q.dur));d.w=Math.max(1,Math.min(q.dur-d.s+1,Math.round(b*q.dur)));H.push(d)};
  for(const k of UKI)if(k==='int')q.R.forEach(r=>{if(F[r.id])jw({id:'r.'+r.id,n:'Pekerjaan interior '+nmR(r),items:F[r.id]},KI.int[2]+.15*i++/n,.4)});else if(D[k])jw(D[k],KI[k][2],KI[k][3]);
  H.besi=[];return H}
/* biaya satu ruangan: bagian tiap uraian menurut volume ruangan itu */
function biayaR(divs,c){const dulu=CTX;pakai({divs,besi:[],ah:AHP});const B={};let sisa=0;divs.forEach((d,i)=>d.items.forEach((it,j)=>{const z=c.divs[i].items[j],v={};let t=0;it.vol.forEach(r=>{const x=rowVal(r).v;t+=x;if(r.ru)v[r.ru]=(v[r.ru]||0)+x});let jm=0;for(const k in v){const s=t?z.j*v[k]/t:0;B[k]=(B[k]||0)+s;jm+=s}sisa+=z.j-jm}));if(dulu)pakai(dulu);return{B,sisa}}
/* susun ulang RAB dari ruangan ; jadwal yang sudah diatur tetap selama durasinya sama */
function susunI(p,dur){const lama={};if(dur===p.q.dur)p.divs.forEach(d=>lama[d.id]=d);const D=rancangI(p.q);D.forEach(d=>{const l=lama[d.id];if(l&&D.length===p.divs.length){d.s=l.s;d.w=l.w}});p.divs=D;p.besi=[]}

/* ---------- Susunan rincian PDF: 1 persiapan ; 2 arsitektur ; 3 interior per ruangan ; 4 mekanikal dan elektrikal ; 5 plambing ; 6 akhir ---------- */
const jenisD=(it,a)=>{const k=a?.bid==='IN'?a.kode:'';return/^7\./.test(k)||/partisi|sekat/i.test(it.n+' '+(a?.n||''))?1:/^4\./.test(k)||/backdrop|panel|wainscot/i.test(it.n)?0:2},ND=['Pekerjaan dinding backdrop dan panel','Pekerjaan partisi','Pekerjaan pengecatan dan pelapis dinding'];
function susunRABI(p,c){const T=[],W={};p.divs.forEach((d,i)=>{const A=d.items.map((it,j)=>({it,z:c.divs[i].items[j]}));if(!A.length)return;const k=/^r\./.test(d.id)?'int':/^i\./.test(d.id)?d.id.slice(2):'',g=KI[k]?.[1];
    if(!g){T.push({t:d.n,A,k});return}let isi=A;if(k==='ddg'){const X=[[],[],[]];A.forEach(x=>X[jenisD(x.it,x.z.a)].push(x));isi=X.flatMap((x,n)=>x.length?[{t:ND[n],A:x}]:[])}
    if(!W[g])T.push(W[g]={t:GI[g],A:[],k});W[g].A.push({t:g==='I'?d.n.replace(/^Pekerjaan interior /,'Pekerjaan '):d.n,A:isi,sub:1})});
  const jml=n=>n.j=n.it?n.z.j:n.A.reduce((s,x)=>s+jml(x),0),no=(n,a)=>n.A.forEach((x,i)=>{x.no=a+(i+1);if(x.A)no(x,x.no+'.')});T.forEach((x,i)=>{jml(x);x.no=String(i+1);no(x,x.no+'.')});return T}

/* ---------- Model 3D ruangan ---------- */
const WI={lantai:{'IN.5.01':'#b48a60','IN.5.02':'#a98b6d','IN.5.03':'#c19a6b','CK.3.9.9.5':'#9c6b42','CK.3.9.9.4':'#8a5a36','CK.3.9.8.6':'#e3e8ea','CK.3.9.8.10':'#c9d3d8','CK.3.9.4.3':'#d8cdb9','CK.3.9.5.3':'#8f9498','CK.3.9.9.2':'#7d8796'},dinding:{'CK.3.10.5.1':'#dcd2c0','CK.3.8.10.1':'#f4f1ea','CK.3.8.11.1':'#f0ece2'}};
Object.assign(WA,{kab:'#b98a5a',kab2:'#efe9dd',batu2:'#4c5459',kasur:'#f6f4ef',kain:'#8d8aa0',gorden:'#c7b595',vitrase:'#eef1f2',panel:'#8a6543',panelm:'#dfe3e4',kaca2:'#a9d3e2',semen:'#b9c0c3',keramik:'#e6eef1',rol:'#d9dde0',logam:'#9aa6ac',lampu:'#fff0c2'});
/* kode -> [lapis, tebal ke depan, y bawah, y atas (0: ikut tinggi isian), warna, jarak garis pintu] */
const BFI={'1.01':['lt',.6,.08,.8,'kab',.5],'1.02':['lt',.6,.08,.8,'kab',-3],'1.03':['at',.35,1.45,2.15,'kab2',.5],'1.04':['lt',.6,0,0,'kab',.6],'1.05':['mj',.62,.8,.84,'batu2'],'1.06':['mj',.62,.8,.84,'panelm'],'1.07':['bk',.45,.84,.86,'logam'],'2.01':['lt',.6,0,0,'kab',.5],'2.02':['lt',.62,0,0,'kab',1],'2.03':['lt',.3,0,0,'kab',-6],'2.04':['at',.25,1.5,1.55,'kab'],'2.05':['lt',.35,.08,1,'kab',.5],'1.08':['lt',.6,0,0,'kab',.9],'2.06':['lt',.6,0,0,'kab',.5],'2.07':['lt',.3,0,2.2,'kaca2',.4],'3.05':['lt',.7,0,.42,'kab2',.7],
  '3.01':['lt',.4,.25,.6,'kab2',.8],'3.02':['lt',.6,0,.75,'kab',0],'3.03':['lt',.45,.6,.8,'kab2',.8],'3.04':['lt',2.05,0,.35,'kab'],'4.01':['pn',.06,0,0,'panel',.6],'4.02':['pn',.04,0,0,'panel',.12],'4.03':['pn',.02,0,0,'panelm',1.2],'4.04':['pn',.03,0,0,'keramik',.5],'4.05':['pn',.1,.3,0,'kain',.45],'4.06':['pn',.01,0,0,'panelm'],'7.01':['ps',.03,0,0,'kaca2',1],'7.02':['ps',.1,0,0,'panel',.6],'7.03':['ps',.06,0,0,'kab',.12],'8.01':['gd',.12,0,0,'gorden',.14],'8.02':['gd',.06,0,0,'vitrase',.14],'8.03':['gd',.04,0,0,'rol']};
const IKU={'4.05':['3.04'],'4.01':['3.01'],'4.02':['3.01','3.04'],'1.05':['1.01','1.02'],'1.06':['1.01','1.02'],'1.03':['1.01','1.02'],'1.07':['1.01','1.02'],'2.04':['3.02','3.01']};
function bentukI(q){const{P,L,h:T,r}=q,g=bagian(),S=[0,1,2,3].map(bagian),t=.1,pj=[P,L,L,P],jarak=.03;
  g.kotak('semen',-t,-.14,-t,P+t,-.02,L+t);g.kotak('lantai',0,-.02,0,P,0,L,0);
  /* pola lantai: papan atau ubin */
  const kayu=/^(IN\.5|CK\.3\.9\.9\.[45])/.test(r.w.lt),ub=kayu?.18:r.w.lt==='CK.3.9.8.6'?.4:r.w.lt==='CK.3.9.8.10'?.25:.6;if(r.w.lt&&r.w.lt!=='CK.3.9.9.2'&&P*L/ub<400){for(let z=ub;z<L-.02;z+=ub)g.alur([0,.004,z],[P,.004,z]);if(kayu)for(let z=0,i=0;z<L-.02;z+=ub,i++)for(let x=(i%3)*.4+.4;x<P;x+=1.2)g.alur([x,.004,z],[x,.004,Math.min(L,z+ub)]);else for(let x=ub;x<P-.02;x+=ub)g.alur([x,.004,0],[x,.004,L])}
  const jen=[],jl=Math.min(r.jl,P-.3),n=Math.min(r.jd,Math.floor(P/(jl+.2))||0);for(let i=0;i<n;i++){const m=P*(i+.5)/n;jen.push({a:m-jl/2,b:m+jl/2,s:Math.max(.1,Math.min(.9,T-r.jt-.2)),e:Math.min(T-.12,Math.max(.1,Math.min(.9,T-r.jt-.2))+r.jt),j:'jendela'})}
  const pin=[];for(let i=0;i<Math.min(r.pt,Math.floor(L/(r.pl+.3)));i++)pin.push({a:L-.15-(i+1)*r.pl-i*.3,b:L-.15-i*(r.pl+.3),s:0,e:Math.min(2.1,T-.1),j:'pintu'});
  tembok(S[0],'x',-t/2,-t,P+t,0,T,[],t,'dindingI');tembok(S[1],'z',-t/2,0,L,0,T,[],t,'dindingI');tembok(S[2],'z',P+t/2,0,L,0,T,pin,t,'dindingI');tembok(S[3],'x',L+t/2,-t,P+t,0,T,jen,t,'dindingI');
  const tk=r.w.kd?Math.min(r.tk,T):0;if(tk){S[0].kotak('keramik',0,0,0,P,tk,.012,0);S[1].kotak('keramik',0,0,0,.012,tk,L,0);for(const[s,a,f]of[[S[0],P,(u,y)=>[u,y,.014]],[S[1],L,(u,y)=>[.014,y,u]]]){for(let y=.25;y<=tk+.001;y+=.25)s.alur(f(0,y),f(a,y));for(let u=.25;u<a;u+=.25)s.alur(f(u,0),f(u,tk))}}
  /* titik di dinding w: a sepanjang dinding, d ke dalam ruangan */
  const ti=(w,a,d,y)=>w===0?[a,y,d]:w===1?[d,y,a]:w===2?[P-d,y,a]:[a,y,L-d],ko=(b,m,w,a0,a1,d0,d1,y0,y1)=>{const A=ti(w,a0,d0,y0),B=ti(w,a1,d1,y1);b.kotak(m,Math.min(A[0],B[0]),y0,Math.min(A[2],B[2]),Math.max(A[0],B[0]),y1,Math.max(A[2],B[2]))};
  const kur={},ada={};
  const cari=(lp,len,dalam)=>{const k=kur[lp]??=[0,0,0,0],mulai=w=>lp==='lt'&&w===1&&k[0]?Math.max(k[1],(kur.d0||0)+.02):k[w],ujung=w=>w===2?L-(pin.length?pin.length*(r.pl+.3)+.1:0):pj[w];let w=[0,1,2].find(w=>mulai(w)+len<=ujung(w)+.02);
    if(w===undefined){w=[0,1,2].map(w=>[ujung(w)-mulai(w),w]).sort((a,b)=>b[0]-a[0])[0];if(w[0]<.35)return null;len=w[0];w=w[1]}const a=mulai(w);k[w]=a+len+(lp==='lt'?.05:0);if(lp==='lt'&&w===0)kur.d0=Math.max(kur.d0||0,dalam);return{w,a,b:a+len}};
  for(const f of r.f){const kode=f.a?.startsWith('IN.')?f.a.slice(3):'',B=BFI[kode]||(kode||satuF(AH[f.a]?.u||f.u)===2?0:['lt',.5,0,.75,'kab2']);if(!B||!f.j)continue;const[lp,dl,y0,yy,m,grs]=B,y1=Math.min(T-.02,yy||Math.max(y0+.3,(f.t||2.2)+(lp==='gd'?0:y0)));
    for(let i=0;i<Math.min(8,Math.ceil(f.j));i++){const len=kode==='3.04'?1.7:kode==='1.07'?.6:f.p||1;let o=null;const ref=(IKU[kode]||[]).map(k=>ada[k]?.[i]??ada[k]?.[0]).find(Boolean);
      if(lp==='gd'){const s=jen[i%Math.max(1,jen.length)],c=s?(s.a+s.b)/2:P/2,l=Math.min(len,P-.1);o={w:3,a:Math.max(.05,Math.min(P-l-.05,c-l/2))};o.b=o.a+l;const atas=Math.min(T-.05,Math.max(s?s.e+.15:2.2,Math.min(T-.05,f.t||2.2))),bw=Math.max(.03,atas-(f.t||2.2));ko(S[3],m,3,o.a,o.b,.03,.03+dl,bw,atas);if(grs)for(let u=o.a+grs;u<o.b;u+=grs)S[3].garis(ti(3,u,.04+dl,bw),ti(3,u,.04+dl,atas));continue}
      if(lp==='ps'){const l=Math.min(len,P),z=L*.62;g.kotak(m,0,0,z,l,y1,z+dl);for(let u=grs;u<l;u+=grs)for(const d of[-.005,dl+.005])g.garis([u,0,z+d],[u,y1,z+d]);continue}
      if(ref){const c=(ref.a+ref.b)/2,w=ref.w,l=Math.min(len,pj[w]),a=lp==='mj'||lp==='at'?ref.a:c-l/2;o={w,a:Math.max(0,Math.min(pj[w]-l,a))};o.b=o.a+l}else o=cari(lp,len,dl);if(!o)continue;(ada[kode]??=[]).push(o);
      const G=S[o.w],{w,a,b}=o,d0=lp==='pn'?.005:lp==='bk'?.08:0,F=(u0,v0,u1,v1)=>G.garis(ti(w,u0,d0+dl+.006,v0),ti(w,u1,d0+dl+.006,v1));
      if(kode==='3.04'){ko(g,'kab',w,a,b,0,dl,0,.32);ko(g,'kasur',w,a+.04,b-.04,.03,dl-.03,.32,.55);for(const s of[.12,.9])ko(g,'kain',w,a+s,a+s+.6,.08,.45,.55,.66);continue}
      if(kode==='3.02'){ko(g,m,w,a,b,0,dl,.71,.75);ko(g,m,w,a,a+.04,0,dl,0,.71);ko(g,m,w,b-.04,b,0,dl,0,.71);ko(g,'kab2',w,b-.5,b-.04,.02,dl-.02,.45,.71);continue}
      const X=lp==='lt'||lp==='mj'||lp==='bk'?g:G;if(kode==='2.03'){ko(X,m,w,a,b,0,.02,0,y1);for(const u of[a,(a+b)/2-.01,b-.02])ko(X,m,w,u,u+.02,.02,dl,0,y1);const n=Math.max(3,Math.round(y1/.36));for(let k=0;k<=n;k++){const y=k*(y1-.02)/n;ko(X,m,w,a+.02,b-.02,.02,dl,y,y+.02)}continue}
      ko(X,m,w,a,b,d0,d0+dl,y0,y1);const H=(u0,v0,u1,v1)=>X.garis(ti(w,u0,d0+dl+.006,v0),ti(w,u1,d0+dl+.006,v1));if(grs>0){const n=Math.max(1,Math.round((b-a)/grs));for(let k=1;k<n;k++){const u=a+(b-a)*k/n;H(u,y0,u,y1)}if(lp==='lt'||lp==='at')for(let k=0;k<n;k++){const u=a+(b-a)*(k%2?k:k+1)/n+(k%2?.05:-.05),v=lp==='at'?y0+.06:Math.min(y1-.2,1.05);H(u,v,u,v+.12)}}else if(grs<0)for(let k=1;k<-grs;k++){const v=y0+(y1-y0)*k/-grs;H(a,v,b,v)}}}
  const at=bagian();return{tn:bagian(),ds:bagian(),B:[g,...S],at,puncak:T,sisi:[null,[0,-1],[-1,0],[1,0],[0,1]],jr:.55,x0:-t,x1:P+t,z0:-t,z1:L+t,wa:{lantai:r.w.lt?WI.lantai[r.w.lt]||'#cbbfae':'#b9c0c3',dindingI:r.w.dd?WI.dinding[r.w.dd]||'#f1ede4':'#e2e0da',pintu:'#8a6543',keramik:'#dfe9ed'}}}
/* denah sederhana kalau 3D tidak tersedia */
function denahI(r,W){const H=Math.min(420,Math.max(240,W*.55)),k=Math.min((W-60)/r.P,(H-60)/r.L),w=r.P*k,t=r.L*k,x=(W-w)/2,y=(H-t)/2;return`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Denah ${h(r.n)}"><rect x="${x}" y="${y}" width="${w}" height="${t}" fill="${WI.lantai[r.w.lt]||'#b9c0c3'}" stroke="#fff" stroke-width="6"/><text x="${W/2}" y="${y-12}" text-anchor="middle" fill="#fff" font-size="15">${nx(r.P,2)} m</text><text x="${x-12}" y="${H/2}" text-anchor="end" fill="#fff" font-size="15">${nx(r.L,2)} m</text></svg>`}

/* ---------- Halaman Otomatis untuk interior ---------- */
const pilR=(i,k,l,v)=>{const o=Object.entries(OPI[k]),ada=!v||OPI[k][v],a=C.A[v];return`<label><span>${l}</span><select id="i-q/R/${i}/w/${k}" data-s="q/R/${i}/w/${k}" data-t="text">${[...(ada?[]:[[v,a?kd(a)+' (pilihan Anda)':'AHSP tidak ditemukan']]),...o,['','Tidak dikerjakan'],['+','Pilih AHSP lain…']].map(([a,t])=>`<option value="${h(a)}" ${a===v?'selected':''}>${h(t)}</option>`).join('')}</select></label>`};
const spekAda=(q,k)=>{const R=q.R.filter(r=>r.j!=='mandi'&&r.j!=='dapur');return R.length&&R.every(r=>Object.entries(PREI[k]).every(([a,b])=>a==='nm'||r.w[a]===b||a==='dd'&&!r.w.dd))};
function halRuang(p){const q=S.q,c=DC||C,divs=DC?S.dv:p.divs,lebar=S.W>=980,i=S.rg=Math.max(0,Math.min(S.rg||0,q.R.length-1)),r=q.R[i],A=luasI(q),pr=Object.keys(PREI).find(k=>spekAda(q,k)),bR=biayaR(divs,c),Z={};divs.forEach((d,a)=>d.items.forEach((y,b)=>Z[y.id]=[y,c.divs[a].items[b]]));const it=k=>Z[k]?.[1],
  nu=(l,k,t='num')=>F(l,`q/R/${i}/${k}`,nx(r[k],2),t);
  return`<section class="hero"><div class="gb"><h1>RAB interior otomatis</h1><div class="big">${rp(c.bulat)}</div><p>${nf(A,A%1?1:0)} m², ${rpS(A?c.sum/A:0)} per m² sebelum PPN${p.contoh?'. Proyek dan harga contoh.':''}</p>
  ${r?`<div class="m3h"><div><b>${h(r.n)}</b>, ${nx(r.P,2)} × ${nx(r.L,2)} × ${nx(r.T,2)} m, ${rp(bR.B[r.id]||0)}</div></div><div id="m3c" data-beku class="rg"></div>${M3.st==='ada'?`<div class="m3b">${B('m3z','+','1','i','aria-label="Perbesar" title="Perbesar"')}${B('m3z','−','-1','i','aria-label="Perkecil" title="Perkecil"')}${B('m3z','Atur ulang','0')}</div><p style="font-size:14.5px;opacity:.85;margin-top:8px">Geser gambar untuk memutar. Letak pintu, jendela, dan furnitur hanya ilustrasi.</p>`:denahI(r,Math.floor((lebar?S.W*1.3/2.3:S.W)-2*Math.max(16,S.W*.022)))}`:'<p style="margin-top:20px">Belum ada ruangan. Tambah ruangan untuk mulai menghitung.</p>'}</div>
  <div class="fm"><h2>Ruangan</h2><div class="chips" role="group" aria-label="Ruangan" style="flex-wrap:wrap;margin-bottom:12px">${q.R.map((y,k)=>`<button type="button" data-act="rg" data-a="${k}" aria-pressed="${k===i}">${h(y.n||'Tanpa nama')}</button>`).join('')}<button type="button" data-act="rgT">+ Tambah ruangan</button></div>
  ${r?`<div class="fg"><div style="grid-column:1/-1">${F('Nama ruangan',`q/R/${i}/n`,r.n)}</div>${nu('Panjang (m)','P')}${nu('Lebar (m)','L')}${nu('Tinggi (m)','T')}${nu('Jumlah pintu','pt')}${nu('Lebar pintu (m)','pl')}${nu('Jumlah jendela','jd')}${r.jd?nu('Lebar jendela (m)','jl')+nu('Tinggi jendela (m)','jt'):''}${nu('Titik lampu','tl')}${nu('Saklar','sk')}${nu('Stop kontak','ss')}${nu('Pipa air bersih (m)','ab')}${nu('Pipa air bekas (m)','ak')}</div>
  <div class="row" style="margin:14px 0 24px">${B('rgS','Salin ruangan',i)}${B('rgX','Hapus ruangan',i,'d')}</div>
  <h2>Spesifikasi</h2><div role="group" aria-label="Spesifikasi semua ruangan">${seg('prei',Object.entries(PREI).map(([k,v])=>[k,v.nm]),pr)}</div>
  <div class="fg w">${pilR(i,'lt','Lantai',r.w.lt)}${pilR(i,'pn','Plint',r.w.pn)}${pilR(i,'dd','Dinding',r.w.dd)}${pilR(i,'kd','Keramik dinding',r.w.kd)}${r.w.kd?nu('Tinggi keramik (m)','tk'):''}${pilR(i,'pl','Plafon',r.w.pl)}${pilR(i,'ls','List plafon',r.w.ls)}${pilR(i,'cp','Cat plafon',r.w.cp)}${pilR(i,'lp','Lampu',r.w.lp)}${pilR(i,'pd','Pintu baru',r.w.pd)}${pilR(i,'bl','Bongkar lantai lama',r.w.bl)}${pilR(i,'bp','Bongkar plafon lama',r.w.bp)}</div>`:''}
  <h2>Umum</h2><div class="fg">${F('Durasi (minggu)','q/dur',nx(q.dur),'num')}${F('Mobilisasi (trip)','q/trip',nx(q.trip),'num')}</div>
  <div style="display:flex;flex-wrap:wrap;gap:0 20px;margin:0 0 14px"><label class="ck"><input type="checkbox" id="q-il" data-h="ilI" ${r&&r.w.il?'checked':''} ${r?'':'disabled'}> Kabel listrik baru di ruangan ini</label><label class="ck"><input type="checkbox" id="q-air" data-h="airI" ${q.air?'checked':''}> Air dan listrik kerja</label><label class="ck"><input type="checkbox" id="q-akhir" data-h="akhirI" ${q.akhir?'checked':''}> Pembersihan akhir</label></div>
  <div class="row">${B('terap','Terapkan ke RAB','','p',DC?'':'disabled')}${B('ke','Buka rincian RAB','rab')}</div>
  <p class="mut" style="font-size:15px;margin-top:10px">${!DC?'RAB selalu mengikuti ruangan di halaman ini.':'RAB sudah Anda ubah manual, jadi tidak ikut berubah otomatis. Menerapkan akan mengganti uraian dan volumenya; harga dan AHSP tetap.'}</p></div></section>
  ${r?`<section style="padding-top:34px"><div class="vt" style="align-items:center"><h2>Furnitur dan interior, ${h(r.n)}</h2></div><p class="mut" style="margin:6px 0 12px">Pilih dari AHSP Interior, atau isi harga langsung. Harga langsung adalah harga jadi, sudah termasuk keuntungan.</p>
  ${r.f.length?`<div class="fr fh" aria-hidden="true"><span>Furnitur</span><span>Panjang<br>(m')</span><span>Tinggi<br>(m')</span><span>Banyak</span><span>Cara hitung</span><span>Harga satuan</span><span>Jumlah (Rp)</span></div>`:''}${r.f.map((f,k)=>{const a=f.a&&C.A[f.a],u=f.a?a?.u||'':f.u,s=satuF(u),b=`q/R/${i}/f/${k}/`,z=it(r.id+'.f.'+f.id)||{h:0,j:0,v:0},e=(l,key,on)=>`<div class="c" data-l="${l}">${on?I(b+key,nx(f[key],2),'num',{l:l+' '+f.n,c:'n'}):'<output>–</output>'}</div>`;
    return`<div class="fr"><div class="k">${I(b+'n',f.n,'text',{l:'Nama furnitur'})}<button type="button" class="lk ga" data-act="gantiF" data-a="${i},${k}" title="Pilih AHSP lain">${a?`<b>${h(kd(a))}</b> ${h(a.n)}`:f.a?'AHSP tidak ditemukan, pilih lagi':'Harga langsung, tanpa AHSP'}</button><label class="kf"><span>Masuk ke</span><select id="i-${b}g" data-s="${b}g" data-t="text">${Object.entries(KF).map(([a,t])=>`<option value="${a}" ${a===kelF(f)?'selected':''}>${h(t)}</option>`).join('')}</select></label></div>${e("Panjang (m')",'p',s>0)}${e("Tinggi (m')",'t',s===2)}${e('Banyak','j',1)}
    <div class="c" data-l="Cara hitung"><select id="cf-${f.id}" data-cf="${i},${k}" aria-label="Cara hitung ${h(f.n)}"><option value="a" ${f.a?'selected':''}>AHSP</option><option value="h" ${f.a?'':'selected'}>Harga langsung</option></select></div>
    <div class="c w" data-l="Harga satuan">${f.a?`<output>${nf(z.h)}<small> /${h(u)}</small></output>`:`<div class="hl">${I(b+'h',f.h?nf(f.h):'','num',{l:'Harga satuan '+f.n,ph:'isi harga',c:'n'+(f.h?'':' e')})}<select id="i-${b}u" data-s="${b}u" data-t="text" aria-label="Satuan ${h(f.n)}">${[...new Set(['unit','m','m²','set',f.u])].map(t=>`<option ${t===f.u?'selected':''} value="${h(t)}">/${h(t)}</option>`).join('')}</select></div>`}</div><div class="c w h" data-l="Jumlah"><output>${nf(z.j)}</output></div>${ib('fX','x','Hapus '+f.n,`${i},${k}`,'','del')}</div>`}).join('')||'<p class="nt">Belum ada furnitur di ruangan ini.</p>'}
  <div class="row" style="margin-top:12px">${B('fT','Tambah dari AHSP Interior',i,'p')}${B('fH','Tambah dengan harga langsung',i)}</div></section>
  <section style="padding-top:34px"><h2>AHSP yang dipakai, ${h(r.n)}</h2><p class="mut" style="margin:6px 0 12px">Ketuk Ganti untuk memilih analisa lain, dari AHSP Interior atau SE 47/2026.</p>
  ${Object.keys(PKI).map(k=>{const y=r.w[k]&&Z[k+'.'+r.w[k]];if(!y)return'';const v=r2(y[0].vol.reduce((s,w)=>s+(w.ru===r.id?rowVal(w).v:0),0)),a=C.A[r.w[k]],z=y[1];if(!v)return'';return`<div class="pr"><b>${h(PKI[k][0])}</b><span class="a">${a?h(a.n):'AHSP tidak ditemukan'}<small>${a?h(kd(a))+(a.hal?`, hal. ${nf(a.hal)}`:''):''}</small></span><span class="v">${nf(v,2)} ${h(z.u||'')} × ${nf(z.h)}</span><b class="j">${nf(v*z.h)}</b>${B('gantiR','Ganti',i+'|'+k)}</div>`}).join('')||'<p class="nt">Belum ada pekerjaan di ruangan ini.</p>'}</section>`:''}
  <section class="two"><div><h2 style="margin-bottom:8px">Biaya per ruangan</h2>${(L=>batang({sum:c.sum,divs:L},L))([...q.R.map(y=>({n:y.n||'Tanpa nama',t:bR.B[y.id]||0})),{n:'Umum: persiapan dan akhir',t:bR.sisa}].filter(y=>Math.round(y.t)))}<h2 style="margin:28px 0 8px">Biaya per pekerjaan</h2>${batang(c,divs)}</div><div><h2 style="margin-bottom:12px">Cara menghitung</h2><table><tbody>${[['Dinding','Keliling × tinggi, dikurangi pintu dan jendela'],['Lantai dan plafon','Panjang × lebar'],['Plint','Keliling dikurangi lebar pintu'],['List plafon','Keliling ruangan'],['Tinggi pintu','2,1 m'],['Susunan RAB','Persiapan, arsitektur, interior per ruangan, listrik, plambing, akhir']].map(y=>`<tr><td class="mut" style="padding-inline-start:0">${y[0]}</td><td>${y[1]}</td></tr>`).join('')}</tbody></table><p class="mut" style="margin-top:12px;font-size:15px">Koefisien AHSP Interior adalah taksiran awal dari luas papan, HPL, dan perangkatnya. Cocokkan dengan bengkel Anda sebelum dipakai menawar.</p></div></section>`}

/* ---------- Pilihan sebelum menghitung ---------- */
const modeP=p=>p?.q?.int?'int':'fis',MD={fis:'Konstruksi fisik',int:'Interior'};
/* Beranda: halaman pertama. Boleh dilihat sebelum masuk, tetapi menghitung tetap perlu masuk */
const judulM={fis:'Perhitungan Konstruksi Fisik',int:'Perhitungan Interior'};
function halMulai(){const K=[['fis','Isi ukuran bangunan. Pondasi, struktur, pembesian, dinding, atap, sanitasi, dan listrik terhitung otomatis.'],['int','Isi ukuran tiap ruangan. Lantai, dinding, plafon, lampu, dan furnitur terhitung otomatis.']],
  L=terkunci()?[]:Object.values(S.P).filter(p=>!p.contoh).sort((a,b)=>b.upd-a.upd).slice(0,5);
  return`<section class="bk"><h1>Mau menghitung apa?</h1><p>Pilih salah satu untuk mulai menyusun RAB. Anda bisa berpindah kapan saja, proyeknya tersimpan terpisah.</p></section>
  <section class="pl2">${K.map(([k,d])=>`<button type="button" data-act="mode" data-a="${k}"><img src="${GBR[k][2]}" width="${GBR[k][0]}" height="${GBR[k][1]}" alt="" decoding="async"><span><b>${judulM[k]}</b><span class="d">${d}</span><span class="g">Mulai menghitung</span></span></button>`).join('')}</section>
  <section style="padding-top:38px"><h2>Mulai dari template</h2><p class="mut" style="margin:6px 0 14px">Uraian pekerjaan dan volumenya langsung tersusun, dari persiapan sampai pembersihan akhir. Ukuran dan isinya tetap bisa diubah.</p><div class="tp3">${['r1','r2'].map(k=>{const[n,d,q]=TPL[k],l=q.P*q.L*q.n;return`<button type="button" data-act="tplB" data-a="${k}"><b>${n}</b><span class="u">${nx(q.P)} × ${nx(q.L)} m${q.n>1?' tiap lantai':''}, luas ${nf(l)} m²</span><span>${d}</span><span class="g">Pakai template</span></button>`}).join('')}</div></section>
  ${L.length?`<section style="padding-top:38px"><h2 style="margin-bottom:8px">Lanjutkan proyek</h2>${L.map(p=>`<button type="button" class="lj" data-act="lanjut" data-a="${h(p.id)}"><span><b>${h(p.nama)}</b><br><span class="mut">Diubah ${new Date(p.upd).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</span></span><span class="tag K">${MD[modeP(p)]}</span><b>${rp(calc(p).bulat)}</b></button>`).join('')}</section>`:''}
  <section style="padding:38px 0 10px"><div class="fk4">${[[nf(jumlahB('CK')+jumlahB('BM'))+' analisa','AHSP Cipta Karya dan Bina Marga dari SE DJBK 47/2026'],[nf(jumlahB('IN'))+' AHSP Interior','Kitchen set, lemari, panel dinding, lantai, sampai gorden'],['Excel berumus dan PDF','Rekap, rincian, volume, AHSP, dan harga siap dicetak'],['Harga daerah Anda','Upah, bahan, alat, dan koefisien bisa disesuaikan']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>`}
/* pilihan yang diambil sebelum masuk, dijalankan setelah masuk */
const simpanMau=m=>{try{m?sessionStorage.setItem('rab.mau',m):sessionStorage.removeItem('rab.mau')}catch{}},bacaMau=()=>{try{const m=sessionStorage.getItem('rab.mau')||'';return MD[m]||/^t:/.test(m)&&TPL[m.slice(2)]?m:''}catch{return''}};
const simpanMode=()=>{try{S.m?sessionStorage.setItem('rab.hitung',S.m):sessionStorage.removeItem('rab.hitung')}catch{}},bacaMode=()=>{try{const m=sessionStorage.getItem('rab.hitung');return MD[m]?m:''}catch{return''}};
const contohI=()=>proyek('Interior rumah tinggal (contoh)',contohQ(),{contoh:true,lokasi:'Morowali, Sulawesi Tengah'}),contohM=m=>m==='int'?contohI():contoh();
/* proyek terakhir untuk jenis perhitungan ini ; kalau belum ada, pakai contoh */
function proyekM(m){if(modeP(S.P[S.cur])===m&&S.P[S.cur])return S.cur;const L=Object.values(S.P).filter(p=>modeP(p)===m).sort((a,b)=>!!a.contoh-!!b.contoh||b.upd-a.upd);if(L[0])return L[0].id;const c=contohM(m);S.P[c.id]=c;return c.id}
function masukMode(m){const ganti=S.m!==m;S.m=m;simpanMode();if(ganti){S.cari='';S.pg=0;S.f={c:'',r:m==='int'?'IN':'CK',d:m==='int'?'1':'2',k:m==='int'?'':'2.2',n:40};S.g={c:'',r:m==='int'?'IN':'CK',d:'',k:'',n:40};S.ah=m==='int'?'IN.1.01':'CK.2.2.1.5.5';S.hf='pakai';S.rg=0}const id=proyekM(m);if(id!==S.cur){pilih(id);simpanLokal()}}
/* jaga supaya proyek yang terbuka sesuai jenis perhitungan yang dipilih */
const cocokMode=()=>{if(S.m&&modeP(me())!==S.m){pilih(proyekM(S.m));return 1}};
const ruangU=(f,o)=>ubah(p=>{const d=p.q.dur;f(p.q,p);p.q=sehatQ(p.q);S.q=clone(p.q);if(!p.ubah)susunI(p,d)},o);
D_.ruang=()=>`<div class="dg"><div class="vt"><h2>Tambah ruangan</h2>${tutup()}</div><p style="margin-bottom:10px">Ukuran, lampu, dan furnitur awalnya bisa diubah setelah ditambahkan.</p><div class="ls" style="max-height:60vh">${Object.entries(JR).map(([k,[n,P,L,,,,,,f]])=>`<button type="button" data-act="rgA" data-a="${k}"><span>${h(n)}</span><b>${nx(P)} × ${nx(L)} m</b><small>${f.length?h(f.map(x=>PDK['IN.'+x[0]].n).join(', ')):'Tanpa furnitur'}</small></button>`).join('')}</div></div>`;
/* barang yang biasanya dibeli jadi: nama, satuan, kelompok. Harganya diisi sendiri */
const LGS=[['Lampu lantai','unit','dek'],['Pot bunga','unit','dek'],['Hiasan dinding','unit','dek'],['Karpet lepas','unit','dek'],['Sofa','unit','int'],['Meja tamu','unit','int'],['Meja makan','unit','int'],['Kursi makan','unit','int'],['Kasur','unit','int'],['Kursi kerja','unit','int'],['Lampu hias gantung','unit','lst'],['Lampu dinding','unit','lst'],['Kipas angin','unit','lst'],['AC split','unit','lst'],['Kran wastafel','unit','ab'],['Sink atau wastafel','unit','ab'],['Pintu lengkap dengan kusen','unit','pt'],['Partisi lipat','m²','ddg']];
D_.langsung=()=>`<div class="dg"><div class="vt"><h2>Tambah dengan harga langsung</h2>${tutup()}</div><p style="margin-bottom:10px">Untuk barang jadi atau borongan. Isi harganya setelah ditambahkan.</p><div class="ls" style="max-height:56vh">${LGS.map(([n,u,g],k)=>`<button type="button" data-act="fL" data-a="${k}"><span>${h(n)}</span><b>/${h(u)}</b><small>${h(KF[g])}</small></button>`).join('')}</div><div class="row" style="margin-top:14px">${B('fL','Tulis sendiri','','p')}</div></div>`;
Object.assign(XI,{mode:m=>{if(terkunci()){simpanMau(m);AK.salah='';AK.info=`Masuk atau daftar dulu untuk memulai ${judulM[m]}.`;ke('akun');scrollTo(0,0);render(1);return}masukMode(m);ke('otomatis');scrollTo(0,0);render(1)},lanjut:id=>{masukMode(modeP(S.P[id]));if(S.cur!==id){pilih(id);simpanLokal()}ke('otomatis');scrollTo(0,0);render(1)},
  kAkun:m=>{AK.mode=m;AK.salah=AK.info='';ke('akun');scrollTo(0,0);render(1)},rg:a=>{S.rg=+a;render(1)},rgT:()=>buka('ruang'),
  rgA:k=>{S.dlg=null;ruangU(q=>{const r=ruangB(k),n=q.R.filter(x=>x.n.replace(/ \d+$/,'')===r.n).length;if(n)r.n+=' '+(n+1);q.R.push(r);S.rg=q.R.length-1})},
  rgS:i=>{ruangU(q=>{const r=clone(q.R[i]);r.id=uid();r.n+=' (salinan)';r.f.forEach(f=>f.id=uid());q.R.splice(+i+1,0,r);S.rg=+i+1});toast('Ruangan disalin','Batalkan',X.undo)},
  rgX:i=>{const n=S.q.R[i].n;ruangU(q=>{q.R.splice(i,1);S.rg=Math.max(0,+i-1)});toast(`${n} dihapus`,'Batalkan',X.undo)},
  prei:k=>{const{nm,...o}=PREI[k];ruangU(q=>q.R.forEach(r=>{for(const a in o)if(r.w[a]&&(a==='lp'||a==='pl'||r.j!=='mandi'&&r.j!=='dapur'))r.w[a]=o[a]}));toast(`Spesifikasi ${nm} dipakai di semua ruangan`,'Batalkan',X.undo)},
  fT:i=>{Object.assign(S.g,{c:'',r:'IN',d:'',k:'',s:'',t:0,h:0,n:60});S.rin='';buka('pilih',{rg:+i})},fH:i=>buka('langsung',{rg:+i}),fL:k=>{const i=S.dlg.rg,[n,u,g]=k===''?['Furnitur baru','unit','int']:LGS[+k];S.dlg=null;ruangU(q=>q.R[i].f.push({id:uid(),a:null,n,p:1,t:1,j:1,u,h:0,g}))},
  fX:a=>{const[i,k]=ns(a),n=S.q.R[i].f[k].n;ruangU(q=>q.R[i].f.splice(k,1));toast(`${n} dihapus`,'Batalkan',X.undo)},
  gantiF:a=>{const[i,k]=ns(a),A=C.A[S.q.R[i].f[k].a];if(A)keDaftar('g',A);else Object.assign(S.g,{c:'',r:'IN',d:'',k:'',s:'',t:0,n:60});buka('pilih',{rg:i,fk:k})},
  gantiR:a=>{const[i,k]=a.split('|'),A=C.A[S.q.R[i].w[k]];if(A)keDaftar('g',A);else Object.assign(S.g,{c:'',r:'CK',d:'3',k:'',s:'',t:0,n:40});buka('pilih',{rg:+i,wk:k})}});
/* hasil dialog Pilih AHSP untuk ruangan */
function ambilR(a){const{rg,fk,wk}=S.dlg,A=C.A[a];S.dlg=null;ruangU(q=>{const r=q.R[rg];if(wk)r.w[wk]=a;else if(fk==null)r.f.push(a?furB(a):{id:uid(),a:null,n:'Furnitur baru',p:1,t:1,j:1,u:'unit',h:0});else if(a){const f=r.f[fk],b=furB(a);if(!f.n||f.n===PDK[f.a]?.n||f.n===C.A[f.a]?.n||f.n==='Furnitur baru')f.n=b.n;f.a=a;f.p||=b.p;f.t||=b.t;delete f.h;delete f.u;delete f.g}else caraF(r.f[fk],'h')})}
function caraF(f,v){if(v==='h'&&f.a){const A=C.A[f.a],g=C.hp(f.a);f.ax=f.a;f.u=A?.u||'unit';f.h=Math.round(g.f/1000)*1000;f.a=null}else if(v==='a'&&!f.a){const a=f.ax&&C.A[f.ax]?f.ax:'';if(!a)return false;f.a=a;delete f.h;delete f.u;delete f.ax}return true}
