// Girişteki canlı vitrin: yazılan işletme adı tarayıcı ve telefondaki küçük sitede anında görünür.
// Tür kendiliğinden değişir; ziyaretçi dokununca durur. Hiçbir bilgi bir yere gönderilmez.
(() => {
  const kok = document.querySelector('[data-vt]');
  if (!kok) return;
  const $ = (s, k = kok) => k.querySelector(s), $$ = (s, k = kok) => [...k.querySelectorAll(s)];
  const V = JSON.parse(kok.dataset.v), TUR = V.turler;
  const tr = document.documentElement.lang.startsWith('tr');
  const buyuk = (m) => (tr ? m.toLocaleUpperCase('tr') : m.toUpperCase()), kucuk = (m) => (tr ? m.toLocaleLowerCase('tr') : m.toLowerCase());
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const spot = kok.closest('.spot');
  const girdi = $('[data-vt-ad]'), dugmeler = $$('[data-vt-tur]'), adres = $('[data-vt-adres]'), gorsel = $('[data-vt-gorsel]');
  const RENK = ['#f6adbf', '#a9cde2', '#f4b41f'];
  let tur = 0, ad = '', secildi = false;

  // ---------- adı kutusuna sığdır ----------
  const olcer = document.createElement('canvas').getContext('2d');
  const YAZI = { kafe: { f: '400 100px "Vitrin Kafe"', ara: 0, satir: .92, en: 1.5 }, restoran: { f: '400 100px "Vitrin Restoran"', ara: -.035, satir: 1.06, en: 1.4 }, kuafor: { f: '800 100px "Vitrin Kuafor"', ara: -.04, satir: .96, en: 1.5 } };
  const genislik = (m, y) => { olcer.font = y.f; return olcer.measureText(m).width / 100 + y.ara * m.length; };
  // Kelimeleri en çok 3 satıra bölmenin en büyük punto veren yolunu bulur
  function sigdir(metin, y, W, H) {
    const k = metin.split(/\s+/).filter(Boolean); let iyi = null;
    const dene = (satirlar) => {
      const p = Math.min(W / Math.max(...satirlar.map((m) => genislik(m, y)), .01), H / (satirlar.length * y.satir), H * y.en);
      if (!iyi || p > iyi.p) iyi = { p, satirlar };
    };
    for (let m = 0; m < 2 ** Math.min(k.length - 1, 5); m++) {
      const s = [k[0] || '']; for (let i = 1; i < k.length; i++) { if (m >> (i - 1) & 1) s.push(k[i]); else s[s.length - 1] += ` ${k[i]}`; }
      if (s.length <= 3) dene(s);
    }
    return iyi;
  }

  // ---------- kuaför: harflerin altından saç sarkar ----------
  class Sac {
    constructor(tuval) { this.t = tuval; this.c = tuval.getContext('2d'); this.uz = 1; this.ruzgar = 0; this.teller = []; }
    hazirla(metin, dik) {
      const W = this.t.clientWidth, H = this.t.clientHeight; if (!W || !H) return;
      const d = Math.min(2, devicePixelRatio || 1); this.W = W; this.H = H; this.d = d; this.t.width = W * d; this.t.height = H * d;
      const y = YAZI.kuafor, s = sigdir(buyuk(metin), y, W * (dik ? .92 : .84), H * (dik ? .42 : .56)), p = s.p, n = s.satirlar.length;
      const h = document.createElement('canvas'); h.width = this.t.width; h.height = this.t.height;
      const c = h.getContext('2d', { willReadFrequently: true }); c.scale(d, d);
      c.font = y.f.replace('100px', `${p}px`); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if ('letterSpacing' in c) c.letterSpacing = `${y.ara * p}px`;
      const isaret = /[İÖÜĞÇŞÂÎÛÉ]/.test(s.satirlar[0]) ? .2 : 0, tepe = (.72 + isaret) * p;
      c.fillStyle = '#a5461a'; s.satirlar.forEach((m, i) => c.fillText(m, W / 2 + y.ara * p / 2, tepe + i * p * y.satir));
      const taban = tepe + (n - 1) * p * y.satir, veri = c.getImageData(0, 0, h.width, h.height).data;
      // harflerin içi: ince saç çizgileri
      c.globalCompositeOperation = 'source-atop';
      const ton = ['#7c2f0e', '#8f3a13', '#b9561f', '#cb6a30', '#e08a4c', '#a5461a'];
      const adim = Math.max(1, p / 130);
      for (let x = 0; x < W; x += adim * .9) { c.strokeStyle = ton[(Math.random() * 6) | 0]; c.globalAlpha = .75; c.lineWidth = adim * (.5 + Math.random() * .6); c.beginPath(); c.moveTo(x, 0); const k = (Math.random() - .5) * p * .05; c.bezierCurveTo(x + k, H * .2, x - k, H * .4, x + k * .5, H); c.stroke(); }
      c.globalAlpha = 1; this.harf = h;
      // Ş ve Ç'nin kuyruğu saçın içinde boşluk olarak kalır ki harf okunsun
      this.kuyruk = null;
      if (/[ŞÇ]/.test(s.satirlar[n - 1])) {
        const q = document.createElement('canvas'); q.width = h.width; q.height = h.height; const k = q.getContext('2d');
        k.beginPath(); k.rect(0, (taban + p * .035) * d, h.width, h.height); k.clip(); k.drawImage(h, 0, 0);
        k.globalCompositeOperation = 'source-in'; k.fillStyle = '#cbdde8'; k.fillRect(0, 0, h.width, h.height); this.kuyruk = q;
      }
      // harfin altı saça karışsın: taban çizgisi yumuşar, altında kalan silinir
      c.globalCompositeOperation = 'destination-out'; const gr = c.createLinearGradient(0, taban - p * .045, 0, taban); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
      c.fillStyle = gr; c.fillRect(0, taban - p * .045, W, H);
      // her sütunun en alt noktasından tel iner
      this.teller = []; const son = H * (dik ? .97 : .98), ust = Math.max(0, Math.round((taban - p * .42) * d));
      for (let x = 0; x < W; x += adim * .4) {
        const px = Math.min(h.width - 1, Math.round(x * d)); let yy = -1;
        for (let q = Math.min(h.height - 1, Math.round((taban + p * .02) * d)); q > ust; q--) if (veri[(q * h.width + px) * 4 + 3] > 120) { yy = q / d; break; }
        if (yy < 0) continue;
        const demet = Math.sin(x * .07) * .5 + Math.sin(x * .19 + 2) * .3;
        this.teller.push({ x, y: yy - p * (.015 + Math.random() * .1), b: (son - yy) * (.8 + Math.random() * .16 + demet * .05), r: (Math.random() * 6) | 0, f: demet * 1.6 + Math.random() * .5, k: (Math.random() - .5) * p * .07 });
      }
      this.kalin = adim * .95; this.ton = ton; this.p = p;
    }
    ciz(z) {
      const { c, d, W, H } = this; if (!this.harf) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.t.width, this.t.height); c.drawImage(this.harf, 0, 0); c.setTransform(d, 0, 0, d, 0, 0);
      c.lineCap = 'round'; c.lineWidth = this.kalin; const g = W * .007, ru = this.ruzgar * W * .05;
      this.ton.forEach((r, i) => {
        c.strokeStyle = r; c.beginPath();
        for (const t of this.teller) {
          if (t.r !== i) continue; const b = t.b * this.uz; c.moveTo(t.x, t.y);
          const s = (Math.sin(z * 1.15 + t.x * .011 + t.f) + .5 * Math.sin(z * 1.9 + t.f * 2)) * g + ru;
          c.bezierCurveTo(t.x, t.y + b * .35, t.x + t.k + s * .35, t.y + b * .65, t.x + t.k * .6 + s, t.y + b);
        }
        c.stroke();
      });
      if (this.kuyruk) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.kuyruk, 0, 0); }
    }
  }

  // ---------- ekranlar: tarayıcı ve telefon ----------
  const ekranlar = $$('[data-vt-ekran]').map((el) => ({ el, siteler: $$('[data-vs]', el), sac: new Sac($('[data-vs-sac]', el)) }));
  const isim = () => ad || TUR[tur].ornek;
  function adYaz(e, site) {
    const el = $('[data-vs-ad]', site), W = e.el.clientWidth, H = e.el.clientHeight; if (!W) return;
    const tip = site.dataset.vs, dik = H > W, ufak = !dik && W <= 480, m = isim(); // ufak: telefondaki yatık pencere
    $('[data-vs-logo]', site).textContent = m;
    if (tip === 'kuafor') { e.sac.hazirla(m, dik); e.sac.ciz(0); return; }
    if (tip === 'kafe') { el.cizim ||= el.firstElementChild; if (!ad) { if (el.firstElementChild !== el.cizim) el.replaceChildren(el.cizim); el.style.fontSize = ''; return; } }
    const y = YAZI[tip], yazi = tip === 'restoran' ? kucuk(m) : m;
    const s = ufak ? sigdir(yazi, y, W * (tip === 'kafe' ? .5 : .46), (H - W * .1) * .74) : tip === 'kafe' ? sigdir(yazi, y, W * (dik ? .88 : .84), H * (dik ? (H < W * 1.3 ? .235 : .25) : .37)) : sigdir(yazi, y, W * (dik ? .88 : .43), H * (dik ? .22 : .44));
    el.style.fontSize = `${s.p.toFixed(1)}px`;
    el.replaceChildren(...s.satirlar.map((satir) => {
      const b = document.createElement('span'); b.className = 'vs__satir';
      // restoranda "i" harflerinin noktası küçük bir bakır sinidir
      if (tip === 'restoran') satir.split(/(i)/).forEach((h) => { if (h === 'i') { const i = document.createElement('i'); i.textContent = 'ı'; b.append(i); } else if (h) b.append(h); });
      else b.textContent = satir;
      return b;
    }));
  }
  const slug = (m) => kucuk(m).replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  function yaz() {
    const t = TUR[tur], s = slug(ad);
    ekranlar.forEach((e) => adYaz(e, e.siteler[tur]));
    adres.textContent = ad ? `${s.includes(t.ek) || ad.includes(' ') ? s : s + t.ek}.com` : t.adres;
    gorsel.setAttribute('aria-label', `${V.gorsel}: ${isim()}, ${t.ad}`);
    $('[data-vt-not]').textContent = ad ? V.not_ad : V.not;
  }
  const resimler = (k) => $$('img[data-src]', k).forEach((i) => { if (i.dataset.srcset) i.srcset = i.dataset.srcset; i.src = i.dataset.src; i.removeAttribute('data-src'); });
  let eskiZaman = 0;
  function turSec(i, sessiz) {
    const eski = tur; tur = i;
    dugmeler.forEach((d, k) => d.setAttribute('aria-pressed', String(k === i)));
    kok.style.setProperty('--vt-renk', RENK[i]);
    ekranlar.forEach((e) => {
      resimler(e.siteler[i]);
      e.siteler.forEach((s, k) => { s.classList.toggle('is-eski', k === eski && eski !== i); s.classList.toggle('is-aktif', k === i); if (eski !== i) s.classList.remove('is-ilk'); });
      if (i === 1 && eski !== 1 && !azHareket.matches) e.sac.uz = .15;
    });
    clearTimeout(eskiZaman); eskiZaman = setTimeout(() => $$('.is-eski').forEach((s) => s.classList.remove('is-eski')), 950);
    const g = $('[data-vt-gezin]'); g.setAttribute('href', TUR[i].link); g.firstElementChild.textContent = TUR[i].gezin;
    yaz(); if (!sessiz) duyur(); calistir();
  }
  let duyuruZaman = 0;
  const duyur = () => { clearTimeout(duyuruZaman); duyuruZaman = setTimeout(() => { $('[data-vt-durum]').textContent = V.durum.replace('{ad}', isim()).replace('{tur}', TUR[tur].ad); }, 700); };

  // ---------- hareket: yalnızca görünürken ve kuaför açıkken çizilir ----------
  const durdu = () => document.hidden || azHareket.matches || spot.classList.contains('is-durdu') || spot.classList.contains('is-elle-durdu');
  let calisiyor = false, sonKare = 0;
  function kare(z) {
    if (tur !== 1 || durdu()) { calisiyor = false; if (tur === 1) ekranlar.forEach((e) => { e.sac.uz = 1; if (e.el.clientWidth) e.sac.ciz(z / 1000); }); return; }
    requestAnimationFrame(kare); if (z - sonKare < 30) return; // saniyede ~30 kare yeter
    sonKare = z; ekranlar.forEach((e) => { if (!e.el.clientWidth) return; e.sac.uz += (1 - e.sac.uz) * .1; e.sac.ruzgar *= .93; e.sac.ciz(z / 1000); });
  }
  function calistir() { if (tur === 1 && !calisiyor) { calisiyor = true; requestAnimationFrame(kare); } }
  $('.vt__sahne').addEventListener('pointermove', (e) => { if (tur === 1) ekranlar.forEach((x) => { x.sac.ruzgar = Math.max(-1, Math.min(1, x.sac.ruzgar + e.movementX * .006)); }); });

  // ---------- kendiliğinden geçiş ----------
  const SURE = 5500; let zaman = 0;
  function sonraki() { clearTimeout(zaman); if (secildi || durdu()) return; zaman = setTimeout(() => { if (secildi || durdu()) return; turSec((tur + 1) % TUR.length, true); sonraki(); }, SURE); }
  const sec = () => { secildi = true; clearTimeout(zaman); };

  girdi.addEventListener('focus', () => { sec(); yaziTipleri(); kok.classList.add('is-yaziyor'); });
  girdi.addEventListener('blur', () => kok.classList.remove('is-yaziyor'));
  girdi.addEventListener('input', () => {
    ad = girdi.value.replace(/\s+/g, ' ').trim(); if (ad) ad = buyuk(ad[0]) + ad.slice(1);
    if (tur === 1 && !azHareket.matches) ekranlar.forEach((e) => { e.sac.uz = Math.min(e.sac.uz, .82); });
    yaz(); duyur(); calistir();
  });
  $('[data-vt-form]').addEventListener('submit', (e) => { e.preventDefault(); girdi.blur(); });
  dugmeler.forEach((d, i) => d.addEventListener('click', () => { sec(); if (i !== tur) turSec(i); }));
  const hareket = $('[data-hareket]');
  if (!azHareket.matches) hareket.hidden = false;
  hareket.addEventListener('click', () => {
    const dur = spot.classList.toggle('is-elle-durdu'), m = dur ? hareket.dataset.baslat : hareket.dataset.durdur;
    hareket.setAttribute('aria-label', m); hareket.title = m; calistir(); sonraki();
  });
  const uyan = () => { calistir(); sonraki(); };
  new MutationObserver(uyan).observe(spot, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', uyan);

  // Teklif: yazılan ad ve tür formdaki mesajın başına eklenir (önceki satır varsa değişir)
  $('[data-vt-teklif]').addEventListener('click', () => {
    const mesaj = document.getElementById('f-mesaj'); if (!ad || !mesaj) return;
    const kalan = mesaj.value.split('\n').filter((l) => !l.startsWith(V.mesaj)).join('\n').replace(/^\n+/, '');
    mesaj.value = `${V.mesaj} ${ad} (${TUR[tur].ad}). ${V.mesaj_son}\n${kalan ? `\n${kalan}` : '\n'}`;
    mesaj.dispatchEvent(new Event('input', { bubbles: true }));
  });

  // ---------- başlangıç ----------
  kok.style.setProperty('--vt-renk', RENK[0]);
  if (girdi.value.trim()) { ad = girdi.value.trim(); sec(); } // geri tuşuyla dönünce yazılan ad durur
  yaz();
  let genis = 0;
  new ResizeObserver(() => { const w = ekranlar[0].el.clientWidth; const h = ekranlar[0].el.clientHeight; if (w + h * 1e4 !== genis) { genis = w + h * 1e4; yaz(); calistir(); } }).observe(ekranlar[0].el);
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { yaz(); calistir(); });
  const yaziTipleri = () => { if (document.fonts) ['400 20px "Vitrin Kafe"', '400 20px "Vitrin Restoran"', '800 20px "Vitrin Kuafor"'].forEach((f) => document.fonts.load(f, 'aış').catch(() => {})); };
  const sonra = () => setTimeout(() => {
    resimler(kok); // öbür türlerin görselleri ve yazı tipleri sayfa açıldıktan sonra
    yaziTipleri();
    sonraki();
  }, 1200);
  if (document.readyState === 'complete') sonra(); else addEventListener('load', sonra);
})();
