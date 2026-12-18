/* ---------- Excel berumus ---------- */
const xl=s=>String(s).trim().replace(/,/g,'.').replace(/[×x]/gi,'*').replace(/[:÷]/g,'/').replace(/−/g,'-').replace(/\s+/g,'').replace(/\bd\(/gi,'0.006165*POWER2(').replace(/akar\(/gi,'SQRT(').replace(/sqrt\(/gi,'SQRT(').replace(/\bpi\b/gi,'PI()').replace(/0\.006165\*POWER2\(([^()]+)\)/g,'0.006165*($1)^2');
async function buatExcel(EJ,p){
  const c=calc(p),wb=new EJ.Workbook();wb.creator='MesaRAB';
  const BR='FF02435F',bd={bottom:{style:'thin',color:{argb:'FFCFDAE0'}}},blue={color:{argb:'FF0A4BD0'}},rpf='#,##0',vf='#,##0.00',pf='0.00%';
  const sh=(n,w,land)=>{const s=wb.addWorksheet(n,{pageSetup:{paperSize:9,orientation:land?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0},views:[{showGridLines:false}]});s.columns=w.map(x=>({width:x}));return s};
  const jd=(s,t)=>{s.addRow([t]).font={bold:true,size:15};s.addRow([p.nama+(p.lokasi?', '+p.lokasi:'')+(p.tahun?', tahun '+p.tahun:'')]);s.addRow([])};
  const th=(s,a)=>{const r=s.addRow(a);r.eachCell({includeEmpty:true},x=>{x.font={bold:true,color:{argb:'FFFFFFFF'}};x.fill={type:'pattern',pattern:'solid',fgColor:{argb:BR}};x.alignment={wrapText:true,vertical:'middle'}});return r};
  const f=(formula,result)=>({formula,result});
  const K=sh('Rekap',[7,46,22,12]),E=sh('RAB',[7,52,13,11,18,20,10,18]),Vs=sh('Volume',[6,42,14,14,11,11,11,13,6,11,12,14],1),DB=[...new Set([...Object.keys(KGM).map(Number),...(p.besi||[]).flatMap(e=>e.R.flatMap(r=>[ev(r.d).v,ev(r.db).v]))])].filter(d=>d>0).sort((a,b)=>b-a),Bs=p.besi?.length?sh('Pembesian',[5,42,12,10,7,11,7,11,11,11,...DB.map(()=>8),10,10,12,12],1):null,A=sh('AHSP',[12,50,13,12,18,18]),Hs=sh('Harga',[12,50,12,18,10,18,24]),N=sh('Kebutuhan',[10,44,16,12,18,20]),Jd=sh('Jadwal',[34,10,10,10,...Array(60).fill(7)],1);
  /* Harga */
  jd(Hs,'Harga satuan dasar');Hs.addRow(['','Faktor upah',p.set.fu]);Hs.addRow(['','Faktor bahan',p.set.fb]);Hs.addRow(['','Faktor alat',p.set.fa]);[4,5,6].forEach(r=>Hs.getCell('C'+r).font=blue);Hs.addRow([]);
  th(Hs,['Kode','Uraian','Satuan','Harga dasar','Faktor','Harga dipakai','Sumber']);const hr={},pk={},turun=[];
  /* hanya harga yang dipakai RAB ini, berikut harga dasar dari harga turunan */
  const ambil=id=>{if(pk[id]||!c.R[id])return;pk[id]=1;const x=p.hg[id]==null&&c.R[id].x;if(x&&x[0]!=='@')ambil(x.split(':')[1])};for(const id in c.used)c.A[id].k.forEach(k=>ambil(k[0]));
  for(const t of'uba')for(const r of Object.values(c.R).filter(r=>r.t===t&&pk[r.id])){const n=Hs.rowCount+1,x=p.hg[r.id]==null&&r.x,d=x?c.hr(r.id):c.no(r.id)?null:p.hg[r.id]??r.p,fr={u:4,b:5,a:6}[t];const w=Hs.addRow([r.id,r.n,r.u,d,x?1:f(`$C$${fr}`,p.set[FK[t]]),f(`ROUND(D${n}*E${n},0)`,c.hr(r.id)),p.hg[r.id]!=null||p.res[r.id]?'Diisi sendiri':x?'Turunan':c.no(r.id)?'Belum ada harga':r.src==='v'?'Lampiran V':'Contoh']);if(!x)w.getCell(4).font=blue;w.getCell(4).numFmt=w.getCell(6).numFmt=rpf;w.eachCell(y=>y.border=bd);hr[r.id]=n;if(x)turun.push([n,x])
    if(c.no(r.id)&&!x)w.getCell(4).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFFFE9A8'}}}
  /* AHSP */
  jd(A,'Analisa harga satuan pekerjaan');A.addRow(['','Biaya umum dan keuntungan',p.set.buk/100]);A.getCell('C4').numFmt='0.0%';A.getCell('C4').font=blue;A.addRow(['','Pembulatan harga satuan (Rp)',p.set.bh||1]);A.getCell('C5').font=blue;A.addRow([]);
  const ar={},dr={},vc={},ks={},anak={};
  const urutK=id=>{const a=c.A[id];return({IN:'0',CK:'1',BM:'2'}[a.bid]||'3')+(a.kode||a.id).replace(/\d+/g,x=>x.padStart(4,'0'))};
  for(const id of Object.keys(c.used).sort((x,y)=>urutK(x)<urutK(y)?-1:1)){const a=c.A[id],g=c.hp(id),q=A.addRow([kd(a),a.n,'Volume',0,'per '+a.u]);q.font={bold:true};q.getCell(4).numFmt=vf;vc[id]=q.number;th(A,['Kode','Komponen','Koefisien','Satuan','Harga','Jumlah']);const sub=[];
    for(const[t,nm]of[['u','A. Tenaga kerja'],['b','B. Bahan'],['a','C. Peralatan']]){const L=a.k.filter(k=>c.R[k[0]]?.t===t);A.addRow(['',nm]).font={bold:true};const s0=A.rowCount+1;
      for(const[k,v,nm2]of L){const n=A.rowCount+1,hh=c.hr(k),w=A.addRow([k,nm2||c.R[k].n,v,c.R[k].u,f(`Harga!F${hr[k]}`,hh),f(`C${n}*E${n}`,v*hh)]);w.getCell(3).font=blue;w.getCell(3).numFmt='0.0000##';w.getCell(5).numFmt=w.getCell(6).numFmt='#,##0.00';w.eachCell(x=>x.border=bd);const x=p.hg[k]==null&&c.R[k].x;if(x&&x[0]==='@')(anak[x.slice(1)]??=[]).push([n,id]);else if(x&&x[0]==='/')(ks[x.split(':')[1]]??=[]).push([n,id,'/'+x.slice(1).split(':')[0]]);else(ks[k]??=[]).push([n,id])}
      const n=A.rowCount;const w=A.addRow(['','Jumlah '+nm.slice(3).toLowerCase(),'','','',L.length?f(`SUM(F${s0}:F${n})`,g[t]):0]);w.getCell(6).numFmt='#,##0.00';sub.push(n+1)}
    const n=A.rowCount;[['D. Jumlah (A+B+C)',f(sub.map(x=>'F'+x).join('+'),g.d)],['E. Biaya umum dan keuntungan',f(`F${n+1}*$C$4`,g.e)],['F. Harga satuan pekerjaan',f(`ROUND((F${n+1}+F${n+2})/$C$5,0)*$C$5`,g.f)]].forEach(([t,v])=>{const w=A.addRow(['',t,'','','',v]);w.font={bold:true};w.getCell(6).numFmt='#,##0.00'});ar[id]=n+3;dr[id]=n+1;A.addRow([])}
  for(const[n,x]of turun){const m=/^([/*])([\d.]+):(.+)$/.exec(x);Hs.getCell('D'+n).value=f(m?`F${hr[m[3]]}${m[1]}${m[2]}`:`AHSP!F${dr[x.slice(1)]}`,Hs.getCell('F'+n).value.result)}
  /* Volume */
  jd(Vs,'Perhitungan volume');
  {const a=th(Vs,['No','Uraian','Panjang','','Lebar','Tinggi','Tebal','Luas','','Jumlah','Faktor','Jumlah']),b=th(Vs,['','',"Sumbu Y (m')","Sumbu X (m')","(m')","(m')","(m')","(m'/m2/m3)",'','Banyak','','Hasil']),n=a.number;
   for(const m of[`A${n}:A${n+1}`,`B${n}:B${n+1}`,`C${n}:D${n}`,`H${n}:I${n}`,`H${n+1}:I${n+1}`,`K${n}:K${n+1}`])Vs.mergeCells(m);[a,b].forEach(r=>r.eachCell({includeEmpty:true},(x,k)=>{x.alignment={wrapText:true,vertical:'middle',horizontal:k>2?'center':'left'};x.border={top:{style:'thin',color:{argb:'FFFFFFFF'}},left:{style:'thin',color:{argb:'FFFFFFFF'}},bottom:{style:'thin',color:{argb:'FFFFFFFF'}},right:{style:'thin',color:{argb:'FFFFFFFF'}}}}));Vs.views=[{state:'frozen',ySplit:n+1,showGridLines:false}]}
  const vr=[],isi=x=>{const e=ev(x);return e.e?null:e.bad?String(x):/^[\d.,]+$/.test(String(x).trim())?e.v:xl(x).includes('POWER2')?e.v:f(xl(x),e.v)};
  /* Pembesian: kebutuhan besi per m3 beton tiap elemen, susunannya seperti backup pembesian */
  const eb={},link=[],jml=[],smb=[],bR=new Map(),nV={};
  if(Bs){const cl=k=>Bs.getColumn(k).letter,g0=11,g1=g0+DB.length-1,cM=g1+1;jd(Bs,'Kebutuhan besi per m3 beton');
    const a=th(Bs,['No','Elemen','Penampang','Volume','Tulangan','','Beugel','','','','Berat satuan besi (kg)',...DB.slice(1).map(()=>''),'Berat besi (kg)','','','']),b=th(Bs,['','','(m2)','(m3)','Ø',"Pnjng/m'",'Ø','Pnjng/bh',"Pnjng/m'","Jumlah/m'",...DB,"/ m'",'/ m3','Ø ≥ 12 / m3','Ø < 12 / m3']),w0=th(Bs,['','','','','','','','','','',...DB.map(kgm),'','','','']),H=b.number,W=w0.number,gr={style:'thin',color:{argb:'FFFFFFFF'}};
    for(const m of[`A${H-1}:A${W}`,`B${H-1}:B${W}`,`E${H-1}:F${H-1}`,`G${H-1}:J${H-1}`,`${cl(g0)}${H-1}:${cl(g1)}${H-1}`,`${cl(cM)}${H-1}:${cl(cM+3)}${H-1}`])Bs.mergeCells(m);
    [a,b,w0].forEach(r=>r.eachCell({includeEmpty:true},(x,k)=>{x.alignment={wrapText:true,vertical:'middle',horizontal:k===2?'left':'center'};x.border={top:gr,left:gr,bottom:gr,right:gr};if(k>=g0&&k<=g1)x.numFmt=r===b?'"Ø "0.##':'0.000'}));Bs.views=[{state:'frozen',xSplit:2,ySplit:W,showGridLines:false}];
    const hd=`$${cl(g0)}$${H}:$${cl(g1)}$${H}`;
    p.besi.forEach((e,i)=>{const E=elemenBesi(e),r0=Bs.rowCount+1;let a0=0;
      e.R.forEach((r,k)=>{const n=Bs.rowCount+1,x=E.L[k],punya=!ev(r.a).e;if(punya&&!a0)a0=n;
        const w=Bs.addRow([k?'':i+1,k?r.k:e.n+(e.R.length>1&&r.k?', '+r.k:''),punya?isi(r.a):a0?f(`C${a0}`,x.a):null,f(`C${n}*1`,x.a),isi(r.d),isi(r.j),isi(r.db),isi(r.pb),f(`H${n}*J${n}`,x.lb),isi(r.jb),...DB.map((d,m)=>{const c=cl(g0+m);return f(`IF($E${n}=${c}$${H},$F${n}*${c}$${W},0)+IF($G${n}=${c}$${H},$I${n}*${c}$${W},0)`,(x.d===d?x.u:0)+(x.db===d?x.b:0))}),f(`SUM(${cl(g0)}${n}:${cl(g1)}${n})`,x.m),f(`IF(D${n}>0,${cl(cM)}${n}/D${n},0)`,x.q),...['>=12','<12'].map((s,q)=>f(`IF(D${n}>0,SUMIF(${hd},"${s}",$${cl(g0)}${n}:$${cl(g1)}${n})/D${n},0)`,x.a>0?((q?x.d<12:x.d>=12)?x.u/x.a:0)+((q?x.db<12:x.db>=12)?x.b/x.a:0):0))]);
        for(const k of[3,5,6,7,8,10])w.getCell(k).font=blue;for(const k of[3,4,6,8,9,10])w.getCell(k).numFmt='#,##0.00##';for(let k=g0;k<=g1;k++)w.getCell(k).numFmt='0.000;-0.000;';for(let k=cM;k<cM+4;k++)w.getCell(k).numFmt=vf;w.eachCell({includeEmpty:true},y=>y.border=bd)});
      const r1=Bs.rowCount,E2=E;if(e.R.length>1){const w=Bs.addRow(['','Jumlah '+e.n,...Array(cM-1).fill('').slice(1),...[E2.q,E2.S,E2.P].map((v,q)=>f(`SUM(${cl(cM+1+q)}${r0}:${cl(cM+1+q)}${r1})`,v))]);w.font={bold:true};for(let k=cM;k<cM+4;k++)w.getCell(k).numFmt=vf;w.eachCell({includeEmpty:true},y=>y.border=bd)}
      eb[e.id]=c=>e.R.length?`SUM(Pembesian!${cl(cM+1+(c==='S'?1:c==='P'?2:0))}${r0}:${cl(cM+1+(c==='S'?1:c==='P'?2:0))}${r1})`:'0'})}
  p.divs.forEach((d,i)=>{const t=Vs.addRow([abjad(i),d.n]);t.font={bold:true,size:12};vr.push(d.items.map((it,j)=>{const x=c.divs[i].items[j];Vs.addRow([j+1,it.n]).font={bold:true};const s0=Vs.rowCount+1;
      for(const r of it.vol){if(r.e===undefined)continue;const v=rowVal(r),n=Vs.rowCount+1,w=Vs.addRow(['',(r.m?'Dikurangi ':'')+(r.k||'Tulangan')+', volume beton × besi per m3','','','','','',r.vi?v.V:isi(r.vb),'m3',null,eb[r.e]?f(eb[r.e](r.c),v.q):0,f(`${r.m?'-':''}H${n}*K${n}`,v.v)]);bR.set(r,n);if(r.vi)link.push([n,r.vi,v.V]);w.getCell(8).numFmt=w.getCell(11).numFmt=w.getCell(12).numFmt=vf;w.eachCell({includeEmpty:true},y=>y.border=bd)}
      for(const r of it.vol){if(!r.tot)continue;const t=TOT[r.tot],n=Vs.rowCount+1,w=Vs.addRow(['',(r.k||'Jumlah')+' ('+t.L.join(', ')+')','','','','','','','','','',rowVal(r).v]);bR.set(r,n);jml.push([n,t.id,rowVal(r).v,r.m]);w.getCell(12).numFmt=vf;w.eachCell({includeEmpty:true},y=>y.border=bd)}
      for(const r of it.vol){if(!polos(r))continue;const n=Vs.rowCount+1,v=rowVal(r);bR.set(r,n);const w=Vs.addRow(['',(r.m?'Dikurangi ':'')+r.k,...UKUR.map(k=>isi(r[k])),f(`IF(COUNT(C${n}:G${n})=0,"",PRODUCT(IF(COUNT(C${n}:D${n})=0,1,SUM(C${n}:D${n})),E${n}:G${n}))`,v.c?v.u:''),f(`IF(COUNT(C${n}:G${n})=0,"",CHOOSE(MIN(1,COUNT(C${n}:D${n}))+COUNT(E${n}:G${n}),"m'","m2","m3","?"))`,v.c?["m'",'m2','m3','?'][v.c-1]:''),isi(r.n),isi(r.f),f(`${r.m?'-':''}PRODUCT(H${n},J${n}:K${n})`,v.v)]);
        for(const k of[3,4,5,6,7,10,11]){w.getCell(k).font=blue;w.getCell(k).numFmt='#,##0.00##'}w.getCell(8).numFmt=w.getCell(12).numFmt=vf;w.eachCell({includeEmpty:true},y=>y.border=bd)}
      /* baris terhubung: ukurannya rumus ke uraian sumber, diisi setelah semua uraian ditulis */
      for(const r of it.vol){if(r.iv===undefined)continue;const v=rowVal(r),s=IX[r.iv],n=Vs.rowCount+1,ff=!ev(r.f).e,w=Vs.addRow(['',(r.m?'Dikurangi ':'')+(r.k||'Dari uraian lain')+(s?` (${r.g?AMB[r.g][0].toLowerCase()+' ':''}${NX[r.iv]} ${s.n})`:''),'','','','','',v.V,r.g?AMB[r.g][1]:s&&(c.A[s.a]?c.A[s.a].u:s.u)||'','',isi(r.f),f(`${r.m?'-':''}H${n}${ff?`*K${n}`:''}`,v.v)]);
        bR.set(r,n);smb.push([n,r,v.V]);w.getCell(11).font=blue;w.getCell(11).numFmt='#,##0.00##';w.getCell(8).numFmt=w.getCell(12).numFmt=vf;w.eachCell({includeEmpty:true},y=>y.border=bd)}
      const n=Vs.rowCount,w=Vs.addRow(['','Volume','','','','','','','','',x.u||'',it.vol.length?f(`ROUND(ROUND(MAX(0,SUM(L${s0}:L${n})),6),2)`,x.v):0]);w.font={bold:true};w.getCell(12).numFmt=vf;nV[it.id]=n+1;return n+1}))});
  for(const[n,L,v,m]of jml)if(L.length)Vs.getCell('L'+n).value=f((m?'-(':'')+L.map(id=>'L'+nV[id]).join('+')+(m?')':''),v);
  for(const[n,r,v]of smb){const s=IX[r.iv];if(!s)continue;const R=s.vol.filter(a=>cocokR(s,r,a)&&(!r.g||polos(a)));
    Vs.getCell('H'+n).value=!r.g&&!r.ru?f('L'+nV[r.iv],v):R.length?f(R.map(a=>{const m=bR.get(a);if(!r.g)return'L'+m;const y=k=>!ev(a[k]).e&&!ev(a[k]).bad,L=y('p')||y('x')?`SUM(C${m}:D${m})`:'',l=y('l')?'E'+m:'0',t=y('t')?'F'+m:'0',b=y('b')?'G'+m:'0',u=r.g==='n'?'1':r.g==='pj'?L||'0':r.g==='ls'?`${L||0}*${l}`:r.g==='s2'?`${L||0}*2*${t}`:r.g==='s3'?`${L||0}*(2*${t}+${l})`:L?`2*(${L}+${l})*${y('t')?t:b}`:`2*(${l}+${b})*${t}`;
      return DIM.some(y)?(a.m?'-':'')+u+(y('n')?`*J${m}`:'')+(y('f')?`*K${m}`:''):'0'}).join('+').replace(/\+-/g,'-'),v):0}
  for(const[n,id,v]of link)if(nV[id])Vs.getCell('H'+n).value=f(`L${nV[id]}`,v);
  /* RAB */
  jd(E,'Rencana anggaran biaya');th(E,['No','Uraian pekerjaan','Volume','Satuan','Harga satuan (Rp)','Jumlah (Rp)','Bobot','Kode AHSP']);const st=[],rows=[],by={};
  p.divs.forEach((d,i)=>{const t=E.addRow([abjad(i),d.n]);t.font={bold:true};t.eachCell({includeEmpty:true},x=>x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFEDF2F4'}});const s0=E.rowCount+1;
    d.items.forEach((it,j)=>{const x=c.divs[i].items[j],n=E.rowCount+1,w=E.addRow([j+1,it.n,f(`Volume!L${vr[i][j]}`,x.v),x.u||'',x.a?f(`AHSP!F${ar[it.a]}`,x.h):x.h,f(`ROUND(ROUND(C${n}*E${n},4),0)`,x.j),0,x.a?kd(x.a):'']);w.getCell(3).numFmt=vf;w.getCell(5).numFmt=w.getCell(6).numFmt=rpf;w.eachCell(y=>y.border=bd);rows.push([n,x.j]);if(x.a)(by[it.a]??=[]).push(n)});
    const n=E.rowCount,w=E.addRow(['',`Jumlah ${abjad(i)}`,'','','',d.items.length?f(`SUM(F${s0}:F${n})`,c.divs[i].t):0]);w.font={bold:true};w.getCell(6).numFmt=rpf;st.push(n+1)});
  const tr=E.rowCount+2;E.addRow([]);const tt=E.addRow(['','Jumlah pekerjaan','','','',st.length?f(st.map(x=>'F'+x).join('+'),c.sum):0]);tt.font={bold:true,size:12};tt.getCell(6).numFmt=rpf;
  [...rows,...st.map((n,i)=>[n,c.divs[i].t])].forEach(([n,j])=>{const x=E.getCell('G'+n);x.value=f(`IF($F$${tr}=0,0,F${n}/$F$${tr})`,c.sum?j/c.sum:0);x.numFmt=pf});
  for(const id in c.used)A.getCell('D'+vc[id]).value=f([...(by[id]||[]).map(n=>'RAB!C'+n),...(anak[id]||[]).map(([r,i])=>`C${r}*D${vc[i]}`)].join('+'),c.used[id].v);
  /* Rekap */
  jd(K,'Rekapitulasi rencana anggaran biaya');if(p.pemilik)K.addRow(['','Pemilik pekerjaan: '+p.pemilik]);th(K,['No','Uraian pekerjaan','Jumlah (Rp)','Bobot']);const k0=K.rowCount+1;
  p.divs.forEach((d,i)=>{const w=K.addRow([abjad(i),d.n,f('RAB!F'+st[i],c.divs[i].t),f('RAB!G'+st[i],c.sum?c.divs[i].t/c.sum:0)]);w.getCell(3).numFmt=rpf;w.getCell(4).numFmt=pf;w.eachCell(x=>x.border=bd)});
  const kn=K.rowCount,kr=(t,v,b)=>{const w=K.addRow(['',t,v]);w.getCell(3).numFmt=rpf;if(b)w.font={bold:true};return w.number};
  const a1=kr('Jumlah pekerjaan',p.divs.length?f(`SUM(C${k0}:C${kn})`,c.sum):0,1);let a2=0;
  if(p.set.smkk)a2=kr('Biaya penerapan SMKK',0);
  const a3=kr('Jumlah sebelum PPN',f(`C${a1}${a2?'+C'+a2:''}`,c.sub),1),a4=kr(`PPN ${nx(p.set.ppn)}%`,f(`ROUND(C${a3}*${p.set.ppn}/100,0)`,c.ppn)),a5=kr('Jumlah total',f(`C${a3}+C${a4}`,c.tot),1),a6=kr('Dibulatkan',f(`FLOOR(C${a5},${p.set.bt||1})`,c.bulat),1);
  K.getRow(a6).font={bold:true,size:14};K.addRow(['','Terbilang (nilai saat diunduh): '+terbilang(c.bulat)]).getCell(2).alignment={wrapText:true};
  if(a2){K.addRow([]);K.addRow(['','Rincian biaya penerapan SMKK']).font={bold:true};th(K,['No','Uraian','Jumlah (Rp)','Vol.','Satuan','Harga (Rp)']);K.getColumn(5).width=10;K.getColumn(6).width=16;const s0=K.rowCount+1;p.smkk.forEach((s,i)=>{const n=K.rowCount+1,w=K.addRow([i+1,s.n,f(`ROUND(D${n}*F${n},0)`,Math.round(s.v*s.h)),s.v,s.u,s.h]);w.getCell(3).numFmt=w.getCell(6).numFmt=rpf;w.getCell(4).font=w.getCell(6).font=blue;w.eachCell(x=>x.border=bd)});K.getCell('C'+a2).value=f(`SUM(C${s0}:C${K.rowCount})`,c.smk)}
  K.addRow([]);K.addRow(['','Disusun oleh','Diperiksa oleh','Disetujui oleh']);K.addRow([]);K.addRow([]);K.addRow([]);K.addRow(['',p.penyusun||'(....................)',p.periksa||'(....................)',p.setuju||'(....................)']);
  /* Kebutuhan */
  jd(N,'Kebutuhan bahan, upah, dan alat');for(const[t,nm]of[['u','Upah'],['b','Bahan'],['a','Alat']]){const L=c.need.filter(x=>x.r.t===t);if(!L.length)continue;N.addRow([nm]).font={bold:true};th(N,['Kode','Uraian','Kebutuhan','Satuan','Harga (Rp)','Jumlah (Rp)']);const s0=N.rowCount+1;
    for(const x of L){const n=N.rowCount+1,w=N.addRow([x.id,x.r.n,f(ks[x.id].map(([r,id,b=''])=>`AHSP!C${r}*AHSP!D${vc[id]}${b}`).join('+'),x.q),x.r.u,f('Harga!F'+hr[x.id],x.h),f(`C${n}*E${n}`,x.j)]);w.getCell(3).numFmt=vf;w.getCell(5).numFmt=w.getCell(6).numFmt=rpf;w.eachCell(y=>y.border=bd)}
    const w=N.addRow(['','Jumlah '+nm.toLowerCase(),'','','',f(`SUM(F${s0}:F${N.rowCount})`,c.gt[t])]);w.font={bold:true};w.getCell(6).numFmt=rpf;N.addRow([])}
  /* Jadwal */
  if(p.divs.length){const J=jadwal(p,c),cl=i=>Jd.getColumn(i).letter;jd(Jd,'Jadwal dan kurva S');th(Jd,['Pekerjaan','Bobot','Mulai','Lama',...J.wk.map((_,i)=>i+1)]);const s0=5;
    p.divs.forEach((d,i)=>{const n=Jd.rowCount+1,b=c.sum?c.divs[i].t/c.sum:0,w=Jd.addRow([d.n,f('RAB!G'+st[i],b),d.s,d.w,...J.wk.map((_,k)=>{const C=cl(k+5),on=k+1>=d.s&&k+1<d.s+d.w;return f(`IF(AND(${C}$4>=$C${n},${C}$4<$C${n}+$D${n}),$B${n}/$D${n},0)`,on?b/d.w:0)})]);w.getCell(3).font=w.getCell(4).font=blue;w.getCell(2).numFmt=pf;for(let k=0;k<J.W;k++){const x=w.getCell(k+5);x.numFmt='0.0%;;';if(k+1>=d.s&&k+1<d.s+d.w)x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFBFD8E4'}}}});
    const e=Jd.rowCount,ra=Jd.addRow(['Rencana','','','',...J.wk.map((v,k)=>f(`SUM(${cl(k+5)}${s0}:${cl(k+5)}${e})`,v/100))]),rb=Jd.addRow(['Rencana kumulatif','','','',...J.cum.map((v,k)=>f(k?`${cl(k+4)}${e+2}+${cl(k+5)}${e+1}`:`${cl(5)}${e+1}`,v/100))]),rc=Jd.addRow(['Realisasi kumulatif','','','',...J.wk.map((_,k)=>p.real[k+1]!=null?p.real[k+1]/100:null)]);
    Jd.addRow(['Deviasi','','','',...J.cum.map((v,k)=>f(`IF(${cl(k+5)}${e+3}="","",${cl(k+5)}${e+3}-${cl(k+5)}${e+2})`,p.real[k+1]!=null?(p.real[k+1]-v)/100:''))]);[ra,rb,rc,Jd.lastRow].forEach(r=>{r.font={bold:true};r.eachCell((x,k)=>{if(k>4)x.numFmt='0.0%'})});rc.eachCell((x,k)=>{if(k>4)x.font=blue});Jd.views=[{state:'frozen',xSplit:1,ySplit:4,showGridLines:false}]}
  wb.eachSheet(w=>w.eachRow({includeEmpty:false},r=>r.eachCell({includeEmpty:false},x=>{if(x.isMerged&&x.master!==x)return;const q=x.font||{};x.font={...q,name:'Century Gothic',family:2,size:q.size?q.size-1:10}})));
  E.views=[{state:'frozen',ySplit:4,showGridLines:false}];E.pageSetup.printTitlesRow='4:4';
  return new Uint8Array(await wb.xlsx.writeBuffer())}

/* ---------- PDF ---------- */
/* huruf yang sama dengan tampilan, ditanam dari <style id="huruf"> */
function hurufPDF(d){const b=[...document.getElementById('huruf').textContent.matchAll(/base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]);
  ['normal','bold'].forEach((g,i)=>{d.addFileToVFS(`mesa-${g}.ttf`,b[i]);d.addFont(`mesa-${g}.ttf`,'MesaGothic',g)});return'MesaGothic'}
/* ---------- Susunan rincian untuk PDF ----------
   Kelompok, subkelompok, dan elemen bernomor 1 ; 2.1 ; 2.3.1 ; 2.3.1.1. Semua uraian RAB masuk tepat satu kali. */
const KLP=[['1','Pekerjaan persiapan'],['2','Pekerjaan struktur',[['21','Pekerjaan tanah, pondasi garis, dan urugan'],['22','Pekerjaan struktur pondasi beton'],['23','Pekerjaan struktur sloof beton'],['24','Pekerjaan struktur kolom beton'],['25','Pekerjaan struktur balok beton'],['26','Pekerjaan struktur plat dan tangga beton'],['27','Pekerjaan rangka plafon dan rangka atap'],['28','Pekerjaan pelengkap struktur beton']]],
  ['3','Pekerjaan finishing arsitektur',[['31','Pekerjaan lantai dan finishing'],['32','Pekerjaan dinding dan finishing'],['33','Pekerjaan kusen, pintu, dan jendela',{a:'Pekerjaan pintu',b:'Pekerjaan jendela'}],['34','Pekerjaan finishing plafon dan atap',{a:'Pekerjaan finishing plafon',b:'Pemasangan penutup atap'}]]],
  ['4','Pekerjaan mekanikal dan elektrikal',[['41','Pemasangan instalasi listrik dan lampu'],['42','Pemasangan instalasi stop kontak']]],['5','Pekerjaan plambing dan sanitasi',[['51','Pemasangan jaringan air bersih'],['52','Pemasangan jaringan air kotor, air hujan, dan tinja']]],['6','Pekerjaan akhir']];
const PRK={};for(const[k,l]of Object.entries({1:'bersih bouw kerja scaf',21:'gali1 gali2 pond aanst kembali',24:'prak',27:'rpl rat',28:'vib bong',31:'tanah padat lt ltk plint',32:'ddg plst aci kdd cl cd',33:'kus','33a':'ptu pkm pkmm roll kun eng','33b':'jdl ejd kait','34a':'plf lis cp','34b':'atp nok lsp tal wp cls',41:'ilp lmp skl mcb gnd',42:'isk stk',51:'pa krn shw wst tdn pmp',52:'pk pb fd klo sep res',6:'akhir'}))l.split(' ').forEach(x=>PRK[x]=k);
const unsur=n=>/telapak|poer|footplat|pile ?cap|tiang pancang|bore/i.test(n)?'22':/sloof/i.test(n)?'23':/kolom|pedestal/i.test(n)?'24':/balok|ring ?ba/i.test(n)?'25':/plat|pelat|dak|tangga|bordes/i.test(n)?'26':/pondasi/i.test(n)?'22':'28';
function letak(d,it,a){const n=it.n,D=d.n.toLowerCase(),r=it.pr;
  if(r==='pasir')return/lantai/i.test(n)?'31':'21';if(r==='lk')return/struktur|beton/.test(D)&&!/rabat/i.test(n)?'22':'31';if(r==='beton'||/^([ts][SP]|b[TSKBPG])$/.test(r||''))return unsur(n);if(PRK[r])return PRK[r];
  const t=n+' '+(a?.n||'');
  return/persiapan/.test(D)?'1':/tanah|pondasi/.test(D)?(/telapak|poer/i.test(n)&&/beton|besi|tulangan|bekisting/i.test(n)?'22':'21'):/struktur|beton/.test(D)?unsur(n):/pengecatan|^cat\b/.test(D)?/plafon|langit/i.test(n)?'34a':/lisplank|atap/i.test(n)?'34b':/pintu|kusen|jendela/i.test(n)?'33':'32':/dinding/.test(D)?'32':/pintu|jendela|kusen/.test(D)?/kusen/i.test(n)?'33':/jendela|ventilasi/i.test(n)?'33b':'33a':/plafon/.test(D)?/rangka/i.test(n)?'27':'34a':/atap/.test(D)?/rangka|reng|kuda/i.test(n)?'27':'34b':/lantai/.test(D)?'31'
    :/sanitasi|plambing|plumbing/.test(D)?/kotor|bekas|tinja|hujan|kloset|septic|resapan|drain|buang/i.test(t)?'52':'51':/listrik|elektrikal/.test(D)?/stop ?kontak/i.test(n)?'42':'41':/akhir/.test(D)?'6':''}
function susunRAB(p,c){if(p.q?.int)return susunRABI(p,c);const W={},lain=[];const wadah=k=>W[k]??={I:[],G:[]};
  p.divs.forEach((d,i)=>{let sendiri;d.items.forEach((it,j)=>{const z=c.divs[i].items[j],x={it,z},k=letak(d,it,z.a);if(!k){if(!sendiri)lain.push(sendiri={t:d.n,I:[]});sendiri.I.push(x);return}
    if(!/^2[2-6]$/.test(k)||it.pr==='prak'){wadah(k).I.push(x);return}
    /* elemen beton: tiap uraian beton membuka satu elemen, lalu bekisting dan tulangannya mengikuti */
    const w=wadah(k),cor=it.pr==='beton'||/^beton\b/i.test(it.n)&&SAT3(z.u);if(cor){w.G.push({id:it.id,t:'Pekerjaan '+(/^beton /i.test(it.n)?it.n.slice(6).replace(/^(pondasi telapak|sloof|kolom|balok lantai|ring balok|plat lantai|tangga dan bordes|dak atap)/i,'$1 beton'):it.n[0].toLowerCase()+it.n.slice(1)),I:[...(w.tunda||[]),x]});w.tunda=[];return}
    const vi=it.vol.find(r=>r.vi)?.vi,g=w.G.find(g=>g.id===vi)||w.G.at(-1);g?g.I.push(x):(w.tunda??=[]).push(x)})});
  const urut=x=>/lantai kerja|rabat|urugan/i.test(x.it.n)?0:/^beton/i.test(x.it.n)||x.it.pr==='beton'?1:/bekisting/i.test(x.it.n)?2:3;
  const isi=(k,nama)=>{const w=W[k],A=[];if(w){A.push(...w.I,...(w.tunda||[]));w.G.forEach(g=>A.push({t:g.t,A:g.I.map((x,i)=>[x,i]).sort((a,b)=>urut(a[0])-urut(b[0])||a[1]-b[1]).map(x=>x[0])}))}
    if(k==='24'&&w)A.sort((a,b)=>(a.it?1:0)-(b.it?1:0));for(const h in nama||{})if(W[k+h])A.push({t:nama[h],A:W[k+h].I});return A};
  const T=[];for(const[k,t,S]of KLP){const A=S?S.map(([q,n,h])=>({t:n,A:isi(q,h),sub:1})).filter(x=>x.A.length):isi(k);if(A.length)T.push({t,A})}
  for(const x of lain)if(x.I.length)T.push({t:x.t,A:x.I});
  const jml=n=>n.j=n.it?n.z.j:n.A.reduce((s,x)=>s+jml(x),0),no=(n,a)=>n.A.forEach((x,i)=>{x.no=a+(i+1);if(x.A)no(x,x.no+'.')});
  T.forEach((x,i)=>{jml(x);x.no=String(i+1);no(x,x.no+'.')});return T}
const SAT3=u=>u==='m³'||u==='m3';

/* ukuran kertas dalam mm (lebar, tinggi saat tegak); F4 memakai ukuran yang lazim di Indonesia */
const KERTAS={a4:['A4',210,297],f4:['F4',215,330],legal:['Legal',215.9,355.6],letter:['Letter',215.9,279.4],a3:['A3',297,420]};
/* o.k = kertas, o.r = 'p' tegak atau 'l' mendatar. z = pembesaran huruf di A3, e = pelebaran kolom angka */
function buatPDF(PDF,p,o={}){
  const[,kl,kt]=KERTAS[o.k]||KERTAS.a4,dt=o.r==='l',W=dt?kt:kl,H=dt?kl:kt,fm={unit:'mm',format:[kl,kt],orientation:dt?'l':'p'},z=o.k==='a3'?1.2:1,m=15*z,e=Math.max(1,Math.min(1.3,(W-2*m)/180)),bawah=16*z,
    c=calc(p),d=new PDF({...fm,compress:true}),FN=hurufPDF(d),br=[2,67,95],lebar=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{...v,cellWidth:v.cellWidth*e}])),bersih=s=>String(s).replace(/⅓/g,'1/3').replace(/⅔/g,'2/3').replace(/[∅φ]/g,'Ø').replace(/…/g,'...').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/−/g,'-').replace(/[^\x20-\xFF–≥≤]/g,'');
  const jdl=t=>{d.setFont(FN,'bold').setFontSize(16*z).setTextColor(30);d.text(t,m,20*z);d.setFont(FN,'normal').setFontSize(10*z);const L=[['Proyek',p.nama],['Lokasi',p.lokasi],['Pemilik',p.pemilik],['Tahun anggaran',p.tahun]].filter(x=>x[1]);L.forEach((x,i)=>{d.text(x[0],m,(28+i*5)*z);d.text(': '+bersih(x[1]),m+33*z,(28+i*5)*z)});return(30+L.length*5)*z};
  const by=new PDF(fm);hurufPDF(by);const tb=(d,y,pad,o)=>{d.autoTable({startY:y,margin:{left:m,right:m,top:m,bottom:bawah},styles:{font:FN,fontSize:9*z,cellPadding:pad*z,lineColor:[207,218,224],lineWidth:.1,textColor:30},headStyles:{fillColor:br,textColor:255,halign:'center',valign:'middle'},rowPageBreak:'avoid',...o});return d.lastAutoTable.finalY};
  const T=susunRAB(p,c),bb=v=>nf(c.sum?v/c.sum*100:0,2)+'%';
  let y=jdl('Rekapitulasi rencana anggaran biaya');const R={halign:'right'},bl={fontStyle:'bold'};
  const s=(t,v,b)=>[{content:t,colSpan:2,styles:b?bl:{}},{content:nf(v),styles:{...R,...(b?bl:{})}},''];
  const rk={head:[['No','Uraian pekerjaan','Jumlah (Rp)','Bobot']],columnStyles:lebar({0:{cellWidth:12},2:{...R,cellWidth:42},3:{...R,cellWidth:22}}),body:[...T.map(x=>[x.no,bersih(x.t),nf(x.j),bb(x.j)].map((v,i)=>({content:v,styles:{...bl,...(i>1?R:{})}}))),s('Jumlah pekerjaan',c.sum,1),...(p.set.smkk?[s('Biaya penerapan SMKK',c.smk)]:[]),s('Jumlah sebelum PPN',c.sub),s(`PPN ${nx(p.set.ppn)}%`,c.ppn),s('Jumlah total',c.tot,1),s('Dibulatkan',c.bulat,1)]};
  /* terbilang dan tanda tangan diusahakan sehalaman dengan tabel: jarak baris dirapatkan dulu, kalau tetap tidak muat keduanya pindah bersama */
  d.setFont(FN,'bold').setFontSize(10*z);const tx=d.splitTextToSize('Terbilang: '+terbilang(c.bulat),W-2*m),tg=(tx.length*5+18+28)*z,muat1=a=>{by.addPage();const n=by.getNumberOfPages(),f=tb(by,y,a,rk);return by.getNumberOfPages()===n&&f+tg<=H-15*z},pad=[1.7,1.5,1.3,1.1,.9].find(muat1);
  y=tb(d,y,pad||1.7,rk)+7*z;if(!pad&&y-7*z+tg>H-15*z){d.addPage();y=22*z}d.setFont(FN,'bold').setFontSize(10*z).setTextColor(30);d.text(tx,m,y);d.setFont(FN,'normal');y+=(tx.length*5+11)*z;
  [['Disusun oleh',p.penyusun],['Diperiksa oleh',p.periksa],['Disetujui oleh',p.setuju]].forEach(([t,n],i)=>{const x=m+(W-2*m)*(2*i+1)/6;d.text(t,x,y,{align:'center'});d.text(bersih(n||'(..............................)'),x,y+28*z,{align:'center'})});
  d.addPage();y=jdl('Rincian anggaran biaya');
  const abu=[237,242,244],baris=[],kep=[],jm=[],B=(a,o={},k,u)=>{kep.push(!!k);jm.push(!!u);baris.push(a.map(v=>v&&v.content!==undefined?{...v,styles:{...o,...v.styles}}:{content:v??'',styles:o}))},
    ind=n=>({cellPadding:{top:1.25*z,bottom:1.25*z,right:1.2*z,left:(1.2+n*2.6)*z}}),kn=v=>({content:v,styles:R});
  const tulis=(n,l)=>{if(n.it){const z=n.z;B([n.no,{content:bersih(n.it.n),styles:ind(l)},z.a?kd(z.a):'',kn(nf(z.v,2)),bersih(z.u||''),kn(nf(z.h)),kn(nf(z.j)),kn(bb(n.j))]);return}
    B([n.no,{content:bersih(n.t),colSpan:7,styles:ind(l)}],n.sub?bl:{},1);n.A.forEach(x=>tulis(x,l+1));if(n.sub)B([{content:'',colSpan:2},{content:'Jumlah '+n.no,colSpan:4,styles:R},kn(nf(n.j)),kn(bb(n.j))],bl,0,1)};
  for(const x of T){B([x.no,{content:bersih(x.t).toUpperCase(),colSpan:7}],{...bl,fillColor:abu},1);x.A.forEach(y=>tulis(y,0));B([{content:'Total '+bersih(x.t).replace(/^./,k=>k.toLowerCase()),colSpan:6},kn(nf(x.j)),kn(bb(x.j))],{...bl,fillColor:abu},0,1)}
  B([{content:'Jumlah pekerjaan',colSpan:6},kn(nf(c.sum)),kn(c.sum?'100%':'0%')],{...bl,fillColor:br,textColor:255});
  const opsi=(a,b,y,ekstra)=>({startY:y,margin:{left:m,right:m,top:m,bottom:bawah},styles:{font:FN,fontSize:8*z,cellPadding:1.25*z,lineColor:[207,218,224],lineWidth:.1,textColor:30},headStyles:{fillColor:br,textColor:255,halign:'center',valign:'middle'},head:[['No','Uraian pekerjaan','AHSP','Volume','Satuan','Harga satuan','Jumlah (Rp)','Bobot']],columnStyles:lebar({0:{cellWidth:14},2:{cellWidth:22},3:{cellWidth:16},4:{cellWidth:15},5:{cellWidth:21},6:{cellWidth:24},7:{cellWidth:13}}),rowPageBreak:'avoid',body:baris.slice(a,b),...ekstra});
  /* judul kelompok tidak tertinggal di bawah halaman dan baris jumlah tidak terpisah dari uraiannya: dicoba dulu di dokumen bayangan */
  for(let a=0;a<baris.length;){const hl=[];by.addPage();const p0=by.getNumberOfPages();by.autoTable(opsi(a,undefined,y,{didDrawCell:h=>{if(h.section==='body')hl[h.row.index]??=by.getCurrentPageInfo().pageNumber-p0}}));
    let q=-1;for(let i=0;i<hl.length-1;i++)if((kep[a+i]||jm[a+i+1])&&hl[i]!==hl[i+1]){q=i;while(q>0&&jm[a+q])q--;while(q>0&&kep[a+q-1])q--;break}
    if(q<=0){d.autoTable(opsi(a,undefined,y));break}d.autoTable(opsi(a,a+q,y));d.addPage();y=m;a+=q}
  const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setFontSize(8*z).setTextColor(120);d.text(`Halaman ${i} dari ${n}`,W-m,H-7*z,{align:'right'})}
  return new Uint8Array(d.output('arraybuffer'))}
