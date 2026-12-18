/* ---------- Akun pengguna (Supabase), hanya di luar Claude ---------- */
/* Diatur lewat akun.json. Tanpa alamat dan kunci, MesaRAB berjalan seperti biasa tanpa akun. */
const AK={on:0,sb:null,uid:'',email:'',mode:'masuk',salah:'',info:'',sibuk:0,profil:null,kelola:0,daftar:null,tulis:0,lupa:0,wajib:0,cari:'',status:'',cara:'otomatis',atur:null,saring:'semua',kerja:0,gagal:0,urut:0,pulih:0,min:8,campur:0,cek:0,konf:0,tinjau:null};
/* syarat kata sandi, harus sama dengan pengaturan Supabase (sandiMinimal dan sandiCampur di akun.json) */
const syaratSandi=()=>`Minimal ${AK.min} karakter${AK.campur?', dengan huruf besar, huruf kecil, dan angka':''}.`;
const atributSandi=()=>`required minlength="${AK.min}" autocomplete="new-password" aria-describedby="ak-syarat" ${AK.campur?`pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).*" title="${syaratSandi()}"`:''}`;
/* wajibMasuk di akun.json: halaman lain baru terbuka setelah masuk */
const ditahan=()=>!!AK.uid&&(AK.status==='menunggu'||AK.status==='nonaktif');
const terkunci=()=>!!AK.on&&(AK.wajib&&!AK.uid||ditahan());
const pernah=()=>{try{return!!localStorage.getItem('rab.akun')}catch{return false}},tandai=()=>{try{localStorage.setItem('rab.akun','1')}catch{}};
const PESAN={invalid_credentials:'Email atau kata sandi salah.',email_not_confirmed:'Email belum dikonfirmasi. Buka tautan di email Anda dulu.',user_already_exists:'Email ini sudah terdaftar. Silakan masuk.',email_exists:'Email ini sudah terdaftar. Silakan masuk.',weak_password:'Kata sandi terlalu mudah ditebak. Pakai yang lebih panjang.',same_password:'Kata sandi baru harus berbeda dari yang lama.',signup_disabled:'Pendaftaran sedang ditutup oleh pengelola.',email_provider_disabled:'Pendaftaran dengan email sedang ditutup oleh pengelola.',over_email_send_rate_limit:'Terlalu banyak email dikirim. Coba lagi nanti.',over_request_rate_limit:'Terlalu banyak percobaan. Tunggu beberapa menit.',email_address_not_authorized:'Email konfirmasi tidak bisa dikirim. Hubungi pengelola MesaRAB.',email_address_invalid:'Alamat email tidak benar.',validation_failed:'Alamat email atau kata sandi tidak benar.',user_banned:'Akun ini dinonaktifkan oleh pengelola.'};
/* galat dari fungsi database */
const PESAN_DB=[[/sending .*email/i,'Email tidak bisa dikirim karena pengaturan email MesaRAB sedang bermasalah. Hubungi pengelola.'],[/pendaftaran_ditutup/,'Pendaftaran sedang ditutup oleh pengelola.'],[/akun_pengelola/,'Akun pengelola tidak bisa diubah dari sini.'],[/masih_aktif/,'Nonaktifkan akunnya dulu sebelum menghapus.'],[/tautan_tidak_berlaku/,'Tautan ini sudah tidak berlaku. Buka menu Akun untuk mengonfirmasi pendaftar.'],[/bukan_pengelola/,'Hanya pengelola yang bisa melakukan ini.']];
const pesan=e=>e?.code==='weak_password'||/^password should/i.test(e?.message||'')?'Kata sandi belum memenuhi syarat. '+syaratSandi():PESAN[e?.code]||PESAN_DB.find(x=>x[0].test(e?.message||''))?.[1]||(e?.name==='AuthRetryableFetchError'||/fetch/i.test(e?.message||'')?'Tidak bisa terhubung. Periksa koneksi internet Anda.':'Terjadi kesalahan. Coba lagi.');
const kunciLokal=u=>u?'rab.v1.'+u:'rab.v1';
/* kunci rahasia tidak boleh sampai dipakai di halaman yang bisa dibaca semua orang */
const kunciRahasia=k=>{if(/^sb_secret_/.test(k))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch{return false}};
async function siapAkun(){
  if(window.claude)return;
  try{const r=await fetch('akun.json',{cache:'no-cache'});if(!r.ok)return;const a=await r.json(),url=String(a.url||'').trim().replace(/\/+$/,''),k=String(a.kunci||'').trim();if(!url||!k)return;
    if(kunciRahasia(k)){console.error('akun.json berisi kunci rahasia. Ganti dengan publishable key, lalu nonaktifkan kunci rahasia itu di Supabase.');return}
    AK.lupa=a.lupaSandi===true;AK.wajib=a.wajibMasuk===true;AK.min=Math.max(6,+a.sandiMinimal||8);AK.campur=a.sandiCampur===true;AK.mode=pernah()?'masuk':'daftar';await muat('pustaka/supabase.js','supabase');
    AK.sb=supabase.createClient(url,k,{auth:{flowType:'pkce'}});AK.on=1;caraDaftar();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-AK.lihat>20000){if(AK.uid)muatProfil();else caraDaftar()}});VW.push(['akun','Akun']);V.akun=halAkun;
    AK.sb.auth.onAuthStateChange((ev,s)=>{if(ev==='PASSWORD_RECOVERY')AK.pulih=1;kabarSesi(s)});
    const r2=await Promise.race([AK.sb.auth.getSession(),new Promise(k=>setTimeout(k,4000))]),u=r2?.data?.session?.user;if(u){AK.uid=u.id;AK.email=u.email||'';AK.mode='masuk';KEY=kunciLokal(u.id);tandai()}
  }catch(e){console.warn('Akun tidak tersedia',e)}}
/* tautan dari email: ?token_hash=…&type=email|recovery, berlaku juga di perangkat lain */
const ALAMAT=new URLSearchParams(location.search);
async function periksaTautan(){if(!AK.on)return;if(ALAMAT.get('setujui')){tinjau(ALAMAT.get('setujui'));return}const t=ALAMAT.get('token_hash'),y=ALAMAT.get('type'),g=ALAMAT.get('error_code')||ALAMAT.get('error');if(!t&&!g)return;
  history.replaceState(null,'',location.pathname+'#akun');let e=g;AK.konf=t&&y!=='recovery'?1:0;
  if(t)try{({error:e}=await AK.sb.auth.verifyOtp({token_hash:t,type:y==='recovery'?'recovery':'email'}))}catch(x){e=x}
  if(!AK.uid)ke('akun');if(e){ke('akun');AK.konf=0;AK.mode='masuk';AK.salah=/fetch/i.test(e.message||'')?pesan(e):y==='recovery'?'Tautan ini sudah tidak berlaku. Minta tautan baru lewat Lupa kata sandi.':'Tautan ini sudah dipakai atau tidak berlaku lagi. Kalau email sudah dikonfirmasi, langsung masuk saja.';render()}}
/* proyek yang dibuat sebelum masuk ikut dibawa ke akun */
function bawaTamu(){if(!AK.uid)return;let n=0;try{const d=JSON.parse(localStorage.getItem('rab.v1')||'{}');for(const k in d.P||{}){const p=d.P[k];if(p.contoh||S.P[k])continue;S.P[k]={...sehat(p),id:k};delete S.P[k].syn;n++}localStorage.removeItem('rab.v1')}catch{}if(n)toast(`${n} proyek di browser ini dipindahkan ke akun Anda`)}
/* berpindah antara proyek tanpa akun dan proyek milik akun */
const bacaLokal=()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}S.P={};for(const k in d.P||{})try{S.P[k]={...sehat(d.P[k]),id:k}}catch{}return d};
/* hanya kabar sesi terbaru yang dipakai; kabar lama yang tertunda dibuang */
function kabarSesi(s){const n=++AK.urut,id=s?.user?.id,jalan=async()=>{if(n!==AK.urut)return;if(!S.siap){setTimeout(jalan,100);return}
  if(id&&id!==AK.uid&&!AK.pulih){AK.cek=1;render();const st=await statusAkun(id);AK.cek=0;if(n!==AK.urut)return;if(st==='menunggu'){tahan();return}}
  gantiAkun(s)};setTimeout(jalan,0)}
const statusAkun=id=>Promise.race([AK.sb.from('profil').select('status').eq('id',id).maybeSingle().then(r=>r.data?.status,()=>''),new Promise(k=>setTimeout(k,6000))]);
/* belum dikonfirmasi pengelola: sesinya ditutup lagi. Datanya sendiri dijaga aturan di database */
async function tahan(awal=''){const k=AK.konf;tandai();AK.konf=0;await AK.sb.auth.signOut({scope:'local'}).catch(()=>{});AK.urut++;gantiAkun(null);AK.mode='masuk';AK.cek=0;AK.salah=AK.info='';ke('akun');
  if(k)AK.info='Email Anda sudah dikonfirmasi. Sekarang pengelola MesaRAB perlu mengonfirmasi akun Anda. Setelah itu Anda bisa masuk di sini.';else AK.salah=awal+'Akun Anda belum dikonfirmasi pengelola MesaRAB. Anda bisa masuk setelah dikonfirmasi.';render(1)}
function gantiAkun(s){
  if(AK.pulih){AK.pulih=0;AK.mode='sandi';AK.salah=AK.info='';ke('akun')}
  const u=s?.user,id=u?.id||'',baru=id&&terkunci();if(id===AK.uid)return;if(id)tandai();
  clearTimeout(wkt);COL=null;kotor.clear();lepas();simpanLokal();
  const tamu=id&&!AK.uid?Object.values(S.P).filter(p=>!p.contoh):[];
  Object.assign(AK,{uid:id,email:u?.email||'',profil:null,kelola:0,daftar:null,atur:null,status:'',saring:'semua',salah:'',cari:''});if(AK.mode!=='sandi')AK.mode='masuk';KEY=kunciLokal(id);S.m='';simpanMode();const d=bacaLokal();
  for(const p of tamu){delete p.syn;S.P[p.id]=p}
  if(!Object.keys(S.P).length){const c=contoh();S.P[c.id]=c}
  pilih(S.P[d.cur]?d.cur:Object.values(S.P).sort((a,b)=>b.upd-a.upd)[0].id);simpanLokal();
  if(tamu.length){try{localStorage.removeItem('rab.v1')}catch{}toast(`${tamu.length} proyek di browser ini dipindahkan ke akun Anda`)}
  sambung();render(1);if(baru&&AK.mode!=='sandi'){const mau=bacaMau();simpanMau('');if(mau.startsWith('t:')){buatT(mau.slice(2));return}if(mau)masukMode(mau);ke(mau?'otomatis':'mulai');scrollTo(0,0);render(1);if(!tamu.length)toast((AK.konf?'Email dikonfirmasi':'Anda sudah masuk')+(mau?'. '+judulM[mau]+' siap dipakai.':'. Pilih jenis perhitungan untuk mulai.'))}AK.konf=0}
/* koleksi proyek dengan bentuk yang sama seperti penyimpanan di Claude */
const galat=e=>{const x=new Error(e.message);x.code=/batas_proyek/.test(e.message)?'quota_exceeded':e.code==='23514'?'invalid_argument':e.code;return x};
const kolAkun=uid=>{const T=()=>AK.sb.from('proyek');return{
  onSnapshot(f,gagal){let mati=0,akhir=0;
    const ambil=async()=>{akhir=Date.now();const n=AK.tulis,{data,error}=await T().select('id,upd');if(mati)return;if(error){gagal(error);return}
      const baru=data.filter(r=>!(S.P[r.id]?.upd>=r.upd)).map(r=>r.id),isi={};
      for(let i=0;i<baru.length;i+=20){const q=await T().select('id,nama,upd,isi').in('id',baru.slice(i,i+20));if(mati)return;if(q.error){gagal(q.error);return}q.data.forEach(r=>isi[r.id]=r)}
      /* ada penyimpanan di tengah pengambilan: daftar ini sudah usang, ambil lagi */
      if(n!==AK.tulis){setTimeout(()=>mati||ambil(),1500);return}
      f({empty:!data.length,docs:data.map(r=>({id:r.id,data:()=>isi[r.id]||r})),metadata:{fromCache:false}})};
    const lihat=()=>{if(document.visibilityState==='visible'&&Date.now()-akhir>20000)ambil()};
    document.addEventListener('visibilitychange',lihat);addEventListener('online',ambil);ambil();
    return()=>{mati=1;document.removeEventListener('visibilitychange',lihat);removeEventListener('online',ambil)}},
  doc:id=>({async set(v){AK.tulis++;try{const{error}=await T().upsert({pemilik:uid,id,...v},{onConflict:'pemilik,id'});if(error)throw galat(error)}finally{AK.tulis++}},
    async delete(){AK.tulis++;try{const{error}=await T().delete().eq('id',id);if(error)throw galat(error)}finally{AK.tulis++}}})}};
/* cara pendaftaran yang dipilih pengelola: otomatis, persetujuan, atau tutup */
async function caraDaftar(){AK.lihat=Date.now();try{const{data}=await AK.sb.rpc('cara_daftar');if(!data)return;AK.cara=data;if(data==='tutup'&&AK.mode==='daftar')AK.mode='masuk';if(S.siap&&!AK.uid&&(hal==='akun'||hal==='mulai'))render()}catch{}}
async function muatProfil(){const id=AK.uid,dulu=ditahan();AK.lihat=Date.now();try{const[a,b]=await Promise.all([AK.sb.from('profil').select('nama:Nama,perusahaan:Perusahaan,status').eq('id',id).maybeSingle(),AK.sb.rpc('saya_pengelola')]);if(id!==AK.uid)return;
    if(a.data){AK.profil={nama:a.data.nama,perusahaan:a.data.perusahaan};AK.status=a.data.status}else AK.profil??={nama:'',perusahaan:''};AK.kelola=b.data===true;
    if(AK.status==='menunggu'&&AK.mode!=='sandi'){tahan();return}if(AK.kelola)await muatKelola();if(id!==AK.uid)return;
    if(dulu&&!ditahan()){langganan(kolAkun(id));ke('mulai');toast('Akun Anda sudah aktif lagi')}
    if(ditahan())$('#toast').hidden=true;
    if(hal==='akun'||terkunci()||AK.kelola)render()}catch(e){console.warn(e)}}

/* ---------- Kelola pendaftar (khusus pengelola, diperiksa lagi di database) ---------- */
const SR={semua:['Semua akun',()=>1],menunggu:['Menunggu konfirmasi Anda',a=>a.status==='menunggu'],aktif:['Member',a=>a.status==='aktif'&&a.terkonfirmasi&&!a.pengelola],email:['Belum konfirmasi email',a=>!a.terkonfirmasi],nonaktif:['Nonaktif',a=>a.status==='nonaktif']};
const CR=[['otomatis','Otomatis','Orang langsung menjadi member setelah mengonfirmasi email.'],['persetujuan','Dikonfirmasi pengelola','Pendaftar baru tidak bisa masuk sampai Anda mengonfirmasinya sebagai member di bawah.'],['tutup','Ditutup','Tidak ada pendaftar baru. Akun yang sudah ada tetap bisa masuk.']];
async function muatKelola(){const[a,b]=await Promise.all([AK.sb.rpc('kelola_daftar'),AK.sb.rpc('kelola_pengaturan')]);AK.gagal=a.error||b.error?1:0;if(a.error||b.error){console.warn(a.error||b.error);return}
  AK.daftar=a.data;AK.atur=b.data[0];const n=AK.daftar.filter(SR.menunggu[1]).length;VW.find(x=>x[0]==='akun')[1]=n?`Akun (${n})`:'Akun'}
/* jalankan satu perintah, lalu ambil ulang datanya dari database */
async function kelola(nama,isi,kabar){if(AK.kerja)return;AK.kerja=1;render();let e;try{({error:e}=await AK.sb.rpc(nama,isi));await muatKelola()}catch(x){e=x}AK.kerja=0;render();toast(e?pesan(e):kabar)}
const akunDari=id=>AK.daftar.find(a=>a.id===id),sebut=a=>a.nama||a.email;
const tKelola={
  cara:c=>{if(c!==AK.atur.pendaftaran)kelola('kelola_atur',{cara:c,hapus_basi:AK.atur.bersih},'Cara pendaftaran: '+CR.find(x=>x[0]===c)[1].toLowerCase())},
  bersih:v=>{const f=()=>kelola('kelola_atur',{cara:AK.atur.pendaftaran,hapus_basi:v},v?'Pembersihan otomatis menyala':'Pembersihan otomatis dimatikan');
    if(v)buka('yakin',{j:'Nyalakan pembersihan otomatis?',p:'Setiap hari, akun yang tidak mengonfirmasi email selama 7 hari dan belum pernah masuk dihapus permanen. Orangnya bisa mendaftar lagi.',b:'Nyalakan',f});else f()},
  setuju:id=>kelola('kelola_status',{akun:id,jadi:'aktif'},sebut(akunDari(id))+' sekarang member'),
  blokir:id=>{const a=akunDari(id);buka('yakin',{j:`Nonaktifkan ${sebut(a)}?`,p:'Orang ini tidak bisa membuka atau menyimpan proyeknya sampai diaktifkan lagi. Proyeknya tidak dihapus.',b:'Nonaktifkan',f:()=>kelola('kelola_status',{akun:id,jadi:'nonaktif'},sebut(a)+' dinonaktifkan')})},
  hapus:id=>{const a=akunDari(id);buka('yakin',{j:`Hapus akun ${sebut(a)}?`,p:`Akun ${a.email} dan semua proyeknya dihapus permanen dan tidak bisa dikembalikan.`,b:'Hapus permanen',f:()=>kelola('kelola_hapus',{akun:id},'Akun dihapus')})},
  ulang:()=>{AK.gagal=0;muatProfil();toast('Memuat daftar terbaru')}};
const barisAkun=a=>{const t=a.pengelola?'<span class="tag K">Pengelola</span>':a.status==='menunggu'?`<span class="tag W">Menunggu konfirmasi</span>${a.terkonfirmasi?'':' <span class="tag">Email belum dikonfirmasi</span>'}`:a.status==='nonaktif'?'<span class="tag W">Nonaktif</span>':!a.terkonfirmasi?'<span class="tag">Belum konfirmasi email</span>':'<span class="tag P">Member</span>',d=AK.kerja?'disabled':'',
    b=a.pengelola?'':a.status==='aktif'?B('kl','Nonaktifkan','blokir|'+a.id,'',d):(B('kl',a.status==='menunggu'?'Jadikan member':'Aktifkan','setuju|'+a.id,'p',d)+(a.status==='menunggu'?B('kl','Tolak','blokir|'+a.id,'',d):B('kl','Hapus','hapus|'+a.id,'d',d)));
  return`<div class="aku"><div><b>${h(a.nama||'Tanpa nama')}</b>${a.perusahaan?`<span class="mut">, ${h(a.perusahaan)}</span>`:''}<div class="em">${h(a.email)}</div></div><div>${t}</div><div class="mut tgl">Daftar ${tg(a.dibuat)}<br>${a.terakhir_masuk?'Masuk '+tg(a.terakhir_masuk):'Belum pernah masuk'}</div><div class="row ak">${b}</div></div>`};
const daftarAkun=()=>{if(AK.gagal)return`<div class="pg" style="margin-top:36px"><span>Daftar pendaftar belum bisa dimuat.</span>${B('kl','Coba lagi','ulang|')}</div>`;if(!AK.daftar||!AK.atur)return'';
  const g=AK.atur,q=AK.cari.toLowerCase().trim(),C0=k=>AK.daftar.filter(SR[k][1]).length,L=AK.daftar.filter(a=>SR[AK.saring][1](a)&&(!q||`${a.nama} ${a.perusahaan} ${a.email}`.toLowerCase().includes(q)));
  return`<h2 style="margin:40px 0 14px">Kelola pendaftar</h2><div class="nt" style="max-width:760px"><h3 style="margin-bottom:10px">Cara pendaftaran</h3>${seg('kc',CR.map(c=>[c[0],c[1]]),g.pendaftaran)}<p style="margin-top:8px">${CR.find(c=>c[0]===g.pendaftaran)[2]}</p>
    <label class="ck" style="margin-top:12px"><input type="checkbox" id="ak-bersih" data-ak="bersih" ${g.bersih?'checked':''} ${g.jadwal&&!AK.kerja?'':'disabled'}> Hapus otomatis pendaftar yang tidak mengonfirmasi email dalam 7 hari</label>${g.jadwal?'':'<p class="mut">Perlu ekstensi pg_cron di Supabase.</p>'}</div>
  <div class="fl" style="max-width:760px;margin:22px 0 8px"><label><span>Tampilkan</span><select id="ak-saring" data-ak="saring">${Object.keys(SR).map(k=>`<option value="${k}" ${k===AK.saring?'selected':''}>${SR[k][0]}, ${nf(C0(k))}</option>`).join('')}</select></label><label><span>Cari</span><input id="cariAk" data-ak="cari" type="search" placeholder="Nama, perusahaan, atau email" value="${h(AK.cari)}" autocomplete="off"></label></div>
  ${L.slice(0,200).map(barisAkun).join('')||'<p class="nt">Tidak ada akun di sini.</p>'}${L.length>200?`<p class="mut" style="margin-top:10px">Menampilkan 200 dari ${nf(L.length)}. Ketik nama untuk mempersempit.</p>`:''}<div style="margin-top:14px">${B('kl','Muat ulang daftar','ulang|')}</div>`};

/* ---------- Konfirmasi dari tautan email pengelola: ?setujui=kode ---------- */
async function tinjau(kode){AK.tinjau={kode,muat:1};ke('akun');render();let e,d;try{({data:d,error:e}=await AK.sb.rpc('lihat_pendaftar',{kode_tautan:kode}))}catch(x){e=x}
  if(AK.tinjau)Object.assign(AK.tinjau,{muat:0,data:d?.[0]||null,salah:e?pesan(e):''});render()}
async function putuskan(terima){const t=AK.tinjau;if(!t||AK.kerja)return;AK.kerja=1;t.salah='';render();let e,d;try{({data:d,error:e}=await AK.sb.rpc('putuskan_pendaftar',{kode_tautan:t.kode,terima}))}catch(x){e=x}
  AK.kerja=0;if(e)t.salah=pesan(e);else{t.data.status=d;if(AK.kelola)await muatKelola().catch(()=>{})}render()}
Object.assign(tKelola,{terima:()=>putuskan(true),tolak:()=>buka('yakin',{j:`Tolak ${AK.tinjau.data.nama||AK.tinjau.data.email}?`,p:'Orang ini tidak bisa masuk ke MesaRAB. Anda masih bisa mengaktifkannya nanti di menu Akun.',b:'Tolak',f:()=>putuskan(false)}),
  lagi:()=>tinjau(AK.tinjau.kode),selesai:()=>{AK.tinjau=null;if(!AK.uid)AK.mode='masuk';history.replaceState(null,'',location.pathname+'#akun');render(1)}});
function halTinjau(){const t=AK.tinjau,a=t.data,k=AK.kerja?'disabled':'',lanjut=B('kl',AK.uid?'Buka halaman Akun':'Masuk ke MesaRAB','selesai|'),n=a&&h(a.nama||a.email),
    [j,p,b]=t.muat?['Konfirmasi pendaftar','Memuat data pendaftar…','']:!a?t.salah?['Konfirmasi pendaftar','',B('kl','Coba lagi','lagi|','p')]:['Tautan tidak berlaku','Pendaftarnya sudah dihapus atau tautannya sudah lewat 30 hari. Daftar pendaftar bisa dilihat di menu Akun.',lanjut]
      :a.status==='menunggu'?['Konfirmasi pendaftar','Orang ini mendaftar di MesaRAB dan belum bisa masuk sebelum Anda mengonfirmasinya.',B('kl','Jadikan member','terima|','p',k)+B('kl','Tolak','tolak|','',k)]
      :a.status==='aktif'?[`${n} sudah menjadi member`,'Orang ini sekarang bisa masuk dan menghitung RAB.',lanjut]:[`${n} ditolak`,'Orang ini tidak bisa masuk. Anda bisa mengaktifkannya di menu Akun.',lanjut];
  return`<section style="max-width:560px;margin-inline:0;padding-top:36px"><h1>${j}</h1>${p?`<p style="margin:12px 0 18px">${p}</p>`:''}${a?`<div class="nt"><p><b>${h(a.nama||'Tanpa nama')}</b>${a.perusahaan?', '+h(a.perusahaan):''}</p><p class="em">${h(a.email)}</p><p class="mut">Daftar ${tg(a.dibuat)}</p></div>`:''}<div role="status" aria-live="polite">${t.salah?`<p class="wr" style="margin-top:14px">${h(t.salah)}</p>`:''}</div><div class="row" style="margin-top:20px">${b}</div></section>`}

/* ---------- Halaman Akun ---------- */
const isian=(l,n,t='text',x='')=>`<label><span>${l}</span><input name="${n}" id="ak-${n}" type="${t}" data-bebas ${x}></label>`;
const pesanT=()=>`<div role="status" aria-live="polite">${AK.salah?`<p class="wr" style="margin-top:12px">${h(AK.salah)}</p>`:''}${AK.info?`<p style="margin-top:12px">${h(AK.info)}</p>`:''}</div>`;
const kirimT=t=>`<button class="b p" style="margin-top:16px;width:100%" ${AK.sibuk||AK.cek?'disabled':''}>${AK.sibuk||AK.cek?'Memproses…':t}</button>`;
const tg=d=>new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
function halAkun(){const m=AK.mode;if(AK.tinjau)return halTinjau();
  if(AK.uid&&m==='sandi')return hd('Kata sandi baru',h(AK.email))+`<section style="max-width:420px;margin-inline:0"><form id="fak" data-m="sandi">${isian('Kata sandi baru','sandi','password',atributSandi())}<p id="ak-syarat" class="mut" style="font-size:14.5px;margin-top:6px">${syaratSandi()}</p>${kirimT('Simpan kata sandi')}${pesanT()}</form><div style="margin-top:12px">${B('akm','Kembali','masuk')}</div></section>`;
  if(ditahan())return`<section class="hero gr"><div class="fm"><div class="gi"><h1>Akun dinonaktifkan</h1><p style="margin:12px 0 6px">Pengelola menonaktifkan akun ini. Proyek Anda tidak dihapus. Hubungi pengelola MesaRAB kalau ini keliru.</p><p class="mut">${h(AK.email)}</p><div class="row" style="margin-top:20px">${B('kl','Periksa lagi','ulang|','p')}${B('keluar','Keluar')}</div></div></div>${pembuka()}</section>`;
  if(AK.uid)return hd('Akun Anda',h(AK.email),B('akm','Ganti kata sandi','sandi')+B('keluar','Keluar'))+`<section>${AK.profil?`<form id="fak" data-m="profil" style="max-width:640px"><div class="fg w">${isian('Nama','nama','text',`required maxlength="120" autocomplete="name" value="${h(AK.profil.nama)}"`)}${isian('Perusahaan','perusahaan','text',`maxlength="120" autocomplete="organization" value="${h(AK.profil.perusahaan)}"`)}</div><button class="b" style="margin-top:12px" ${AK.sibuk?'disabled':''}>Simpan profil</button>${pesanT()}</form>`:'<p class="mut">Memuat profil…</p>'}
    <p class="nt" style="margin-top:22px">${nf(Object.values(S.P).filter(p=>!p.contoh).length)} proyek di akun ini. Proyek tersimpan otomatis dan bisa dibuka di perangkat lain dengan akun yang sama.</p>${AK.kelola?daftarAkun():''}</section>`;
  const d=m==='daftar',l=m==='lupa',jd=d?'Daftar akun':l?'Lupa kata sandi':'Masuk',kt=l?'Tautan untuk membuat kata sandi baru dikirim ke email Anda.':AK.wajib?(d?AK.cara==='persetujuan'?'Buat akun dulu. Setelah dikonfirmasi pengelola, Anda menjadi member dan bisa masuk untuk menghitung RAB.':'Buat akun dulu, lalu langsung mulai menghitung RAB.':'Masuk untuk melanjutkan RAB Anda.'):'Simpan proyek RAB di akun Anda dan buka dari perangkat mana pun.';
  const isiF=`${l?'':`<div style="margin-bottom:18px" ${AK.cara==='tutup'?'hidden':''}>${seg('akm',[['masuk','Masuk'],['daftar','Daftar']],m)}</div>`}${!l&&AK.cara==='tutup'?'<p class="nt" style="margin-bottom:16px">Pendaftaran akun baru sedang ditutup.</p>':''}
    <form id="fak" data-m="${m}"><div style="display:grid;gap:12px">${d?isian('Nama lengkap','nama','text','required maxlength="120" autocomplete="name"')+isian('Perusahaan (boleh kosong)','perusahaan','text','maxlength="120" autocomplete="organization"'):''}${isian('Email','email','email','required autocomplete="email" inputmode="email"')}${l?'':isian('Kata sandi','sandi','password',d?atributSandi():'required autocomplete="current-password"')}</div>${d?`<p id="ak-syarat" class="mut" style="font-size:14.5px;margin-top:6px">${syaratSandi()}</p>`:''}${kirimT(d?'Buat akun':l?'Kirim tautan':'Masuk')}${pesanT()}</form>
    ${l?`<div style="margin-top:12px">${B('akm','Kembali','masuk')}</div>`:!d&&AK.lupa?`<button type="button" class="lk" data-act="akm" data-a="lupa" style="margin-top:8px">Lupa kata sandi?</button>`:''}
    ${d?'<p class="mut" style="font-size:14.5px;margin-top:16px">Nama, perusahaan, email, dan proyek Anda disimpan di database milik pengelola MesaRAB. Pengelola juga bisa melihat kapan Anda terakhir masuk.</p>':''}${!AK.wajib?`<p class="mut" style="font-size:14.5px;margin-top:10px">MesaRAB tetap bisa dipakai tanpa akun. Proyeknya hanya tersimpan di browser ini.</p>`:''}`;
  if(!AK.wajib)return hd(jd,kt)+`<section style="max-width:420px;margin-inline:0">${isiF}</section>`;
  /* halaman pembuka: formulir dan contoh hasil hitungan */
  return`<section class="hero gr"><div class="fm"><div class="gi"><h1>${jd}</h1><p class="mut" style="margin:8px 0 20px">${kt}</p>${isiF}</div></div>${pembuka()}</section>`}
const pembuka=()=>{const W=S.W>=980?S.W*1.15/2.15:S.W;return`<div class="gb"><h2>RAB bangunan, dihitung dari ukurannya</h2><p>Isi panjang, lebar, dan jumlah lantai. Volume, AHSP SE DJBK 47/2026, harga, sampai Excel dan PDF tersusun otomatis.</p>${rumah(Q0,CT.c,CT.p.divs,Math.floor(W-2*Math.max(16,S.W*.022)))}<p style="font-size:14.5px">Contoh rumah kost 2 lantai dengan harga contoh.</p></div>`};
/* hitungan contoh untuk halaman pembuka, dibuat sekali */
const CT={get p(){return this._p??=proyek('Contoh',Q0)},get c(){return this._c??=calc(this.p)}};
async function kirimAkun(form){if(AK.sibuk)return;const f=new FormData(form),m=form.dataset.m,v=k=>String(f.get(k)||'').trim(),alamat=location.origin+location.pathname;AK.salah=AK.info='';AK.sibuk=1;render();let e;const A=AK.sb.auth;
  try{
    if(m==='masuk')({error:e}=await A.signInWithPassword({email:v('email'),password:String(f.get('sandi'))}));
    if(m==='daftar'){const{data,error}=await A.signUp({email:v('email'),password:String(f.get('sandi')),options:{emailRedirectTo:alamat,data:{nama:v('nama'),perusahaan:v('perusahaan')}}});e=error;
      if(!e&&!data.session){AK.mode='masuk';AK.info=(AK.cara==='persetujuan'?'Periksa email Anda dan buka tautan konfirmasinya. Setelah itu pengelola mengonfirmasi akun Anda, lalu Anda bisa masuk. ':'Periksa email Anda, lalu buka tautan konfirmasinya sebelum masuk. ')+'Kalau email ini sudah pernah terdaftar, langsung masuk saja.'}}
    if(m==='lupa'){({error:e}=await A.resetPasswordForEmail(v('email'),{redirectTo:alamat}));if(!e)AK.info='Kalau email ini terdaftar, tautannya sudah dikirim. Periksa juga folder spam.'}
    if(m==='sandi'){({error:e}=await A.updateUser({password:String(f.get('sandi'))}));if(!e){AK.mode='masuk';AK.info='Kata sandi sudah diganti.';if(AK.status==='menunggu'){AK.sibuk=0;await tahan('Kata sandi sudah diganti. ');return}}}
    if(m==='profil'){const p={nama:v('nama'),perusahaan:v('perusahaan')};({error:e}=await AK.sb.from('profil').update({Nama:p.nama,Perusahaan:p.perusahaan}).eq('id',AK.uid));if(!e){AK.profil=p;AK.info='Profil tersimpan.';const a=AK.daftar?.find(x=>x.id===AK.uid);if(a)Object.assign(a,p)}}
  }catch(x){e=x}
  AK.sibuk=0;if(e){console.warn(e);if(m==='daftar')await caraDaftar();AK.salah=m==='daftar'&&AK.cara==='tutup'?'Pendaftaran sedang ditutup oleh pengelola.':pesan(e)}render()}
async function keluar(paksa){
  if(kotor.size&&!paksa){if(COL){clearTimeout(wkt);await kirim()}
    if(kotor.size){buka('yakin',{j:'Keluar sekarang?',p:`${kotor.size} proyek belum tersimpan ke akun. Kalau keluar sekarang, perubahan terakhirnya hilang.`,b:'Tetap keluar',f:()=>keluar(1)});return}}
  const k=KEY;await AK.sb.auth.signOut({scope:'local'}).catch(()=>{});AK.urut++;gantiAkun(null);try{localStorage.removeItem(k)}catch{}toast('Anda sudah keluar')}
