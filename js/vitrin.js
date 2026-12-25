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
  const RENK = ['#f6adbf', '#a9cde2', '#c5281c', '#f4b41f'], KUAFOR = 1, BERBER = 2; // sıra: kafe, kuaför, berber, restoran
  let tur = 0, ad = '', secildi = false;

  // ---------- adı kutusuna sığdır ----------
  const olcer = document.createElement('canvas').getContext('2d');
  const YAZI = { kafe: { f: '400 100px "Vitrin Kafe"', ara: 0, satir: .92, en: 1.5 }, restoran: { f: '400 100px "Vitrin Restoran"', ara: -.035, satir: 1.06, en: 1.4 }, kuafor: { f: '800 100px "Vitrin Kuafor"', ara: -.04, satir: .96, en: 1.5 }, berber: { f: '400 100px "Vitrin Berber"', ara: 0, satir: 1, en: 1 } };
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

  // ---------- berber: ad tıraş köpüğüyle yazılır, ustura üstünden geçer ----------
  // Perdah örneğindeki köpüğün hafif hâli: kabartı bir kez hesaplanıp resme çevrilir, ustura yalnızca bir bandı açar.
  class Kopuk {
    constructor(tuval) { this.t = tuval; this.c = tuval.getContext('2d'); this.yer = 0; this.hedef = .47; this.anahtar = ''; }
    hazirla(metin, dik, ufak, tek) { // tek: yanda telefon yok, ad ortalanır
      const W = this.t.clientWidth, H = this.t.clientHeight; if (!W || !H) return;
      if (!this.ustura) { this.ustura = new Image(); this.ustura.onload = () => this.ciz(); this.ustura.src = this.t.dataset.ustura; }
      const y = YAZI.berber, d = Math.min(2, devicePixelRatio || 1), anahtar = [metin, W, H, d, tek, document.fonts ? document.fonts.check(y.f, metin) : 1].join('|');
      if (anahtar === this.anahtar) return; this.anahtar = anahtar;
      const [u0, u1] = dik ? (H < W * 1.3 ? [.17, .70] : [.13, .40]) : ufak ? [.22, .92] : [.15, .79];
      const alt = u1 - (ufak && /[şçğgjpqyŞÇ]/.test(metin) ? .13 : 0); // kuyruklu harfe altta yer kalsın
      const s = sigdir(metin, y, W * (dik ? .88 : tek ? .84 : .76), H * (alt - u0)), p = s.p, n = s.satirlar.length, ox = W * (dik || tek ? .5 : .445), tepe = H * (u0 + alt) / 2 - n * p * y.satir / 2 + p * .86;
      const bos = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
      const harf = bos(W * d, H * d), hc = harf.getContext('2d'); hc.scale(d, d); hc.font = y.f.replace('100px', `${p}px`); hc.textAlign = 'center'; hc.fillStyle = '#160c0c';
      s.satirlar.forEach((m, i) => hc.fillText(m, ox, tepe + i * p * y.satir));
      const en = genislik(s.satirlar[0], y) * p;
      Object.assign(this, { W, H, d, p, harf, x0: ox - en / 2 - p * .06, x1: ox + en / 2 + p * .1, by: tepe - p * .36 }); this.t.width = harf.width; this.t.height = harf.height;

      // kabartı: harfin içine sık topaklar, komşusuyla kaynaşır
      const o = Math.min(1.4, d, 820 / W), G = Math.round(W * o), K = Math.round(H * o), e = p * o, kc = bos(G, K).getContext('2d', { willReadFrequently: true });
      kc.drawImage(harf, 0, 0, G, K); const g = kc.getImageData(0, 0, G, K).data, maske = new Float32Array(G * K); for (let i = 0; i < maske.length; i++) maske[i] = g[i * 4 + 3] / 255;
      const bul = (a, r) => { const b = new Float32Array(a.length); for (let t = 0; t < 2; t++) { for (let q = 0; q < K; q++) { let z = 0; const i = q * G; for (let x = 0; x < G + r; x++) { if (x < G) z += a[i + x]; if (x > 2 * r) z -= a[i + x - 2 * r - 1]; if (x >= r) b[i + x - r] = z / (2 * r + 1); } } for (let x = 0; x < G; x++) { let z = 0; for (let q = 0; q < K + r; q++) { if (q < K) z += b[q * G + x]; if (q > 2 * r) z -= b[(q - 2 * r - 1) * G + x]; if (q >= r) a[(q - r) * G + x] = z / (2 * r + 1); } } } return a; };
      const kb = bul(maske.slice(), Math.max(1, Math.round(e * .013))), gen = bul(maske.slice(), Math.max(1, Math.round(e * .035))), h = new Float32Array(G * K), kay = e * .05, UST = e * .11;
      const puf = (cx, cy, r, yk) => { for (let q = Math.max(0, Math.ceil(cy - r)); q <= Math.min(K - 1, cy + r); q++) for (let x = Math.max(0, Math.ceil(cx - r)); x <= Math.min(G - 1, cx + r); x++) { const u = ((x - cx) ** 2 + (q - cy) ** 2) / (r * r); if (u >= 1) continue; const v = yk * Math.sqrt(1 - u), i = q * G + x, z = h[i], f = Math.max(0, kay - Math.abs(v - z)); h[i] = Math.min(Math.max(z, UST), Math.max(v, z) + (z ? f * f / kay * .25 : 0)); } };
      let to = 7; const ra = () => (to = (to * 16807) % 2147483647) / 2147483647, ad = Math.max(1.5, e * .046);
      for (let q = ad / 2; q < K; q += ad) for (let x = ad / 2; x < G; x += ad) { const a = x + (ra() - .5) * ad * 1.2, b = q + (ra() - .5) * ad * 1.2, bu = ra(); if (kb[Math.max(0, Math.min(K - 1, Math.round(b))) * G + Math.max(0, Math.min(G - 1, Math.round(a)))] > .6) puf(a, b, e * (.036 + .044 * bu), e * (.038 + .036 * bu)); }
      for (let i = 0; i < h.length; i += 2) if (maske[i] > .3 && h[i] < e * .012) puf(i % G, Math.floor(i / G), e * .024, e * .034); // açıkta kalan köşeler
      bul(h, Math.max(1, Math.round(e * .0045)));
      for (let i = 0; i < h.length; i++) { const a = Math.max(0, Math.min(1, (gen[i] - .22) / .7)); h[i] = Math.max(0, h[i] * .86 - e * .01) + a * a * (3 - 2 * a) * e * .04; }
      // ışık: sol üstten; gölgeler hafif mor
      const im = kc.createImageData(G, K), v = im.data;
      for (let q = 0; q < K; q++) for (let x = 0; x < G; x++) {
        const i = q * G + x, z = h[i]; if (z < e * .004) continue;
        const dx = (h[x ? i - 1 : i] - h[x < G - 1 ? i + 1 : i]) * .5, dy = (h[q ? i - G : i] - h[q < K - 1 ? i + G : i]) * .5, l = Math.sqrt(1 + dx * dx + dy * dy);
        let t = ((-.498 * dx - .632 * dy + .594) / l + .32) / 1.32; t = Math.max(0, Math.min(1, (t - .1) / .82)); t = t * t * (3 - 2 * t); t += (ra() - .5) * .05;
        v[i * 4] = 153 + 102 * t; v[i * 4 + 1] = 128 + 127 * t; v[i * 4 + 2] = 143 + 112 * t; v[i * 4 + 3] = 255 * Math.min(1, (z - e * .004) / (e * .012));
      }
      kc.putImageData(im, 0, 0); this.kopuk = kc.canvas; this.ara = bos(harf.width, harf.height);
    }
    ciz() {
      const { c, d, W, H, p } = this; if (!this.kopuk) return;
      const B = p * .36, x = this.x0 + (this.x1 - this.x0) * this.yer, a = this.ara.getContext('2d');
      a.setTransform(d, 0, 0, d, 0, 0); a.globalCompositeOperation = 'copy'; a.drawImage(this.kopuk, 0, 0, W, H);
      a.globalCompositeOperation = 'destination-out'; a.beginPath(); a.moveTo(0, this.by - B / 2);
      for (let q = 0; q <= 1; q += .04) a.lineTo(x * q, this.by - B / 2 + Math.sin(q * 11) * p * .006);
      for (let q = 1; q >= 0; q -= .04) a.lineTo(x * q, this.by + B / 2 + Math.sin(q * 9 + 1) * p * .006); a.fill();
      // usturanın önüne yığılan köpük
      a.globalCompositeOperation = 'source-over'; const yk = Math.min(1, this.yer * 5) * p;
      for (let i = 0; i < 7 && yk; i++) { const q = i / 6, r = yk * (.028 + .02 * Math.sin(q * Math.PI) + .008 * Math.sin(i * 2.4)), yy = this.by - B * .44 + B * .88 * q, xx = x + r * .5, g = a.createRadialGradient(xx - r * .35, yy - r * .4, r * .1, xx, yy, r); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#f6f1f4'); g.addColorStop(1, '#cdbcc6'); a.fillStyle = g; a.beginPath(); a.arc(xx, yy, r, 0, 7); a.fill(); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.t.width, this.t.height); c.drawImage(this.harf, 0, 0);
      c.save(); c.shadowColor = 'rgba(60, 4, 0, .5)'; c.shadowOffsetX = p * .022 * d; c.shadowOffsetY = p * .032 * d; c.shadowBlur = p * .035 * d; c.drawImage(this.ara, 0, 0); c.restore();
      const u = this.ustura; if (!u || !u.naturalWidth) return;
      const uh = B / .4042, uw = uh * u.naturalWidth / u.naturalHeight; c.save(); c.setTransform(-d, 0, 0, d, (x + p * .01) * d, (this.by - B / 2 - uh * .0047) * d);
      c.shadowColor = 'rgba(60, 4, 0, .45)'; c.shadowOffsetX = p * .03 * d; c.shadowOffsetY = p * .05 * d; c.shadowBlur = p * .05 * d; c.drawImage(u, 0, 0, uw, uh); c.restore();
    }
    adim() { const f = this.hedef - this.yer; this.yer += Math.sign(f) * Math.min(Math.abs(f), Math.max(.0015, Math.abs(f) * .075)); return Math.abs(f) > .002; } // yerine varınca durur
  }

  // ---------- ekranlar: tarayıcı ve telefon ----------
  const ekranlar = $$('[data-vt-ekran]').map((el) => ({ el, siteler: $$('[data-vs]', el), sac: new Sac($('[data-vs-sac]', el)), kopuk: new Kopuk($('[data-vs-kopuk]', el)) }));
  let yaziliyor = false;
  const isim = () => ad || TUR[tur].ornek;
  function adYaz(e, site) {
    const el = $('[data-vs-ad]', site), W = e.el.clientWidth, H = e.el.clientHeight; if (!W) return;
    const tip = site.dataset.vs, dik = H > W, ufak = !dik && W <= 480, m = isim(); // ufak: telefondaki yatık pencere
    $('[data-vs-logo]', site).textContent = m;
    if (tip === 'kuafor') { e.sac.hazirla(m, dik); e.sac.ciz(0); return; }
    if (tip === 'berber') {
      clearTimeout(e.bekle); if (yaziliyor) { e.bekle = setTimeout(() => { if (tur === BERBER) adYaz(e, site); }, 120); return; } // yavaş telefonda yazma takılmasın
      e.kopuk.hazirla(m, dik, ufak, !ekranlar[1].el.clientWidth); if (durdu()) e.kopuk.yer = e.kopuk.hedef; e.kopuk.ciz(); return;
    }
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
    kok.style.setProperty('--vt-renk', RENK[i]); kok.style.setProperty('--vt-yazi', i === BERBER ? '#fff' : '#17100c');
    ekranlar.forEach((e) => {
      resimler(e.siteler[i]);
      e.siteler.forEach((s, k) => { s.classList.toggle('is-eski', k === eski && eski !== i); s.classList.toggle('is-aktif', k === i); if (eski !== i) s.classList.remove('is-ilk'); });
      if (i === KUAFOR && eski !== i && !azHareket.matches) e.sac.uz = .15;
      if (i === BERBER && eski !== i) { e.kopuk.yer = 0; e.kopuk.hedef = .47; }
    });
    clearTimeout(eskiZaman); eskiZaman = setTimeout(() => $$('.is-eski').forEach((s) => s.classList.remove('is-eski')), 950);
    const g = $('[data-vt-gezin]'); g.setAttribute('href', TUR[i].link); g.firstElementChild.textContent = TUR[i].gezin;
    yaz(); if (!sessiz) duyur(); calistir();
  }
  let duyuruZaman = 0;
  const duyur = () => { clearTimeout(duyuruZaman); duyuruZaman = setTimeout(() => { $('[data-vt-durum]').textContent = V.durum.replace('{ad}', isim()).replace('{tur}', TUR[tur].ad); }, 700); };

  // ---------- hareket: yalnızca görünürken çizilir; saç hep, ustura yerine varana kadar ----------
  const durdu = () => document.hidden || azHareket.matches || spot.classList.contains('is-durdu') || spot.classList.contains('is-elle-durdu');
  // Sayfa kayarken saç ve köpük çizimi bekler, durunca kaldığı yerden sürer: her karede tuvali baştan çizmek kaydırmayı takıltıyordu.
  // "saat" yalnızca çizim sürerken ilerler ki beklemeden sonra saç bir anda başka yere atlamasın.
  let calisiyor = false, sonKare = 0, saat = 0, kayiyor = false, kaymaZaman = 0;
  addEventListener('scroll', () => {
    kayiyor = true; clearTimeout(kaymaZaman);
    kaymaZaman = setTimeout(() => { kayiyor = false; if (!durdu()) calistir(); sonraki(); }, 220);
  }, { passive: true });
  function kare(z) {
    if (kayiyor) { calisiyor = false; return; }
    if (tur === BERBER && !durdu()) {
      if (z - sonKare < 30) { requestAnimationFrame(kare); return; } sonKare = z; let suruyor = false;
      ekranlar.forEach((e) => { if (e.el.clientWidth && e.kopuk.adim()) { e.kopuk.ciz(); suruyor = true; } });
      if (suruyor) requestAnimationFrame(kare); else calisiyor = false; return;
    }
    if (tur !== KUAFOR || durdu()) { calisiyor = false; if (tur === KUAFOR) ekranlar.forEach((e) => { e.sac.uz = 1; if (e.el.clientWidth) e.sac.ciz(saat); }); return; }
    requestAnimationFrame(kare); if (z - sonKare < 30) return; // saniyede ~30 kare yeter
    saat += Math.min(100, z - sonKare) / 1000; sonKare = z; ekranlar.forEach((e) => { if (!e.el.clientWidth) return; e.sac.uz += (1 - e.sac.uz) * .1; e.sac.ruzgar *= .93; e.sac.ciz(saat); });
  }
  function calistir() { if (!kayiyor && (tur === KUAFOR || (tur === BERBER && !durdu())) && !calisiyor) { calisiyor = true; requestAnimationFrame(kare); } }
  $('.vt__sahne').addEventListener('pointermove', (e) => { 
    if (tur === KUAFOR) ekranlar.forEach((x) => { x.sac.ruzgar = Math.max(-1, Math.min(1, x.sac.ruzgar + e.movementX * .006)); });
    if (tur === BERBER) { const r = ekranlar[0].el.getBoundingClientRect(), o = Math.max(0, Math.min(1, ((e.clientX - r.left) / r.width - .07) / .86)); ekranlar.forEach((x) => { x.kopuk.hedef = o; }); calistir(); } // ustura fareyi izler
  });

  // ---------- kendiliğinden geçiş ----------
  const SURE = 5500; let zaman = 0;
  function sonraki() { clearTimeout(zaman); if (secildi || durdu()) return; zaman = setTimeout(() => { if (secildi || durdu() || kayiyor) return; turSec((tur + 1) % TUR.length, true); sonraki(); }, SURE); }
  const sec = () => { secildi = true; clearTimeout(zaman); };

  girdi.addEventListener('focus', () => { sec(); yaziTipleri(); kok.classList.add('is-yaziyor'); });
  girdi.addEventListener('blur', () => kok.classList.remove('is-yaziyor'));
  girdi.addEventListener('input', () => {
    ad = girdi.value.replace(/\s+/g, ' ').trim(); if (ad) ad = buyuk(ad[0]) + ad.slice(1);
    if (tur === KUAFOR && !azHareket.matches) ekranlar.forEach((e) => { e.sac.uz = Math.min(e.sac.uz, .82); });
    yaziliyor = true; yaz(); yaziliyor = false; duyur(); calistir();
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
  const yaziTipleri = () => { if (document.fonts) ['400 20px "Vitrin Kafe"', '400 20px "Vitrin Restoran"', '400 20px "Vitrin Berber"', '800 20px "Vitrin Kuafor"'].forEach((f) => document.fonts.load(f, 'aış').catch(() => {})); };
  const sonra = () => setTimeout(() => {
    resimler(kok); // öbür türlerin görselleri ve yazı tipleri sayfa açıldıktan sonra
    yaziTipleri();
    sonraki();
  }, 1200);
  if (document.readyState === 'complete') sonra(); else addEventListener('load', sonra);
})();
