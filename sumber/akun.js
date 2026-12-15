/* ---------- Akun pengguna (Supabase), hanya di luar Claude ---------- */
/* Diatur lewat akun.json. Tanpa alamat dan kunci, MesaRAB berjalan seperti biasa tanpa akun. */
const AK={on:0,sb:null,uid:'',email:'',mode:'masuk',salah:'',info:'',sibuk:0,profil:null,kelola:0,daftar:null,tulis:0,lupa:0,wajib:0,cari:''};
/* wajibMasuk di akun.json: halaman lain baru terbuka setelah masuk */
const terkunci=()=>!!(AK.on&&AK.wajib&&!AK.uid);
const pernah=()=>{try{return!!localStorage.getItem('rab.akun')}catch{return false}},tandai=()=>{try{localStorage.setItem('rab.akun','1')}catch{}};
const PESAN={invalid_credentials:'Email atau kata sandi salah.',email_not_confirmed:'Email belum dikonfirmasi. Buka tautan di email Anda dulu.',user_already_exists:'Email ini sudah terdaftar. Silakan masuk.',email_exists:'Email ini sudah terdaftar. Silakan masuk.',weak_password:'Kata sandi terlalu mudah ditebak. Pakai yang lebih panjang.',same_password:'Kata sandi baru harus berbeda dari yang lama.',signup_disabled:'Pendaftaran sedang ditutup oleh pengelola.',email_provider_disabled:'Pendaftaran dengan email sedang ditutup oleh pengelola.',over_email_send_rate_limit:'Terlalu banyak email dikirim. Coba lagi nanti.',over_request_rate_limit:'Terlalu banyak percobaan. Tunggu beberapa menit.',email_address_not_authorized:'Email konfirmasi tidak bisa dikirim. Hubungi pengelola MesaRAB.',email_address_invalid:'Alamat email tidak benar.',validation_failed:'Alamat email atau kata sandi tidak benar.',user_banned:'Akun ini dinonaktifkan oleh pengelola.'};
const pesan=e=>PESAN[e?.code]||(e?.name==='AuthRetryableFetchError'||/fetch/i.test(e?.message||'')?'Tidak bisa terhubung. Periksa koneksi internet Anda.':'Terjadi kesalahan. Coba lagi.');
const kunciLokal=u=>u?'rab.v1.'+u:'rab.v1';
/* kunci rahasia tidak boleh sampai dipakai di halaman yang bisa dibaca semua orang */
const kunciRahasia=k=>{if(/^sb_secret_/.test(k))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='service_role'}catch{return false}};
async function siapAkun(){
  if(window.claude)return;
  try{const r=await fetch('akun.json',{cache:'no-cache'});if(!r.ok)return;const a=await r.json(),url=String(a.url||'').trim().replace(/\/+$/,''),k=String(a.kunci||'').trim();if(!url||!k)return;
    if(kunciRahasia(k)){console.error('akun.json berisi kunci rahasia. Ganti dengan publishable key, lalu nonaktifkan kunci rahasia itu di Supabase.');return}
    AK.lupa=a.lupaSandi===true;AK.wajib=a.wajibMasuk===true;AK.mode=pernah()?'masuk':'daftar';await muat('pustaka/supabase.js','supabase');
    AK.sb=supabase.createClient(url,k,{auth:{flowType:'pkce'}});AK.on=1;VW.push(['akun','Akun']);V.akun=halAkun;
    AK.sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>gantiAkun(ev,s),0));
    const r2=await Promise.race([AK.sb.auth.getSession(),new Promise(k=>setTimeout(k,4000))]),u=r2?.data?.session?.user;if(u){AK.uid=u.id;AK.email=u.email||'';AK.mode='masuk';KEY=kunciLokal(u.id);tandai()}
  }catch(e){console.warn('Akun tidak tersedia',e)}}
/* tautan dari email: ?token_hash=…&type=email|recovery, berlaku juga di perangkat lain */
const ALAMAT=new URLSearchParams(location.search);
async function periksaTautan(){if(!AK.on)return;const t=ALAMAT.get('token_hash'),y=ALAMAT.get('type'),g=ALAMAT.get('error_code')||ALAMAT.get('error');if(!t&&!g)return;
  history.replaceState(null,'',location.pathname+'#akun');let e=g;
  if(t)try{({error:e}=await AK.sb.auth.verifyOtp({token_hash:t,type:y==='recovery'?'recovery':'email'}))}catch(x){e=x}
  ke('akun');if(e){AK.mode='masuk';AK.salah=/fetch/i.test(e.message||'')?pesan(e):y==='recovery'?'Tautan ini sudah tidak berlaku. Minta tautan baru lewat Lupa kata sandi.':'Tautan ini sudah dipakai atau tidak berlaku lagi. Kalau email sudah dikonfirmasi, langsung masuk saja.';render()}
  else if(y!=='recovery'){if(AK.wajib)ke('otomatis');toast('Email dikonfirmasi. Atur ukuran bangunan untuk mulai menghitung.')}}
/* proyek yang dibuat sebelum masuk ikut dibawa ke akun */
function bawaTamu(){if(!AK.uid)return;let n=0;try{const d=JSON.parse(localStorage.getItem('rab.v1')||'{}');for(const k in d.P||{}){const p=d.P[k];if(p.contoh||S.P[k])continue;S.P[k]={...sehat(p),id:k};delete S.P[k].syn;n++}localStorage.removeItem('rab.v1')}catch{}if(n)toast(`${n} proyek di browser ini dipindahkan ke akun Anda`)}
/* berpindah antara proyek tanpa akun dan proyek milik akun */
const bacaLokal=()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}S.P={};for(const k in d.P||{})try{S.P[k]={...sehat(d.P[k]),id:k}}catch{}return d};
function gantiAkun(ev,s){
  if(!S.siap){setTimeout(()=>gantiAkun(ev,s),300);return}
  if(ev==='PASSWORD_RECOVERY'){AK.mode='sandi';AK.salah=AK.info='';ke('akun')}
  const u=s?.user,id=u?.id||'',baru=id&&terkunci();if(id===AK.uid)return;if(id)tandai();
  clearTimeout(wkt);COL=null;kotor.clear();lepas();simpanLokal();
  const tamu=id&&!AK.uid?Object.values(S.P).filter(p=>!p.contoh):[];
  Object.assign(AK,{uid:id,email:u?.email||'',profil:null,kelola:0,daftar:null,salah:'',cari:''});if(AK.mode!=='sandi')AK.mode='masuk';KEY=kunciLokal(id);const d=bacaLokal();
  for(const p of tamu){delete p.syn;S.P[p.id]=p}
  if(!Object.keys(S.P).length){const c=contoh();S.P[c.id]=c}
  pilih(S.P[d.cur]?d.cur:Object.values(S.P).sort((a,b)=>b.upd-a.upd)[0].id);simpanLokal();
  if(tamu.length){try{localStorage.removeItem('rab.v1')}catch{}toast(`${tamu.length} proyek di browser ini dipindahkan ke akun Anda`)}
  sambung();render(1);if(baru&&AK.mode!=='sandi'){ke('otomatis');scrollTo(0,0);if(!tamu.length)toast('Anda sudah masuk. Atur ukuran bangunan untuk mulai menghitung.')}}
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
async function muatProfil(){const id=AK.uid;try{const[a,b]=await Promise.all([AK.sb.from('profil').select('nama,perusahaan').eq('id',id).maybeSingle(),AK.sb.rpc('saya_pengelola')]);if(id!==AK.uid)return;
    AK.profil=a.data||{nama:'',perusahaan:''};AK.kelola=b.data===true;
    if(AK.kelola){const{data}=await AK.sb.from('profil').select('id,nama,perusahaan,email,dibuat').order('dibuat',{ascending:false}).limit(1000);if(id!==AK.uid)return;AK.daftar=data||[]}
    if(hal==='akun')render()}catch(e){console.warn(e)}}

/* ---------- Halaman Akun ---------- */
const isian=(l,n,t='text',x='')=>`<label><span>${l}</span><input name="${n}" id="ak-${n}" type="${t}" data-bebas ${x}></label>`;
const pesanT=()=>`<div role="status" aria-live="polite">${AK.salah?`<p class="wr" style="margin-top:12px">${h(AK.salah)}</p>`:''}${AK.info?`<p style="margin-top:12px">${h(AK.info)}</p>`:''}</div>`;
const kirimT=t=>`<button class="b p" style="margin-top:16px;width:100%" ${AK.sibuk?'disabled':''}>${AK.sibuk?'Memproses…':t}</button>`;
const tg=d=>new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
const daftarAkun=()=>{const q=AK.cari.toLowerCase().trim(),L=(AK.daftar||[]).filter(a=>!q||`${a.nama} ${a.perusahaan} ${a.email}`.toLowerCase().includes(q));return`<h2 style="margin:36px 0 10px">Daftar akun (${nf(AK.daftar.length)})</h2><input id="cariAk" data-ak="cari" type="search" placeholder="Cari nama, perusahaan, atau email" aria-label="Cari akun" value="${h(AK.cari)}" autocomplete="off" style="max-width:360px;margin-bottom:8px">
  ${L.slice(0,200).map(a=>`<div class="aku"><b>${h(a.nama||'Tanpa nama')}${a.id===AK.uid?' <span class="tag K">Anda</span>':''}</b><span>${h(a.perusahaan||'–')}</span><span class="em">${h(a.email)}</span><span class="mut">${tg(a.dibuat)}</span></div>`).join('')||'<p class="nt">Tidak ada akun yang cocok.</p>'}${L.length>200?`<p class="mut" style="margin-top:10px">Menampilkan 200 dari ${nf(L.length)}. Ketik nama untuk mempersempit.</p>`:''}`};
function halAkun(){const m=AK.mode;
  if(AK.uid&&m==='sandi')return hd('Kata sandi baru',h(AK.email))+`<section style="max-width:420px;margin-inline:0"><form id="fak" data-m="sandi">${isian('Kata sandi baru','sandi','password','required minlength="8" autocomplete="new-password"')}<p class="mut" style="font-size:14.5px;margin-top:6px">Minimal 8 karakter.</p>${kirimT('Simpan kata sandi')}${pesanT()}</form><div style="margin-top:12px">${B('akm','Kembali','masuk')}</div></section>`;
  if(AK.uid)return hd('Akun Anda',h(AK.email),B('akm','Ganti kata sandi','sandi')+B('keluar','Keluar'))+`<section>${AK.profil?`<form id="fak" data-m="profil" style="max-width:640px"><div class="fg w">${isian('Nama','nama','text',`required maxlength="120" autocomplete="name" value="${h(AK.profil.nama)}"`)}${isian('Perusahaan','perusahaan','text',`maxlength="120" autocomplete="organization" value="${h(AK.profil.perusahaan)}"`)}</div><button class="b" style="margin-top:12px" ${AK.sibuk?'disabled':''}>Simpan profil</button>${pesanT()}</form>`:'<p class="mut">Memuat profil…</p>'}
    <p class="nt" style="margin-top:22px">${nf(Object.values(S.P).filter(p=>!p.contoh).length)} proyek di akun ini. Proyek tersimpan otomatis dan bisa dibuka di perangkat lain dengan akun yang sama.</p>${AK.kelola&&AK.daftar?daftarAkun():''}</section>`;
  const d=m==='daftar',l=m==='lupa',jd=d?'Daftar akun':l?'Lupa kata sandi':'Masuk',kt=l?'Tautan untuk membuat kata sandi baru dikirim ke email Anda.':AK.wajib?(d?'Buat akun dulu, lalu langsung mulai menghitung RAB.':'Masuk untuk melanjutkan RAB Anda.'):'Simpan proyek RAB di akun Anda dan buka dari perangkat mana pun.';
  const isiF=`${l?'':`<div style="margin-bottom:18px">${seg('akm',[['masuk','Masuk'],['daftar','Daftar']],m)}</div>`}
    <form id="fak" data-m="${m}"><div style="display:grid;gap:12px">${d?isian('Nama lengkap','nama','text','required maxlength="120" autocomplete="name"')+isian('Perusahaan (boleh kosong)','perusahaan','text','maxlength="120" autocomplete="organization"'):''}${isian('Email','email','email','required autocomplete="email" inputmode="email"')}${l?'':isian('Kata sandi','sandi','password',`required ${d?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"'}`)}</div>${d?'<p class="mut" style="font-size:14.5px;margin-top:6px">Minimal 8 karakter.</p>':''}${kirimT(d?'Buat akun':l?'Kirim tautan':'Masuk')}${pesanT()}</form>
    ${l?`<div style="margin-top:12px">${B('akm','Kembali','masuk')}</div>`:!d&&AK.lupa?`<button type="button" class="lk" data-act="akm" data-a="lupa" style="margin-top:8px">Lupa kata sandi?</button>`:''}
    ${d?'<p class="mut" style="font-size:14.5px;margin-top:16px">Nama, perusahaan, email, dan proyek Anda disimpan di database milik pengelola MesaRAB.</p>':''}${!AK.wajib?`<p class="mut" style="font-size:14.5px;margin-top:10px">MesaRAB tetap bisa dipakai tanpa akun. Proyeknya hanya tersimpan di browser ini.</p>`:''}`;
  if(!AK.wajib)return hd(jd,kt)+`<section style="max-width:420px;margin-inline:0">${isiF}</section>`;
  /* halaman pembuka: formulir dan contoh hasil hitungan */
  const W=S.W>=980?S.W*1.15/2.15:S.W;return`<section class="hero gr"><div class="fm"><div class="gi"><h1>${jd}</h1><p class="mut" style="margin:8px 0 20px">${kt}</p>${isiF}</div></div><div class="gb"><h2>RAB bangunan, dihitung dari ukurannya</h2><p>Isi panjang, lebar, dan jumlah lantai. Volume, AHSP SE DJBK 47/2026, harga, sampai Excel dan PDF tersusun otomatis.</p>${rumah(Q0,CT.c,CT.p.divs,Math.floor(W-2*Math.max(16,S.W*.022)))}<p style="font-size:14.5px">Contoh rumah kost 2 lantai dengan harga contoh.</p></div></section>`}
/* hitungan contoh untuk halaman pembuka, dibuat sekali */
const CT={get p(){return this._p??=proyek('Contoh',Q0)},get c(){return this._c??=calc(this.p)}};
async function kirimAkun(form){if(AK.sibuk)return;const f=new FormData(form),m=form.dataset.m,v=k=>String(f.get(k)||'').trim(),alamat=location.origin+location.pathname;AK.salah=AK.info='';AK.sibuk=1;render();let e;const A=AK.sb.auth;
  try{
    if(m==='masuk')({error:e}=await A.signInWithPassword({email:v('email'),password:String(f.get('sandi'))}));
    if(m==='daftar'){const{data,error}=await A.signUp({email:v('email'),password:String(f.get('sandi')),options:{emailRedirectTo:alamat,data:{nama:v('nama'),perusahaan:v('perusahaan')}}});e=error;
      if(!e&&!data.session){AK.mode='masuk';AK.info='Periksa email Anda, lalu buka tautan konfirmasinya sebelum masuk. Kalau email ini sudah pernah terdaftar, langsung masuk saja.'}}
    if(m==='lupa'){({error:e}=await A.resetPasswordForEmail(v('email'),{redirectTo:alamat}));if(!e)AK.info='Kalau email ini terdaftar, tautannya sudah dikirim. Periksa juga folder spam.'}
    if(m==='sandi'){({error:e}=await A.updateUser({password:String(f.get('sandi'))}));if(!e){AK.mode='masuk';AK.info='Kata sandi sudah diganti.'}}
    if(m==='profil'){const p={nama:v('nama'),perusahaan:v('perusahaan')};({error:e}=await AK.sb.from('profil').update(p).eq('id',AK.uid));if(!e){AK.profil=p;AK.info='Profil tersimpan.';const a=AK.daftar?.find(x=>x.id===AK.uid);if(a)Object.assign(a,p)}}
  }catch(x){e=x}
  AK.sibuk=0;if(e){console.warn(e);AK.salah=pesan(e)}render()}
async function keluar(paksa){
  if(kotor.size&&!paksa){if(COL){clearTimeout(wkt);await kirim()}
    if(kotor.size){buka('yakin',{j:'Keluar sekarang?',p:`${kotor.size} proyek belum tersimpan ke akun. Kalau keluar sekarang, perubahan terakhirnya hilang.`,b:'Tetap keluar',f:()=>keluar(1)});return}}
  const k=KEY;await AK.sb.auth.signOut({scope:'local'}).catch(()=>{});gantiAkun('SIGNED_OUT',null);try{localStorage.removeItem(k)}catch{}toast('Anda sudah keluar')}
