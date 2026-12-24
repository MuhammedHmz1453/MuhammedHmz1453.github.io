// Perdah: örnek berber sitesi. Köpüklü ad (kopuk.js), tarife, ense aynası ve örnek randevu.
(() => {
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const sikistir = (x, a, b) => Math.min(b, Math.max(a, x)), tl = (n) => `${n.toLocaleString('tr-TR')} TL`;
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const duyur = (m) => { $('[data-duyuru]').textContent = m; };

  // iPhone: iki parmakla büyütme kapalı (diğer telefonlarda CSS touch-action yeter)
  const telefon = matchMedia('(max-width: 1023px) and (pointer: coarse)');
  ['gesturestart', 'gesturechange'].forEach((o) => document.addEventListener(o, (e) => { if (telefon.matches) e.preventDefault(); }, { passive: false }));

  // ---------- giriş: köpük, ustura, fırça ----------
  (() => {
    const sahne = $('[data-sahne]'), tuval = $('[data-kopuk]'), soz = $('[data-soz]'), yuzde = $('[data-yuzde]'), otomatik = $('[data-otomatik]'), ilkSoz = soz.textContent;
    const el = { ustura: $('[data-ustura]'), firca: $('[data-firca]') };
    let k = null, alet = 'ustura', x = 0, y = 0, yon = 1, donus = 1, kalk = 1, basili = false, onceki = null, B = 100, kirli = true, dongu = false, bitti = false, isleyen = 0, son = 0, sayac = 0, dokundu = false;
    const AGIZ = [.0047, .4089]; // usturanın görseldeki kesen kısmı (üst, alt)

    const olcu = () => { // ekrana göre alet boyları
      B = k.em * .36; el.ustura.style.setProperty('--boy', `${B / (AGIZ[1] - AGIZ[0])}px`); el.firca.style.setProperty('--boy', `${Math.max(170, k.em * .78)}px`);
    };
    function yerles() {
      const u = B / (AGIZ[1] - AGIZ[0]), f = Math.max(170, k.em * .78);
      el.ustura.style.transform = `translate(${x}px, ${y - B / 2 - AGIZ[0] * u - kalk * 10}px) scaleX(${-donus})`; el.ustura.style.transformOrigin = '0 0';
      el.firca.style.transform = `translate(${x - f * .40}px, ${y - f * .13 - kalk * 10}px)`;
      for (const a of ['ustura', 'firca']) { el[a].classList.toggle('is-acik', a === alet); el[a].style.setProperty('--kalk', kalk.toFixed(2)); }
    }
    function calistir() { if (!dongu) { dongu = true; son = performance.now(); requestAnimationFrame(kare); } }
    function kare(t) {
      const dt = Math.min(.05, (t - son) / 1000); son = t;
      donus += (yon - donus) * Math.min(1, dt * 16); kalk += ((basili || isleyen ? 0 : 1) - kalk) * Math.min(1, dt * 14);
      if (basili) uygula();
      yerles(); if (kirli) { k.ciz(); kirli = false; }
      if (basili || isleyen || Math.abs(yon - donus) > .01 || Math.abs((basili ? 0 : 1) - kalk) > .01) requestAnimationFrame(kare); else dongu = false;
    }
    function uygula() { // aletin geçtiği yolu köpüğe işle
      if (!onceki) { onceki = { x, y }; return; }
      const dx = x - onceki.x, dy = y - onceki.y, u = Math.hypot(dx, dy); if (u < .4) return;
      if (alet === 'ustura') { if (Math.abs(dx) > 1) yon = dx > 0 ? 1 : -1; k.kes(onceki.x, onceki.y - B / 2, x, y - B / 2, B); }
      else { const ad = Math.max(1, Math.ceil(u / (k.em * .05))); for (let i = 1; i <= ad; i++) k.sur(onceki.x + dx * i / ad, onceki.y + dy * i / ad, k.em * .13); }
      onceki = { x, y }; kirli = true; if (++sayac % 6 === 0) say();
    }
    function say() {
      const o = k.oran(), p = o > .985 ? 100 : Math.floor(o * 100); yuzde.textContent = `%${p}`;
      const b = o > .93; if (b !== bitti) { bitti = b; otomatik.textContent = b ? 'Yeniden köpükleyin' : 'Ustaya bırakın'; soz.textContent = b ? 'Sıhhatler olsun!' : ilkSoz; soz.classList.toggle('is-sihhat', b); if (b) { duyur('Tıraş bitti. Sıhhatler olsun!'); bitir(); } }
    }
    const bekle = (sure, f) => new Promise((tamam) => { // adım adım animasyon; ziyaretçi dokununca yarıda kesilir
      const no = isleyen, bas = performance.now(); const adim = (t) => { if (isleyen !== no) return tamam(false); const q = Math.min(1, Math.max(0, t - bas) / sure); f(q); kirli = true; if (q < 1) requestAnimationFrame(adim); else tamam(true); }; requestAnimationFrame(adim); });
    let sira = 0; const basla = () => { isleyen = ++sira; calistir(); return isleyen; }, dur = () => { isleyen = 0; };
    async function bitir() { // son kırıntılar erir
      if (azHareket.matches) { k.temizle(); kirli = true; calistir(); yuzde.textContent = '%100'; return; }
      const no = isleyen || basla(); await bekle(420, () => k.erit(.86)); k.temizle(); kirli = true; yuzde.textContent = '%100'; if (isleyen === no) dur(); calistir();
    }
    const yumus = (q) => q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2;
    async function gecis(x0, x1, yy, sure) { // bir ustura geçişi
      yon = x1 > x0 ? 1 : -1; onceki = null; const bx = x, by = y;
      if (!await bekle(Math.hypot(x0 - x, yy - y) > 30 ? 260 : 60, (q) => { x = bx + (x0 - bx) * yumus(q); y = by + (yy - by) * yumus(q); })) return false;
      k.birak(); onceki = { x, y };
      return bekle(sure, (q) => { x = x0 + (x1 - x0) * yumus(q); y = yy + Math.sin(q * 9) * k.em * .006; uygula(); });
    }
    async function ustaTiras() {
      sec('ustura'); if (azHareket.matches) { k.temizle(); kirli = true; say(); calistir(); return; }
      const no = basla(); let ters = false;
      for (const s of k.satir) {
        const boy = s.y1 - s.y0 + 8, n = Math.ceil(boy / (B * .92)), p = k.em * .10, a = Math.max(4, s.x0 - p), b = Math.min(k.W - 4, s.x1 + p);
        for (let i = 0; i < n; i++) { const yy = s.y0 - 4 + B / 2 + (n > 1 ? (boy - B) * i / (n - 1) : 0); if (!await gecis(ters ? b : a, ters ? a : b, yy, 380 + (b - a) * .55)) return; ters = !ters; if (bitti) break; }
      }
      say(); if (isleyen === no && !bitti) dur();
    }
    async function kopukle() {
      sec('firca'); if (azHareket.matches) { k.kopur(2, true); kirli = true; say(); sec('ustura'); calistir(); return; }
      const no = basla(), s0 = k.satir[0], s1 = k.satir[k.satir.length - 1];
      await bekle(1300, (q) => { x = q * k.W; y = (s0.y0 + s1.y1) / 2 + Math.sin(q * 22) * (s1.y1 - s0.y0) * .32; k.kopur(q); });
      if (isleyen === no) { k.kopur(2); say(); dur(); sec('ustura'); park(); }
    }
    function sec(a) { alet = a; const r = $(`[name="alet"][value="${a}"]`); r.checked = true; calistir(); }
    function park() { const s = k.satir[0]; x = s.x1 - k.em * .30; y = s.y0 + (s.y1 - s.y0) * .5; yon = 1; calistir(); }

    async function kur() {
      const tz = $('[data-tezgah]'); tz.hidden = false; // yerleşim ve iki yazı tipi önce otursun, köpük bir kez hesaplansın
      const yaziTipi = (f, m) => document.fonts.load(f, m).catch(() => {});
      await Promise.race([Promise.all([yaziTipi('400 100px "Alfa Slab One"', 'Perdah'), yaziTipi('700 17px "Familjen Grotesk"', 'aığş')]), new Promise((r) => setTimeout(r, 2500))]);
      k = window.Kopuk && window.Kopuk(tuval, $$('[data-satir]')); if (!k || !k.olc()) { k = null; tz.hidden = true; tuval.remove(); return; }
      document.documentElement.classList.add('is-hazir'); olcu();
      // yazı tipi geç gelir ya da ekran döner: sahnenin boyu değişince köpük harflere yeniden oturur
      let z; new ResizeObserver(() => { clearTimeout(z); z = setTimeout(() => {
        const r = sahne.getBoundingClientRect(); if (Math.abs(r.width - k.W) < 1 && Math.abs(r.height - k.Y) < 1) return;
        dur(); basili = false; onceki = null; const b = bitti; if (!k.olc()) return; olcu(); kirli = true;
        if (b) { k.temizle(); say(); park(); } else if (dokundu) { say(); park(); } else tanit();
      }, 120); }).observe(sahne);
      tanit();
    }
    async function tanit() {
      const s = k.satir[0], yy = s.y0 + (s.y1 - s.y0) * .56, sx = s.x0 - k.em * .08, bx = s.x0 + (s.x1 - s.x0) * (k.satir.length > 1 ? .56 : .40);
      x = sx; y = yy; yerles();
      // tanıtım: ustura ilk harflerden bir geçiş yapar, ziyaretçi ne yapacağını görür
      if (azHareket.matches) { k.kes(sx, yy - B / 2, bx, yy - B / 2, B); x = bx; kirli = true; kalk = 1; calistir(); say(); return; }
      const no = basla(); await bekle(350, () => {}); if (isleyen === no) await gecis(sx, bx, yy, 900); if (isleyen === no) { dur(); say(); calistir(); }
    }
    const yer = (e) => { const r = sahne.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top - (e.pointerType === 'touch' ? B * .55 : 0); };
    sahne.addEventListener('pointerdown', (e) => { if (!k || e.button) return; dokundu = true; dur(); yer(e); basili = true; onceki = { x, y }; k.birak(); if (alet === 'firca') { k.sur(x, y, k.em * .13); kirli = true; } sahne.setPointerCapture(e.pointerId); calistir(); });
    sahne.addEventListener('pointermove', (e) => { if (!k || (isleyen && !basili) || (!basili && e.pointerType !== 'mouse')) return; yer(e); calistir(); });
    ['pointerup', 'pointercancel'].forEach((o) => sahne.addEventListener(o, () => { if (!basili) return; uygula(); basili = false; onceki = null; say(); calistir(); }));
    $$('[name="alet"]').forEach((r) => r.addEventListener('change', () => { dur(); alet = r.value; calistir(); }));
    otomatik.addEventListener('click', () => { dokundu = true; if (bitti) kopukle(); else ustaTiras(); });
    tuval.addEventListener('webglcontextlost', () => tuval.remove());
    kur();
  })();

  // ---------- berber direği kaydırdıkça döner ----------
  (() => {
    const d = $('[data-direk] i'); let b = false;
    const ciz = () => { b = false; d.style.transform = `translateX(${-(scrollY * .6 % 117.8)}px)`; };
    if (!azHareket.matches) addEventListener('scroll', () => { if (!b) { b = true; requestAnimationFrame(ciz); } }, { passive: true });
  })();

  // ---------- tarife ve seçilen işler ----------
  const IS = $$('[data-is]').map((e) => ({ k: e.dataset.is, ad: $('h3', e).textContent, fiyat: +e.dataset.fiyat, dk: +e.dataset.dk, el: e, dugme: $('[data-ekle]', e) }));
  const secili = new Set(['sac']); let kesim = '';
  const sureYaz = (d) => { const s = Math.floor(d / 60), k = d % 60; return [s && `${s} saat`, k && `${k} dakika`].filter(Boolean).join(' '); };
  const toplam = () => IS.filter((i) => secili.has(i.k)).reduce((t, i) => ({ fiyat: t.fiyat + i.fiyat, dk: t.dk + i.dk }), { fiyat: 0, dk: 0 });
  const fis = $('[data-fis]');
  fis.innerHTML = `<div class="fis__isler" role="group" aria-label="Yaptıracaklarınız">${IS.map((i) => `<button type="button" data-fis-is="${i.k}">${i.ad}</button>`).join('')}</div><p class="fis__alt"><b data-tutar></b><span data-sure></span></p><p class="fis__kesim" data-kesim-yazi hidden></p>`;
  function degistir(k) { if (secili.has(k)) secili.delete(k); else secili.add(k); const t = toplam(); yaz(); duyur(t.dk ? `Toplam ${tl(t.fiyat)}, ${sureYaz(t.dk)}` : 'Hiçbir iş seçili değil'); }
  IS.forEach((i) => { i.dugme.addEventListener('click', () => degistir(i.k)); $(`[data-fis-is="${i.k}"]`).addEventListener('click', () => degistir(i.k)); });
  function yaz() {
    for (const i of IS) { const s = secili.has(i.k); i.el.classList.toggle('is-secili', s); i.dugme.setAttribute('aria-pressed', s); i.dugme.textContent = s ? 'Eklendi' : 'Ekle'; i.dugme.setAttribute('aria-label', `${i.dugme.textContent}: ${i.ad}`); $(`[data-fis-is="${i.k}"]`).setAttribute('aria-pressed', s); }
    const t = toplam(); $('[data-tutar]').textContent = t.dk ? tl(t.fiyat) : 'Bir iş seçin'; $('[data-sure]').textContent = t.dk ? `${sureYaz(t.dk)} sürer` : '';
    const ky = $('[data-kesim-yazi]'); ky.hidden = !kesim || !secili.has('sac'); ky.textContent = `Kesim: ${kesim}`; saatler();
  }

  // ---------- ense aynası ----------
  const MM = [.5, 3, 6, 10, 13, 16, 19, 22, 25, 42, 64];
  (() => {
    const c = $('[data-kafa]'), x = c.getContext('2d'), ustE = $('[data-ust]'), yanE = $('[data-yan]'); let S = 0, u = MM[9], y = MM[1], hu = u, hy = y, donuyor = false, gorunur = false;
    let t = 11; const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
    const RX = 74, RY = 97, CX = 165, CY = 142; // milimetre; ayna 330 mm genişliği gösterir
    const KIL = []; const uzat = () => { while (KIL.length < 15000) { const a = r() * 2 - 1, b = r() * 2 - 1; if (a * a + b * b > 1) continue; const ense = .86 - .10 * Math.cos(a * 6.5); if (b > ense || (Math.abs(a) > .80 && b > .10 && r() < .9)) continue; KIL.push({ a, b, s: r(), q: r(), z: Math.sqrt(1 - a * a - b * b) }); }
      KIL.sort((p, q) => q.b - p.b); }; // alttaki saç önce: üsttekiler üstüne düşer
    const yum = (a, b, v) => { const q = sikistir((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
    const uzun = (a, b) => { const ust = yum(.10, -.66, b + Math.abs(a) * .14), alt = 1 - .60 * yum(.20, .84, b); return y * alt * (1 - ust) + u * ust; };
    function boyut() { const g = c.clientWidth; if (!g) return; const d = Math.min(2, devicePixelRatio || 1); S = Math.round(g * d); c.width = c.height = S; }
    function ciz() {
      if (!S) return; if (!KIL.length) uzat(); const m = S / 330; x.setTransform(m, 0, 0, m, 0, 0); x.clearRect(0, 0, 330, 330);
      const ten = (k) => { const g = x.createLinearGradient(80, 60, 260, 250); g.addColorStop(0, '#e9b48c'); g.addColorStop(.55, '#d29468'); g.addColorStop(1, '#a86a45'); return k || g; };
      // boyun, omuz, önlük
      x.fillStyle = ten(); x.beginPath(); x.moveTo(118, 190); x.bezierCurveTo(122, 240, 116, 262, 96, 276); x.lineTo(234, 276); x.bezierCurveTo(214, 262, 208, 240, 212, 190); x.fill();
      let g = x.createLinearGradient(0, 205, 0, 262); g.addColorStop(0, 'rgba(92,40,20,.55)'); g.addColorStop(1, 'rgba(92,40,20,0)'); x.fillStyle = g; x.fill();
      // kulaklar
      for (const s of [-1, 1]) { x.save(); x.translate(CX + s * 74, 160); x.scale(s, 1); x.fillStyle = s < 0 ? '#dca27a' : '#b57650'; x.beginPath(); x.moveTo(-6, -20); x.bezierCurveTo(6, -34, 20, -24, 15, -4); x.bezierCurveTo(13, 8, 8, 24, -4, 24); x.fill(); x.strokeStyle = 'rgba(100,44,22,.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(1, -18); x.bezierCurveTo(12, -22, 12, -4, 5, 10); x.stroke(); x.restore(); }
      // kafa derisi
      x.fillStyle = ten(); x.beginPath(); x.ellipse(CX, CY, RX, RY, 0, 0, 7); x.fill();
      g = x.createRadialGradient(CX - 22, CY - 34, 20, CX, CY, 100); g.addColorStop(0, 'rgba(255,226,196,.35)'); g.addColorStop(1, 'rgba(96,42,20,.38)'); x.fillStyle = g; x.fill();
      // saç dibi gölgesi: boy uzadıkça deri görünmez olur
      x.save(); x.beginPath(); x.ellipse(CX, CY, RX, RY, 0, 0, 7); x.clip(); g = x.createLinearGradient(0, CY - RY, 0, CY + RY * .92);
      for (let i = 0; i <= 14; i++) { const b = -1 + i / 14 * 1.92; g.addColorStop(i / 14, `rgba(26,16,13,${(b > .72 ? Math.max(0, 1 - (b - .72) / .12) : 1) * sikistir(.26 + uzun(0, b) / 11, 0, .97)})`); }
      x.fillStyle = g; x.beginPath(); x.moveTo(60, 20); x.lineTo(270, 20); x.lineTo(270, CY + RY * .72); x.quadraticCurveTo(CX, CY + RY * .92, 60, CY + RY * .72); x.fill(); x.restore();
      // teller: bantlar hâlinde, renge göre toplu çizilir
      const RENK = ['#120a08', '#1e120e', '#33211a', '#54382b'], kova = RENK.map(() => []), dok = () => kova.forEach((k, i) => { if (!k.length) return; x.strokeStyle = RENK[i]; x.beginPath(); for (const p of k) { x.moveTo(p[0], p[1]); x.quadraticCurveTo(p[2], p[3], p[4], p[5]); } x.stroke(); k.length = 0; });
      x.lineCap = 'round'; x.lineWidth = .62; let bant = 2;
      for (const k of KIL) {
        if (bant - k.b > .045) { dok(); bant = k.b; }
        const L = uzun(k.a, k.b) * (.82 + .36 * k.s), px = CX + k.a * RX, py = CY + k.b * RY, uz = Math.min(1, L / 34);
        const da = k.a - .10, db = k.b + .50, gir = Math.exp(-(da * da + db * db) / .16), dn = Math.hypot(da, db) || 1;
        let dx = k.a * (.95 - .35 * uz) + (k.q - .5) * .34 - db / dn * gir * .75, dy = k.b * .85 * (1 - uz * .55) + .26 + uz * .62 + da / dn * gir * .75;
        const e = Math.max(.7, L * (k.b < -.6 ? 1 - uz * .28 : 1 - uz * .12)), isik = -k.a * .42 - k.b * .50 + k.z * .42 + (k.s - .5) * .75;
        const mx = px + (k.a * 1.1 + (k.q - .5) * .2) * e * .5, my = py + (k.b * 1.0 + uz * .1) * e * .5;
        kova[isik > .92 ? 3 : isik > .50 ? 2 : isik > .05 ? 1 : 0].push([px, py, mx, my, px + dx * e, py + dy * e]);
      }
      dok();
      // önlük
      x.fillStyle = '#fbfcfc'; x.beginPath(); x.moveTo(106, 262); x.bezierCurveTo(130, 274, 200, 274, 224, 262); x.bezierCurveTo(262, 280, 300, 292, 330, 330); x.lineTo(0, 330); x.bezierCurveTo(30, 292, 68, 280, 106, 262); x.fill();
      x.save(); x.clip(); x.strokeStyle = '#c5281c'; x.lineWidth = 5; for (let i = -9; i <= 9; i++) { x.beginPath(); x.moveTo(CX + i * 11, 262); x.quadraticCurveTo(CX + i * 17, 292, CX + i * 27, 335); x.stroke(); }
      g = x.createLinearGradient(0, 262, 330, 330); g.addColorStop(0, 'rgba(20,10,20,.0)'); g.addColorStop(1, 'rgba(20,10,20,.30)'); x.fillStyle = g; x.fillRect(0, 250, 330, 90); x.restore();
      x.strokeStyle = '#160c0c'; x.lineWidth = 5; x.beginPath(); x.moveTo(107, 261); x.bezierCurveTo(130, 273, 200, 273, 223, 261); x.stroke();
    }
    function kare() { u += (hu - u) * .22; y += (hy - y) * .22; if (Math.abs(hu - u) + Math.abs(hy - y) < .08) { u = hu; y = hy; donuyor = false; } if (gorunur) ciz(); if (donuyor) requestAnimationFrame(kare); }
    const numara = (n) => n > 8 ? `makasla, ${n === 9 ? 4 : 6} santim` : `${n} numara`;
    const deyis = (a, b) => a === b ? `Her yer ${numara(a)}.` : `Yanlar ${b === 0 ? 'sıfır' : numara(b)}, üstler ${numara(a)}.`;
    function ayarla(ses) {
      const a = +ustE.value, b = +yanE.value; hu = MM[a]; hy = MM[b]; if (azHareket.matches) { u = hu; y = hy; }
      const mmy = (n) => n > 8 ? numara(n) : `${n} numara, ${n ? MM[n] : 'yarım'} milimetre`; $('[data-ust-yazi]').textContent = mmy(a); $('[data-yan-yazi]').textContent = mmy(b); ustE.setAttribute('aria-valuetext', mmy(a)); yanE.setAttribute('aria-valuetext', mmy(b));
      $('[data-deyis]').textContent = `“${deyis(a, b)}”`; $$('[data-hazir]').forEach((h) => h.setAttribute('aria-pressed', h.dataset.hazir === `${a},${b}`));
      if (!donuyor) { donuyor = true; requestAnimationFrame(kare); }
    }
    ustE.addEventListener('input', () => { if (+ustE.value < +yanE.value) yanE.value = ustE.value; ayarla(); }); // üstler yanlardan kısa olmaz
    yanE.addEventListener('input', () => { if (+yanE.value > +ustE.value) ustE.value = yanE.value; ayarla(); });
    $$('[data-hazir]').forEach((h) => h.addEventListener('click', () => { [ustE.value, yanE.value] = h.dataset.hazir.split(','); ayarla(); }));
    $('[data-kesim]').addEventListener('click', () => { kesim = deyis(+ustE.value, +yanE.value); secili.add('sac'); yaz(); $('#randevu').scrollIntoView(); duyur(`Kesim randevuya eklendi: ${kesim}`); });
    $('[data-ayarlar]').hidden = false; ayarla();
    new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; if (gorunur) { if (!S) boyut(); ciz(); } }, { rootMargin: '200px' }).observe(c);
    new ResizeObserver(() => { boyut(); if (gorunur) ciz(); }).observe(c);
  })();

  // ---------- örnek randevu (hiçbir yere gönderilmez) ----------
  const USTA = ['Kemal', 'Serkan', 'Yusuf'], AC = 9 * 60, KAPA = 20 * 60, gunlerE = $('[data-gunler]'), ustalarE = $('[data-ustalar]'), not = $('[data-not]');
  const GUN = []; for (const d = new Date(); GUN.length < 6; d.setDate(d.getDate() + 1)) { if (d.getDay() === 0) continue; if (!GUN.length && d.getHours() >= 19 && new Date().toDateString() === d.toDateString()) continue; GUN.push(new Date(d)); }
  gunlerE.innerHTML = GUN.map((d, i) => `<label class="sec"><input type="radio" name="gun" value="${i}"${i ? '' : ' checked'}><span>${d.toLocaleDateString('tr-TR', { weekday: 'short' })}<small>${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</small></span></label>`).join('');
  const saat = (d) => `${String(Math.floor(d / 60)).padStart(2, '0')}.${String(d % 60).padStart(2, '0')}`;
  function dolu(g, u) { // örnek dolu saatler: aynı gün hep aynı çıkar
    let t = (GUN[g].getDate() * 97 + GUN[g].getMonth() * 31 + u * 577 + 13) % 2147483647; const r = () => (t = (t * 16807) % 2147483647) / 2147483647; r(); r();
    const l = []; for (let d = AC; d < KAPA; d += 30) if (r() < .52) l.push([d, d + 30]); return l;
  }
  function bos(g, u, sure) {
    const s = new Date(), simdi = GUN[g].toDateString() === s.toDateString() ? s.getHours() * 60 + s.getMinutes() + 15 : 0, dl = dolu(g, u), l = [];
    for (let d = AC; d + sure <= KAPA; d += 30) if (d >= simdi && !dl.some(([a, b]) => d < b && d + sure > a)) l.push(d); return l;
  }
  function saatler() {
    const sure = toplam().dk, g = +($('[name="gun"]:checked')?.value || 0), eski = $('[name="saat"]:checked')?.value; not.textContent = '';
    if (!sure) { ustalarE.innerHTML = '<p>Boş saatleri görmek için yukarıdan en az bir iş seçin.</p>'; return; }
    const l = USTA.map((_, u) => bos(g, u, sure)); let en = null; l.forEach((s, u) => { if (s.length && (!en || s[0] < en.d)) en = { d: s[0], u }; });
    ustalarE.innerHTML = (en ? `<button type="button" class="yakin" data-yakin="${en.u}-${en.d}">En yakın boş saat: ${saat(en.d)}, ${USTA[en.u]} Usta</button>` : '') + USTA.map((ad, u) => `<div class="usta" role="group" aria-label="${ad} Usta"><h3>${ad}</h3><div>${l[u].length ? l[u].map((d) => `<label class="sec"><input type="radio" name="saat" value="${u}-${d}"${eski === `${u}-${d}` ? ' checked' : ''} aria-label="${ad} Usta, ${saat(d)}"><span>${saat(d)}</span></label>`).join('') : `<p>Bu gün ${sureYaz(sure)} boşluğu yok.</p>`}</div></div>`).join('');
    $('[data-yakin]')?.addEventListener('click', (e) => { const i = $(`[name="saat"][value="${e.currentTarget.dataset.yakin}"]`); i.checked = true; i.focus(); not.textContent = ''; });
  }
  gunlerE.addEventListener('change', saatler); ustalarE.addEventListener('change', () => { not.textContent = ''; });
  $('[data-form]').addEventListener('submit', () => {
    const s = $('[name="saat"]:checked'); if (!toplam().dk) { not.textContent = 'Önce yukarıdan ne yaptıracağınızı seçin.'; return; }
    if (!s) { not.textContent = 'Bir usta ve saat seçin.'; $('[name="saat"]')?.focus(); return; }
    const [u, d] = s.value.split('-').map(Number), g = GUN[+$('[name="gun"]:checked').value].toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    not.textContent = `${g}, saat ${saat(d)}, ${USTA[u]} Usta seçildi. Bu bir örnek tasarım olduğu için randevu alınmadı. Gerçek sitede bu bilgiler WhatsApp ya da e-posta ile berbere gider.`;
  });
  yaz();
})();
