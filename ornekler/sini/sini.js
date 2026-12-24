// Sini: örnek restoran sitesi. Tabakları siniye koyma, siniyi çevirme, kişi başı fiyat, menü süzgeci, örnek rezervasyon.
// Yemeklerin adı ve fiyatı sayfadaki menüden (index.html → .yemek) okunur.
(() => {
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const sikistir = (x, a, b) => Math.min(b, Math.max(a, x));
  const tl = (n) => `${Math.round(n).toLocaleString('tr-TR')} TL`;
  const TAM = Math.PI * 2, EN_COK = 8;
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)'), dar = matchMedia('(max-width: 859px)');
  const yakin = (a) => a - TAM * Math.round(a / TAM); // -π..π

  // iPhone: iki parmakla büyütme kapalı (diğer telefonlarda CSS touch-action yeter)
  const telefon = matchMedia('(max-width: 1023px) and (pointer: coarse)');
  ['gesturestart', 'gesturechange'].forEach((o) => document.addEventListener(o, (e) => { if (telefon.matches) e.preventDefault(); }, { passive: false }));

  const YEMEK = Object.fromEntries($$('[data-yemek]').map((y) => [y.dataset.yemek, { ad: $('h4', y).textContent, resim: $('img', y).getAttribute('src'), fiyat: +y.dataset.fiyat, doyar: +y.dataset.doyar }]));
  const sini = $('[data-sini]'), tepsi = $('[data-tepsi]'), pide = $('[data-pide]'), tabaklar = $('[data-tabaklar]'), servisler = $('[data-servisler]');
  const kunye = $('[data-kunye]'), noktalar = $$('[data-nokta]');
  let sofra = [];              // sinideki tabaklar, sırayla
  let kisi = 3, aci = 0, hiz = 0, hedef = null, tutuyor = false, R = 300, calisiyor = false, son = 0, ondeki = null;
  let sarsinti = 0, ilk = true; // tabak konunca sini hafifçe çöker

  // ---------- yerleşim ----------
  const on = () => (dar.matches ? Math.PI / 2 : Math.PI);   // öndeki yer: telefonda alt, bilgisayarda sol
  const olcu = () => { const n = Math.max(1, sofra.length); return Math.min(.54, n < 3 ? .54 : 2 * .645 * Math.sin(Math.PI / n) * .97); };
  function yerlestir() { // tabakları eşit aralıkla dağıt
    const n = sofra.length; if (!n) return;
    const kok = sofra[0].hedefAci;
    sofra.forEach((t, i) => { t.hedefAci = kok + TAM * i / n; t.aci = t.hedefAci + yakin(t.aci - t.hedefAci); });
  }
  function yapTabak(k) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'tabak'; el.setAttribute('aria-label', `${YEMEK[k].ad}: öne getir`);
    el.innerHTML = `<img src="${YEMEK[k].resim}" alt="" draggable="false">`;
    el.addEventListener('click', () => { if (!surukledi) one(k, true); });
    tabaklar.append(el); return el;
  }
  function koy(k, gecikme = 0) {
    if (sofra.length >= EN_COK) { duyur(`Sini doldu, en çok ${EN_COK} tabak sığar. Önce birini kaldırın.`, true); return false; }
    const n = sofra.length, once = n ? sofra[n - 1] : null;
    const t = { k, el: yapTabak(k), hedefAci: once ? once.hedefAci + TAM / (n + 1) : on() - aci, s: azHareket.matches ? 1 : 0, sh: 0, gecikme, cikiyor: false, kondu: false };
    t.aci = once ? once.aci + TAM / (n + 1) / 2 : t.hedefAci;
    sofra.push(t); yerlestir(); if (!gecikme) hedef = on() - t.hedefAci; return true;
  }
  const giden = [];
  function kaldir(k) {
    const i = sofra.findIndex((t) => t.k === k); if (i < 0) return;
    const [t] = sofra.splice(i, 1); t.cikiyor = true; t.el.disabled = true; giden.push(t); yerlestir(); if (sofra.length) oturt();
  }
  function degistir(k) {
    const var_ = sofra.some((t) => t.k === k);
    if (var_) kaldir(k); else if (!koy(k)) return;
    yaz(); duyur(`${YEMEK[k].ad} ${var_ ? 'kaldırıldı' : 'siniye kondu'}. Kişi başı ${tl(toplam() / kisi)}.`); calistir();
  }

  // ---------- çevirme ----------
  const enYakin = () => sofra.reduce((e, t) => { const u = Math.abs(yakin(aci + t.hedefAci - on())); return !e || u < e.u ? { t, u } : e; }, null)?.t;
  function oturt() { const t = enYakin(); if (t) { hedef = aci - yakin(aci + t.hedefAci - on()); } }
  function one(k, sesli) {
    const t = sofra.find((x) => x.k === k); if (!t) return;
    hedef = aci - yakin(aci + t.hedefAci - on()); hiz = 0; calistir();
    if (sesli) duyur(`${YEMEK[k].ad}, ${tl(YEMEK[k].fiyat)}`);
  }
  function cevir(yon) { // bir tabak ileri ya da geri
    if (!sofra.length) return;
    const s = [...sofra].sort((a, b) => yakin(aci + a.hedefAci - on()) - yakin(aci + b.hedefAci - on()));
    const i = s.indexOf(ondeki && sofra.includes(ondeki) ? ondeki : enYakin()); one(s[(i + yon + s.length) % s.length].k, true);
  }
  let surukledi = false, tut = null;
  const imlec = (e) => { const r = sini.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  sini.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button)) return;
    tut = { a: imlec(e), x: e.clientX, y: e.clientY, z: performance.now(), id: e.pointerId }; surukledi = false;
  });
  sini.addEventListener('pointermove', (e) => {
    if (!tut) return;
    if (!surukledi) {
      if (Math.hypot(e.clientX - tut.x, e.clientY - tut.y) < 7) return;
      surukledi = tutuyor = true; hedef = null; hiz = 0; tut.a = imlec(e); tut.z = performance.now(); sini.classList.add('is-tut');
      try { sini.setPointerCapture(tut.id); } catch (_) {}
      return calistir();
    }
    const a = imlec(e), z = performance.now(), d = yakin(a - tut.a), dt = Math.max(4, z - tut.z) / 1000;
    aci += d; hiz += (sikistir(d / dt, -14, 14) - hiz) * .35; tut.a = a; tut.z = z; calistir();
  });
  const birak = () => {
    if (!tut) return;
    if (tutuyor && performance.now() - tut.z > 90) hiz = 0;
    tut = null; tutuyor = false; sini.classList.remove('is-tut'); if (surukledi) { if (azHareket.matches) hiz = 0; calistir(); }
  };
  sini.addEventListener('pointerup', birak); sini.addEventListener('pointercancel', birak);
  sini.addEventListener('dragstart', (e) => e.preventDefault());
  $('[data-sofra]').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); cevir(1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); cevir(-1); }
  });
  $$('[data-cevir]').forEach((d) => d.addEventListener('click', () => cevir(+d.dataset.cevir)));

  // ---------- çatal kaşıklar: kişi sayısı kadar ----------
  const servis = [];
  function servisYaz() {
    while (servis.length < kisi) { const el = new Image(500, 500); el.src = 'gorsel/kasik.webp'; el.alt = ''; el.className = 'servis'; servisler.append(el); servis.push({ el, a: null, u: azHareket.matches ? 1 : 0, cik: false }); }
    servis.forEach((s, i) => { s.cik = i >= kisi; if (!s.cik) { s.h = on() + TAM * (i + .5) / kisi; if (s.a === null) s.a = s.h; } });
  }

  // ---------- çizim ----------
  const yay = (x, h, v, sert, sonum, dt) => { v += (h - x) * sert * dt; v *= Math.exp(-sonum * dt); return [x + v * dt, v]; };
  function kare(z) {
    let dt = Math.min(.034, (z - son) / 1000 || .016); son = z; let kipir = tutuyor;
    if (!tutuyor) {
      if (hedef !== null) {
        if (azHareket.matches) { aci = hedef; hedef = null; hiz = 0; }
        else { [aci, hiz] = yay(aci, hedef, hiz, 46, 9.5, dt); if (Math.abs(hedef - aci) < .0006 && Math.abs(hiz) < .004) { aci = hedef; hedef = null; hiz = 0; } }
        kipir = true;
      } else if (hiz) { aci += hiz * dt; hiz *= Math.exp(-1.35 * dt); if (Math.abs(hiz) < .7) oturt(); if (!sofra.length && Math.abs(hiz) < .02) hiz = 0; kipir = true; }
      else if (surukledi && sofra.length && hedef === null && Math.abs(yakin(aci + enYakin().hedefAci - on())) > .001) { oturt(); kipir = true; }
    }
    sarsinti *= Math.exp(-9 * dt); if (sarsinti > .0005) kipir = true; else sarsinti = 0;
    const boy = olcu() * R, onde = enYakin();
    tabaklar.style.setProperty('--t', `${boy.toFixed(1)}px`);
    sini.style.transform = sarsinti ? `scale(${(1 - sarsinti).toFixed(4)})` : '';
    tepsi.style.transform = `rotate(${aci.toFixed(4)}rad)`; pide.style.transform = `rotate(${aci.toFixed(4)}rad)`;
    noktalar.forEach((n, i) => { n.style.transform = `rotate(${(i ? -aci : aci).toFixed(3)}rad)`; });
    [...sofra, ...giden].forEach((t) => {
      if (t.gecikme > 0) { t.gecikme -= dt; kipir = true; t.el.style.opacity = 0; return; }
      const f = yakin(t.hedefAci - t.aci);
      if (Math.abs(f) > .0008) { t.aci += azHareket.matches ? f : f * (1 - Math.exp(-9 * dt)); kipir = true; }
      if (t.cikiyor) { t.s += dt * 4.2; kipir = true; if (t.s >= 2 || azHareket.matches) { t.el.remove(); giden.splice(giden.indexOf(t), 1); return; } }
      else if (t.s < 1) { t.s = Math.min(1, t.s + dt * 3.4); kipir = true; if (t.s === 1 && !t.kondu) { t.kondu = true; sarsinti = .014; } }
      const g = t.aci + aci, dusus = t.cikiyor ? t.s - 1 : 1 - Math.min(1, t.s) ** 2.2;
      const oh = t === onde && !t.cikiyor ? 1.09 : 1; t.o = t.o === undefined ? 1 : t.o + (oh - t.o) * (azHareket.matches ? 1 : 1 - Math.exp(-10 * dt)); if (Math.abs(oh - t.o) > .002) kipir = true;
      t.el.style.opacity = (t.cikiyor ? 1 - dusus : Math.min(1, t.s * 3)).toFixed(3);
      t.el.style.transform = `translate(${(Math.cos(g) * .645 * R).toFixed(2)}px, ${(Math.sin(g) * .645 * R - dusus * R * .12).toFixed(2)}px) scale(${((1 + dusus * .55) * t.o).toFixed(4)})`;
      t.el.firstChild.style.transform = `rotate(${(g + Math.PI / 2).toFixed(4)}rad)`;
    });
    for (let i = servis.length - 1; i >= 0; i--) {
      const s = servis[i], h = s.cik ? 0 : 1;
      if (!s.cik) { const f = yakin(s.h - s.a); if (Math.abs(f) > .001) { s.a += azHareket.matches ? f : f * (1 - Math.exp(-7 * dt)); kipir = true; } }
      if (Math.abs(h - s.u) > .002) { s.u += (h - s.u) * (azHareket.matches ? 1 : 1 - Math.exp(-7 * dt)); kipir = true; } else s.u = h;
      if (s.cik && s.u < .02) { s.el.remove(); servis.splice(i, 1); continue; }
      const u = R * ((dar.matches ? 1.0 : 1.1) + (1 - s.u) * .35); s.el.style.opacity = s.u.toFixed(3);
      s.el.style.transform = `translate(${(Math.cos(s.a) * u).toFixed(2)}px, ${(Math.sin(s.a) * u).toFixed(2)}px) rotate(${(s.a - Math.PI / 2).toFixed(4)}rad)`;
    }
    if (onde !== ondeki) { ondeki = onde; kunyeYaz(); }
    if (kipir) requestAnimationFrame(kare); else calisiyor = false;
  }
  function calistir() { if (!calisiyor) { calisiyor = true; son = performance.now(); requestAnimationFrame(kare); } }
  new ResizeObserver(() => { R = sini.offsetWidth / 2; servisYaz(); if (sofra.length && !tutuyor && !ilk) oturt(); ilk = false; calistir(); }).observe(sini);

  // ---------- yazılar ----------
  const toplam = () => sofra.reduce((t, x) => t + YEMEK[x.k].fiyat, 0);
  let duyuruZaman = 0;
  function duyur(m, goster) {
    $('[data-duyuru]').textContent = m;
    if (goster) { $('[data-doyar]').textContent = m; clearTimeout(duyuruZaman); duyuruZaman = setTimeout(yaz, 3200); }
  }
  function kunyeYaz() {
    kunye.hidden = !ondeki; if (!ondeki) return;
    $('[data-kunye-ad]').textContent = YEMEK[ondeki.k].ad; $('[data-kunye-fiyat]').textContent = tl(YEMEK[ondeki.k].fiyat);
  }
  function doyarYaz() {
    if (!sofra.length) return 'Sini boş. Bir tabak seçerek başlayın.';
    const d = Math.floor(sofra.reduce((t, x) => t + YEMEK[x.k].doyar, 0) / 1.9 + .25);
    if (d >= kisi + 2) return `Bu sini ${d} kişiye yeter, ${kisi} kişi için bol olur.`;
    if (d >= kisi) return `Bu sini ${kisi} kişiyi doyurur.`;
    return sofra.length < EN_COK ? `${kisi} kişi için ${kisi - d > 1 ? 'birkaç tabak' : 'bir tabak'} daha koyun.` : `${kisi} kişi için ikinci bir sini daha iyi olur.`;
  }
  function yaz() {
    clearTimeout(duyuruZaman);
    const t = toplam(), secili = new Set(sofra.map((x) => x.k));
    $('[data-kisi-sayi]').textContent = kisi;
    $('[data-kisi-basi]').innerHTML = `${tl(t / kisi)} <small>kişi başı</small>`; $('[data-toplam]').textContent = `Toplam ${tl(t)}`;
    $('[data-doyar]').textContent = doyarYaz();
    $('[data-kisi="-1"]').disabled = kisi <= 1; $('[data-kisi="1"]').disabled = kisi >= 8;
    $$('[data-sec]').forEach((b) => b.setAttribute('aria-pressed', String(secili.has(b.dataset.sec))));
    $$('[data-koy]').forEach((b) => { const v = secili.has(b.dataset.koy); b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'Sinide' : 'Siniye koy'; b.setAttribute('aria-label', `${YEMEK[b.dataset.koy].ad}: ${v ? 'sinide, kaldır' : 'siniye koy'}`); });
    $('[data-fis]').innerHTML = sofra.length ? sofra.map((x) => `<li><span>${YEMEK[x.k].ad}</span><span>${tl(YEMEK[x.k].fiyat)}</span></li>`).join('') : '<li>Sini boş. Masada da seçebilirsiniz.</li>';
    $('[data-fis-kisi]').textContent = `${tl(t / kisi)}, ${kisi} kişi`; $('[data-fis-toplam]').textContent = tl(t);
    const r = $(`[name="kisi"][value="${kisi}"]`); if (r) r.checked = true;
    $('[data-not]').textContent = '';
  }
  function kisiYap(n) { kisi = sikistir(n, 1, 8); servisYaz(); yaz(); duyur(`${kisi} kişi, kişi başı ${tl(toplam() / kisi)}.`); calistir(); }

  // ---------- düğmeler ----------
  $('[data-secici]').innerHTML = Object.entries(YEMEK).map(([k, y]) => `<li><button type="button" class="sec" data-sec="${k}" aria-pressed="false"><img src="${y.resim}" alt="" width="560" height="560"><span class="sec__isaret" aria-hidden="true"><svg class="arti" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg><svg class="onay" viewBox="0 0 16 16"><path d="M3 8.5 6.5 12 13 4.5"/></svg></span>${y.ad}</button></li>`).join('');
  $$('[data-secici-kutu], [data-hesap], [data-suzgec], [data-kapak]').forEach((e) => { e.hidden = false; });
  $('[data-secici]').addEventListener('click', (e) => { const b = e.target.closest('[data-sec]'); if (b) degistir(b.dataset.sec); });
  $$('[data-koy]').forEach((b) => b.addEventListener('click', () => degistir(b.dataset.koy)));
  $$('[data-kisi]').forEach((b) => b.addEventListener('click', () => kisiYap(kisi + +b.dataset.kisi)));
  $('[data-suzgec]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-suz]'); if (!b) return; const f = b.dataset.suz;
    $$('[data-suz]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-yemek]').forEach((y) => { y.hidden = !!f && !y.dataset.etiket.split(' ').includes(f); });
    $$('.menu__grup').forEach((g) => { g.hidden = !$$('[data-yemek]', g).some((y) => !y.hidden); });
    duyur(`${$$('[data-yemek]').filter((y) => !y.hidden).length} yemek gösteriliyor.`);
  });

  // ---------- tencere: ekrana gelince kapak açılır ----------
  const tencere = $('[data-tencere]'), kapak = $('[data-kapak]'); let elle = false;
  const kapakYap = (a) => { tencere.classList.toggle('is-acik', a); kapak.textContent = a ? 'Kapağı kapatın' : 'Kapağı kaldırın'; };
  kapak.addEventListener('click', () => { elle = true; kapakYap(!tencere.classList.contains('is-acik')); });
  new IntersectionObserver(([g]) => { tencere.classList.toggle('is-gorunur', g.isIntersecting); if (!elle && g.intersectionRatio > .6) kapakYap(true); }, { threshold: [0, .6] }).observe(tencere);
  const bugun = $(`[data-gun="${new Date().getDay()}"]`); if (bugun) { bugun.classList.add('is-bugun'); bugun.setAttribute('aria-current', 'date'); }

  // ---------- örnek rezervasyon (hiçbir yere gönderilmez) ----------
  const gunler = [];
  for (let i = 1; gunler.length < 6; i++) { const g = new Date(); g.setDate(g.getDate() + i); if (g.getDay() !== 1) gunler.push(g); } // pazartesi kapalı
  const SAAT = ['12.00', '13.00', '14.00', '18.30', '19.30', '20.00', '20.30', '21.30'];
  const dolu = (g, i) => (g.getDate() * 5 + i * 3 + g.getDay()) % 4 === 0;
  $('[data-kisiler]').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<label><input type="radio" name="kisi" value="${n}" aria-label="${n} kişi"><span>${n}</span></label>`).join('');
  $('[data-gunler]').innerHTML = gunler.map((g, i) => `<label><input type="radio" name="gun" value="${i}"${i ? '' : ' checked'} aria-label="${g.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}"><span>${g.toLocaleDateString('tr-TR', { weekday: 'short' })}<b>${g.getDate()}</b></span></label>`).join('');
  function saatYaz() {
    const g = gunler[$('[name="gun"]:checked').value]; let ilk = true;
    $('[data-saatler]').innerHTML = SAAT.map((s, i) => { const d = dolu(g, i), sec = !d && ilk; if (sec) ilk = false; return `<label><input type="radio" name="saat" value="${s}"${d ? ' disabled' : ''}${sec ? ' checked' : ''} aria-label="${s}${d ? ', dolu' : ''}"><span>${s}</span></label>`; }).join('');
  }
  saatYaz();
  const takvim = $('[data-takvim]');
  takvim.addEventListener('change', (e) => { if (e.target.name === 'gun') saatYaz(); if (e.target.name === 'kisi') kisiYap(+e.target.value); $('[data-not]').textContent = ''; });
  takvim.addEventListener('submit', (e) => {
    e.preventDefault();
    const g = gunler[$('[name="gun"]:checked').value].toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    $('[data-not]').textContent = `${g}, saat ${$('[name="saat"]:checked').value}, ${kisi} kişi seçildi. Bu bir örnek tasarım olduğu için masa ayrılmadı. Gerçek sitede bu bilgiler WhatsApp ya da e-posta ile restorana gider.`;
  });

  // ---------- açılış: tabaklar sırayla konar, sini dönerek durur ----------
  R = sini.offsetWidth / 2;
  ['humus', 'sis', 'haydari', 'salata', 'sarma', 'kunefe'].forEach((k, i) => koy(k, .15 + i * .13));
  hedef = null; servisYaz(); yaz(); aci = 0;
  sofra.forEach((t) => { t.aci = t.hedefAci; });
  if (!azHareket.matches) { aci = -2.2; hedef = on() - sofra[1].hedefAci; } else hedef = on() - sofra[1].hedefAci;
  calistir();
})();
