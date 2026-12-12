import re
h=open('/home/claude/page/head.html').read()
def panel(i):
    a=h.index(f'<section class="s" id="s{i}"'); e=h.index('</section>',a); s=h[a:e]
    p=s.index('<div class="panel"'); p=s.index('>',p)+1
    return s[p:s.rindex('</div>')]
P={i:panel(i) for i in range(1,7)}
# summary: static cards
P[1]=re.sub(r'<button data-go="\d"( class="key")?>(.*?)<i></i></button>',r'<div\1>\2</div>',P[1],flags=re.S)
P[1]='<div class="cov"><p class="sub">Proposal protokol: Protokol Pengendalian Krisis SPBU</p><p>Tanda bahaya dini dan tindakan berbatas waktu untuk SPBU. Bali sebagai wilayah percontohan.</p><p class="hint">BUMN: PT Pertamina Patra Niaga. Kelompok: ALP Kelompok 9. Mentor: Rahman Pramono Wibowo, Direktur Manajemen Risiko. Project owner: Bapak Daniel, VP Retail Business Support. Tanggal: Desember 2026.</p></div>'+P[1]
P[2]=re.sub(r'<button data-a="(\d+)" data-b="(\d+)">(.*?)</button>',r'<div data-a="\1" data-b="\2">\3</div>',P[2],flags=re.S).replace(' aria-live="polite"','')
P[3]=re.sub(r'<div class="now".*?</div>\s*<div class="pre">.*?</div>','<div class="now" aria-live="polite"><b class="nowt"></b><button class="next24">Maju 24 jam</button><span class="nowr"></span></div>\n<p class="hint">Ketuk ambang di tabel untuk mengujinya. Pulau di belakang ikut berubah.</p>',P[3],flags=re.S)
P[4]=re.sub(r'<div class="seg" id="mode".*?</div>','<div class="row chips md"><button data-m="0">Tanpa protokol</button><button data-m="1">Dengan protokol</button></div>',P[4],flags=re.S)
P[5]=re.sub(r'<button data-f="\d" aria-pressed="false">(.*?)</button>',r'<div>\1</div>',P[5],flags=re.S).replace('id="stk"','').replace('id="outp"','').replace('class="pick" ','class="pick two" ',1)
P[6]=re.sub(r'<label for="k\d"><i>(\d)</i><div>(.*?)</div><input[^>]*></label>',r'<div><i>\1</i><div>\2</div></div>',P[6],flags=re.S).replace('class="dec" id="dec"','class="dl"')
P[7]='''<header><p class="sec">07 &nbsp;Sumber cerita</p><h2>Dari mana setiap angka dan peristiwa berasal</h2></header>
<div><p class="sub">Perhitungan dari data harian (ATG) seluruh SPBU Bali</p>
<table class="cmp"><thead><tr><th>Pernyataan</th><th>Perhitungan</th></tr></thead><tbody>
<tr><td>Kekurangan 11 Okt: 1.532 KL</td><td>3.003 − 1.471</td></tr>
<tr><td>Kiriman ekstra 12–16 Okt: 3.809 KL</td><td>18.824 − (5 × 3.003)</td></tr>
<tr><td>2,5 kali kekurangannya</td><td>3.809 ÷ 1.532 = 2,49</td></tr>
<tr><td>Stok setengah hari pada 11 Okt</td><td>1.613 ÷ 3.027 = 0,53 hari</td></tr>
<tr><td>Ambang Waspada 0,80 hari</td><td>0,80 × 3.027 = 2.422 KL</td></tr>
<tr><td>Penjualan puncak +35%, 16 Okt</td><td>4.074 ÷ 3.027 = 1,35</td></tr>
<tr><td>Enam hari sampai keputusan</td><td>11 Okt (gangguan) ke 17 Okt (pembatasan berlaku)</td></tr></tbody></table></div>
<div><p class="sub">Peristiwa dari pemberitaan</p>
<ul class="srcs">
<li>Kapal tanker pembawa 18 juta liter terlambat sandar: <a href="https://amp.suara.com/news/2026/10/16/150632/bbm-langka-di-spbu-bali-gubernur-koster-pasang-badan-jamin-sektor-pariwisata-tetap-aman">Suara.com, 16 Okt 2026</a></li>
<li>Antrean mengular ke jalan pada malam 12 Okt: <a href="https://www.detik.com/bali/bisnis/d-8704008/bali-krisis-bbm-antrean-horor-di-mana-mana">detikBali, 12 Okt 2026</a></li>
<li>Antrean hingga 1 kilometer dan penghasilan pengemudi ojol: <a href="https://www.detik.com/bali/berita/d-8706012/antrean-bbm-parah-bali-warga-berjam-jam-berburu-bensin-sampai-pingsan">detikBali, 14 Okt 2026</a></li>
<li>Warga terlambat mengantar anak ke sekolah: <a href="https://monitorindonesia.com/nusantara/read/2026/10/636667/warga-bali-kecewa-pertamina-janji-pasokan-normal-tapi-bbm-masih-langka">Monitor Indonesia</a></li>
<li>Surat Gubernur 16 Okt, ganjil-genap berlaku 17 Okt: <a href="https://radarbali.jawapos.com/bali/2610170004/urai-antrean-panjang-bbm-di-spbu-bali-gubernur-koster-terapkan-sistem-ganjil-genap">Radar Bali</a>, <a href="https://bali.antaranews.com/amp/berita/415821/bali-terapkan-ganjil-genap-pembelian-bbm-mulai-17-19-oktober">ANTARA</a></li>
<li>66 SPBU beroperasi 24 jam: <a href="https://matanusa.net/2026/10/pembelian-bbm-di-bali-dibatasi-66-spbu-beroperasi-24-jam.html">Matanusa, 17 Okt 2026</a></li>
<li>Penambahan mobil tangki: <a href="https://www.suaraindependentnews.id/pertamina-pasokan-bbm-bali-antrean">Suara Independent News, 17 Okt 2026</a></li>
<li>Ganjil-genap diperpanjang sampai 23 Okt: <a href="https://barometerbali.com/antrean-bbm-mulai-landai-koster-perpanjang-ganjil-genap-hingga-23-oktober/">Barometer Bali, 19 Okt 2026</a></li>
<li>Libur 6–15 Maret 2027: <a href="https://setneg.go.id/baca/index/inilah_skb_3_menteri_libur_nasional_dan_cuti_bersama_2027">Setneg</a>, <a href="https://www.antaranews.com/berita/5749784/jadwal-libur-lebaran-2027-ada-potensi-libur-panjang-10-hari">ANTARA</a></li>
</ul></div>
<p class="foot">Antrean 4–8 jam dan lama krisis 13 hari mengikuti proposal kelompok (wawancara SBM Retail Bali). Peta tidak berskala; jumlah kendaraan, SPBU, bangunan, dan orang pada model bersifat ilustratif.</p>'''
T=['Ringkasan','Masalah','Usulan','Bukti','Dampak','Keputusan','Sumber']
css=open('sheet.css').read()
out='<style>\n'+css+'</style>\n<aside id="sheet" role="dialog" aria-label="Lampiran" hidden><div class="tabs"><div class="tb">'+''.join(f'<button data-sheet="{i+1}">{t}</button>' for i,t in enumerate(T))+'</div><button class="x" id="sx" aria-label="Tutup lampiran"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>\n<div class="body" id="sbody">'+''.join(f'<article id="a{i}" hidden>{P[i]}</article>\n' for i in range(1,8))+'</div></aside>\n'
out+='''<div id="note" hidden></div>
<nav class="nav" aria-label="Navigasi cerita">
<button id="prev" aria-label="Adegan sebelumnya"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
<div class="acts" id="acts"></div>
<button id="nextb" aria-label="Adegan berikutnya"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
<button class="t" id="nb" aria-pressed="false" aria-label="Naskah pembicara"><svg viewBox="0 0 24 24"><path d="M5 5h14v10H11l-4 4v-4H5z"/></svg><span>Naskah</span></button>
<button class="t" id="lb" aria-pressed="false" aria-label="Lampiran"><svg viewBox="0 0 24 24"><path d="M7 4h10v16H7zM10 8h4M10 12h4"/></svg><span>Lampiran</span></button>
<button id="theme" aria-label="Ganti mode terang atau gelap"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button>
<button id="full" aria-label="Layar penuh"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
</nav>
'''
open('sheet.html','w').write(out)
