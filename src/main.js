{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,nf=n=>n.toLocaleString('id-ID');
/* Motion: 'full' flies the camera; 'soft' (the device asks for less motion) keeps the objects moving but cuts between views; 'off' stops everything */
const osCalm=matchMedia('(prefers-reduced-motion:reduce)');
let MO=(()=>{try{return localStorage.getItem('protokol-gerak')}catch(e){}})()||(osCalm.matches?'soft':'full');
const calm={get matches(){return MO==='off'}},lively=()=>MO==='full';root.dataset.motion=MO;
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
/* Data: daily Bali series (KL), stages and FOMO values from the proposal */
const STOCK=[4355,4113,3820,3061,2701,2679,3174,2686,2821,2585,1613,1756,2032,1654,1881,2040,2757,3631,4613,5734,5656,5631];
const IN=[3217,3128,3281,1785,2808,2725,3647,2838,3752,2853,1471,2992,3991,3321,3889,4631,4545,4521,3990,3842,2641,2807];
const OUT=[3024,3240,3134,2970,2736,2841,3056,3237,2925,3102,2796,2106,3398,3418,3368,4074,3523,3121,2497,2487,2493,2535];
const NIN=3003,NOUT=3027;
const DAY=[1,1,1,1,1,1,1,2,2,3,3,3,3,2,1,0,0,0,0];
const FOMO=[[75,115,125,118,105,90,75],[75,90,78,66,60,58,58]];
const ST=['Normal','Waspada','Krisis','Darurat'],LEAD=['Pengawas SPBU','SBM','SAM','EGM Regional'];
const SF=['#fff','#0b2d5b','#fff','#fff'];
const CARD=[['Pantau harian','Pesan BBM dari titik pesan ulang','Pool operator, kesepakatan Pemda'],['Lapor SAM ≤ 30 menit','≤ 2 jam: koordinasi S&D atau RAE','≤ 12 jam: pesan resmi siap'],['Lapor EGM ≤ 30 menit','≤ 2 jam: alokasi ulang; ≤ 6 jam: kuota QR (Retail)','≤ 24 jam: usulan ke Pemda'],['Lapor Pusat ≤ 60 menit','≤ 6 jam: kiriman darurat','≤ 12 jam: satu juru bicara']];
const GRP=['Perilaku permintaan','Pasokan dan kapasitas layanan','Dampak layanan dan wilayah'],GI=[0,0,0,1,1,2,2];
const IND=[['Volume per transaksi','QR MyPertamina, EDC','+10%','+25%','+50%'],['Frekuensi beli per kendaraan','QR MyPertamina','1,2×','1,5×','2×'],['Laporan SPBU + cek AI percakapan publik','Laporan SPBU, pantauan AI','2× · 1 kec.','5× · > 1 kec.','10× · kab/kota'],['Beban layanan SPBU','Penjualan ÷ kapasitas per jam','70%','85%','100%'],['Ketahanan stok SPBU + sinyal pasokan','ATG, penerimaan BBM, S&D','< 0,90 hari · masuk < 70%','< 0,70 hari','< 0,33 hari'],['Waktu tunggu konsumen','Hitungan pengawas','10 menit','30 menit','60 menit'],['SPBU kosong atau tutup di wilayah','ATG stok nol, laporan SPBU','≥ 5%','≥ 15%','≥ 30%']];

const GRPX=0;
const KPI=[{v:'≤ 60',u:'menit',t:'waktu tunggu',w:'4–8 jam',a:8,s:4,b:1,q:'jam',la:'4–8 jam',lb:'≤ 60 menit'},{v:'≤ 7',u:'hari',t:'lama krisis',w:'13 hari',a:13,s:13,b:7,q:'hari',la:'13 hari',lb:'≤ 7 hari'},{v:'≤ 24',u:'jam',t:'usulan ke Pemda',w:'tidak tercatat',a:6,s:6,b:1,q:'hari',la:'±6 hari',lb:'≤ 24 jam'},{v:'≤ +16',u:'%',t:'penjualan puncak',w:'+35%',a:35,s:35,b:16,q:'1%',la:'+35%',lb:'≤ +16%'}];
const FTXT=[['Malam hari. Belum ada tanda bahaya.','H+1 siang: tanda bahaya baru terbaca.','RAE baru diminta.','Antrean belum turun ke bawah kapasitas.','Usulan baru sampai ke Pemda.','Beban mulai turun.','Kembali ke titik awal setelah sekitar 6 hari.'],['19.00 Waspada: percakapan "BBM habis" 5 kali normal. 22.00: RAE diminta dari depot terdekat.','Krisis: beban 88% di 6 SPBU pusat kota. Kuota QR, usulan ke Pemda, lalu RAE tiba sore hari.','Beban turun di bawah ambang Krisis.','Waspada: beban di bawah 70%.','Normal: transaksi kembali biasa.','Normal, pantauan harian.','Normal, pantauan harian.']],FST=[1,2,2,1,0,0,0];
const MON=[['Bulan 1','Pengesahan dan data'],['Bulan 2','Telaah dan simulasi meja'],['Bulan 3–5','Uji coba bayangan Bali, 3 bulan'],['Bulan 6','Revisi ambang'],['Setelahnya','Perluasan ke wilayah rawan']];
const ACTS=[['Sistem',2],['Problem',5],['Strategy',3],['Opportunity loss',1],['Simulasi',2],['Keputusan',2]];
const N=28,LINK=[['Kapal',4],['Data Oktober',24],['Antrean',8]];
/* Scenes shown, in the order of the outline. A scene's id is its place in the markup; the order on screen comes from KEEP
   (CSS order on each section), so scenes added later (ids 23+) can sit anywhere. Scenes not in KEEP are hidden. */
const KEEP=[0,1,23,4,24,8,25,26,13,14,27,16,21,20,22],POS={};KEEP.forEach((k,p)=>POS[k]=p);const NV=KEEP.length;
document.querySelectorAll('.deck>.s').forEach((s,k)=>{s.classList.toggle('skip',!(k in POS));s.style.order=k in POS?POS[k]:99;});
const snap=i=>KEEP.reduce((b,k)=>Math.abs(k-i)<Math.abs(b-i)?k:b,KEEP[0]),step=(i,d)=>KEEP[Math.max(0,Math.min(NV-1,POS[snap(i)]+d))];
/* Speaker script: [seconds, text] */
const NOTE=[
[30,"Bapak dan Ibu, kami ALP Kelompok 9 mengusulkan Protokol Pengendalian Krisis SPBU, dengan Bali sebagai wilayah percontohan. Kami tidak akan berlama-lama di metodologi. Yang ingin kami tunjukkan adalah dampak dan keluarannya bila protokol ini disetujui. Mari kita mulai dari atas, melihat Bali sebagai satu sistem."],
[40,"Dari ketinggian ini semuanya terlihat sebagai satu sistem. Kapal di timur mengisi depot. Truk membawa isinya ke SPBU. SPBU melayani warga. Dan di sisi lain ada jalur yang jarang kita gambar: dari SPBU ke Pertamina, lalu ke Pemda, lalu kembali ke SPBU. Ingat jalur terakhir itu. (Tekan \"Ganggu kapal\" dan biarkan pulaunya bereaksi. Lalu coba \"Sebar kabar\": antrean muncul walaupun truk tetap lewat.)"],
[30,"(Tekan sekali untuk menjalankan harinya.) Mari kita turun. Tanggal 4 Oktober, seminggu sebelum orang ramai membicarakan antrean. Dua dari enam truk tidak lewat. Angkanya tercatat. Kami tidak menunjuk siapa pun, karena memang belum ada aturan yang berkata: kalau angkanya segini, seseorang harus bertindak."],
[35,"Lihat tangkinya sepanjang minggu itu. Truk sudah lewat lagi, tetapi stoknya tidak pernah dua hari berturut-turut kembali ke tingkat aman. Perhatikan pita warna di bawah grafik: andai protokol sudah ada, statusnya Waspada selama tujuh hari penuh. Tujuh hari untuk bersiap."],
[30,"(Minta seorang pimpinan menahan kapalnya.) Lalu tanggal 11, inilah pemicunya. Satu kapal terlambat sandar. Kiriman ke SPBU hari itu tinggal 49 persen."],
[45,"(Tekan \"Putar 4–11 Oktober\".) Masalahnya tidak dimulai tanggal 17. Lihat batang stoknya. Tanggal 4, kiriman tinggal 59 persen. Seminggu berikutnya stok tidak pernah dua hari berturut-turut di atas 0,90 hari, dan pitanya menguning: andai protokol sudah ada, statusnya Waspada. Tanggal 11, stok seluruh Bali tinggal setengah hari. Tandanya ada tujuh hari, tetapi belum ada aturan yang membacanya."],
[35,"Esok harinya truk sudah kembali penuh. Kalau ini hanya soal pasokan, cerita selesai di sini. Tetapi lihat ponsel warga. Kabar SPBU kosong sudah lebih dulu sampai ke rumah-rumah, sementara pesan resmi belum ada."],
[45,"(Biarkan antrean tumbuh, jangan bicara dulu.) Orang yang biasa mengisi 15 liter mengisi 30 sampai 40 liter, dan datang lebih sering. Di balik angka 35 persen ini ada orang tua yang terlambat mengantar anak, dan pengemudi ojol yang kehilangan penghasilan."],
[55,"(Biarkan lingkarannya berputar.) Sejak 12 Oktober truk sudah kembali normal. Tetapi kabar SPBU kosong lebih cepat daripada pesan resmi. Warga khawatir dan mengisi penuh untuk berjaga-jaga: dari 15 liter menjadi 30 sampai 40 liter, dan penjualan puncak naik 35 persen. Stok turun, antrean memanjang, dan antrean membuat warga makin khawatir. (Tekan \"Coba tambah truk\" dan tunggu.) Tambahan yang dikirim 3.809 kiloliter, dua setengah kali kekurangan tanggal 11, dan lingkarannya tetap berputar. Seperti yang disampaikan kepada kami saat diskusi: menambah pasokan saja seperti menyiram air di pasir."],
[50,"Inilah timeline keputusannya. Tanda pertama datang 4 Oktober, tujuh hari sebelum krisis. Krisis datang 11 Oktober, dan pembatasan baru berlaku 17 Oktober, enam hari sesudahnya. Semua orang bekerja keras, tetapi belum ada pemicu yang terukur. (Tekan \"Ulang dengan protokol\".) Dengan data yang sama, protokol menyatakan Waspada tanggal 4 dan menahannya selama stok di bawah 0,90 hari. Krisis tanggal 11, usulan ke Pemda berangkat tanggal 12, lima hari lebih cepat. Darurat tanggal 13, lalu status turun bertahap sampai Normal tanggal 19."],
[40,"(Tekan \"Berlakukan pembatasan\".) Tanggal 17, jalur itu akhirnya menyala. Perhatikan: kiriman hari ini hampir sama dengan kemarin. Yang baru hanya keputusannya. Antrean memendek, kekhawatiran reda, dan truk yang sama akhirnya mengisi tangki."],
[90,"Sekarang kemudinya saya serahkan. Kapalnya, pesanan tambahan saat Waspada, pesan resmi, kuota, tanggal pembatasannya. Apa yang ingin Bapak dan Ibu ubah? (Minta satu pimpinan memilih, lalu ubah di panel, dan biarkan grafiknya memutar ulang Oktober.) Ini ilustrasi dengan asumsi sederhana, bukan ramalan. Tetapi arahnya jelas: makin awal kita bergerak, makin tebal bantalan stoknya."],
[45,"Jadi pertanyaan strateginya sederhana: di titik mana kita turun tangan? Pilihan A, tidak di mana-mana. Pilihan B, di jalur truk saja, dan Bali sudah menunjukkan hasilnya. Pilihan C, di jalur keputusan. Itu yang kami usulkan."],
[55,"Langkah kedua membaca tujuh indikator. Lima leading, muncul sebelum antrean panjang: volume per transaksi, frekuensi beli, laporan SPBU dan percakapan publik, beban layanan, dan ketahanan stok. Dua lagging menegaskan dampak: waktu tunggu dan SPBU kosong. (Tekan \"4 Okt\", \"11 Okt\", lalu \"13 Okt\".) Naik cepat, turun pelan: Waspada cukup satu sinyal. Krisis dan Darurat butuh kelompok B, yaitu indikator 4 atau 5, atau dua kelompok sekaligus. Status turun satu tahap setelah 24 jam aman."],
[60,"Setiap status punya kartu aksi, dengan pemimpin dan tenggat. Waspada, dipimpin SBM: 30 menit menyatakan status; 2 jam koordinasi S&D untuk percepatan kapal atau RAE; 6 jam memastikan SPBU 24 jam dan penyangga; 12 jam pesan resmi siap. (Ketuk Krisis.) Krisis, dipimpin SAM: 2 jam alokasi ulang kiriman; 6 jam SPBU rawan buka 24 jam dan kuota per kendaraan lewat QR; 24 jam usulan pembatasan ke Pemda. (Ketuk Darurat.) Darurat, dipimpin EGM: kiriman dari terminal lain, satu juru bicara. Satu prinsip komunikasi: kuota dan layanan 24 jam disampaikan sebagai pengaturan antrean, bukan kelangkaan."],
[60,"Kalau krisis tetap datang pada 11 Oktober, jam mulai berjalan. Tiga puluh menit, EGM sudah tahu. Dua jam, kiriman dialokasi ulang. Enam jam, kuota per kendaraan lewat QR, dan itu wewenang kita sendiri. Sebelum 24 jam, usulan sampai di Pemda. Tanggal 12, bukan 17."],
[70,"Berapa harga antrean itu? Model kelompok kami menghitung 3,9 juta jam konsumen mengantre pada 12 sampai 17 Oktober. Kalau waktu itu dinilai separuh sampai penuh UMP Bali, ditambah BBM yang terbakar selama antre, biayanya 47 sampai 83 miliar rupiah, ditanggung masyarakat. (Tekan Simulasi 2.) Pasokannya sama persis. Kita hanya menggeser tiga tuas: pembatasan tanggal 14, lonjakan beli diredam separuh, SPBU 24 jam sejak tanggal 11. Jam tunggu turun hampir separuh, hari krisis dari enam menjadi tiga, dan masyarakat hemat 23 sampai 40 miliar. (Tekan uji kepekaan.) Kalau lonjakan hanya turun seperempat, jam tunggu masih turun 36 persen. Kalau ditambah pesanan 10 persen saat Waspada, tidak ada hari krisis sama sekali. Ini angka model, bukan pengukuran. Karena itu kami meminta diuji."],
[50,"Dan sistem yang sama bisa terganggu tanpa kapal terlambat. Cukup pemadaman listrik dan satu pesan berantai. Tanpa protokol, tanda bahayanya baru terbaca esok siang. Dengan protokol, pukul 19.00 malam itu juga. Puncak bebannya turun dari 125 menjadi 90 persen."],
[60,"Sebelum meminta keputusan, kami ingin jujur tentang yang belum kami buktikan. (Buka pertanyaan yang paling relevan dengan peserta. Siapkan dua: biaya dan bukti.) Karena itu kami tidak meminta penerapan penuh. Kami meminta kesempatan untuk diuji."],
[40,"Mengapa hari ini? Karena pada bulan Maret, Nyepi dan Idulfitri menyambung dalam satu libur panjang sepuluh hari. Kalau disetujui Desember, uji coba bayangan kita mencakup periode itu. Mundur satu bulan, kita kehilangan ujian terbaiknya."],
[60,"Maka kami meminta empat hal. Yang paling mendesak adalah pengesahan dan akses data, karena keduanya membuka uji coba. (Aktifkan satu per satu sambil meminta persetujuan. Setiap keputusan menyalakan satu bagian sistem.)"],
[60,"Sekarang kita turun ke satu SPBU. (Tekan Jalan.) Tanpa protokol: kiriman 4 Oktober turun, tidak ada yang bergerak. Tanggal 11 kiriman tinggal separuh, kabar menyebar, antrean memanjang sampai ke jalan, dan tangki kosong. Operator bekerja 24 jam tanpa cadangan, dan pembatasan baru datang tanggal 17. (Tekan Dengan protokol, lalu Jalan.) Data dan pasokannya sama. Bedanya, Waspada menyala tanggal 4, kartu aksi berjalan dengan tenggatnya, dan usulan ke Pemda berangkat tanggal 12. Antreannya tetap ada, tetapi jauh lebih pendek. (Tekan Bandingkan.) Ini satu SPBU. Ada 214 di Bali."],
[35,"Kita kembali ke atas. Lihat, di timur sana kapalnya terlambat lagi. Itu akan terjadi, dan itu di luar kendali kita. Tetapi kali ini jalur keputusannya sudah menyala. Tiga hal yang kami minta Bapak dan Ibu ingat: krisis Bali berlarut bukan karena BBM habis; tanda bahayanya sudah terbaca 4 Oktober; dan protokol ini menurunkan dampaknya dengan biaya hampir nol. Datanya sudah ada; yang kurang cara membacanya. Kami meminta Bapak dan Ibu mengesahkan protokol versi 1 sebagai turunan PKD dan memulai uji coba bayangan tiga bulan di Bali, dengan Retail sebagai pemilik dokumen. Terima kasih."],
[45,"Kami memulai analisis dari yang tidak terjadi. BBM tidak habis dalam waktu lama: sejak 12 Oktober, BBM yang masuk ke SPBU normal, bahkan sampai 154 persen. Krisisnya juga bukan pada lonjakan terjadwal seperti Lebaran atau Nataru, yang sudah punya Satgas. (Tekan \"Ungkap yang terjadi\".) Yang terjadi: pasokan tipis 4 sampai 11 Oktober, lalu stok kosong dan antrean berlanjut setelah pasokan normal. Tiga belas hari, tunggu 4 sampai 8 jam, dan sebagian SPBU menolak buka 24 jam. Jadi pertanyaannya: kalau BBM yang masuk sudah normal sejak 12 Oktober, mengapa stok tetap kosong?"],
[70,"Lihat stok seluruh SPBU Bali: di bawah rata-rata 14 hari, lalu naik tepat setelah tanggal 17. Sekilas jawabannya: pembatasan yang menolong. (Tekan \"Lihat sales in vs sales out\".) Sales in sudah normal sejak 12 Oktober, bahkan sampai 154 persen. Tetapi sales out ikut naik 35 persen karena panic buying, jadi stok tidak pulih. (Tekan \"Lihat lagi 4–11 Oktober\".) Masalahnya tidak dimulai tanggal 17. Tanggal 4, kiriman tinggal 59 persen. Seminggu stok tidak pernah dua hari aman: batangnya kuning, Waspada. Tanggal 11, setengah hari: Krisis. (Tekan \"Tampilkan timeline keputusan\".) Tanda datang tujuh hari lebih awal, keputusan baru datang enam hari sesudah krisis. Dengan protokol, usulan ke Pemda berangkat 12 Oktober, lima hari lebih cepat."],
[40,"Dari sini masalahnya bisa kita rumuskan. SBM dan pengawas SPBU membutuhkan pedoman krisis agar keputusan di lapangan punya dasar yang jelas, bukan diambil mendadak. Ada dua pertanyaan How Might We. (Ketuk kartu pertama.) Bagaimana membaca tanda lonjakan permintaan dan menipisnya stok lebih awal sebagai pemicu tindakan: dijawab oleh tujuh indikator dan empat status. (Ketuk kartu kedua.) Bagaimana menyiapkan tenaga, sarana layanan, pasokan, dan jalur koordinasi sebelum lonjakan terjadi: dijawab oleh kartu aksi berbatas waktu."],
[55,"Protokolnya enam langkah. Data masuk dari ATG, transaksi QR dan EDC, laporan SPBU, dan pantauan AI. Tujuh indikator dibandingkan dengan ambangnya. SBM memverifikasi paling lama 30 menit. Status ditetapkan per SPBU. Kartu aksi dijalankan dengan tenggat. Lalu komunikasi satu pintu, dan status turun satu tahap setelah 24 jam aman. Langkah dua sampai enam diulang setiap hari: naik cepat, turun pelan. (Tekan \"Putar contoh Bali\".) Dengan data Oktober: Waspada 4 Oktober, ditahan seminggu, Krisis 11, usulan ke Pemda 12, Darurat 13, dan Normal kembali 19 Oktober."],
[50,"Berapa harga krisis ini? Model kelompok kami menghitung 3,9 juta jam konsumen mengantre pada 12 sampai 17 Oktober. Dinilai separuh sampai penuh UMP Bali, itu 36 sampai 72 miliar rupiah, ditambah 11 miliar untuk BBM yang terbakar selama antre: 47 sampai 83 miliar, ditanggung masyarakat. (Ketuk nilai waktunya.) Bagi Pertamina ada penanganan darurat, cadangan wajib yang naik dari 11 ke 15 hari, dan reputasi. (Tekan \"Terapkan protokol\".) Dengan protokol, kelima risiko utama turun; pasokan terlambat dan panic buying dari skor 20 menjadi 9. Biaya protokolnya hampir nol, karena datanya sudah ada."]];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const S={i:0,kpi:1,day:10,lv:[0,0,0,0,2,0,0],stage:2,d4:12,h:0,mode:0,focus:-1,ok:[0,0,0,0],opt:2,dd:17,step:0,mon:2,sheet:0,prot:1,last:-1,qa:0,safe:0,done:0,sel:null,L:null,br:'',bs:0};
const bukti=i=>i===7;
let wake=()=>poke();const api={home(){},card(){},fly(){},sun(){}};

/* Stage rule (deck slide 6): naik cepat, turun pelan. One signal is enough for Waspada; Krisis and Darurat need group B
   (indicator 4 or 5) or two groups; a group's level is its highest indicator. Step down one stage after 24 safe hours. */
function groups(l){return[Math.max(l[0],l[1],l[2]),Math.max(l[3],l[4]),Math.max(l[5],l[6])];}
function detect(l){
  const g=groups(l),k=g[1]>=2||g.filter(v=>v>=2).length>1;
  if(g[1]>=3||(g[1]>=2&&(g[0]>=3||g[2]>=3)))return 3;
  return k?2:Math.max(...g)>0?1:0;
}

/* Decision-date illustration: sales pattern after 17 Oct moved to the chosen date */
function path(d){const p=STOCK.map((v,i)=>v);let s=STOCK[d-2];for(let k=d;k<=22;k++){const i=k-1,res=STOCK[i]-(STOCK[i-1]+IN[i]-OUT[i]);s+=IN[i]+res-Math.min(OUT[i],OUT[Math.min(21,16+k-d)]);p[i]=s;}return p;}
const TH=[.9,.7,.33],back=p=>{for(let k=12;k<=22;k++)if(p[k-1]/NOUT>=TH[0])return k;};
/* Indicator 5 with the hold rule: Waspada is lifted only after two days in a row at 0.90 or more */
const lv5=(p,inn=IN)=>{const o=[];p.forEach((v,i)=>{const s=v/NOUT;let q=s<TH[2]?3:s<TH[1]?2:s<TH[0]||inn[i]<.7*NIN?1:0;if(!q&&i&&o[i-1]&&!(p[i-1]/NOUT>=TH[0]&&p[i-2]/NOUT>=TH[0]))q=1;o.push(q);});return o;};
const stageDay=d=>d<4?0:DAY[d-4];

/* What-if model for October. It starts from the real daily series: with the levers as they really were it returns the data unchanged.
   w = worry carried to the next day; g = how far the day is in crisis (1) or back to routine (0). */
const LV0={ship:1,extra:0,quota:0,msg:0,rumor:0,R:17},AL=.55,LOW=600,clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function simRun(L,base){
  const A={S:[],O:[],I:[],W:[]};let s=0,w=0,g=1,h=1,f=1;
  for(let k=1;k<=22;k++){const i=k-1,res=i?STOCK[i]-(STOCK[i-1]+IN[i]-OUT[i]):0;let q=IN[i],o=OUT[i];
    if(k<11){q+=k>=7&&k<=10?.1*L.extra*NIN:0;s=i?s+q+res-o:STOCK[0];}
    else{
      if(k<=L.R){g=k<12?1:clip(w/.2);h=clip((.9-s/NOUT)/.2);}
      if(k===L.R)f=base?w/base.W[i-1]:1;
      q=L.ship>k-11?IN[10]:k===11?NIN:NOUT+(IN[i]-NOUT)*g+Math.max(0,NOUT*1.1-s)*.2*(1-g);
      const wb=base?base.W[i-1]:w,wd=k>=L.R?wb*f:w,dm=v=>NOUT*(1+AL*v*(k>11?1-.25*L.quota-.25*L.msg:1));
      if(k>11){o=dm(wd)+(OUT[i]-NOUT*(1+AL*wb))*h*g;if(k>=L.R)o=NOUT+(Math.min(o,OUT[Math.min(21,16+k-L.R)])-NOUT)*g;}
      o=Math.min(o,Math.max(0,s+q+res*g-LOW));s+=q+res*g-o;
      w=k>=L.R?w*.5:Math.min(1,w*.95+(Math.max(0,(.7-s/NOUT)/.7)*.9+(L.rumor&&k===11?.3:0))*1);}
    A.I.push(q);A.O.push(o);A.S.push(s);A.W.push(w);}
  return A;}
const SIM0=simRun(LV0),sim=L=>simRun(L,SIM0);
/* Levers of the what-if scene: [name, values, first day to replay] */
const LEV={ship:['Kapal',['tepat waktu','telat 1 hari','telat 2 hari'],10],rumor:['Kabar "BBM habis"',['tidak ada','viral 11 Okt'],10],extra:['Pesanan tambahan saat Waspada',['tidak ada','+10%, 7–10 Okt','+20%, 7–10 Okt'],6],quota:['Kuota QR',['tidak ada','sejak 12 Okt, lonjakan −25%'],11],msg:['Pesan resmi',['tidak ada','sejak 12 Okt, lonjakan −25%'],11],R:['Pembatasan Pemda',['17 Okt','16 Okt','15 Okt','14 Okt','13 Okt'],12]};
const levI=k=>k==='R'?17-S.L.R:S.L[k],levT=k=>LEV[k][1][levI(k)];
/* Story events: the presenter or the audience sets each one off */
const ACT={2:'Jalankan 4 Oktober',3:'Putar seminggu',4:'Tahan kapal ini',5:'Buka SPBU hari itu',6:'Lanjut ke 12 Oktober',7:'Biarkan orang mengisi penuh',8:'Coba tambah truk',9:'Ulang dengan protokol',10:'Berlakukan pembatasan',23:'Ungkap yang terjadi',24:'Lihat sales in dan sales out',26:'Putar contoh Bali',27:'Terapkan protokol'};
$$('.cap h1,.cap h2').forEach(h=>{const w=h.innerHTML.trim().split(/ +/);h.innerHTML=w.map((t,i)=>`<span class="w" style="--i:${i}">${t}</span>`).join(' ');});
$$('.cap').forEach(c=>[...c.children].forEach((e,i)=>e.style.setProperty('--d',i)));$$('.late').forEach(c=>[...c.children].forEach((e,i)=>e.style.setProperty('--d',i)));
/* Static lists */
$('#kpis').innerHTML=KPI.map(k=>`<div class="kpi"><p class="num">${k.v}<small>${k.u}</small></p><span>${k.t}</span><span class="was">Bali: ${k.w}</span></div>`).join('');
$('#leg').innerHTML=ST.map((n,i)=>`<span style="--sc:var(--s${i})"><i></i>${n}</span>`).join('');
$('#strip').innerHTML=DAY.map((v,i)=>`<button data-d="${i+4}" style="--sc:var(--s${v})" aria-label="${i+4} Oktober: ${ST[v]}">${i+4}</button>`).join('');
$('#cards').innerHTML=ST.map((n,i)=>`<div class="card" style="--sc:var(--s${i});--sf:${SF[i]}"><h3>${n} <span>· ${LEAD[i]}</span></h3>${CARD[i].map(t=>`<p>${esc(t)}</p>`).join('')}</div>`).join('');
$('#ind').innerHTML=`<thead><tr><th scope="col">Indikator dan sumber data</th>${[1,2,3].map(i=>`<th scope="col" style="background:var(--s${i});color:${SF[i]}">${ST[i]}</th>`).join('')}</tr></thead><tbody>`+IND.map((r,i)=>(GI[i]!==GI[i-1]?`<tr class="g"><td colspan="4"><b>${'ABC'[GI[i]]}</b>${GRP[GI[i]]}</td></tr>`:'')+`<tr><td><div class="nm"><i>${i+1}</i><b>${r[0]}</b><small>${esc(r[1])}</small></div></td>${[1,2,3].map(L=>`<td><button data-i="${i}" data-l="${L}" style="--sc:var(--s${L});--sf:${SF[L]}" aria-label="${r[0]}, ${ST[L]}: ${esc(r[1+L])}">${esc(r[1+L])}</button></td>`).join('')}</tr>`).join('')+'</tbody>';

$('#mon').innerHTML=MON.map((m,i)=>`<button data-mon="${i}">${m[0]}</button>`).join('');
$$('.chain').forEach(c=>{const at=+c.dataset.at;c.innerHTML=LINK.map((l,i)=>`<button data-step="${l[1]}" class="${i===at?'on':i<at?'past':''}">${l[0]}</button>`).join('');});
{let k=0;$('#acts').innerHTML=ACTS.map(a=>`<div style="--n:${Math.max(a[1]+.6,a[0].length/5.5)}"><i>${Array.from({length:a[1]},()=>`<button data-step="${KEEP[k]}" aria-label="Adegan ${++k}"></button>`).join('')}</i><span>${a[0]}</span></div>`).join('');}

/* Views of the state */
const press=(sel,f)=>$$(sel).forEach(b=>b.setAttribute('aria-pressed',!!f(b)));
const pct=(v,n)=>Math.round(v/n*100);
let dayWas=0;
function showDay(){
  if(S.day!==dayWas){if(dayWas)api.sun();dayWas=S.day;}
  const i=S.day-1,o=pct(OUT[i],NOUT)-100;
  $('#r1').textContent=nf(IN[i]);$('#r1p').textContent=pct(IN[i],NIN)+'% normal, '+S.day+' Okt';
  $('#r2').textContent=nf(OUT[i]);$('#r2p').textContent=(o>0?'+':o<0?'−':'')+Math.abs(o)+'% dari normal';
  $('#r3').textContent=nf(STOCK[i]);if(S.i===7)$('#w4').textContent=(S.done?S.day:13)+' Oktober';if(S.sel)api.card();draw1();wake();
}
function showProt(){press('#prot button',b=>+b.dataset.v===S.prot);wake();}
const list=a=>a.length>1?a.slice(0,-1).join(', ')+' dan '+a.at(-1):a[0];
function showStage(){
  const l=S.lv,d=detect(l),g=groups(l),mx=Math.max(...l),nm=a=>list(a.map(i=>'ABC'[i]));
  let why;
  if(d<S.stage)why=S.stage===1?(S.safe?'Hari pertama aman. Waspada dicabut setelah stok ≥ 0,90 hari dua hari berturut-turut.':'Sinyal sudah reda, tetapi Waspada ditahan sampai aman dua hari berturut-turut.'):`Sinyal sudah turun ke tingkat ${ST[d]}. Tahap turun satu tingkat setiap 24 jam.`;
  else if(!d)why='Semua indikator di bawah ambang.';
  else if(d===1)why=mx>1?`Indikator ${list(l.map((v,i)=>v>1?i+1:0).filter(Boolean))} melewati ambang ${ST[mx]}, tetapi belum cukup untuk Krisis: perlu indikator 4 atau 5, atau dua kelompok.`:'Satu sinyal sudah cukup untuk Waspada.';
  else if(d===3&&g[1]<3)why=`Syarat Krisis terpenuhi dan kelompok ${nm([0,2].filter(i=>g[i]>=3))} sudah Darurat.`;
  else{const s=[3,4].filter(i=>l[i]>=d).map(i=>i+1);why=s.length?`Indikator ${list(s)} mencapai ambang ${ST[d]}.`:`Kelompok ${nm([0,1,2].filter(i=>g[i]>=2))} mencapai ambang Krisis.`;}
  S.why=why;
  $$('.now').forEach(n=>{n.style.setProperty('--sc',`var(--s${S.stage})`);n.style.setProperty('--sf',SF[S.stage]);});
  $$('.nowt').forEach(e=>e.textContent=ST[S.stage]+' · '+LEAD[S.stage]);$$('.nowr').forEach(e=>e.textContent=why);$$('.next24').forEach(e=>e.hidden=d>=S.stage);
  press('.pre button',b=>b.dataset.p===l.join()&&d===S.stage);press('#ind button',b=>l[b.dataset.i]===+b.dataset.l);
  $$('#cards .card').forEach((c,i)=>c.classList.toggle('on',i===S.stage));wake();
}
function setLv(){const d=detect(S.lv);if(d>=S.stage)S.stage=d;S.safe=0;showStage();}
function show4(){
  $('#hh').value=S.h;$('#hho').textContent=S.h?'H+'+S.h:'H0';press('[data-m]',b=>+b.dataset.m===S.mode);$('#ftx').textContent=FTXT[S.mode][S.h];
  press('#strip button',b=>+b.dataset.d===S.d4);draw2();wake();
}
const de=v=>v.toFixed(2).replace('.',',');
S.L={...LV0};S.sim=sim(S.L);
$('#lev').innerHTML=Object.entries(LEV).map(([k,l])=>`<button data-lev="${k}"><span>${l[0]}</span><b></b><i>${l[1].map(()=>'<u></u>').join('')}</i></button>`).join('');
const sum=A=>{const c=A.S.slice(10,20).map(v=>v/NOUT);return[Math.min(...c),c.filter(v=>v<.7).length,Math.round(Math.max(...A.O.slice(10,20))/NOUT*100-100)];},same=()=>Object.keys(LV0).every(k=>S.L[k]===LV0[k]);
function showSim(){S.sim=sim(S.L);const a=sum(S.sim),z=sum(SIM0),pp=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+'%',eq=same();
  $$('#lev button').forEach(b=>{const k=b.dataset.lev,n=levI(k);b.querySelector('b').textContent=levT(k);b.classList.toggle('ch',S.L[k]!==LV0[k]);b.querySelectorAll('u').forEach((u,q)=>u.className=q===n?'on':'');});
  $('#res').innerHTML=[['stok terendah',de(a[0])+' hari',de(z[0])],['stok di bawah 0,70 hari',a[1]+' hari',z[1]+' hari'],['puncak penjualan',pp(a[2]),pp(z[2])]].map(([t,v,w],q)=>`<p class="${a[q]===z[q]?'':(q?a[q]<z[q]:a[q]>z[q])?'good':'bad'}"><b>${v}</b><span>${t}</span><small>nyata ${w}</small></p>`).join('');
  $('#vd').textContent=eq?'Inilah kejadian nyatanya. Ubah salah satu pilihan.':a[1]===0?'Stok tidak pernah jatuh ke bawah 0,70 hari.':a[1]<z[1]?`Masa kritis ${z[1]-a[1]} hari lebih pendek.`:a[1]>z[1]||a[0]<z[0]-.005?'Lebih buruk daripada kejadian nyata.':'Lama masa kritisnya sama dengan kejadian nyata.';
  $('#rst').disabled=eq;tlKey='';wake();}
function replay(from){S.day=calm.matches?17:from;showDay();if(!calm.matches)play(620,()=>{S.day++;showDay();return S.day<20;});}
function pull(k){const n=LEV[k][1].length,i=(levI(k)+1)%n;S.L[k]=k==='R'?17-i:i;showSim();replay(k==='R'?Math.min(S.L.R,13)-1:LEV[k][2]);}
let tlKey='';
/* Disturb the system by hand (scene 2) */
const BR={k:['Kapal terlambat','truk berkurang','stok menipis','warga khawatir','antrean memanjang'],t:['Truk tidak lewat','stok menipis','warga khawatir','antrean memanjang'],w:['Kabar "BBM habis" beredar','warga khawatir','antrean memanjang','stok menipis, padahal truk tetap lewat']};
function showBr(){press('#br [data-br]',b=>!!S.br&&b.dataset.br===S.br);$('#brt').innerHTML=S.br?BR[S.br].map((t,i)=>`<span class="${i<=S.bs?'on':''}">${esc(t)}</span>`).join(''):'';$('#br [data-br=""]').disabled=!S.br;wake();}
function runBr(k){halt();S.br=k;S.bs=0;showBr();if(!k)return;const n=BR[k].length-1;if(calm.matches){S.bs=n;showBr();}else play(1250,()=>{S.bs++;showBr();return S.bs<n;});}
function showOpt(){press('#opt button',b=>+b.dataset.o===S.opt);wake();}
function showClock(){press('#ksx button',b=>+b.dataset.ks===(S.ks||0));$$('.clock button').forEach(b=>{const i=+b.dataset.c;b.classList.toggle('on',i===S.step);b.classList.toggle('past',i<S.step);});wake();}
function showMon(){$('#mond').textContent=MON[S.mon][0]+': '+MON[S.mon][1].toLowerCase().replace('bali','Bali');press('#mon button',b=>+b.dataset.mon===S.mon);wake();}
function show5(){press('#stk button',b=>+b.dataset.f===S.focus);wake();}
function show6(){const n=S.ok.filter(Boolean).length;$('#okt').textContent='';wake();}

@@CHARTS@@
const ro=new ResizeObserver(()=>{draw1();draw2();});ro.observe($('#c1'));ro.observe($('#c2'));

/* Timers for scenes that play by themselves */
let tm=0;const halt=()=>{clearInterval(tm);tm=0;};
const play=(ms,f)=>{halt();tm=setInterval(()=>{if(!f())halt();},ms);};
const run=(from,to,ms)=>{S.day=calm.matches?to:from;showDay();if(!calm.matches&&from<to)play(ms,()=>{S.day++;showDay();return S.day<to;});};
const DO={2:()=>run(4,4),3:()=>run(5,10,900),4:()=>run(11,11),5:()=>run(4,11,750),6:()=>run(12,12),7:()=>run(13,16,1500),8:()=>run(13,16,1300),9:()=>{},10:()=>run(17,20,1500),23:()=>{},24:()=>{},26:()=>runCycle(0),27:()=>{S.rk=1;}};
const waiting=()=>!!ACT[S.i]&&(S.i===24?(S.gs||0)<3:!S.done);
function showAct(){$$('.s').forEach((e,k)=>e.classList.toggle('wait',k===S.i&&waiting()));$('#nextb').classList.toggle('run',waiting());$('#nextb').setAttribute('aria-label',waiting()?ACT[S.i]:'Adegan berikutnya');}
/* Numbers run up to their value when they appear */
const cnts=new Map();
function count(el){const s=el.dataset.v||(el.dataset.v=el.textContent);cancelAnimationFrame(cnts.get(el));if(calm.matches){el.textContent=s;return;}
  const p=s.split(/(\d[\d.]*(?:,\d+)?)/),t0=performance.now(),f=n=>{const q=Math.min(1,(n-t0)/1100),e=1-Math.pow(1-q,3);el.textContent=q===1?s:p.map((x,i)=>{if(i%2===0)return x;const d=(x.split(',')[1]||'').length;return(parseFloat(x.replace(/\./g,'').replace(',','.'))*e).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});}).join('');if(q<1)cnts.set(el,requestAnimationFrame(f));};f(t0);}
const counts=()=>{if(!waiting())$$('.fact b,.flows b',$$('.s')[S.i]).forEach(count);};
function doAct(){if(!waiting())return;liveTell({k:'act',i:S.i});if(S.i===24){gsGo((S.gs||0)+1);return;}S.done=1;showAct();counts();DO[S.i]();wake();}
/* Chart scene (24): [when, headline, line, numbers] per step, and the button that opens the next step */
const GSX=[['4–17 Oktober','14 hari stok di bawah rata-rata.','Dugaan: pembatasan 17 Okt.',[]],
 ['12–17 Oktober','Pasokan normal. Panic buying menahan stok.','Masalahnya di 17?',[]],
 ['4–11 Oktober','Tandanya sudah ada sejak 4 Oktober.','7 hari kuning. Tak terbaca.',[]],
 ['Timeline keputusan','Tanda 7 hari lebih awal. Keputusan 6 hari terlambat.','Data ada. Pemicu tidak.',[]]],
 GSB=['Sales in vs out','Lihat 4–11 Okt','Timeline keputusan'];
function gsShow(){const g=S.gs||0,x=GSX[g];$('#gsw').textContent=x[0];$('#gsh').textContent=x[1];$('#gsp').textContent=x[2];
  const f=$('#gsf');f.className='flows'+(x[3].length>2?' f3':'');f.innerHTML=x[3].map(n=>`<p><b>${n[0]}</b><span>${n[1]}</span></p>`).join('');f.hidden=!x[3].length;$$('b',f).forEach(count);
  const b=$('#gsb');b.textContent=GSB[g]||'';b.hidden=g>=3;press('#gsx button',e=>+e.dataset.gs===g);}
function gsGo(g){g=Math.max(0,Math.min(3,g));S.gs=g;S.lk=-1;S.done=g>=3?1:0;halt();if(g===2)run(3,11,600);else S.day=g>2?22:16;gsShow();showAct();wake();}
const next=()=>waiting()?doAct():go(step(S.i,1));
const ENTER={0:()=>S.day=3,1:()=>{S.day=3;runBr('');},2:()=>S.day=3,3:()=>S.day=4,4:()=>S.day=10,5:()=>S.day=3,6:()=>S.day=11,7:()=>S.day=12,8:()=>S.day=12,9:()=>S.day=16,10:()=>S.day=16,
 11:()=>{S.L={...LV0};showSim();S.day=16;},12:()=>{S.day=16;},13:()=>{S.day=11;showStage();},14:()=>{S.day=4;S.ks=1;runClock();},15:()=>{S.day=11;runClock();},16:()=>{S.day=16;S.prot=0;S.sv=0;showProt();},17:()=>{S.day=3;S.h=0;S.mode=0;runH();},
 18:()=>S.day=11,19:()=>{S.day=3;S.mon=2;showMon();},20:()=>{S.day=3;S.last=-1;},21:()=>{LS.play=0;LS.sync&&LS.sync();},22:()=>S.day=11,
 23:()=>S.day=11,24:()=>{S.day=16;S.gs=0;S.lk=-1;gsShow();},25:()=>{S.day=16;S.hm=-1;},26:()=>{S.day=4;S.ce=-1;S.cy=-1;},27:()=>{S.day=16;S.rk=0;S.uv=0;}};
/* Six steps (scene 26): the Bali example, one event of the deck's timeline per turn of the loop */
function runCycle(from){S.ce=from;S.cy=-1;wake();if(calm.matches){S.ce=5;wake();return;}play(2900,()=>{S.ce++;wake();return S.ce<5;});}
function runClock(){const n=(CK[S.ks||0]||[0]).length-1;S.step=calm.matches?n:0;showClock();if(!calm.matches)play(1900,()=>{S.step++;showClock();return S.step<n;});}
function runH(){show4();play(1500,()=>{S.h++;show4();return S.h<6;});}

/* Film: the story plays by itself, including the events and the controls. Any touch or key hands it back to the viewer */
let film=0,ft=[];const tap_=s=>()=>{const e=$(s);if(!e)return;if(typeof e.click==='function')e.click();else e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));},later=(ms,f)=>ft.push(setTimeout(f,ms));
const DEMO={1:[3500,'#br [data-br="k"]'],11:[4000,()=>{S.L={...LV0,ship:2};showSim();replay(10);},13500,()=>{S.L={...LV0,extra:1};showSim();replay(6);}],12:[500,'#opt [data-o="0"]',5000,'#opt [data-o="1"]',9500,'#opt [data-o="2"]'],13:[2500,'.pre button:nth-child(1)',5500,'.pre button:nth-child(2)',8500,'.pre button:nth-child(3)'],9:[],16:[300,'#prot [data-v="0"]',8000,'#prot [data-v="1"]',15000,'.e-kpi [data-s="1"]',20000,'.e-kpi [data-s="2"]',25000,'.e-kpi [data-s="2"]'],17:[11500,'.md [data-m="1"]'],18:[2500,'.e-qa .qc:nth-child(1) .qq',9000,'.e-qa .qc:nth-child(4) .qq'],19:[5000,'.e-plan [data-st="1"]',9000,'.e-plan [data-st="0"]'],20:[2000,'#k1',4600,'#k2',7200,'#k3',9800,'#k4'],21:[800,()=>{labMode(0);LS.t=0;labPlay(1);},14000,()=>{labMode(1);LS.t=0;labPlay(1);},29000,()=>labMode(2)],
 24:[5600,'.e-line [data-lk="1"]',8600,()=>doAct(),12600,'.e-line [data-lk="0"]',15600,()=>doAct(),19600,'.e-line [data-lk="1"]'],14:[6200,'#ksx [data-ks="2"]',12600,'#ksx [data-ks="3"]'],25:[2400,'.e-hmw [data-hm="0"]',7400,'.e-hmw [data-hm="1"]'],26:[18600,'.e-cycle [data-cs="1"]'],27:[6200,'.e-risk [data-uv="100"]',9200,'.e-risk [data-uv="50"]']},
 LEN_={1:13,4:11,5:17,3:15,7:15,8:16,9:15,10:15,11:27,12:15,13:14,14:19,15:15,16:30,17:24,18:14,19:12,20:15,21:44,22:14,23:16,24:24,25:13,26:21,27:15};
function plan(){ft.forEach(clearTimeout);ft=[];if(!film)return;const i=S.i,d=DEMO[i]||[];let t=(LEN_[i]||Math.min(13,5+$$('.s')[i].querySelector('.cap').textContent.split(/\s+/).length/7))*1000;
  if(ACT[i])later(2600,doAct);if(i===20)$$('#dec input').forEach(c=>c.checked&&c.click());
  for(let k=0;k<d.length;k+=2)later(d[k],typeof d[k+1]==='string'?tap_(d[k+1]):d[k+1]);
  root.style.setProperty('--ft',t+'ms');later(t,()=>POS[i]<NV-1?go(step(i,1)):setFilm(0));}
{const t=KEEP.slice(1).reduce((a,i)=>a+(LEN_[i]||Math.min(13,5+$$('.s')[i].querySelector('.cap').textContent.split(/\s+/).length/7)),0);$$('.cap [data-film]').forEach(b=>b.textContent=`Putar cerita, ${Math.round(t/60)} menit`);}
function setFilm(v){film=v;document.body.classList.toggle('film',!!v);$('#film').setAttribute('aria-pressed',!!v);$('#film').setAttribute('aria-label',v?'Jeda film':'Putar sebagai film');if(v){if(MO!=='full')setMotion('full');sheet(0);note(0);if(POS[S.i]===NV-1||!POS[S.i])go(POS[S.i]?KEEP[0]:KEEP[1]);else{S.done=0;showAct();ENTER[S.i]?.();showDay();plan();}}else plan();}
for(const n of['pointerdown','keydown','wheel'])addEventListener(n,e=>{if(film&&e.isTrusted&&!e.target.closest?.('#film,[data-film]'))setFilm(0);},{capture:true,passive:true});
/* Motion switch */
function setMotion(v,save){MO=v;root.dataset.motion=v;if(save)try{localStorage.setItem('protokol-gerak',v)}catch(e){}showMo();wake();}
function showMo(){$('#mot').textContent=MO==='full'?'Matikan animasi':'Nyalakan animasi penuh';$('#moi').textContent=MO==='soft'?'Perangkat ini meminta animasi dikurangi, jadi penerbangan kamera dimatikan.':'';}
/* Navigation */
const deck=$('#deck');let quiet=0;
function go(i,jump){i=snap(Math.max(0,Math.min(N-1,i)));quiet=performance.now()+250;const ch=i!==S.i;deck.scrollTo({left:POS[i]*deck.clientWidth,behavior:'auto'});mark(i);
  if(ch||first0){first0=0;$$('.s').forEach((s,k)=>s.classList.toggle('fresh',k===i));if(ch)api.fly();counts();}}
let first0=1;
let first=true;
function mark(i){
  const ch=first||i!==S.i;first=false;S.i=i;
  if(ch){halt();S.done=0;S.sel=null;api.home();api.card();ENTER[i]?.();showDay();show4();plan();liveTell({k:'go',i});}
  showAct();
  $$('#acts button').forEach((b,k)=>{KEEP[k]===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');b.classList.toggle('done',k<POS[i]);});
  let k=0;const p=POS[i];$$('#acts div').forEach((d,a)=>{d.classList.toggle('cur',p>=k&&p<k+ACTS[a][1]);k+=ACTS[a][1];});
  $('#prev').disabled=!POS[i];$('#nextb').disabled=POS[i]===NV-1;$$('.s').forEach((s,k)=>s.inert=k!==i);
  $('#note').innerHTML=`<small>Adegan ${POS[i]+1} dari ${NV}, sekitar ${NOTE[i][0]} detik</small>${esc(NOTE[i][1])}`;$('#note').scrollTop=0;
  sky();try{history.replaceState(null,'',i?'#adegan-'+(POS[i]+1):location.pathname+location.search);}catch(e){}
  wake();
}
deck.addEventListener('scroll',()=>{wake();if(performance.now()>quiet){const i=KEEP[Math.max(0,Math.min(NV-1,Math.round(deck.scrollLeft/deck.clientWidth)))];if(i!==S.i){sheet(0);mark(i);}}},{passive:true});
addEventListener('resize',()=>go(S.i,1));
const fromHash=()=>{const m=/^#adegan-(\d+)$/.exec(location.hash);return m?KEEP[Math.max(0,Math.min(NV-1,m[1]-1))]:0;};
addEventListener('hashchange',()=>{const i=fromHash();if(i!==S.i)go(i,1);});
$('#prev').onclick=()=>{sheet(0);go(step(S.i,-1));};$('#nextb').onclick=()=>{sheet(0);next();};
/* Appendix: the full-data deck as slides (images in lampiran/). S.sheet = slide number, 0 = closed; live mode mirrors it. */
const SVT=0;const SVN=SVT.length,svSrc=n=>`lampiran/s${String(n).padStart(2,'0')}.webp`;
function sheet(n){n=Math.max(0,Math.min(SVN,+n||0));if(S.sheet!==n)liveTell({k:'sheet',n});S.sheet=n;const e=$('#sheet');e.hidden=!n;document.body.classList.toggle('sheeted',!!n);$('#lb').setAttribute('aria-pressed',!!n);
  if(n)svShow(n);wake();}
function svShow(n){const im=$('#svi');if(im.dataset.n!=n){im.dataset.n=n;im.src=svSrc(n);}im.alt=`Slide ${n}: ${SVT[n-1]}`;$('#svn').textContent=n;$('#svsec').textContent=SVS[n-1];$('#svt').textContent=SVT[n-1];
  const p=$('#svp'),x=$('#svx');p.dataset.sheet=Math.max(1,n-1);p.disabled=n<=1;x.dataset.sheet=Math.min(SVN,n+1);x.disabled=n>=SVN;$('#svc').classList.remove('z');
  const th=$('#svth');$$('button',th).forEach(b=>+b.dataset.sheet===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  const q=$(`[data-sheet="${n}"]`,th);if(q)th.scrollTo({left:q.offsetLeft-th.clientWidth/2+q.offsetWidth/2,behavior:calm.matches?'auto':'smooth'});
  [n+1,n-1].forEach(k=>{if(k>=1&&k<=SVN)new Image().src=svSrc(k);});}
{const sc=$('#svc');let x0=null,y0=0;
  $('#svi').addEventListener('click',e=>{if(root.classList.contains('locked'))return;const r=e.target.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height,z=sc.classList.toggle('z');
    if(z)requestAnimationFrame(()=>{sc.scrollLeft=fx*sc.scrollWidth-sc.clientWidth/2;sc.scrollTop=fy*sc.scrollHeight-sc.clientHeight/2;});});
  sc.addEventListener('pointerdown',e=>{x0=sc.classList.contains('z')||e.pointerType==='mouse'?null:e.clientX;y0=e.clientY;});
  sc.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))sheet(S.sheet+(dx<0?1:-1)||1);});}
const note=v=>{$('#note').hidden=!v;$('#nb').setAttribute('aria-pressed',v);};
$('#nb').onclick=()=>note($('#note').hidden);$('#lb').onclick=()=>sheet(S.sheet?0:S.i===24?[3,3,13,12][S.gs||0]:[1,2,3,3,3,13,4,3,4,12,3,14,12,9,11,11,14,12,16,20,20,14,2,5,3,7,8,17][S.i]);$('#sx').onclick=()=>sheet(0);
document.addEventListener('click',e=>{if([12,14,15,18,19,20,21].includes(S.i)&&e.target.closest('.cap button,.cap summary,.cap label')){S.sel=null;api.card();api.home();}const t=e.target.closest('[data-step],[data-sheet],[data-p],[data-m],.next24');if(!t)return;const d=t.dataset;
  if(d.step)sheet(0),go(+d.step);else if(d.sheet)sheet(+d.sheet);
  else if(d.p){S.lv=d.p.split(',').map(Number);S.stage=detect(S.lv);S.safe=0;showStage();}
  else if(d.m){S.mode=+d.m;S.i===17&&!S.sheet?(S.h=0,runH()):show4();}
  else if(t.matches('.next24')){S.safe++;if(S.stage>1||S.safe>1)S.stage=Math.max(detect(S.lv),S.stage-1);showStage();}});
addEventListener('keydown',e=>{if(root.classList.contains('locked')||e.target.closest?.('#pind'))return;
  if(e.target.matches('input[type=range],[role=slider]')&&e.key.startsWith('Arrow'))return;
  if(S.sheet&&/^(ArrowRight|ArrowLeft|PageDown|PageUp|Home|End)$/.test(e.key)){e.preventDefault();sheet(e.key==='Home'?1:e.key==='End'?SVN:S.sheet+(/Right|Down/.test(e.key)?1:-1)||1);}
  else if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();sheet(0);next();}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();sheet(0);go(step(S.i,-1));}
  else if(e.key==='Escape'){if(S.sheet)sheet(0);else{S.sel=null;api.card();api.home();}}else if(e.key==='p'||e.key==='P')setFilm(film?0:1);else if(e.key==='n'||e.key==='N')note($('#note').hidden);else if(e.key==='l'||e.key==='L')$('#lb').click();
});
$('#theme').onclick=()=>{root.dataset.theme=isDark()?'light':'dark';};
if(document.fullscreenEnabled)$('#full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():root.requestFullscreen();p?.catch?.(()=>{});};else $('#full').hidden=true;

$('#film').onclick=()=>setFilm(film?0:1);$$('[data-film]').forEach(b=>b.onclick=()=>setFilm(1));$('#mot').onclick=()=>{setMotion(MO==='full'?'off':'full',1);if(MO==='full')api.fly(1);};showMo();
/* Controls */
$$('#lev button').forEach(b=>b.onclick=()=>pull(b.dataset.lev));$('#rst').onclick=()=>{S.L={...LV0};showSim();replay(10);};
$$('[data-act]').forEach(b=>b.onclick=doAct);$$('#br [data-br]').forEach(b=>b.onclick=()=>runBr(b.dataset.br));
$$('#opt button').forEach(b=>b.onclick=()=>{S.opt=+b.dataset.o;showOpt();});
$$('.clock button').forEach(b=>b.onclick=()=>{halt();S.step=+b.dataset.c;showClock();});$$('.replay').forEach(b=>b.onclick=runClock);
$$('#gsx [data-gs]').forEach(b=>b.onclick=()=>gsGo(+b.dataset.gs));$$('#ksx [data-ks]').forEach(b=>b.onclick=()=>{S.ks=+b.dataset.ks;runClock();});
$$('#prot button').forEach(b=>b.onclick=()=>{S.prot=+b.dataset.v;S.sv=0;showProt();});$$('.qa details').forEach((d,i)=>d.addEventListener('toggle',()=>{if(d.open){S.qa=i;wake();}}));
$('#hh').oninput=e=>{halt();S.h=+e.target.value;show4();};$('#p4').onclick=()=>{S.h=0;runH();};
$$('#mon button').forEach(b=>b.onclick=()=>{S.mon=+b.dataset.mon;showMon();});
const bump=(i,L)=>{S.lv[i]=L;setLv();};
$('#ind').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.i,L=+b.dataset.l;bump(i,S.lv[i]===L?0:L);}};
const focus=f=>{S.focus=S.focus===f?-1:f;show5();};
$$('#stk button').forEach(b=>b.onclick=()=>focus(+b.dataset.f));
$$('#dec input').forEach((c,i)=>c.onchange=()=>{S.ok[i]=c.checked?1:0;S.last=c.checked?i:-1;if(S.ok.every(Boolean))setTimeout(()=>{S.last=-1;wake();},calm.matches?0:2600);show6();});
$$('#strip button').forEach(b=>b.onclick=()=>{S.d4=+b.dataset.d;show4();});
$('#c1').onclick=e=>{S.day=$('#c1')._x(e.offsetX);showDay();};
$('#c2').onclick=e=>{halt();S.h=$('#c2')._x(e.offsetX);show4();};

/* Sky per scene: [light sky, light glow, dark sky, dark glow, sun tint, warmth] */
const MOOD={dawn:['#f4dccb','#fdf0e4','#15152f','#33244a',0xffe0cc],calm:['#c6e2eb','#e9f6f9','#06182a','#0f3350',0xffffff],pale:['#e7e6cd','#f8f6e4','#12190f','#2b321d',0xfff3cf],cold:['#c2cfd9','#e6edf2','#0a121c','#1c2c3d',0xe9f0ff],heat:['#f3cdb8','#fceadf','#260f14','#4d1e1d',0xffd6c2],turn:['#bde5dc','#e8f8f3','#04211f','#0b433c',0xf4fffc],deep:['#0b2d5b','#15437f','#05122b','#10305a',0xffffff]};
const SKY=['dawn','calm','pale','pale','cold','cold','calm','heat','heat','deep','turn','calm','calm','calm','pale','turn','calm','heat','cold','pale','calm','turn','dawn','pale','cold','calm','calm','heat'];
const sky=()=>{const m=MOOD[SKY[S.i]],d=isDark()?2:0;root.style.setProperty('--sky',m[d]);root.style.setProperty('--glow',m[d+1]);document.body.classList.toggle('heli',[0,22].includes(S.i));};

@@STAGE@@
/* ---------------- World ---------------- */
function world(){
@@LIB@@
@@ISLAND@@
@@LOOP@@
}
showStage();showSim();showBr();showProt();showOpt();showClock();showMon();show5();show6();
go(fromHash(),1);
const no3d=()=>{$('#no3d').hidden=false;$('#zoom').hidden=true;};
if(!window.THREE)no3d();else{const boot=()=>{try{world();wake();}catch(e){no3d();}};Promise.race([document.fonts?.load('600 96px Jost')??0,new Promise(r=>setTimeout(r,1500))]).then(boot,boot);}
}
