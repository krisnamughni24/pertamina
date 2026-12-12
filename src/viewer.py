# Appendix viewer: the full-data deck (PPT_ALP_9_Full_Data.pptx, 20 slides), one slide at a time, filling the frame.
# Images live in ../lampiran/: sNN.webp 1920x1080 and tNN.webp 320x180 thumbnails, rendered from the deck via PDF.
import json
T=["Protokol Pengendalian Krisis SPBU","Tanda bahaya terbaca 7 hari sebelum krisis","Pasokan tipis sejak 4 Oktober berkembang menjadi krisis 13 hari","Data tersedia, tetapi keputusan bertumpu pada pengalaman","Akar masalah: keputusan tanpa pemicu terukur","Belum ada tanda bahaya dan mitigasi di tingkat SPBU","Membaca tanda lebih awal dan menyiapkan sumber daya","Enam langkah yang diulang setiap hari selama krisis","Tujuh indikator menentukan tahap dan tindakan di SPBU","Tahap naik cepat, turun pelan; ambang dihitung dari rumus","Tindakan berbatas waktu per tahap, termasuk pencegahan","Usulan pembatasan sampai ke Pemda 5 hari lebih cepat","Pada data Bali, Waspada menyala 4–10 Okt sebelum Krisis","Simulasi: kondisi aktual dibandingkan dengan protokol","Keberhasilan diukur dari waktu tunggu dan kecepatan bertindak","Telaah project owner: tidak ada aksi yang ditolak","Krisis Bali diperkirakan menimbulkan biaya sosial Rp47–82 miliar","Protokol mengisi format BCP dan menurunkan risiko utama","Data, asumsi, dan batas kajian yang mendasari protokol","Empat keputusan untuk memulai uji coba di Bali"]
SEC=["Sampul","01 Ringkasan","02 Masalah","02 Masalah","03 Penyebab","03 Penyebab","03 Penyebab","04 Usulan","04 Usulan","04 Usulan","04 Usulan","05 Bukti","05 Bukti","05 Bukti","05 Bukti","06 Telaah","07 Biaya dan manfaat","08 Keselarasan BCP","09 Asumsi","10 Keputusan"]
N=len(T)
esc=lambda s:s.replace('&','&amp;').replace('<','&lt;').replace('"','&quot;')
ARR='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>'
aside=f'''<aside id="sheet" role="dialog" aria-label="Lampiran: deck lengkap, {N} slide" hidden>
<div class="sv-top"><p class="sv-n"><span id="svsec"></span> · <b id="svn">1</b> / {N}</p><p class="sv-t" id="svt"></p><button class="x" id="sx" aria-label="Tutup lampiran"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="sv-st" id="svs"><button class="sv-ar l" id="svp" data-sheet="1" aria-label="Slide sebelumnya">{ARR}</button><div class="sv-sc" id="svc"><img id="svi" alt="" decoding="async"></div><button class="sv-ar r" id="svx" data-sheet="2" aria-label="Slide berikutnya">{ARR}</button></div>
<div class="sv-th" id="svth">{''.join(f'<button data-sheet="{k}" aria-label="Slide {k}: {esc(t)}"><img src="lampiran/t{k:02d}.webp" alt="" loading="lazy" width="320" height="180"><i>{k}</i></button>' for k,t in enumerate(T,1))}</div>
@@OLD@@
</aside>'''
css='''<style>
aside#sheet{left:0;right:0;width:auto;top:0;border-radius:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:light-dark(#e9edf2,#081325);box-shadow:none;font-size:15px;z-index:6}
aside#sheet[hidden]{display:none}
.sv-top{display:flex;align-items:center;gap:14px;padding:6px 8px 2px 18px;min-width:0}
.sv-n{margin:0;flex:none;font:600 13px "Libre Franklin",sans-serif;color:var(--mute);letter-spacing:.02em}.sv-n b{color:var(--ink)}
.sv-t{margin:0;flex:1;min-width:0;font:500 16px/1.3 Jost,sans-serif;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sv-st{position:relative;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);min-height:0;padding:4px 68px}
.sv-sc{min-height:0;min-width:0;height:100%;container-type:size;display:grid;place-items:center;overflow:hidden;border-radius:8px;touch-action:pan-y pinch-zoom}
#svi{display:block;width:min(100cqw,177.78cqh);height:auto;aspect-ratio:16/9;background:#fff;border-radius:6px;box-shadow:0 8px 30px #04102438;cursor:zoom-in;user-select:none;-webkit-user-drag:none}
.sv-sc.z{place-items:start;overflow:auto;touch-action:auto}.sv-sc.z #svi{width:max(200cqw,1400px);cursor:zoom-out;border-radius:0}
.sv-ar{position:absolute;top:50%;translate:0 -50%;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--ink);box-shadow:0 2px 10px #04102426;z-index:1}
.sv-ar svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.sv-ar.r svg{rotate:180deg}
.sv-ar.l{left:10px}.sv-ar.r{right:10px}.sv-ar:disabled{opacity:.25;cursor:default}
.sv-th{display:flex;gap:6px;overflow-x:auto;padding:6px 14px 8px;scrollbar-width:thin;overscroll-behavior:contain}
.sv-th button{flex:none;width:92px;padding:0;border-radius:6px;border:2px solid transparent;position:relative;opacity:.62;transition:opacity .2s,border-color .2s;background:#fff}
.sv-th button:hover{opacity:.9}.sv-th button[aria-current]{border-color:#e31e24;opacity:1}
.sv-th img{display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:4px}
.sv-th i{position:absolute;left:3px;top:3px;font:600 10px/1.4 "Libre Franklin",sans-serif;font-style:normal;background:#0b2d5bd9;color:#fff;border-radius:3px;padding:0 4px}
@media(max-width:819px){aside#sheet{left:0;right:0;top:0;border-radius:0}.sv-st{padding:4px 8px}.sv-ar{width:38px;height:38px;opacity:.9}.sv-ar.l{left:4px}.sv-ar.r{right:4px}.sv-th button{width:68px}.sv-t{font-size:14px}.sv-top{padding-left:12px}}
</style>'''
THEME_OLD='<button id="theme" aria-label="Ganti mode terang atau gelap"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg></button>'
THEME_NEW='<button class="t" id="theme" aria-pressed="false" aria-label="Ganti ke mode malam"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg><span>Malam</span></button>'
def apply(sh):
    assert sh.count(THEME_OLD)==1
    sh=sh.replace(THEME_OLD,THEME_NEW)
    a=sh.index('<aside id="sheet"');b=sh.index('</aside>',a)+len('</aside>')
    old=sh[a:b];o=old.index('<div class="body" id="sbody">');old=old[o:old.rindex('</aside>')]
    # the retired text appendix stays hidden: older scene code still writes into its elements
    return sh[:a]+css+aside.replace('@@OLD@@','<div hidden class="sv-old">'+old+'</div>')+sh[b:]
JS='const SVT='+json.dumps(T,ensure_ascii=False)+',SVS='+json.dumps(SEC,ensure_ascii=False)+';'
