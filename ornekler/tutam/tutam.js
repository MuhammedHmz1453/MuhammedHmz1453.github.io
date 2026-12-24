// Tutam: örnek kuaför sitesi (Karaca Design). Bağımlılık yok.
(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const kok = document.documentElement;
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const sikistir = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const yumusat = (t) => t * t * (3 - 2 * t);

  // renk: saçın rengi, koyu: düğme rengi (üstünde beyaz yazı okunur)
  const RENK = {
    kestane: { no: '4.0', ad: 'Doğal kestane', renk: '#5a3420', koyu: '#4a2a1a', fiyat: 0, dk: 0, not: 'Boyasız, kendi renginiz' },
    siyah: { no: '1.0', ad: 'Gece siyahı', renk: '#2b2422', koyu: '#1d1817', fiyat: 1800, dk: 80, not: '8 haftada bir dip' },
    kahve: { no: '6.7', ad: 'Sütlü kahve', renk: '#80553a', koyu: '#6b4128', fiyat: 2000, dk: 90, not: '6 haftada bir dip' },
    bakir: { no: '7.4', ad: 'Bakır', renk: '#b04c1c', koyu: '#8a3510', fiyat: 2000, dk: 90, not: '5 haftada bir tazeleme' },
    kizil: { no: '6.66', ad: 'Vişne kızılı', renk: '#8c1d1b', koyu: '#7a1615', fiyat: 2200, dk: 100, not: '4 haftada bir tazeleme' },
    bal: { no: '8.3', ad: 'Bal köpüğü', renk: '#bd8443', koyu: '#7d4f17', fiyat: 2600, dk: 120, not: 'Açma gerekir' },
    sari: { no: '9.1', ad: 'Küllü sarı', renk: '#d3b582', koyu: '#705421', fiyat: 3400, dk: 180, not: 'Açma ve ton gerekir' },
    pembe: { no: '9.65', ad: 'Gül kurusu', renk: '#d08d93', koyu: '#943f4d', fiyat: 3600, dk: 190, not: 'Açma gerekir, 4 haftada solar' },
  };
  const BOY = {
    kut: { ad: 'Küt', is: 'kesim', fiyat: 850, dk: 45 },
    omuz: { ad: 'Omuz boyu', is: 'kesim', fiyat: 850, dk: 45 },
    uzun: { ad: 'Uzun', is: 'uç alma', fiyat: 450, dk: 30 },
  };
  const SEKIL = {
    duz: { ad: 'düz', is: 'fön', fiyat: 0, dk: 0 },
    dalga: { ad: 'dalgalı', is: 'maşa', fiyat: 500, dk: 30 },
    bukle: { ad: 'bukleli', is: 'bukle', fiyat: 700, dk: 40 },
  };
  const durum = { boy: 'uzun', sekil: 'duz', renk: 'bakir' };
  const tl = (n) => `${n.toLocaleString('tr-TR')} TL`;

  // iPhone: iki parmakla büyütme kapalı (diğer telefonlarda CSS touch-action yeter)
  ['gesturestart', 'gesturechange'].forEach((o) => document.addEventListener(o, (e) => {
    if (matchMedia('(max-width: 1023px) and (pointer: coarse)').matches) e.preventDefault();
  }, { passive: false }));

  // ====================================================================
  //  SAÇ: TUTAM yazısı tellerden çizilir, harflerin bacakları saça dönüşür
  // ====================================================================
  const giris = $('[data-giris]');
  const tuval = $('[data-sac]');       // saç: ekran kartı (WebGL2), yoksa 2D
  const ustTuval = $('[data-harf]');   // harfler ve makas: 2D, saçın üstünde
  const uc = ustTuval.getContext('2d');
  const gl = tuval.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  const c = gl ? null : tuval.getContext('2d');
  const ayar = $('[data-ayar]');
  const ipucu = $('[data-ipucu]');
  const DUGUM = 13;
  let W = 0, H = 0, U = 0, V = 0, ustY = 0, solX = 0, enUzun = 0;
  let teller = [], sacli = [], tutamlar = [], dusen = [], makas = null, boyama = null, uzama = null;
  let boySimdi = 0, zaman = 0;
  let tohum = 1;
  const rnd = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };

  const onalti = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const karis = (h, k, m) => { const a = onalti(h); return `rgb(${a.map((x) => Math.round(x + ((k > 0 ? 255 : 0) - x) * Math.abs(k) * (m || 1))).join()})`; };
  const TON = [-.52, -.34, -.18, -.02, .12, .26];

  // Harf parçaları: her biri tellerin harf içindeki yolunu verir (v: 0..1 şerit eni)
  // px cinsinden [x, y] dizisi döner; son nokta bacağın altı (saçın kökü)
  const K = .3; // bacak eni
  const yay = (mx, my, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [mx + Math.cos(a) * r, my + Math.sin(a) * r]; });
  function harfler() {
    const P = []; let x = 0;
    const ekle = (yol, tel, sac) => P.push({ yol, tel, sac });
    const T = (x0) => {
      const b = .165, ic = .07;
      [-1, 1].forEach((y) => ekle((v) => {
        const r = ((1 - v) * b + ic) * U, mx = x0 + .5 + y * (b + ic);
        const a = yay(0, 0, r, -Math.PI / 2, 0, 7).map(([p, q]) => [(mx * U) - y * p, (b + ic) * U + q]);
        return [[(x0 + .5 + y * (.485 + .02 * rnd())) * U, v * b * U], ...a, [(x0 + .5 + y * v * b) * U, V]];
      }, .62, true));
    };
    const kemer = (x0, y, sac = true) => ekle((v) => { // ∩ kemerin yarısı; y: -1 sol bacak, 1 sağ bacak
      const r = (.45 - v * K) * U, mx = (x0 + .45) * U;
      return [...yay(0, 0, r, -Math.PI / 2, 0, 9).map(([p, q]) => [mx + y * p, .45 * U + q]), [mx + y * r, V]];
    }, 1, sac);
    T(x); x += 1.13;
    { const x1 = x; // U: önce arkadaki saç (kâsenin altından bütün enince sarkar), sonra harfin kendisi
      ekle((v) => { const q = .05 + v * .8, y = V - .45 * U + Math.sqrt(Math.max(0, .09 - (q - .45) ** 2)) * U; return [[(x1 + q) * U, y - 1], [(x1 + q) * U, y]]; }, 2.5, true);
      ekle((v) => { const r = (.45 - v * K) * U, mx = (x1 + .45) * U; return [[mx - r, 0], ...yay(mx, V - .45 * U, r, Math.PI, 0, 16), [mx + r, 0]]; }, 1, false); }
    x += 1.03;
    T(x); x += 1.12;
    { const x1 = x; // A: ortadan ayrılmış kemer + çapraz bağ
      ekle((v) => { const y = V * .56 + v * .19 * U; return [[(x1 + .26) * U, y], [(x1 + .45) * U, y], [(x1 + .64) * U, y]]; }, .6, false);
      kemer(x1, -1); kemer(x1, 1); }
    x += 1.04;
    kemer(x, 1); kemer(x + .6, -1); kemer(x, -1); kemer(x + .6, 1); // M: iki kemer
    x += 1.5;
    return { P, en: x };
  }

  function kur() {
    const r = giris.getBoundingClientRect();
    const d = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height;
    tuval.width = Math.round(W * d); tuval.height = Math.round(H * d);
    ustTuval.width = tuval.width; ustTuval.height = tuval.height;
    if (c) c.setTransform(d, 0, 0, d, 0, 0);
    const kenar = Math.max(18, Math.min(52, W * .034));
    const enBirim = 5.82;
    ustY = $('.ust').offsetHeight + Math.min(22, H * .018);
    const altY = ayar.offsetTop - 64;
    U = Math.min((W - 2 * kenar) / enBirim, (altY - ustY) * .52);
    V = Math.max(U, Math.min(U * 1.9, (altY - ustY) * .34));
    solX = (W - U * enBirim) / 2;
    enUzun = altY - ustY - V;
    tohum = 7; teller = []; tutamlar = []; dusen = []; makas = null; uzama = null;
    boySimdi = boyPx(durum.boy);
    const { P } = harfler();
    const sikisik = U < 120 ? .5 : .74; // telefonda teller daha seyrek ama yeterince dolu
    P.forEach((p) => {
      const adet = Math.max(14, Math.round(K * U * p.tel / sikisik));
      const uclar = [];
      for (let i = 0; i < adet; i++) {
        const v = sikistir((i + .5) / adet + (rnd() - .5) * .5 / adet);
        uclar.push({ v, yol: p.yol(v).map(([a, b]) => [solX + a, ustY + b]) });
      }
      let grup = [];
      if (p.sac) {
        const enX = uclar.map((u) => u.yol[u.yol.length - 1][0]);
        const sol = Math.min(...enX), en = Math.max(...enX) - sol + .01;
        const kac = Math.max(2, Math.round(en / 17));
        grup = Array.from({ length: kac }, (_, i) => { const x = sol + en * (i + .5) / kac, yakin = uclar.reduce((a, u) => { const q = u.yol[u.yol.length - 1]; return Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a; }, [1e9, 0]); return tutamYap(x, en / kac, yakin[1]); });
        uclar.forEach((u) => { const x = u.yol[u.yol.length - 1][0]; u.t = grup[Math.min(kac - 1, Math.floor((x - sol) / en * kac))]; u.o = (x - u.t.x) / (en / kac) * 2; u.d = (rnd() - .5) * 1.25; });
      }
      uclar.forEach((u) => {
        const kenarda = Math.abs(u.v * 2 - 1);
        teller.push({ yol: u.yol, t: u.t || null, o: u.o || 0, d: u.d || 0, f: rnd() * 6.28, uzun: .93 + rnd() * .07 + (rnd() < .06 ? .03 : 0), ince: rnd(),
          ton: sikistir(Math.floor((1 - kenarda * .55) * 4.2 + (rnd() - .5) * 3.4), 0, 5), parlak: rnd() < .36 });
      });
    });
    // harflerin üstündeki ışık: her telin rastgele bir bölümü
    teller.forEach((t) => {
      if (!t.parlak) return;
      const y = [t.yol[0]]; t.yol.slice(1).forEach((p) => { const o = y[y.length - 1], k = Math.max(1, Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1]) / 6)); for (let i = 1; i <= k; i++) y.push([o[0] + (p[0] - o[0]) * i / k, o[1] + (p[1] - o[1]) * i / k]); });
      const a = Math.floor(y.length * rnd() * .6); t.isik = y.slice(a, a + 3 + Math.floor(y.length * (.12 + rnd() * .3)));
    });
    sacli = teller.filter((t) => t.t);
    Object.keys(katmanlar).forEach((k) => delete katmanlar[k]); ustKirli = true;
    if (gl) glVeri();
    if (azHareket.matches) for (let i = 0; i < 60; i++) adim(1);
    ciz();
  }
  const boyPx = (b) => enUzun * { kut: .24, omuz: .58, uzun: .97 }[b];
  function tutamYap(x, en, y0) { // y0: kökün yüksekliği
    const n = []; const ek = ustY + V - y0, l = (boySimdi + ek) / (DUGUM - 1);
    for (let i = 0; i < DUGUM; i++) n.push({ x, y: y0 + l * i, px: x, py: y0 + l * i });
    return { x, en, y0, ek, n, l, f: rnd() * 6.28, dal: .85 + rnd() * .3, yon: rnd() < .5 ? -1 : 1, kes: 0 };
  }

  // ---------- fizik (verlet zinciri) ----------
  const el = { x: -999, y: -999, vx: 0, son: 0 };
  function zincir(t, sabit, ruzgar) {
    const n = t.n;
    for (let i = sabit ? 1 : 0; i < n.length; i++) {
      const p = n[i], vx = (p.x - p.px) * .972, vy = (p.y - p.py) * .972;
      p.px = p.x; p.py = p.y;
      p.x += vx + ruzgar * (i / n.length) + (sabit ? 0 : t.ax || 0);
      p.y += vy + .42;
      if (sabit && el.son > zaman - .12) {
        const dx = p.x - el.x, dy = p.y - el.y, u = Math.hypot(dx, dy);
        if (u < 92) { const k = (1 - u / 92) ** 2; p.x += el.vx * k * .34 + Math.sign(dx || 1) * k * 2.4; }
      }
    }
    for (let k = 0; k < 7; k++) {
      if (sabit) { n[0].x = t.x; n[0].y = t.y0; }
      for (let i = 1; i < n.length; i++) {
        const a = n[i - 1], b = n[i], dx = b.x - a.x, dy = b.y - a.y, u = Math.hypot(dx, dy) || .01, f = (u - t.l) / u;
        const m = sabit && i === 1 ? 1 : .5;
        b.x -= dx * f * m; b.y -= dy * f * m;
        if (m < 1) { a.x += dx * f * .5; a.y += dy * f * .5; }
      }
    }
  }
  function adim(kac) {
    for (let s = 0; s < kac; s++) {
      zaman += 1 / 60;
      const ruzgar = azHareket.matches ? 0 : sikistir(W / 1800, .22, .7); // dar ekranda saç kenardan taşmasın
      tutamlar_().forEach((t) => zincir(t, true, ruzgar * (Math.sin(zaman * .9 + t.x * .0035) * .035 + Math.sin(zaman * 2.3 + t.f) * .012)));
      dusen.forEach((t) => zincir(t, false, 0));
      dusen = dusen.filter((t) => t.n[0].y < H + 40);
    }
    el.vx *= .8;
  }
  function tutamlar_() { if (!tutamlar.length) { tutamlar = [...new Set(teller.map((t) => t.t).filter(Boolean))]; } return tutamlar; }

  // ---------- çizim ----------
  const bicim = { dalga: 0, bukle: 0 };
  const ornekSayisi = () => (bicim.bukle > .05 ? 72 : 22);

  // zincir boyunca nokta + yan yön; kıvrım burada eklenir
  function omurga(t, bas) {
    const n = t.n, M = Math.max(5, Math.round(ornekSayisi() * Math.min(1, t.l * (n.length - 1) / Math.max(80, enUzun * .5))));
    const top = t.l * (n.length - 1), S = new Float32Array((M + 1) * 5);
    const lb = Math.max(34, Math.min(64, enUzun * .15)), ld = Math.max(90, enUzun * .36);
    for (let i = 0; i <= M; i++) {
      const u = i / M * (n.length - 1), k = Math.min(n.length - 2, Math.floor(u)), f = u - k;
      const a = n[k], b = n[k + 1], z = n[Math.max(0, k - 1)], w = n[Math.min(n.length - 1, k + 2)];
      const h = (p0, p1, p2, p3) => .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f);
      const x = h(z.x, a.x, b.x, w.x), y = h(z.y, a.y, b.y, w.y);
      const dx = b.x - a.x, dy = b.y - a.y, uz = Math.hypot(dx, dy) || 1;
      const s = bas + top * i / M, giri = sikistir(s / 70);
      const fd = s / ld * 6.283 + t.x * .012, fb = t.yon * s / (lb * t.dal) * 6.283 + t.f;
      const g = giri * (bicim.dalga * Math.sin(fd) * Math.min(20, enUzun * .05, W * .024) + bicim.bukle * Math.cos(fb) * Math.min(19, 6 + U * .055));
      S[i * 5] = x + (dy / uz) * g; S[i * 5 + 1] = y - (dx / uz) * g; S[i * 5 + 2] = dy / uz; S[i * 5 + 3] = -dx / uz;
      S[i * 5 + 4] = bicim.bukle * Math.sin(fb) * giri; // derinlik: öndeki kıvrım parlar
    }
    t.S = S; t.M = M;
  }
  const yanUzakligi = (tel, t, i, M) => {
    const q = i / M;
    return (tel.o + tel.d * Math.min(1, q * 3)) * t.en * .5 * (1.1 - .3 * q + bicim.bukle * .25) + Math.sin(q * 5 + tel.f) * t.en * .16 * q + (tel.ince - .5) * t.en * .5 * q;
  };
  // q0..q1: zincirin çizilecek bölümü (0 kök, 1 uç); ara noktalar yumuşak eğriyle bağlanır
  function parca(tel, t, q0, q1, devam) {
    const S = t.S, M = t.M;
    const nokta = (u) => {
      const i = Math.min(M - 1, Math.floor(u)), f = u - i, j = i * 5, y = yanUzakligi(tel, t, u, M);
      const al = (k) => S[j + k] + (S[j + 5 + k] - S[j + k]) * f;
      return [al(0) + al(2) * y, al(1) + al(3) * y];
    };
    const a = q0 * M, b = q1 * M; let [ox, oy] = nokta(a);
    if (devam) c.lineTo(ox, oy); else c.moveTo(ox, oy);
    for (let i = Math.floor(a) + 1; i < b; i++) { const [x, y] = nokta(i); c.quadraticCurveTo(ox, oy, (ox + x) / 2, (oy + y) / 2); ox = x; oy = y; }
    const [x, y] = nokta(b); c.quadraticCurveTo(ox, oy, x, y);
  }
  function sarkan(tel, t, yalniz) {
    if (!yalniz) { parca(tel, t, 0, t === tel.t ? Math.min(1, tel.uzun) : 1); return; }
    if (bicim.bukle > .5) { // buklelerin öne bakan yüzü parlar, arkası koyulaşır
      const S = t.S, M = t.M; let bas = -1;
      for (let i = 0; i <= M; i++) {
        const z = S[i * 5 + 4], e = .35 + tel.ince * .3, icinde = i < M && (yalniz === 1 ? z > e : z < -e);
        if (icinde && bas < 0) bas = i;
        if (!icinde && bas >= 0) { if (i - bas > 0) parca(tel, t, bas / M, i / M); bas = -1; }
      }
    } else if (yalniz === 1) {
      const k = .02 + tel.f * .03; parca(tel, t, k, k + .12 + tel.ince * .3);
      if (tel.ince > .5) parca(tel, t, .46 + tel.f * .035, .6 + tel.f * .035 + tel.ince * .12);
    }
  }
  function harfYolu(tel, c) {
    const y = tel.yol; c.moveTo(y[0][0], y[0][1]);
    for (let i = 1; i < y.length - 1; i++) { const m = i === y.length - 2 ? y[i] : [(y[i][0] + y[i + 1][0]) / 2, (y[i][1] + y[i + 1][1]) / 2]; c.quadraticCurveTo(y[i][0], y[i][1], m[0], m[1]); }
    const s = y[y.length - 1]; c.lineTo(s[0], s[1]);
  }
  function boya(ton, alfa) { // boya akışı: yeni renk kökten uca iner
    const yeni = karis(RENK[durum.renk].renk, ton);
    if (!boyama) return yeni;
    const eski = karis(RENK[boyama.eski].renk, ton), g = c.createLinearGradient(0, ustY, 0, ustY + V + Math.max(boySimdi, 60));
    const p = boyama.p * 1.14 - .07;
    g.addColorStop(0, p > 0 ? yeni : eski); g.addColorStop(sikistir(p), p > 0 ? yeni : eski); g.addColorStop(sikistir(p + .07), eski); g.addColorStop(1, p >= 1 ? yeni : eski);
    return g;
  }
  // Harfler kıpırdamaz: her renk için bir kez çizilip saklanır; boyanırken iki katman üst üste gösterilir
  const katmanlar = {};
  let ustKirli = true;
  function harfKatmani(ad) {
    if (katmanlar[ad]) return katmanlar[ad];
    const k = document.createElement('canvas'); k.width = tuval.width; k.height = tuval.height;
    const kc = k.getContext('2d'), kalin = U < 120 ? 1.05 : 1.5, renk = RENK[ad].renk;
    kc.setTransform(k.width / W, 0, 0, k.width / W, 0, 0); kc.lineJoin = kc.lineCap = 'round';
    TON.forEach((ton, i) => {
      kc.strokeStyle = karis(renk, ton); kc.lineWidth = kalin * 1.12; kc.beginPath();
      teller.forEach((t) => { if (t.ton === i) harfYolu(t, kc); }); kc.stroke();
    });
    kc.globalAlpha = ad === 'siyah' ? .3 : .4; kc.lineWidth = kalin * .8; kc.strokeStyle = karis(renk, .6); kc.beginPath();
    teller.forEach((t) => { if (t.isik) t.isik.forEach(([x, y], i) => (i ? kc.lineTo(x, y) : kc.moveTo(x, y))); });
    kc.stroke();
    return (katmanlar[ad] = k);
  }
  const boyaSiniri = () => ustY + (V + Math.max(boySimdi, 60)) * (boyama ? boyama.p * 1.14 - .07 : 2);
  function ustCiz() {
    if (!ustKirli && !boyama && !makas) return;
    ustKirli = !!(boyama || makas); // iş bitince bir kez daha temizlenir
    const d = ustTuval.width / W, y = Math.round(sikistir(boyaSiniri() * d, 0, ustTuval.height)), en = ustTuval.width;
    uc.setTransform(1, 0, 0, 1, 0, 0); uc.clearRect(0, 0, en, ustTuval.height);
    if (y > 0) uc.drawImage(harfKatmani(durum.renk), 0, 0, en, y, 0, 0, en, y);
    if (boyama && y < ustTuval.height) uc.drawImage(harfKatmani(boyama.eski), 0, y, en, ustTuval.height - y, 0, y, en, ustTuval.height - y);
    uc.setTransform(d, 0, 0, d, 0, 0);
    if (makas) makasCiz(uc);
  }
  function ciz() { if (gl) glCiz(); else ciz2d(); ustCiz(); }

  // ---------- ekran kartıyla çizim: her tel, zincirini izleyen ince bir şerit ----------
  const VS = `#version 300 es
  precision highp float; precision highp sampler2D;
  layout(location=0) in vec2 uc;                 // q (0 kök, 1 uç), yan (-1, 1)
  layout(location=1) in vec4 t0;                 // o, d, f, ince
  layout(location=2) in vec4 t1;                 // uzun, ton, parlak, -
  uniform sampler2D zincir; uniform int satir; uniform vec4 A, B, G; uniform vec2 boyut; uniform float kalin, ld;
  out float yan; out float ton; out float isik; out float py;
  vec2 nk(int i) { return texelFetch(zincir, ivec2(clamp(i, 0, ${DUGUM - 1}), satir), 0).xy; }
  vec3 yer(float q) {                            // x, y, derinlik
    float u = q * ${DUGUM - 1}.; int k = int(min(floor(u), ${DUGUM - 2}.)); float f = u - float(k);
    vec2 a = nk(k - 1), b = nk(k), c = nk(k + 1), d = nk(k + 2);
    if (k == 0) a = 2. * b - c; if (k == ${DUGUM - 2}) d = 2. * c - b;
    vec2 p = .5 * (2. * b + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f);
    vec2 h = normalize(mix(c - a, d - b, f) + vec2(0., 1e-4)); vec2 n = vec2(h.y, -h.x);
    float s = A.x + A.y * q, g = clamp(s / 70., 0., 1.);
    float fd = s / ld * 6.2832 + B.x * .012, fb = A.w * s / A.z * 6.2832 + B.y;
    float yanlik = (t0.x + t0.y * min(1., q * 3.)) * B.z * .5 * (1.1 - .3 * q + G.y * .25) + sin(q * 5. + t0.z) * B.z * .16 * q + (t0.w - .5) * B.z * .5 * q;
    return vec3(p + n * (yanlik + g * (G.x * sin(fd) * G.z + G.y * cos(fb) * G.w)), G.y * sin(fb) * g);
  }
  float aralik(float q, float a, float b) { return smoothstep(a, a + .03, q) * (1. - smoothstep(b - .05, b, q)); }
  void main() {
    float son = B.w > .5 ? min(1., t1.x) : 1., q = uc.x * son;
    vec3 p = yer(q), e = yer(min(q + .004, 1.)), g = yer(max(q - .004, 0.));
    vec2 h = normalize(e.xy - g.xy + vec2(0., 1e-4));
    float incel = mix(1., .55, smoothstep(.86, 1., uc.x));
    vec2 k = p.xy + vec2(h.y, -h.x) * uc.y * (kalin * incel * .5 + .6);
    gl_Position = vec4(k.x / boyut.x * 2. - 1., 1. - k.y / boyut.y * 2., 0., 1.);
    yan = uc.y * (kalin * incel * .5 + .6); ton = t1.y; py = k.y;
    float a0 = .02 + t0.z * .03, duz = aralik(q, a0, a0 + .14 + t0.w * .3) + step(.5, t0.w) * aralik(q, .46 + t0.z * .035, .62 + t0.z * .035 + t0.w * .12);
    float bukle = smoothstep(.1, .95, p.z);
    isik = t1.z * mix(duz, bukle * 1.15, G.y) - G.y * .55 * smoothstep(.05, .95, -p.z);
    if (B.w > .5) isik -= .16 * (1. - smoothstep(0., .07, q));   // harfin altındaki gölge
  }`;
  const FS = `#version 300 es
  precision highp float;
  in float yan; in float ton; in float isik; in float py;
  uniform vec3 yeni, eski; uniform vec2 sinir; uniform float kalin, guc, oran; out vec4 cikti;
  void main() {
    vec3 r = mix(eski, yeni, 1. - smoothstep(sinir.x, sinir.y, py));
    r = ton > 0. ? mix(r, vec3(1.), ton) : r * (1. + ton);
    r = isik > 0. ? mix(r, mix(r, vec3(1.), .62), min(1., isik) * guc) : r * (1. + isik * .75);
    float a = clamp((kalin * .5 - abs(yan)) * oran + .5, 0., 1.);
    cikti = vec4(r * a, a);
  }`;
  const SERIT = 72, KISA = 22, yer = {}; // SERIT: kıvrımlı telin parça sayısı, KISA: düz telin
  let gp = null, telTampon, seritTampon, doku;
  function glKur() {
    const yap = (tur, kaynak) => { const g = gl.createShader(tur); gl.shaderSource(g, kaynak); gl.compileShader(g); if (!gl.getShaderParameter(g, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(g)); return g; };
    gp = gl.createProgram(); gl.attachShader(gp, yap(gl.VERTEX_SHADER, VS)); gl.attachShader(gp, yap(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(gp);
    ['zincir', 'satir', 'A', 'B', 'G', 'boyut', 'kalin', 'ld', 'yeni', 'eski', 'sinir', 'guc', 'oran'].forEach((u) => { yer[u] = gl.getUniformLocation(gp, u); });
    seritTampon = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, seritTampon);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([SERIT, KISA].flatMap((m) => Array.from({ length: (m + 1) * 2 }, (_, i) => [Math.floor(i / 2) / m, i % 2 ? 1 : -1]).flat())), gl.STATIC_DRAW);
    telTampon = gl.createBuffer(); doku = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, doku);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, d]) => gl.texParameteri(gl.TEXTURE_2D, k, d));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function glVeri() { // telleri tutamlarına göre sırala, koyular altta kalsın
    if (!gp) glKur();
    const v = []; let i = 0;
    tutamlar_().forEach((t) => { const g = sacli.filter((x) => x.t === t).sort((a, b) => a.ton - b.ton); t.ilk = i; t.kac = g.length; i += g.length; g.forEach((x) => v.push(x.o, x.d, x.f, x.ince, x.uzun, TON[x.ton], x.parlak ? 1 : 0, 0)); });
    gl.bindBuffer(gl.ARRAY_BUFFER, telTampon); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  }
  const uclu = (h) => onalti(h).map((x) => x / 255);
  function glCiz() {
    if (gl.isContextLost()) return;
    const hepsi = [...tutamlar_(), ...dusen], n = hepsi.length, veri = new Float32Array(n * DUGUM * 4);
    hepsi.forEach((t, k) => t.n.forEach((p, i) => { const j = (k * DUGUM + i) * 4; veri[j] = p.x; veri[j + 1] = p.y; }));
    gl.viewport(0, 0, tuval.width, tuval.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(gp);
    gl.bindTexture(gl.TEXTURE_2D, doku); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, DUGUM, n, 0, gl.RGBA, gl.FLOAT, veri);
    const r = RENK[durum.renk], s = boyaSiniri(), lb = Math.max(34, Math.min(64, enUzun * .15));
    gl.uniform1i(yer.zincir, 0); gl.uniform2f(yer.boyut, W, H); gl.uniform1f(yer.kalin, (U < 120 ? 1.4 : 2.1)); gl.uniform1f(yer.ld, Math.max(90, enUzun * .36));
    gl.uniform4f(yer.G, bicim.dalga, bicim.bukle, Math.min(20, enUzun * .05, W * .024), Math.min(19, 6 + U * .055));
    gl.uniform3fv(yer.yeni, uclu(r.renk)); gl.uniform3fv(yer.eski, uclu(RENK[boyama ? boyama.eski : durum.renk].renk));
    gl.uniform2f(yer.sinir, s, s + 34); gl.uniform1f(yer.oran, tuval.width / W); gl.uniform1f(yer.guc, durum.renk === 'siyah' ? .45 : .6);
    gl.bindBuffer(gl.ARRAY_BUFFER, seritTampon); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, telTampon); [1, 2].forEach((k) => { gl.enableVertexAttribArray(k); gl.vertexAttribDivisor(k, 1); });
    const kivrik = bicim.bukle > .01 || bicim.dalga > .01;
    hepsi.forEach((t, k) => {
      const sahip = t.asil || t;
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, sahip.ilk * 32); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, sahip.ilk * 32 + 16);
      gl.uniform1i(yer.satir, k); gl.uniform4f(yer.A, t.bas || 0, t.l * (DUGUM - 1), lb * t.dal, t.yon); gl.uniform4f(yer.B, t.x, t.f, t.en, t.asil ? 0 : 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, kivrik ? 0 : (SERIT + 1) * 2, ((kivrik ? SERIT : KISA) + 1) * 2, sahip.kac);
    });
  }
  if (gl) {
    tuval.addEventListener('webglcontextlost', (e) => e.preventDefault());
    tuval.addEventListener('webglcontextrestored', () => { gp = null; kur(); calistir(); });
  }

  // ---------- WebGL yoksa 2D ----------
  function ciz2d() {
    c.clearRect(0, 0, W, H);
    c.lineJoin = 'round'; c.lineCap = 'round';
    tutamlar_().forEach((t) => omurga(t, 0));
    dusen.forEach((t) => omurga(t, t.bas));
    const kalin = (U < 120 ? 1.05 : 1.5) * 1.5;
    const gecis = (sec, stil, en, alfa, yalniz) => {
      c.globalAlpha = alfa; c.strokeStyle = stil; c.lineWidth = en; c.beginPath();
      sacli.forEach((tel, i) => {
        if (i % 2 || !sec(tel)) return;
        sarkan(tel, tel.t, yalniz);
        for (const d of dusen) if (d.asil === tel.t) sarkan(tel, d, yalniz);
      });
      c.stroke();
    };
    TON.forEach((ton, k) => gecis((t) => t.ton === k, boya(ton), kalin * 1.25, 1, 0));
    gecis((t) => t.parlak, karis(RENK[durum.renk].renk, .6), kalin * .85, durum.renk === 'siyah' ? .32 : .42, 1);
    c.globalAlpha = 1;
  }
  function makasCiz(c) {
    const x = makas.x, y = makas.y, a = .12 + Math.abs(Math.sin(zaman * 15)) * .34, b = Math.max(1, Math.min(1.5, U / 130));
    c.save(); c.translate(x, y); c.scale(b, b); c.lineCap = 'round';
    [-1, 1].forEach((s) => {
      c.save(); c.rotate(s * a);
      c.beginPath(); c.moveTo(62, 0); c.lineTo(0, -s * 5); c.lineTo(-8, s * 1); c.lineTo(0, s * 5); c.closePath(); c.fillStyle = s < 0 ? '#e9eff2' : '#c3ced5'; c.fill();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-34, s * 5); c.lineWidth = 7; c.strokeStyle = '#0d232d'; c.stroke();
      c.beginPath(); c.ellipse(-48, s * 9, 15, 10, s * .2, 0, 7); c.lineWidth = 6; c.stroke();
      c.restore();
    });
    c.beginPath(); c.arc(0, 0, 3.4, 0, 7); c.fillStyle = '#0d232d'; c.fill(); c.restore();
  }

  // ---------- kes, uzat ----------
  function kirp(t, yeniBoy) {
    const eski = t.l * (DUGUM - 1), kesim = yeniBoy * (1 + (rnd() - .5) * .03) + t.ek;
    if (eski - kesim < 4) return;
    const al = (s) => { const u = sikistir(s / eski) * (DUGUM - 1), k = Math.min(DUGUM - 2, Math.floor(u)), f = u - k, a = t.n[k], b = t.n[k + 1]; const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f; return { x, y, px: x, py: y }; };
    if (!azHareket.matches) {
      const n = Array.from({ length: DUGUM }, (_, i) => al(kesim + (eski - kesim) * i / (DUGUM - 1)));
      const it = (rnd() - .35) * 2.2; n.forEach((p, i) => { p.px -= it * (1 - i / DUGUM); });
      dusen.push({ ...t, asil: t, n, l: (eski - kesim) / (DUGUM - 1), bas: kesim, ax: (rnd() - .5) * .014 });
    }
    t.n = Array.from({ length: DUGUM }, (_, i) => al(kesim * i / (DUGUM - 1)));
    t.l = kesim / (DUGUM - 1);
  }
  function boyaGec(hedef) { // hedef: px
    ipucu.classList.add('is-bitti');
    if (makas) { tutamlar_().forEach((t) => kirp(t, makas.boy)); makas = null; }
    uzama = null;
    const kisalir = hedef < boySimdi - 4;
    if (azHareket.matches) { boySimdi = hedef; tutamlar_().forEach((t) => { kirp(t, hedef); t.l = (hedef + t.ek) / (DUGUM - 1); }); for (let i = 0; i < 90; i++) adim(1); ciz(); return; }
    if (kisalir) { makas = { x: -70, y: ustY + V + hedef, boy: hedef }; boySimdi = hedef; }
    else { uzama = { a: tutamlar_().map((t) => t.l), b: tutamlar_().map((t) => (hedef + t.ek) / (DUGUM - 1)), p: 0 }; boySimdi = hedef; }
    calistir();
  }

  // ---------- döngü ----------
  let kare = 0, onceki = 0, gorunur = true;
  function dongu(simdi) {
    kare = 0;
    if (!gorunur || document.hidden || azHareket.matches) return;
    kare = requestAnimationFrame(dongu);
    const dt = Math.min(.05, (simdi - onceki) / 1000 || .016);
    const hareketli = makas || boyama || uzama || dusen.length || el.son > zaman - 1.6 || bicim.gec;
    if (!hareketli && dt < .030) return; // durgunken saniyede 30 kare yeter
    onceki = simdi;
    if (makas) { makas.x += dt * Math.max(900, W * 1.05); tutamlar.forEach((t) => { if (t.kes !== makas && t.x < makas.x + 34) { t.kes = makas; kirp(t, makas.boy); } }); if (makas.x > W + 90) makas = null; }
    if (uzama) { uzama.p = Math.min(1, uzama.p + dt / 1.1); const k = yumusat(uzama.p); tutamlar.forEach((t, i) => { t.l = uzama.a[i] + (uzama.b[i] - uzama.a[i]) * k; }); if (uzama.p >= 1) uzama = null; }
    if (boyama) { boyama.p += dt / 1.2; if (boyama.p >= 1) { boyama = null; ustKirli = true; } }
    bicim.gec = false;
    ['dalga', 'bukle'].forEach((b) => { const h = durum.sekil === b ? 1 : 0; if (bicim[b] !== h) { bicim.gec = true; bicim[b] += Math.sign(h - bicim[b]) * Math.min(Math.abs(h - bicim[b]), dt / .7); } });
    adim(Math.max(1, Math.min(3, Math.round(dt * 60)))); ciz();
  }
  function calistir() { if (!kare && !azHareket.matches) { onceki = performance.now(); kare = requestAnimationFrame(dongu); } }
  new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; if (gorunur) calistir(); }).observe(giris);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) calistir(); });
  azHareket.addEventListener('change', () => { kur(); calistir(); });
  let sonOlcu = '';
  new ResizeObserver(() => { const o = `${giris.clientWidth}x${ayar.offsetTop}`; if (o !== sonOlcu) { sonOlcu = o; kur(); calistir(); } }).observe(giris);

  tuval.addEventListener('pointermove', (e) => {
    const r = tuval.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (el.son > zaman - .3) el.vx = sikistir(x - el.x, -40, 40);
    el.x = x; el.y = y; el.son = zaman;
  }, { passive: true });
  tuval.addEventListener('click', (e) => {
    const y = e.clientY - tuval.getBoundingClientRect().top - ustY - V;
    if (y < enUzun * .08 || y > boySimdi - 8) return;
    const boy = y < enUzun * .4 ? 'kut' : y < enUzun * .8 ? 'omuz' : 'uzun';
    durum.boy = boy; $(`input[name="boy"][value="${boy}"]`).checked = true;
    boyaGec(y); yaz(true);
  });

  // ====================================================================
  //  Seçimler, fiyat, kartela, randevu
  // ====================================================================
  const renkSec = (k) => {
    if (k === durum.renk) return;
    boyama = azHareket.matches ? null : { eski: durum.renk, p: 0 };
    durum.renk = k; ustKirli = true;
    if (azHareket.matches) ciz(); else calistir();
    yaz(true);
  };
  $('[data-renkler]').innerHTML = Object.entries(RENK).map(([k, r]) => `<label title="${r.no} ${r.ad}"><input type="radio" name="renk" value="${k}" aria-label="${r.no} ${r.ad}"${k === durum.renk ? ' checked' : ''}><span style="--r:${r.renk}"></span></label>`).join('');
  $('[data-kartela]').innerHTML = Object.entries(RENK).map(([k, r]) => `<li><button class="tutam" type="button" data-renk="${k}" aria-pressed="${k === durum.renk}"><img src="gorsel/k-${k}.webp" alt="" width="420" height="500" loading="lazy"><b>${r.no} ${r.ad}</b><span>${r.not}</span></button></li>`).join('');
  ayar.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name === 'renk') renkSec(value);
    if (name === 'boy') { durum.boy = value; boyaGec(boyPx(value)); yaz(true); }
    if (name === 'sekil') { durum.sekil = value; if (azHareket.matches) { bicim.dalga = +(value === 'dalga'); bicim.bukle = +(value === 'bukle'); ciz(); } else calistir(); yaz(true); }
  });
  $('[data-kartela]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-renk]'); if (!b) return;
    $(`input[name="renk"][value="${b.dataset.renk}"]`).checked = true; renkSec(b.dataset.renk);
  });

  const sureYaz = (dk) => [Math.floor(dk / 60) && `${Math.floor(dk / 60)} sa`, dk % 60 && `${dk % 60} dk`].filter(Boolean).join(' ');
  function yaz(duyur) {
    const b = BOY[durum.boy], s = SEKIL[durum.sekil], r = RENK[durum.renk];
    const toplam = b.fiyat + s.fiyat + r.fiyat, sure = sureYaz(b.dk + s.dk + r.dk);
    const isler = [b.is, r.fiyat && 'boya', s.is].filter(Boolean).join(', ');
    const is = isler.charAt(0).toLocaleUpperCase('tr') + isler.slice(1);
    kok.style.setProperty('--sac', r.renk); kok.style.setProperty('--sac-koyu', r.koyu);
    $('[data-renk-ad]').textContent = `${r.no} ${r.ad}`;
    $('[data-toplam]').textContent = tl(toplam);
    $('[data-is]').innerHTML = `${is}<br>${sure}`;
    $('[data-fis-sac]').textContent = `${b.ad}, ${s.ad}, ${r.ad.toLocaleLowerCase('tr')}`;
    $('[data-fis-is]').textContent = is; $('[data-fis-sure]').textContent = sure; $('[data-fis-toplam]').textContent = tl(toplam);
    $$('[data-renk]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.renk === durum.renk)));
    $('[data-not]').textContent = '';
    if (duyur) $('[data-duyuru]').textContent = `${b.ad}, ${s.ad}, ${r.ad}. Toplam ${tl(toplam)}, ${sure}.`;
  }

  const gunler = [];
  for (let i = 1; gunler.length < 6; i++) { const g = new Date(); g.setDate(g.getDate() + i); if (g.getDay() !== 1) gunler.push(g); } // pazartesi kapalı
  const SAAT = ['10.00', '11.00', '12.00', '13.30', '14.30', '15.30', '16.30', '17.30'];
  const dolu = (g, i) => (g.getDate() * 7 + i * 5 + g.getDay()) % 4 === 0;
  $('[data-gunler]').innerHTML = gunler.map((g, i) => `<label><input type="radio" name="gun" value="${i}"${i ? '' : ' checked'} aria-label="${g.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}"><span>${g.toLocaleDateString('tr-TR', { weekday: 'short' })}<b>${g.getDate()}</b></span></label>`).join('');
  const saatler = $('[data-saatler]');
  function saatYaz() {
    const g = gunler[$('input[name="gun"]:checked').value]; let ilk = true;
    saatler.innerHTML = SAAT.map((s, i) => { const d = dolu(g, i), sec = !d && ilk; if (sec) ilk = false; return `<label><input type="radio" name="saat" value="${s}"${d ? ' disabled' : ''}${sec ? ' checked' : ''} aria-label="${s}${d ? ', dolu' : ''}"><span>${s}</span></label>`; }).join('');
  }
  saatYaz();
  const takvim = $('[data-takvim]');
  takvim.addEventListener('change', (e) => { if (e.target.name === 'gun') saatYaz(); $('[data-not]').textContent = ''; });
  takvim.addEventListener('submit', (e) => {
    e.preventDefault();
    const g = gunler[$('input[name="gun"]:checked').value].toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    $('[data-not]').textContent = `${g}, saat ${$('input[name="saat"]:checked').value} seçildi. Bu bir örnek tasarım olduğu için randevu alınmadı. Gerçek sitede bu bilgiler WhatsApp ya da e-posta ile kuaföre gider.`;
  });
  yaz(false);

  // ---------- raya asılı tutamlar: sayfa kayınca sallanır ----------
  const asili = $$('[data-aski] img');
  if (!azHareket.matches) {
    let aci = 0, hiz = 0, son = scrollY, calisiyor = false;
    const salla = () => {
      const y = scrollY; hiz += sikistir((y - son) * .012, -.5, .5); son = y;
      hiz += -aci * .035; hiz *= .955; aci += hiz;
      asili.forEach((r, i) => r.style.setProperty('--sal', (aci * (i % 2 ? -.8 : 1) * (1 + i * .12)).toFixed(3)));
      if (Math.abs(aci) + Math.abs(hiz) > .02) requestAnimationFrame(salla); else calisiyor = false;
    };
    const aski = $('[data-aski]');
    addEventListener('scroll', () => { const r = aski.getBoundingClientRect(); if (!calisiyor && r.top < innerHeight && r.bottom > 0) { calisiyor = true; son = scrollY - Math.sign(scrollY - son) * 20; requestAnimationFrame(salla); } }, { passive: true });
  }
})();
