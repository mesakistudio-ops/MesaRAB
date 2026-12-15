/* ---------- Excel berumus ---------- */
const xl=s=>String(s).trim().replace(/,/g,'.').replace(/[×x]/gi,'*').replace(/[:÷]/g,'/').replace(/−/g,'-').replace(/\s+/g,'').replace(/\bd\(/gi,'0.006165*POWER2(').replace(/akar\(/gi,'SQRT(').replace(/sqrt\(/gi,'SQRT(').replace(/\bpi\b/gi,'PI()').replace(/0\.006165\*POWER2\(([^()]+)\)/g,'0.006165*($1)^2');
async function buatExcel(EJ,p){
  const c=calc(p),wb=new EJ.Workbook();wb.creator='MesaRAB';
  const BR='FF02435F',bd={bottom:{style:'thin',color:{argb:'FFCFDAE0'}}},blue={color:{argb:'FF0A4BD0'}},rpf='#,##0',vf='#,##0.00',pf='0.00%';
  const sh=(n,w,land)=>{const s=wb.addWorksheet(n,{pageSetup:{paperSize:9,orientation:land?'landscape':'portrait',fitToPage:true,fitToWidth:1,fitToHeight:0},views:[{showGridLines:false}]});s.columns=w.map(x=>({width:x}));return s};
  const jd=(s,t)=>{s.addRow([t]).font={bold:true,size:15};s.addRow([p.nama+(p.lokasi?', '+p.lokasi:'')+(p.tahun?', tahun '+p.tahun:'')]);s.addRow([])};
  const th=(s,a)=>{const r=s.addRow(a);r.eachCell({includeEmpty:true},x=>{x.font={bold:true,color:{argb:'FFFFFFFF'}};x.fill={type:'pattern',pattern:'solid',fgColor:{argb:BR}};x.alignment={wrapText:true,vertical:'middle'}});return r};
  const f=(formula,result)=>({formula,result});
  const K=sh('Rekap',[7,46,22,12]),E=sh('RAB',[7,52,13,11,18,20,10,18]),Vs=sh('Volume',[7,44,12,12,12,12,12,14],1),A=sh('AHSP',[12,50,13,12,18,18]),Hs=sh('Harga',[12,50,12,18,10,18,24]),N=sh('Kebutuhan',[10,44,16,12,18,20]),Jd=sh('Jadwal',[34,10,10,10,...Array(60).fill(7)],1);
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
  const urutK=id=>{const a=c.A[id];return(a.bid==='CK'?'1':a.bid==='BM'?'2':'3')+(a.kode||a.id).replace(/\d+/g,x=>x.padStart(4,'0'))};
  for(const id of Object.keys(c.used).sort((x,y)=>urutK(x)<urutK(y)?-1:1)){const a=c.A[id],g=c.hp(id),q=A.addRow([kd(a),a.n,'Volume',0,'per '+a.u]);q.font={bold:true};q.getCell(4).numFmt=vf;vc[id]=q.number;th(A,['Kode','Komponen','Koefisien','Satuan','Harga','Jumlah']);const sub=[];
    for(const[t,nm]of[['u','A. Tenaga kerja'],['b','B. Bahan'],['a','C. Peralatan']]){const L=a.k.filter(k=>c.R[k[0]]?.t===t);A.addRow(['',nm]).font={bold:true};const s0=A.rowCount+1;
      for(const[k,v,nm2]of L){const n=A.rowCount+1,hh=c.hr(k),w=A.addRow([k,nm2||c.R[k].n,v,c.R[k].u,f(`Harga!F${hr[k]}`,hh),f(`C${n}*E${n}`,v*hh)]);w.getCell(3).font=blue;w.getCell(3).numFmt='0.0000##';w.getCell(5).numFmt=w.getCell(6).numFmt='#,##0.00';w.eachCell(x=>x.border=bd);const x=p.hg[k]==null&&c.R[k].x;if(x&&x[0]==='@')(anak[x.slice(1)]??=[]).push([n,id]);else if(x&&x[0]==='/')(ks[x.split(':')[1]]??=[]).push([n,id,'/'+x.slice(1).split(':')[0]]);else(ks[k]??=[]).push([n,id])}
      const n=A.rowCount;const w=A.addRow(['','Jumlah '+nm.slice(3).toLowerCase(),'','','',L.length?f(`SUM(F${s0}:F${n})`,g[t]):0]);w.getCell(6).numFmt='#,##0.00';sub.push(n+1)}
    const n=A.rowCount;[['D. Jumlah (A+B+C)',f(sub.map(x=>'F'+x).join('+'),g.d)],['E. Biaya umum dan keuntungan',f(`F${n+1}*$C$4`,g.e)],['F. Harga satuan pekerjaan',f(`ROUND((F${n+1}+F${n+2})/$C$5,0)*$C$5`,g.f)]].forEach(([t,v])=>{const w=A.addRow(['',t,'','','',v]);w.font={bold:true};w.getCell(6).numFmt='#,##0.00'});ar[id]=n+3;dr[id]=n+1;A.addRow([])}
  for(const[n,x]of turun){const m=/^([/*])([\d.]+):(.+)$/.exec(x);Hs.getCell('D'+n).value=f(m?`F${hr[m[3]]}${m[1]}${m[2]}`:`AHSP!F${dr[x.slice(1)]}`,Hs.getCell('F'+n).value.result)}
  /* Volume */
  jd(Vs,'Perhitungan volume');th(Vs,['No','Uraian','Jumlah','Panjang','Lebar','Tinggi','Faktor','Hasil']);const vr=[];
  p.divs.forEach((d,i)=>{const t=Vs.addRow([abjad(i),d.n]);t.font={bold:true,size:12};vr.push(d.items.map((it,j)=>{const x=c.divs[i].items[j];Vs.addRow([j+1,it.n]).font={bold:true};const s0=Vs.rowCount+1;
      for(const r of it.vol){const n=Vs.rowCount+1,v=rowVal(r),w=Vs.addRow(['',(r.m?'Dikurangi ':'')+r.k,...DIM.map(k=>{const e=ev(r[k]);return e.e?null:e.bad?String(r[k]):/^[\d.,]+$/.test(String(r[k]).trim())?e.v:xl(r[k]).includes('POWER2')?e.v:f(xl(r[k]),e.v)}),f(`${r.m?'-':''}PRODUCT(C${n}:G${n})`,v.v)]);for(let k=3;k<8;k++){w.getCell(k).font=blue;w.getCell(k).numFmt='#,##0.00##'}w.getCell(8).numFmt=vf;w.eachCell(y=>y.border=bd)}
      const n=Vs.rowCount,w=Vs.addRow(['','Volume','','','','',x.u||'',it.vol.length?f(`ROUND(ROUND(MAX(0,SUM(H${s0}:H${n})),6),2)`,x.v):0]);w.font={bold:true};w.getCell(8).numFmt=vf;return n+1}))});
  /* RAB */
  jd(E,'Rencana anggaran biaya');th(E,['No','Uraian pekerjaan','Volume','Satuan','Harga satuan (Rp)','Jumlah (Rp)','Bobot','Kode AHSP']);const st=[],rows=[],by={};
  p.divs.forEach((d,i)=>{const t=E.addRow([abjad(i),d.n]);t.font={bold:true};t.eachCell({includeEmpty:true},x=>x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFEDF2F4'}});const s0=E.rowCount+1;
    d.items.forEach((it,j)=>{const x=c.divs[i].items[j],n=E.rowCount+1,w=E.addRow([j+1,it.n,f(`Volume!H${vr[i][j]}`,x.v),x.u||'',x.a?f(`AHSP!F${ar[it.a]}`,x.h):x.h,f(`ROUND(ROUND(C${n}*E${n},4),0)`,x.j),0,x.a?kd(x.a):'']);w.getCell(3).numFmt=vf;w.getCell(5).numFmt=w.getCell(6).numFmt=rpf;w.eachCell(y=>y.border=bd);rows.push([n,x.j]);if(x.a)(by[it.a]??=[]).push(n)});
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
  wb.eachSheet(w=>w.eachRow({includeEmpty:false},r=>r.eachCell({includeEmpty:false},x=>{const q=x.font||{};x.font={...q,name:'Century Gothic',family:2,size:q.size?q.size-1:10}})));
  E.views=[{state:'frozen',ySplit:4,showGridLines:false}];E.pageSetup.printTitlesRow='4:4';
  return new Uint8Array(await wb.xlsx.writeBuffer())}

/* ---------- PDF ---------- */
/* huruf yang sama dengan tampilan, ditanam dari <style id="huruf"> */
function hurufPDF(d){const b=[...document.getElementById('huruf').textContent.matchAll(/base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]);
  ['normal','bold'].forEach((g,i)=>{d.addFileToVFS(`mesa-${g}.ttf`,b[i]);d.addFont(`mesa-${g}.ttf`,'MesaGothic',g)});return'MesaGothic'}
function buatPDF(PDF,p){
  const c=calc(p),d=new PDF({unit:'mm',format:'a4',compress:true}),FN=hurufPDF(d),m=15,br=[2,67,95],W=210,bersih=s=>String(s).replace(/⅓/g,'1/3').replace(/⅔/g,'2/3').replace(/[∅φ]/g,'Ø').replace(/…/g,'...').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/−/g,'-').replace(/[^\x20-\xFF–≥≤]/g,'');
  const jdl=t=>{d.setFont(FN,'bold').setFontSize(16).setTextColor(30);d.text(t,m,20);d.setFont(FN,'normal').setFontSize(10);const L=[['Proyek',p.nama],['Lokasi',p.lokasi],['Pemilik',p.pemilik],['Tahun anggaran',p.tahun]].filter(x=>x[1]);L.forEach((x,i)=>{d.text(x[0],m,28+i*5);d.text(': '+bersih(x[1]),m+33,28+i*5)});return 30+L.length*5};
  const tb=o=>d.autoTable({margin:{left:m,right:m,bottom:16},styles:{font:FN,fontSize:9,cellPadding:1.7,lineColor:[207,218,224],lineWidth:.1,textColor:30},headStyles:{fillColor:br,textColor:255},...o});
  let y=jdl('Rekapitulasi rencana anggaran biaya');const R={halign:'right'},bl={fontStyle:'bold'};
  const s=(t,v,b)=>[{content:t,colSpan:2,styles:b?bl:{}},{content:nf(v),styles:{...R,...(b?bl:{})}},''];
  tb({startY:y,head:[['No','Uraian pekerjaan',{content:'Jumlah (Rp)',styles:R},{content:'Bobot',styles:R}]],columnStyles:{0:{cellWidth:12},2:{...R,cellWidth:42},3:{...R,cellWidth:22}},body:[...p.divs.map((x,i)=>[abjad(i),bersih(x.n),nf(c.divs[i].t),nf(c.sum?c.divs[i].t/c.sum*100:0,2)+'%']),s('Jumlah pekerjaan',c.sum,1),...(p.set.smkk?[s('Biaya penerapan SMKK',c.smk)]:[]),s('Jumlah sebelum PPN',c.sub),s(`PPN ${nx(p.set.ppn)}%`,c.ppn),s('Jumlah total',c.tot,1),s('Dibulatkan',c.bulat,1)]});
  y=d.lastAutoTable.finalY+7;d.setFont(FN,'bold').setFontSize(10).setTextColor(30);const tx=d.splitTextToSize('Terbilang: '+terbilang(c.bulat),W-2*m);d.text(tx,m,y);d.setFont(FN,'normal');y+=tx.length*5+14;if(y>240){d.addPage();y=30}
  [['Disusun oleh',p.penyusun],['Diperiksa oleh',p.periksa],['Disetujui oleh',p.setuju]].forEach(([t,n],i)=>{const x=m+30+i*60;d.text(t,x,y,{align:'center'});d.text(bersih(n||'(..............................)'),x,y+28,{align:'center'})});
  d.addPage();y=jdl('Rincian anggaran biaya');
  tb({startY:y,styles:{font:FN,fontSize:8.5,cellPadding:1.4,lineColor:[207,218,224],lineWidth:.1,textColor:30},head:[['No','Uraian pekerjaan','AHSP',{content:'Volume',styles:R},'Satuan',{content:'Harga satuan',styles:R},{content:'Jumlah (Rp)',styles:R},{content:'Bobot',styles:R}]],columnStyles:{0:{cellWidth:8},2:{cellWidth:22},3:{...R,cellWidth:17},4:{cellWidth:18},5:{...R,cellWidth:21},6:{...R,cellWidth:25},7:{...R,cellWidth:14}},
    body:[...p.divs.flatMap((x,i)=>[[{content:abjad(i),styles:{...bl,fillColor:[237,242,244]}},{content:bersih(x.n),colSpan:5,styles:{...bl,fillColor:[237,242,244]}},{content:nf(c.divs[i].t),styles:{...bl,...R,fillColor:[237,242,244]}},{content:nf(c.sum?c.divs[i].t/c.sum*100:0,2)+'%',styles:{...bl,...R,fillColor:[237,242,244]}}],...x.items.map((it,j)=>{const z=c.divs[i].items[j];return[j+1,bersih(it.n),z.a?kd(z.a):'',nf(z.v,2),bersih(z.u||''),nf(z.h),nf(z.j),nf(c.sum?z.j/c.sum*100:0,2)+'%']})]),[{content:'Jumlah pekerjaan',colSpan:6,styles:bl},{content:nf(c.sum),styles:{...bl,...R}},{content:'100%',styles:{...bl,...R}}]]});
  const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setFontSize(8).setTextColor(120);d.text(`Halaman ${i} dari ${n}`,W-m,290,{align:'right'})}
  return new Uint8Array(d.output('arraybuffer'))}
