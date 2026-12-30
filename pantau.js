// Statistik halaman unduh ke PostHog: kunjungan, asal kunjungan, dan klik tombol. Tokennya dibaca dari kendali.json,
// jadi ikut mati bila pemantauan aplikasi dimatikan. Hanya jalan di situs resminya.
;(() => {
  if (location.hostname !== 'unduhtenglok.silsilara.com') return
  const SERVER = 'https://eu.i.posthog.com', KUNCI = 'tenglok.situs.id', ua = navigator.userAgent, antre = []
  let token = ''
  const uuid7 = () => {
    const a = crypto.getRandomValues(new Uint8Array(16)); let t = Date.now()
    for (let i = 5; i >= 0; i--) { a[i] = t % 256; t = Math.floor(t / 256) }
    a[6] = a[6] & 15 | 112; a[8] = a[8] & 63 | 128
    return [...a].map((x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join('')
  }
  const tanda = k => /^[a-z0-9_-]{1,30}$/i.exec(new URLSearchParams(location.search).get(k) ?? '')?.[0].toLowerCase()
  const aplikasi = [['instagram', /Instagram/], ['threads', /Barcelona/], ['facebook', /FBAN|FBAV|FB_IAB|FBIOS/], ['tiktok', /musical_ly|BytedanceWebview|TikTok/i], ['line', /\bLine\//], ['linkedin', /LinkedInApp/]].find(([, p]) => p.test(ua))?.[0]
  let perujuk = ''; try { perujuk = new URL(document.referrer).hostname.replace(/^www\./, '') } catch { /* Dibuka langsung. */ }
  const sifat = {
    $process_person_profile: false, $lib: 'tenglok-situs', $session_id: uuid7(), $host: location.hostname, $pathname: location.pathname, $current_url: location.origin + location.pathname, platform: 'Halaman unduh',
    asal: tanda('utm_source') ?? aplikasi ?? (perujuk && perujuk !== location.hostname ? perujuk : 'langsung'), kampanye: tanda('utm_campaign') ?? 'tanpa kampanye',
    $os: /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac OS X' : 'Lainnya'
  }
  const kirim = () => {
    if (!token || !antre.length) return
    let id; try { id = localStorage.getItem(KUNCI) || uuid7(); localStorage.setItem(KUNCI, id) } catch { id ||= sifat.$session_id }
    const batch = antre.splice(0).map(e => ({ ...e, distinct_id: id, properties: { ...sifat, ...e.properties } }))
    fetch(SERVER + '/batch/', { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: token, batch }) }).catch(() => {})
  }
  const catat = (event, properties = {}) => { if (antre.length < 20) antre.push({ event, timestamp: new Date().toISOString(), properties }); kirim() }
  catat('$pageview')
  document.addEventListener('click', e => {
    const u = e.target.closest('a[href]')?.href ?? '', aksi = u.startsWith('https://drive.google.com/') ? 'unduh-apk' : u.startsWith('https://tenglok.silsilara.com') ? 'buka-web' : u.includes('trakteer.id') ? 'donasi' : ''
    if (aksi) catat('aksi', { aksi })
  }, true)
  fetch('https://tenglok.silsilara.com/kendali.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(k => {
    if (/^phc_[A-Za-z0-9]{20,80}$/.test(k?.pantau ?? '')) { token = k.pantau; kirim() } else try { localStorage.removeItem(KUNCI) } catch { /* Mode privat. */ }
  }).catch(() => {})
})()
