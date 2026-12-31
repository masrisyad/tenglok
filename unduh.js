// Halaman unduh, dipakai versi Indonesia (/) dan Inggris (/en/). Bahasa dibaca dari <html lang>.
;(() => {
const EN = document.documentElement.lang === 'en', HALAMAN = 'https://unduhtenglok.silsilara.com/' + (EN ? 'en/' : ''), b = (id, en) => EN ? en : id, $ = id => document.getElementById(id), ua = navigator.userAgent
fetch('https://tenglok.silsilara.com/versi.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(v => {
  if (!v || !String(v.url).startsWith('https://drive.google.com/')) return
  document.querySelectorAll('.versi-teks').forEach(e => { e.textContent = v.versionName })
  $('tombol-apk').href = v.url; $('info-ukuran').textContent = b(v.ukuran, String(v.ukuran).replace(',', '.')); if (/^[0-9a-f]{64}$/.test(v.sha256)) { $('info-sha').textContent = v.sha256; $('cek-asli').hidden = false }
  $('info-tanggal').textContent = b('Diperbarui ', 'Updated ') + new Date(v.tanggal + 'T00:00:00').toLocaleDateString(b('id-ID', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }) + '.'
}).catch(() => {})
const iphone = /iPhone|iPad|iPod/i.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, android = /Android/i.test(ua)
const salin = async e => { try { await navigator.clipboard.writeText(HALAMAN); e.textContent = b('Tautan disalin', 'Link copied') } catch { e.textContent = HALAMAN } }
const dalam = [['Instagram', /Instagram/], ['Threads', /Barcelona/], ['Facebook', /FBAN|FBAV|FB_IAB|FBIOS/], ['TikTok', /musical_ly|BytedanceWebview|TikTok/i], ['LINE', /\bLine\//], ['LinkedIn', /LinkedInApp/]].find(([, p]) => p.test(ua))?.[0]
if (dalam) {
  $('nama-aplikasi').textContent = dalam; $('pesan-aplikasi').hidden = false; $('salin-aplikasi').onclick = e => salin(e.target)
  if (android) { const t = $('tombol-buka-browser'); t.href = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;end'; t.hidden = false }
}
if (iphone) {
  $('pesan-iphone').hidden = Boolean(dalam); $('tombol-apk').classList.replace('utama', 'kedua'); $('tombol-web').classList.replace('kedua', 'utama'); $('tombol-web').parentElement.prepend($('tombol-web'))
} else if (!android) $('kartu-qr').hidden = false
$('salin-sha').onclick = async e => { try { await navigator.clipboard.writeText($('info-sha').textContent); e.target.textContent = b('Sidik jari disalin', 'Fingerprint copied') } catch { getSelection().selectAllChildren($('info-sha')) } }
$('bagikan-salin').onclick = () => salin($('bagikan-status'))
})()
