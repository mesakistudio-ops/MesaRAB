/* ---------- Harga satuan dasar (contoh) : id|jenis|nama|satuan|harga ---------- */
const RES={};
`L01|u|Pekerja|OH|130000
L02|u|Tukang|OH|165000
L03|u|Kepala tukang|OH|180000
L04|u|Mandor|OH|200000
M01|b|Semen portland|kg|1700
M02|b|Pasir pasang|m³|260000
M03|b|Pasir beton|kg|200
M04|b|Kerikil (maks 30 mm)|kg|235
M05|b|Pasir urug|m³|200000
M06|b|Batu belah|m³|310000
M07|b|Tanah urug pilihan|m³|150000
M08|b|Air|liter|50
M09|b|Beton ready mix f'c 25 MPa|m³|1250000
M10|b|Besi beton polos/ulir|kg|14500
M11|b|Kawat beton (bendrat)|kg|22000
M12|b|Papan kayu kelas III|m³|2800000
M13|b|Balok kayu 5/7|m³|3500000
M14|b|Plywood 9 mm|lembar|145000
M15|b|Dolken dia. 8–10 cm, 4 m|batang|25000
M16|b|Paku|kg|20000
M17|b|Minyak bekisting|liter|12000
M18|b|Seng gelombang BJLS 28|lembar|85000
M20|b|Bata merah|buah|900
M21|b|Bata ringan 60×20×10 cm|buah|11000
M22|b|Mortar perekat bata ringan|kg|2600
M23|b|Batako 40×20×10 cm|buah|4500
M30|b|Keramik lantai 40×40 cm|m²|75000
M31|b|Granit tile 60×60 cm|m²|185000
M32|b|Keramik lantai KM antislip 25×25 cm|m²|82000
M33|b|Keramik dinding 25×40 cm|m²|88000
M34|b|Semen warna / nat|kg|18000
M35|b|Plint keramik 10 cm|m|14000
M36|b|Paving block K-225 tebal 6 cm|m²|85000
M40|b|Papan gypsum 9 mm 120×240 cm|lembar|78000
M41|b|Sekrup gypsum|kg|45000
M42|b|Besi hollow galvalum 40×40 mm|m|14500
M43|b|List profil gypsum|m|13000
M44|b|Compound gypsum|kg|12000
M45|b|Penggantung dan aksesori plafon|m²|9000
M46|b|Plafon PVC|m²|95000
M50|b|Kanal C 75.75, 6 m|batang|98000
M51|b|Reng 30.45, 6 m|batang|46000
M52|b|Sekrup baja ringan|buah|400
M53|b|Genteng metal 0,30 mm|m²|78000
M54|b|Spandek galvalum 0,35 mm|m²|72000
M55|b|Nok metal|m|48000
M56|b|Lisplank GRC 20 cm|m|24000
M57|b|Genteng beton|buah|9500
M58|b|Talang PVC 6 inci|m|65000
M60|b|Cat dasar (sealer)|kg|45000
M61|b|Cat tembok interior|kg|48000
M62|b|Cat tembok eksterior|kg|86000
M63|b|Plamuur tembok|kg|22000
M64|b|Cat kayu / minyak|kg|78000
M65|b|Amplas|lembar|5000
M66|b|Waterproofing coating|kg|58000
M70|b|Daun pintu utama solid, dobel|unit|3600000
M71|b|Daun pintu kamar engineering 80×210|unit|900000
M72|b|Pintu KM PVC lengkap kusen 70×200|unit|475000
M73|b|Profil kusen aluminium 4 inci|m|112000
M74|b|Kaca polos 5 mm|m²|135000
M75|b|Engsel pintu|buah|35000
M76|b|Kunci tanam lengkap handle|set|225000
M77|b|Profil daun jendela aluminium|m|86000
M78|b|Engsel casement dan rambuncis|set|125000
M79|b|Sealant|tube|36000
M80|b|Sekrup fischer|buah|1500
M81|b|Rolling door galvalum|m²|420000
M90|b|Kloset duduk|unit|1850000
M91|b|Kloset jongkok|unit|360000
M92|b|Wastafel lengkap kran dan siphon|unit|700000
M93|b|Kran air ½ inci|buah|68000
M94|b|Shower set|set|285000
M95|b|Floor drain stainless|buah|58000
M96|b|Pipa PVC AW ½ inci|m|9000
M97|b|Pipa PVC D 4 inci|m|30000
M98|b|Pipa PVC D 3 inci|m|22000
M99|b|Seal tape|buah|5000
N01|b|Fitting pipa ½ inci|m pipa|3200
N02|b|Fitting pipa 3–4 inci|m pipa|10500
N03|b|Tandon air 1.100 liter|unit|1950000
N04|b|Septic tank biofilter 1 m³|unit|3600000
N05|b|Pompa air sumur dangkal|unit|1250000
N06|b|Buis beton dia. 80 cm|buah|165000
E01|b|Kabel NYM 3×2,5 mm²|m|14500
E02|b|Pipa conduit 20 mm|m|4200
E03|b|Saklar|buah|32000
E04|b|Stop kontak|buah|36000
E05|b|Lampu LED 12 W dan fitting|buah|58000
E06|b|Box MCB 4 grup dan MCB|set|480000
E07|b|T-dos dan klem|set|6000
E08|b|Grounding rod lengkap|set|650000
T01|a|Concrete mixer 0,35 m³|hari|450000
T02|a|Vibrator beton|hari|250000
T03|a|Stamper|hari|275000
T04|a|Scaffolding|set·bulan|45000
T05|a|Pompa beton|m³|90000
T06|a|Air kerja dan listrik kerja|bulan|900000
T07|a|Alat tangan listrik (bor, gerinda)|hari|75000`.split('\n').forEach(r=>{const[i,t,n,u,p]=r.split('|');RES[i]={id:i,t,n,u,p:+p}});

/* ---------- AHSP : id|sumber|rujukan|nama|satuan|komponen=koef,...
 sumber: P = dicocokkan dengan Permen PUPR 1/2022 ; U = koefisien umum AHSP/SNI ; L = analisa praktis ---------- */
const GR={A:'Persiapan',B:'Tanah',C:'Pondasi',D:'Beton',E:'Dinding',F:'Lantai',G:'Plafon',H:'Atap',I:'Pintu dan jendela',J:'Sanitasi',K:'Listrik',M:'Pengecatan',N:'Lain-lain'};
const SRC={P:'Cocok dengan Permen PUPR 1/2022',U:'Koefisien umum AHSP',L:'Analisa praktis',K:'Buatan sendiri'};
const AH={};
`A.01|U||Pembersihan dan perataan lapangan|m²|L01=.1,L04=.05
A.02|U||Pengukuran dan pemasangan bouwplank|m|L01=.1,L02=.1,L03=.01,L04=.005,M13=.012,M16=.02,M12=.007
A.03|U||Pagar sementara seng gelombang, tinggi 2 m|m|L01=.2,L02=.4,L03=.02,L04=.02,M15=1.25,M01=2.5,M18=1.2,M03=7,M04=12,M13=.072,M16=.06
A.04|L||Air kerja dan listrik kerja|bulan|T06=1
A.05|L||Sewa, pasang, dan bongkar scaffolding|set·bulan|L01=.05,T04=1
B.01|U||Galian tanah biasa, dalam s.d. 1 m|m³|L01=.75,L04=.025
B.02|U||Galian tanah biasa, dalam s.d. 2 m|m³|L01=.9,L04=.045
B.03|U||Urugan kembali bekas galian|m³|L01=.5,L04=.05
B.04|U||Urugan pasir|m³|L01=.3,L04=.01,M05=1.2
B.05|L||Urugan tanah pilihan, dipadatkan stamper|m³|L01=.35,L04=.02,M07=1.2,T03=.05
B.06|U||Pemadatan tanah per 20 cm|m³|L01=.5,L04=.05
C.01|P|A.3.2.1.9|Pasangan batu kosong (aanstamping)|m³|L01=.78,L02=.39,L03=.039,L04=.039,M06=1.2,M05=.432
C.02|U||Pondasi batu belah, campuran 1SP : 4PP|m³|L01=1.5,L02=.75,L03=.075,L04=.075,M06=1.2,M01=163,M02=.52
C.03|U||Pondasi batu belah, campuran 1SP : 5PP|m³|L01=1.5,L02=.75,L03=.075,L04=.075,M06=1.2,M01=136,M02=.544
D.01|U||Lantai kerja / rabat beton f'c 7,4 MPa (K-100)|m³|L01=1.2,L02=.2,L03=.02,L04=.06,M01=230,M03=893,M04=1027,M08=200
D.02|U||Beton f'c 14,5 MPa (K-175), manual|m³|L01=1.65,L02=.275,L03=.028,L04=.083,M01=326,M03=760,M04=1029,M08=215
D.03|U||Beton f'c 16,9 MPa (K-200), manual|m³|L01=1.65,L02=.275,L03=.028,L04=.083,M01=352,M03=731,M04=1031,M08=215
D.04|U||Beton f'c 19,3 MPa (K-225), manual|m³|L01=1.65,L02=.275,L03=.028,L04=.083,M01=371,M03=698,M04=1047,M08=215
D.05|P|A.4.1.1.8|Beton f'c 21,7 MPa (K-250), manual|m³|L01=1.65,L02=.275,L03=.028,L04=.083,M01=384,M03=692,M04=1039,M08=215
D.06|U||Beton f'c 24,0 MPa (K-275), manual|m³|L01=1.65,L02=.275,L03=.028,L04=.083,M01=406,M03=684,M04=1026,M08=215
D.07|U||Beton f'c 21,7 MPa (K-250), molen|m³|L01=1.323,L02=.189,L03=.019,L04=.132,M01=384,M03=692,M04=1039,M08=215,T01=.25,T02=.1
D.08|L||Beton ready mix f'c 25 MPa, pompa|m³|L01=.4,L02=.1,L03=.01,L04=.04,M09=1.02,T05=1,T02=.1
D.09|U||Pembesian besi polos/ulir|kg|L01=.007,L02=.007,L03=.0007,L04=.0004,M10=1.05,M11=.015
D.10|P|A.4.1.1.18|Bekisting pondasi telapak|m²|L01=.52,L02=.26,L03=.026,L04=.026,M12=.04,M16=.3,M17=.1
D.11|P|A.4.1.1.19|Bekisting sloof|m²|L01=.52,L02=.26,L03=.026,L04=.026,M12=.045,M16=.3,M17=.1
D.12|P|A.4.1.1.20|Bekisting kolom|m²|L01=.66,L02=.33,L03=.033,L04=.033,M12=.04,M16=.4,M17=.2,M13=.015,M14=.35,M15=2
D.13|P|A.4.1.1.21|Bekisting balok|m²|L01=.66,L02=.33,L03=.033,L04=.033,M12=.04,M16=.4,M17=.2,M13=.018,M14=.35,M15=2
D.14|P|A.4.1.1.22|Bekisting plat lantai|m²|L01=.66,L02=.33,L03=.033,L04=.033,M12=.04,M16=.4,M17=.2,M13=.015,M14=.35,M15=6
D.15|L||Bekisting sistem, dipakai 3 kali|m²|L01=.45,L02=.25,L03=.025,L04=.023,M13=.009,M16=.25,M17=.2,M14=.13,T04=.3
E.01|P|A.4.4.1.9|Dinding bata merah ½ batu, 1SP : 4PP|m²|L01=.3,L02=.1,L03=.01,L04=.015,M20=70,M01=11.5,M02=.043
E.02|U||Dinding bata merah ½ batu, 1SP : 5PP|m²|L01=.3,L02=.1,L03=.01,L04=.015,M20=70,M01=9.68,M02=.045
E.03|L||Dinding bata ringan 10 cm, mortar instan|m²|L01=.2,L02=.1,L03=.01,L04=.01,M21=8.4,M22=4
E.04|L||Dinding batako 10 cm, 1SP : 4PP|m²|L01=.3,L02=.1,L03=.01,L04=.015,M23=12.5,M01=9,M02=.034
E.05|U||Plesteran 1SP : 4PP, tebal 15 mm|m²|L01=.3,L02=.15,L03=.015,L04=.015,M01=6.24,M02=.024
E.06|U||Plesteran 1SP : 3PP, tebal 15 mm|m²|L01=.3,L02=.15,L03=.015,L04=.015,M01=7.776,M02=.023
E.07|U||Acian|m²|L01=.2,L02=.1,L03=.01,L04=.01,M01=3.25
E.08|L||Keramik dinding 25×40 cm|m²|L01=.9,L02=.45,L03=.045,L04=.045,M33=1.05,M01=9.3,M02=.018,M34=1.94
F.01|L||Keramik lantai 40×40 cm|m²|L01=.7,L02=.35,L03=.035,L04=.035,M30=1.05,M01=10,M02=.045,M34=.5
F.02|L||Granit tile 60×60 cm|m²|L01=.7,L02=.35,L03=.035,L04=.035,M31=1.05,M01=10,M02=.045,M34=.5
F.03|L||Keramik lantai KM antislip 25×25 cm|m²|L01=.7,L02=.35,L03=.035,L04=.035,M32=1.05,M01=10.4,M02=.045,M34=.5
F.04|L||Plint keramik 10 cm|m|L01=.09,L02=.09,L03=.009,L04=.005,M35=1.05,M01=1.14,M02=.003,M34=.025
F.05|L||Paving block tebal 6 cm|m²|L01=.25,L02=.125,L03=.013,L04=.013,M36=1.01,M05=.05
G.01|U||Rangka plafon hollow 40×40 mm, modul 60×60 cm|m²|L01=.35,L02=.35,L03=.035,L04=.018,M42=4,M45=1
G.02|P|A.4.5.1.7|Plafon gypsum 9 mm|m²|L01=.1,L02=.05,L03=.005,L04=.005,M40=.364,M41=.11
G.03|L||List profil gypsum|m|L01=.05,L02=.05,L03=.005,L04=.003,M43=1.05,M44=.1
G.04|L||Plafon PVC|m²|L01=.1,L02=.1,L03=.01,L04=.005,M46=1.05,M52=8
H.01|L||Rangka atap baja ringan|m²|L01=.1,L02=.15,L03=.015,L04=.005,M50=.65,M51=.6,M52=15,T07=.05
H.02|L||Penutup atap genteng metal|m²|L01=.1,L02=.1,L03=.01,L04=.005,M53=1.1,M52=8
H.03|L||Penutup atap spandek|m²|L01=.08,L02=.08,L03=.008,L04=.004,M54=1.1,M52=6
H.04|L||Penutup atap genteng beton|m²|L01=.2,L02=.1,L03=.01,L04=.01,M57=10.5
H.05|L||Nok atap metal|m|L01=.25,L02=.15,L03=.015,L04=.013,M55=1.1,M52=6
H.06|L||Lisplank GRC 20 cm|m|L01=.1,L02=.1,L03=.01,L04=.005,M56=1.05,M52=4
H.07|L||Talang horizontal PVC 6 inci|m|L01=.1,L02=.15,L03=.015,L04=.005,M58=1.05
H.08|L||Waterproofing coating|m²|L01=.05,L02=.05,L03=.005,L04=.003,M66=1
I.01|U||Kusen aluminium 4 inci|m|L01=.043,L02=.043,L03=.0043,L04=.0021,M73=1.1,M80=2,M79=.06
I.02|L||Pintu utama dobel, terpasang lengkap|unit|L01=.8,L02=1.6,L03=.16,L04=.04,M70=1,M75=6,M76=1
I.03|L||Pintu kamar, terpasang lengkap|unit|L01=.4,L02=.8,L03=.08,L04=.02,M71=1,M75=3,M76=1
I.04|L||Pintu KM PVC, terpasang lengkap|unit|L01=.3,L02=.5,L03=.05,L04=.015,M72=1
I.05|L||Daun jendela casement aluminium|m|L01=.085,L02=.085,L03=.0085,L04=.0042,M77=1.1,M79=.06
I.06|L||Engsel casement dan rambuncis|set|L01=.05,L02=.15,L03=.015,L04=.005,M78=1
I.07|U||Kaca polos 5 mm|m²|L01=.015,L02=.15,L03=.015,L04=.0008,M74=1.1,M79=.05
I.08|L||Rolling door galvalum|m²|L01=.25,L02=.25,L03=.025,L04=.01,M81=1.05
J.01|L||Kloset duduk, terpasang|unit|L01=1,L02=1,L03=.1,L04=.05,M90=1,M01=6,M02=.01
J.02|L||Kloset jongkok, terpasang|unit|L01=1,L02=1.2,L03=.12,L04=.05,M91=1,M01=6,M02=.01
J.03|L||Wastafel, terpasang|unit|L01=.6,L02=.8,L03=.08,L04=.03,M92=1,M01=3,M02=.005
J.04|U||Kran air ½ inci|buah|L01=.01,L02=.1,L03=.01,L04=.005,M93=1,M99=.025
J.05|L||Shower set|set|L01=.1,L02=.3,L03=.03,L04=.01,M94=1,M99=.05
J.06|U||Floor drain|buah|L01=.01,L02=.1,L03=.01,L04=.005,M95=1
J.07|U||Pipa air bersih PVC AW ½ inci|m|L01=.036,L02=.06,L03=.006,L04=.002,M96=1.2,N01=1
J.08|U||Pipa air kotor PVC D 4 inci|m|L01=.081,L02=.135,L03=.0135,L04=.004,M97=1.2,N02=1
J.09|U||Pipa air bekas PVC D 3 inci|m|L01=.081,L02=.135,L03=.0135,L04=.004,M98=1.2,N02=1
J.10|L||Septic tank biofilter 1 m³, terpasang|unit|L01=3,L02=1,L03=.1,L04=.15,N04=1,M05=.5
J.11|L||Sumur resapan buis beton dia. 80 cm, dalam 2 m|unit|L01=3,L02=1,L03=.1,L04=.15,N06=4,M06=.3
J.12|L||Tandon air 1.100 liter, terpasang|unit|L01=1,L02=1,L03=.1,L04=.05,N03=1
J.13|L||Pompa air, terpasang|unit|L01=.5,L02=1,L03=.1,L04=.05,N05=1
K.01|L||Titik lampu (instalasi, saklar, lampu)|titik|L01=.2,L02=.4,L03=.04,L04=.02,E01=10,E02=8,E03=.6,E05=1,E07=1
K.02|L||Titik stop kontak|titik|L01=.2,L02=.35,L03=.035,L04=.02,E01=9,E02=7,E04=1,E07=1
K.03|L||Panel MCB 4 grup|unit|L01=.5,L02=1,L03=.1,L04=.05,E06=1
K.04|L||Grounding|unit|L01=1,L02=.5,L03=.05,L04=.05,E08=1
M.01|U||Cat dinding interior, 1 dasar dan 2 penutup|m²|L01=.02,L02=.063,L03=.0063,L04=.003,M63=.1,M60=.1,M61=.26
M.02|U||Cat dinding eksterior, 1 dasar dan 2 penutup|m²|L01=.02,L02=.063,L03=.0063,L04=.003,M63=.1,M60=.1,M62=.26
M.03|U||Cat plafon|m²|L01=.02,L02=.063,L03=.0063,L04=.003,M60=.1,M61=.26
M.04|U||Cat kayu / lisplank|m²|L01=.07,L02=.105,L03=.0105,L04=.004,M60=.17,M64=.26,M65=.2
N.01|L||Pembersihan akhir dan serah terima|m²|L01=.05,L04=.003`.split('\n').forEach(r=>{const[i,s,c,n,u,k]=r.split('|');AH[i]={id:i,s,c,n,u,k:k.split(',').map(x=>{const[a,b]=x.split('=');return[a,+b]})}});

const SMKK=['Penyiapan dokumen penerapan SMKK','Sosialisasi, promosi, dan pelatihan','Alat pelindung kerja dan alat pelindung diri','Asuransi dan perizinan','Personel keselamatan konstruksi','Fasilitas sarana, prasarana, dan alat kesehatan','Rambu dan perlengkapan lalu lintas','Konsultasi dengan ahli keselamatan konstruksi','Kegiatan dan peralatan pengendalian risiko'];
