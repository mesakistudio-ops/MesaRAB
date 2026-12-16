/* ---------- Muat data AHSP SE 47/SE/Dk/2026 ---------- */
Object.values(AH).forEach(a=>{a.bid='LS'});
const BERKAS=[['harga-dasar.json',230],['ahsp-cipta-karya.json',603],['ahsp-bina-marga.json',314]];
function pasang([H,CK,BM]){
  for(const[id,t,n,u,p=null,src='',x='']of H)RES[id]={id,t,n,u,p,src,...(x?{x}:{})};
  for(const[bid,L]of[['CK',CK],['BM',BM]])for(const[id,kode,n,u,hal,k,st='',ref='',cat='']of L)AH[id]={id,bid,kode,n,u,hal,k,st,ref,cat}}
const kd=a=>a.kode?({CK:'CK ',BM:'BM ',IN:'INT '})[a.bid]+a.kode:a.id;
async function muatAHSP(maju){let byte=0;const tot=BERKAS.reduce((s,b)=>s+b[1],0)*1024;
  pasang(await Promise.all(BERKAS.map(async([f])=>{const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);if(!r.body)return r.json();
    const rd=r.body.getReader(),b=[];for(;;){const{done,value}=await rd.read();if(done)break;b.push(value);byte+=value.length;maju?.(Math.min(99,Math.round(byte/tot*100)))}
    return JSON.parse(await new Blob(b).text())})))}
