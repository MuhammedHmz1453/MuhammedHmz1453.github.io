// Kıvrım: örnek kafe sitesi (Karaca Design). Bağımlılık yok.
(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const kok = document.documentElement;
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const sikistir = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const G = (ad) => `gorsel/${ad}.webp`;

  const URUN = {
    fistik: { ad: 'Fıstıklı kıvrım', fiyat: 165, resim: 'yan-fistik' },
    visne: { ad: 'Vişneli kıvrım', fiyat: 155, resim: 'yan-visne' },
    cikolata: { ad: 'Çikolatalı kıvrım', fiyat: 155, resim: 'yan-cikolata' },
    latte: { ad: 'Kıvrım latte', fiyat: 140, resim: 'latte' },
    sade: { ad: 'Sade kıvrım', fiyat: 120, resim: 'yan-sade' },
    turk: { ad: 'Türk kahvesi', fiyat: 95, resim: 'turk' },
  };
  const LEZZET = {
    fistik: { kelime: 'Fıstıklı', malzeme: 's-antep', renk: '#f6adbf', yazi: "Antep fıstığı kreması, üstünde iri çekilmiş fıstık. Hamuru her sabah 04.30'da açıyoruz." },
    visne: { kelime: 'Vişneli', malzeme: 's-visne', renk: '#cfe070', yazi: 'Ekşi vişneden pişirdiğimiz parlak kaplama, üstünde kuru gül. Tatlısı az, ekşisi yerinde.' },
    cikolata: { kelime: 'Çikolatalı', malzeme: 's-parca', renk: '#ffbe45', yazi: 'Yüzde 70 bitter çikolata, üstünde kavrulmuş fındık. En iyi sütlü kahveyle gider.' },
  };
  const tl = (n) => `${n.toLocaleString('tr-TR')} TL`;

  // iPhone: iki parmakla büyütme kapalı (diğer telefonlarda CSS touch-action yeter)
  ['gesturestart', 'gesturechange'].forEach((o) => document.addEventListener(o, (e) => {
    if (matchMedia('(max-width: 1023px) and (pointer: coarse)').matches) e.preventDefault();
  }, { passive: false }));

  // ---------- lezzet seçimi ----------
  const corek = $('[data-corek]');
  const corekResim = $('[data-corek-resim]');
  const malzemeler = $$('[data-malzeme]');
  const pismis = $('[data-pismis]');
  const girisEkle = $('[data-giris-ekle]');
  let secili = 'fistik';
  let sira = 0;

  const onYukle = () => Object.entries(LEZZET).forEach(([k, l]) => [`on-${k}`, l.malzeme].forEach((r) => { new Image().src = G(r); }));
  if (document.readyState === 'complete') setTimeout(onYukle, 400); else addEventListener('load', () => setTimeout(onYukle, 400));

  async function sec(k) {
    if (k === secili) return;
    const yon = Object.keys(LEZZET).indexOf(k) > Object.keys(LEZZET).indexOf(secili) ? 1 : -1;
    secili = k;
    const bu = ++sira;
    const l = LEZZET[k];
    $$('[data-sec]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sec === k)));
    const uygula = () => {
      kok.dataset.lezzet = k;
      $('meta[name="theme-color"]').content = l.renk;
      $('[data-kelime]').textContent = l.kelime;
      $('[data-aciklama]').textContent = l.yazi;
      $('[data-fiyat]').textContent = tl(URUN[k].fiyat);
      girisEkle.dataset.ekle = k;
      corekResim.src = G(`on-${k}`);
      pismis.src = G(`on-${k}`);
      malzemeler.forEach((m) => { m.src = G(l.malzeme); });
      hamurCiz();
    };
    if (azHareket.matches || !corekResim.animate) { uygula(); return; }
    // eski çörek yuvarlanarak çıkar, yenisi öteki yandan yuvarlanarak girer
    const uzak = innerWidth * .8;
    corekResim.getAnimations().forEach((a) => a.cancel());
    await corekResim.animate([{ transform: 'none' }, { transform: `translateX(${-yon * uzak}px) rotate(${-yon * 300}deg)` }], { duration: 340, easing: 'cubic-bezier(.6, 0, .9, .4)', fill: 'forwards' }).finished.catch(() => {});
    if (bu !== sira) return;
    uygula();
    await corekResim.decode().catch(() => {});
    if (bu !== sira) return;
    corekResim.getAnimations().forEach((a) => a.cancel());
    corekResim.animate([{ transform: `translateX(${yon * uzak}px) rotate(${yon * 420}deg)` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    $('[data-kelime]').animate([{ transform: 'translateY(26%) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    malzemeler.forEach((m, i) => m.animate([{ scale: 0 }, { scale: 1 }], { duration: 520, delay: 160 + i * 70, easing: 'cubic-bezier(.34, 1.56, .64, 1)', fill: 'backwards' }));
  }
  $$('[data-sec]').forEach((b) => b.addEventListener('click', () => sec(b.dataset.sec)));

  // ---------- hamur: şerit, kaydırdıkça gerçekten sarılır ----------
  const yapilis = $('[data-yapilis]');
  const tuval = $('[data-hamur]');
  const c = tuval.getContext('2d');
  const saat = $('[data-saat]');
  const adimlar = $$('[data-adim]');
  const kutu = tuval.parentElement;
  let ilerleme = 0;
  let boy = [0, 0];

  // Tek bir şeridin orta çizgisi. s kadarı sarılmış, kalanı tezgâhta düz durur.
  // Sarmalda yarıçap, sarılan uzunluğun karekökü kadar büyür: gerçek rulodaki gibi.
  function serit(p, W, H, acma) {
    const R = Math.min(H * .42, W * .36);
    const ince = R * .2;                               // açılmış hamurun kalınlığı
    const kalin = ince * (2.6 - 1.6 * acma);           // hamur uzadıkça incelir
    const uzun = Math.PI * R * R / ince;               // tam sarılınca yarıçapı R olacak uzunluk
    const s = uzun * p;
    const r = Math.sqrt(s * ince / Math.PI);
    const yer = H * .5 + r + ince * .5;                // rulo büyürken hep sahnenin ortasında kalır
    const x0 = W * .5 - (1 - p) * W * .34;             // rulo sağa doğru yuvarlanır, ortada durur
    const n = [];
    const tur = (u) => 2 * Math.sqrt(Math.PI * u / ince);
    if (s > 1) {
      const adet = Math.ceil(tur(s) * 14) + 8;
      const son = tur(s);
      for (let i = 0; i <= adet; i++) {
        const a = son * i / adet;
        const ri = ince * a / (2 * Math.PI);
        const fi = Math.PI / 2 + (son - a);
        n.push([x0 + Math.cos(fi) * ri, yer - r + Math.sin(fi) * ri]);
      }
    } else n.push([x0, yer]);
    const kalan = Math.min(uzun - s, W * 1.2) * (.12 + .88 * acma);
    if (kalan > 1) n.push([x0 + kalan, yer]);
    return { n, kalin, r, R, x0, yer, W, H };
  }

  function hamurCiz() {
    if (!yapilis.classList.contains('yapilis--canli')) return;
    const [W, H] = boy;
    if (!W) return;
    const acma = sikistir(ilerleme / .2);                         // 1) şerit uzar
    const kat = sikistir((ilerleme - .2) / .2);                   // 2) tereyağı katları belirir
    const sar = sikistir((ilerleme - .4) / .4);                   // 3) sarılır
    const pis = sikistir((ilerleme - .82) / .12);                 // 4) pişer
    const p = sar < .5 ? 2 * sar * sar : 1 - ((-2 * sar + 2) ** 2) / 2;
    const h = serit(p, W, H, 1 - (1 - acma) ** 2);
    c.clearRect(0, 0, W, H);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.save();
    c.globalAlpha = 1 - pis;
    const derin = getComputedStyle(kok).getPropertyValue('--derin').trim();
    // tezgâh
    c.fillStyle = '#f1dfc0'; c.fillRect(0, h.yer + h.kalin * .5, W, 2);
    const ciz = (en, renk, kay = 0) => {
      c.beginPath();
      h.n.forEach(([x, y], i) => (i ? c.lineTo(x, y + kay) : c.moveTo(x, y + kay)));
      c.lineWidth = en; c.strokeStyle = renk; c.stroke();
    };
    ciz(h.kalin * .98, '#b9752c');
    ciz(h.kalin * .86, '#efc27a');
    c.globalAlpha = (1 - pis) * kat;
    ciz(h.kalin * .62, '#fff0c4'); ciz(h.kalin * .46, '#efc27a'); ciz(h.kalin * .30, '#fff0c4'); ciz(h.kalin * .14, derin);
    c.restore();
    // pişmiş çörek, sarılan hamurun tam üstünde belirir
    const cap = h.R * 2 * 1.18;
    pismis.style.width = `${cap}px`;
    pismis.style.opacity = pis;
    pismis.style.transform = `translate(${W * .5 - cap / 2}px, ${h.yer - h.r - cap / 2}px) rotate(${(1 - pis) * -50}deg) scale(${.9 + .1 * pis})`;
    const dk = [[0, 270], [.2, 315], [.4, 370], [.82, 425], [1, 440]];
    let i = 1; while (i < dk.length - 1 && ilerleme > dk[i][0]) i++;
    const t = Math.round(dk[i - 1][1] + (dk[i][1] - dk[i - 1][1]) * sikistir((ilerleme - dk[i - 1][0]) / (dk[i][0] - dk[i - 1][0])));
    saat.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`;
    const a = ilerleme < .2 ? 0 : ilerleme < .4 ? 1 : ilerleme < .82 ? 2 : 3;
    adimlar.forEach((el, k) => el.classList.toggle('is-aktif', k === a));
  }
  function olcul() {
    const canli = !azHareket.matches && innerHeight >= 480;
    yapilis.classList.toggle('yapilis--canli', canli);
    if (!canli) { pismis.removeAttribute('style'); return; }
    const r = kutu.getBoundingClientRect();
    const d = Math.min(2, devicePixelRatio || 1);
    boy = [r.width, r.height];
    tuval.width = Math.round(r.width * d); tuval.height = Math.round(r.height * d);
    c.setTransform(d, 0, 0, d, 0, 0);
  }

  // ---------- kaydırma ----------
  let bekliyor = false;
  function kaydi() {
    bekliyor = false;
    const y = scrollY;
    if (!azHareket.matches && y < innerHeight * 1.3) {
      // telefonda çörek yerinde döner: aşağı kaysa alttaki yazının üstüne biner
      corek.style.transform = `translate3d(0, ${innerWidth < 900 ? 0 : y * .2}px, 0) rotate(${y * .28}deg)`;
      malzemeler.forEach((m) => { const h = Number(m.dataset.malzeme); m.style.transform = `translate3d(0, ${-y * .16 * h}px, 0) rotate(${y * .12 * h}deg)`; });
    }
    const r = yapilis.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0 && yapilis.classList.contains('yapilis--canli')) {
      ilerleme = sikistir(-r.top / (r.height - innerHeight));
      hamurCiz();
    }
  }
  addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kaydi); } }, { passive: true });
  const yenile = () => { olcul(); kaydi(); hamurCiz(); };
  new ResizeObserver(yenile).observe(kutu);
  azHareket.addEventListener('change', yenile);
  yenile();

  // ---------- tepsi ----------
  const tepsi = $('[data-tepsi]');
  const liste = $('[data-tepsi-liste]');
  const duyuru = $('[data-duyuru]');
  const ac = $('[data-tepsi-ac]');
  const adet = new Map();
  function tepsiCiz() {
    const toplamAdet = [...adet.values()].reduce((a, b) => a + b, 0);
    $('[data-tepsi-sayi]').textContent = toplamAdet;
    ac.setAttribute('aria-label', `Tepsim, ${toplamAdet} ürün`);
    $('[data-tepsi-bos]').hidden = toplamAdet > 0;
    $('[data-tepsi-alt]').hidden = toplamAdet === 0;
    $('[data-tepsi-toplam]').textContent = tl([...adet].reduce((a, [k, n]) => a + URUN[k].fiyat * n, 0));
    liste.replaceChildren(...[...adet].map(([k, n]) => {
      const u = URUN[k];
      const li = document.createElement('li');
      li.innerHTML = `<img src="${G(u.resim)}" alt="" width="68" height="68"><div><h3>${u.ad}</h3><span>${tl(u.fiyat * n)}</span></div>
        <div class="adet"><button type="button" data-azalt="${k}" aria-label="${u.ad}, bir azalt">−</button><span>${n}</span><button type="button" data-artir="${k}" aria-label="${u.ad}, bir artır">+</button></div>`;
      return li;
    }));
  }
  function degis(k, fark) {
    const n = (adet.get(k) || 0) + fark;
    if (n > 0) adet.set(k, n); else adet.delete(k);
    $('[data-siparis-not]').textContent = '';
    tepsiCiz();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ekle]');
    if (!b) return;
    degis(b.dataset.ekle, 1);
    duyuru.textContent = `${URUN[b.dataset.ekle].ad} tepsiye eklendi. Tepside ${[...adet.values()].reduce((x, y) => x + y, 0)} ürün var.`;
    ac.classList.remove('is-ziplat'); void ac.offsetWidth; ac.classList.add('is-ziplat');
  });
  liste.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.dataset.artir || b.dataset.azalt;
    const tur = b.dataset.artir ? 'artir' : 'azalt';
    degis(k, tur === 'artir' ? 1 : -1);
    ($(`[data-${tur}="${k}"]`, liste) || $('button', liste) || $('[data-tepsi-kapat]')).focus();
  });
  ac.addEventListener('click', () => tepsi.showModal());
  $('[data-tepsi-kapat]').addEventListener('click', () => tepsi.close());
  tepsi.addEventListener('click', (e) => { if (e.target === tepsi && e.clientX < tepsi.getBoundingClientRect().left) tepsi.close(); });
  $('[data-siparis]').addEventListener('click', () => {
    $('[data-siparis-not]').textContent = "Bu bir örnek tasarım, sipariş gönderilmedi. Gerçek sitede bu tepsi hazır mesaj olarak işletmenin WhatsApp'ına düşer.";
  });
  tepsiCiz();

  // ---------- bugünün satırı ----------
  const bugun = $(`[data-gun="${new Date().getDay()}"]`);
  if (bugun) { bugun.classList.add('is-bugun'); $('dt', bugun).append(' (bugün)'); }
})();
