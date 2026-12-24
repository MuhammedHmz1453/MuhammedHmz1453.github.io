// =========================================================
// Portfolyo — genel davranışlar
// Menü, tema, e-posta kopyalama, iletişim formu, yıl
// =========================================================

// ---------- Dil ----------
// Sayfanın dili <html lang> özelliğinden okunur; JS'in gösterdiği yazılar buradan gelir.
const DIL = document.documentElement.lang === 'en' ? 'en' : 'tr';
const YAZI = {
  tr: {
    kapat: 'Kapat',
    menu: 'Menü',
    kopyalandi: (e) => `Kopyalandı: ${e}`,
    kopyalanamadi: 'Kopyalanamadı. Adresi seçip elle kopyalayabilirsiniz.',
    epostaKopyalandi: (e) => `E-posta adresimiz kopyalandı: ${e}`,
    epostaKopyalanamadi: (e) => `Kopyalanamadı. Adresimiz: ${e}`,
    telKopyalandi: (n) => `Telefon numaramız kopyalandı: ${n}`,
    telKopyalanamadi: (n) => `Kopyalanamadı. Numaramız: ${n}`,
    adHata: 'Adınızı yazın, size nasıl hitap edeceğimizi bilelim.',
    epostaBos: 'E-posta adresinizi yazın, size dönebilelim.',
    epostaHatali: 'E-posta adresinizi kontrol edin: ornek@alanadi.com gibi olmalı.',
    mesajHata: 'İhtiyaçlarınızı birkaç cümleyle yazın: nasıl bir site istiyorsunuz, işiniz ne?',
    onayHata: 'Talebinizi gönderebilmek için onay kutusunu işaretlemelisiniz. İstemezseniz bize doğrudan e-posta da yazabilirsiniz.',
    dogrudanYaz: ' adresine doğrudan yazabilirsiniz.',
    gonderiliyor: 'Gönderiliyor…',
    gonderiliyorUzun: 'Gönderiliyor… Lütfen sayfayı kapatmayın.',
    yavas: 'Sunucu biraz yavaş yanıt veriyor, mesajınız hâlâ gönderiliyor. Lütfen bekleyin…',
    waIle: 'WhatsApp’tan gönder',
    tesekkurler: (ad, e) => `Teşekkürler ${ad}, teklif talebiniz bize ulaştı. Teklifimizi en kısa sürede ${e} adresine gönderiyoruz.`,
    etkinDegil: 'Mesaj formu henüz etkinleştirilmedi, mesajınız iletilemedi. Şimdilik',
    gonderilemedi: 'Mesajınız şu an gönderilemedi. Birazdan tekrar deneyin, WhatsApp’tan gönderin ya da',
    yeniSurum: 'Sitenin yeni sürümü hazır. Mesajınızı gönderdikten sonra sayfayı yenileyebilirsiniz.',
  },
  en: {
    kapat: 'Close',
    menu: 'Menu',
    kopyalandi: (e) => `Copied: ${e}`,
    kopyalanamadi: "Couldn't copy. You can select the address and copy it manually.",
    epostaKopyalandi: (e) => `Our email address was copied: ${e}`,
    epostaKopyalanamadi: (e) => `Couldn't copy. Our address: ${e}`,
    telKopyalandi: (n) => `Our phone number was copied: ${n}`,
    telKopyalanamadi: (n) => `Couldn't copy. Our number: ${n}`,
    adHata: 'Please write your name so we know how to address you.',
    epostaBos: 'Please write your email address so we can get back to you.',
    epostaHatali: 'Please check your email address: it should look like name@example.com.',
    mesajHata: 'Describe your needs in a few sentences: what kind of website do you want, and what is your business?',
    onayHata: 'Please tick the consent box to send your request. If you prefer not to, you can also email us directly.',
    dogrudanYaz: ' directly.',
    gonderiliyor: 'Sending…',
    gonderiliyorUzun: 'Sending… Please keep this page open.',
    yavas: 'The server is responding slowly, your message is still being sent. Please wait…',
    waIle: 'Send via WhatsApp',
    tesekkurler: (ad, e) => `Thank you ${ad}, your quote request has reached us. We'll send our quote to ${e} as soon as possible.`,
    etkinDegil: "The contact form hasn't been activated yet, so your message couldn't be delivered. For now, you can write to",
    gonderilemedi: "Your message couldn't be sent right now. Try again shortly, send it via WhatsApp, or write to",
    yeniSurum: 'A new version of the site is ready. You can refresh the page after sending your message.',
  },
}[DIL];

document.addEventListener('DOMContentLoaded', () => {
  setupMenu();
  setupSabitEkran();
  setupCopyEmail();
  setupContactForm();
  setupDeste();
  setupReveal();
  setupScrollSpy();
  setupHeaderShadow();
  setupHeroGlow();
  setupToTop();
  setupBasaDon();
  setupAutoUpdate();
  setupLangSwitch();
  setupSelects();
  setupPlanCta();
  setupTest();
  setupHesap();
  setupHiz();
  setupTelefon();
  setupKontrol(); setupEkranDisiDurdur(); setupHeroVitrin();
  setupAltCubuk();

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
});

// ---------- Telefonda açılan menü ----------
// ☰ düğmesi bağlantı panelini açar/kapatır; bağlantıya basınca, Esc'ye basınca
// ya da menü dışına dokununca kapanır.
function setupMenu() {
  const header = document.querySelector('[data-menu]');
  const btn = document.querySelector('[data-menu-btn]');
  if (!header || !btn) return;
  // Menü açıkken arkadaki sayfa devre dışı kalır: klavye odağı menünün altına kaçmaz
  let arka = [];
  const set = (open) => {
    if (open === header.classList.contains('is-open')) return;
    header.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open) arka = [...document.body.children].filter((el) => el !== header && !el.inert && !['SCRIPT', 'STYLE', 'TEMPLATE'].includes(el.tagName));
    arka.forEach((el) => { el.inert = open; });
  };
  btn.addEventListener('click', () => {
    const open = !header.classList.contains('is-open');
    set(open);
    if (open) header.querySelector('.mnav__link')?.focus({ preventScroll: true });
  });
  header.querySelectorAll('.mnav__link').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { set(false); btn.focus(); }
  });
  document.addEventListener('click', (e) => { if (!header.contains(e.target)) set(false); });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', () => set(false));
}

// ---------- E-postayı kopyala ----------
// E-posta adresine tıklayınca adres panoya kopyalanır. Ctrl/Cmd ile ya da orta tuşla
// tıklanırsa her zamanki gibi e-posta uygulaması açılır.
function setupCopyEmail() {
  const link = document.querySelector('[data-email]');
  const status = document.querySelector('.copy-status');

  // Adresi panoya kopyalar; eski tarayıcılar için yedek yöntem de var
  const copy = async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      return true;
    } catch (e) {
      const temp = document.createElement('textarea');
      temp.value = email;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) {}
      temp.remove();
      return ok;
    }
  };
  const plainClick = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

  // İletişim bölümündeki büyük e-posta adresi: kopyalar, altında "Kopyalandı" yazar
  if (link) {
    const email = link.dataset.email;
    let timer;
    link.addEventListener('click', async (e) => {
      if (!plainClick(e)) return;
      e.preventDefault();
      const ok = await copy(email);
      link.classList.toggle('is-copied', ok);
      if (status) {
        status.classList.toggle('is-ok', ok);
        status.textContent = ok ? YAZI.kopyalandi(email) : YAZI.kopyalanamadi;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        link.classList.remove('is-copied');
        if (status) { status.textContent = ''; status.classList.remove('is-ok'); }
      }, 2500);
    });
  }

  // Diğer e-posta bağlantıları (alt bilgi, yasal sayfalar): kopyalar ve kısa bildirim gösterir
  document.querySelectorAll('[data-copy-email]').forEach((a) => {
    const email = a.dataset.copyEmail || a.getAttribute('href').replace(/^mailto:/, '');
    a.addEventListener('click', async (e) => {
      if (!plainClick(e)) return;
      e.preventDefault();
      const ok = await copy(email);
      showToast(ok ? YAZI.epostaKopyalandi(email) : YAZI.epostaKopyalanamadi(email), ok);
    });
  });

  // Telefon numarası (alt bilgi): aramak yerine numarayı kopyalar
  document.querySelectorAll('[data-copy-tel]').forEach((a) => {
    const tel = a.dataset.copyTel;
    a.addEventListener('click', async (e) => {
      if (!plainClick(e)) return;
      e.preventDefault();
      const ok = await copy(tel);
      showToast(ok ? YAZI.telKopyalandi(tel) : YAZI.telKopyalanamadi(tel), ok);
    });
  });
}

// ---------- Kısa bildirim (toast) ----------
let toastTimer;
function showToast(text, ok = true) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.innerHTML = ok
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5M12 16.5v.01"/><circle cx="12" cy="12" r="9"/></svg>';
  const span = document.createElement('span');
  span.textContent = text;
  toast.append(span);
  toast.classList.toggle('is-error', !ok);
  // bir sonraki karede göster ki geçiş animasyonu çalışsın
  requestAnimationFrame(() => toast.classList.add('is-on'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2800);
}

// ---------- İletişim formu ----------
// Mesaj Web3Forms (anahtar yoksa FormSubmit) ile doğrudan e-posta adresine gönderilir; sayfa yenilenmez.
function setupContactForm() {
  const form = document.querySelector('[data-contact-form]');
  const link = document.querySelector('[data-email]');
  if (!form || !link) return;

  const to = link.dataset.email;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const rules = {
    ad: (v) => v ? '' : YAZI.adHata,
    eposta: (v) => {
      if (!v) return YAZI.epostaBos;
      if (!emailPattern.test(v)) return YAZI.epostaHatali;
      return '';
    },
    mesaj: (v) => v ? '' : YAZI.mesajHata,
    // KVKK onay kutusu: işaretli değilse mesaj gönderilmez
    onay: (v) => v ? '' : YAZI.onayHata,
  };

  const errorIds = { ad: 'f-ad-hata', eposta: 'f-eposta-hata', mesaj: 'f-mesaj-hata', onay: 'f-onay-hata' };

  const check = (field) => {
    const value = field.type === 'checkbox' ? field.checked : field.value.trim();
    const msg = rules[field.name](value);
    const errorEl = document.getElementById(errorIds[field.name]);
    errorEl.textContent = msg;
    if (msg) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', errorEl.id);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
    return !msg;
  };

  // Hata gösterildikten sonra, kullanıcı düzelttikçe hatayı kaldır
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target);
  });
  form.addEventListener('change', (e) => {
    if (e.target.type === 'checkbox' && e.target.getAttribute('aria-invalid') === 'true') check(e.target);
  });

  const btn = form.querySelector('[data-submit]');
  const status = form.querySelector('.form__status');
  const btnLabel = btn.querySelector('span') || btn;
  const btnText = btnLabel.textContent;
  let sending = false;

  // Yarım kalan yazı: sayfa yenilenirse silinmesin. Yalnızca bu sekmede durur, gönderilince ya da
  // sekme kapanınca silinir; ad ve e-posta saklanmaz.
  const TASLAK = 'teklif-taslak';
  const taslakAlanlari = [form.mesaj, form.hizmet, form.paket].filter(Boolean);
  const taslakSil = () => { try { sessionStorage.removeItem(TASLAK); } catch (e) { /* gizli sekme */ } };
  const taslakYaz = () => {
    if (!taslakAlanlari.some((a) => a.value.trim())) { taslakSil(); return; }
    try { sessionStorage.setItem(TASLAK, JSON.stringify(Object.fromEntries(taslakAlanlari.map((a) => [a.name, a.value])))); } catch (e) { /* gizli sekme */ }
  };
  try {
    const t = JSON.parse(sessionStorage.getItem(TASLAK) || '{}');
    taslakAlanlari.forEach((a) => {
      const v = t[a.name];
      if (typeof v !== 'string' || !v || a.value) return;
      if (a.options && ![...a.options].some((o) => o.value === v)) return; // öteki dildeki seçenek
      a.value = v;
    });
  } catch (e) { /* gizli sekme ya da bozuk kayıt */ }
  form.addEventListener('input', taslakYaz);
  form.addEventListener('change', taslakYaz);

  const waLink = document.querySelector('.kanal--wa');
  const acilis = Date.now();

  const gorunurYap = () => {
    const r = status.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      status.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  };

  // Sonuç yazısı; hata olursa e-posta ve (varsa) WhatsApp ile gönderme yolu da eklenir
  const showStatus = (type, text, yedek) => {
    status.className = `form__status is-${type}`;
    status.textContent = text;
    if (yedek) {
      const a = document.createElement('a');
      a.href = `mailto:${to}?subject=${encodeURIComponent(yedek.konu)}&body=${encodeURIComponent(yedek.metin)}`;
      a.textContent = to;
      status.append(' ', a, YAZI.dogrudanYaz);
      if (waLink) {
        const w = document.createElement('a');
        w.href = `${waLink.href.split('?')[0]}?text=${encodeURIComponent(yedek.metin)}`;
        w.target = '_blank';
        w.rel = 'noopener';
        w.className = 'form__wa';
        w.textContent = YAZI.waIle;
        status.append(w);
      }
    }
    gorunurYap();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    const fields = [form.ad, form.eposta, form.mesaj, form.onay].filter(Boolean);
    const results = fields.map(check);
    const firstBad = fields[results.indexOf(false)];
    if (firstBad) {
      // Alanın başlığı ve hata yazısı da görünsün: üst menünün altında kalmasın
      firstBad.focus({ preventScroll: true });
      (firstBad.closest('.field') || firstBad).scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }
    // Tuzak alan doluysa ve form birkaç saniyede gönderildiyse bu bir bottur.
    // (Tarayıcının otomatik doldurması tuzağı doldursa bile gerçek kişi engellenmez.)
    if (form._honey && form._honey.value && Date.now() - acilis < 3000) return;

    const name = form.ad.value.trim();
    const email = form.eposta.value.trim();
    const message = form.mesaj.value.trim();

    const hizmet = (form.hizmet && form.hizmet.value) || 'Seçilmedi';
    const paket = (form.paket && form.paket.value) || 'Seçilmedi';
    const konu = `Yeni teklif talebi${DIL === 'en' ? ' (EN)' : ''}: ${name}`;
    const yedek = {
      konu,
      metin: `${konu}\n\nAd: ${name}\nE-posta: ${email}\nHizmet: ${hizmet}\nPaket: ${paket}\n\n${message}`,
    };

    sending = true;
    btn.disabled = true;
    btn.classList.add('is-gonderiliyor');
    btnLabel.textContent = YAZI.gonderiliyor;
    status.className = 'form__status is-bilgi';
    status.textContent = YAZI.gonderiliyorUzun;
    gorunurYap();
    const controller = new AbortController();
    // Ücretsiz form servisi bazen yavaş yanıt veriyor: kullanıcıya haber ver, daha uzun bekle
    const yavasTimer = setTimeout(() => { status.textContent = YAZI.yavas; }, 7000);
    const timer = setTimeout(() => controller.abort(), 60000);

    try {
      // URL kodlu gövde "basit istek" sayılır: tarayıcı önce ayrı bir CORS ön isteği göndermez
      const alanlar = {
        Hizmet: hizmet,
        Paket: paket,
        'İhtiyaçlar': message,
        Dil: DIL === 'en' ? 'İngilizce (English)' : 'Türkçe',
        'KVKK onayı': `Aydınlatma metni okundu, yurt dışına aktarıma açık rıza verildi (${new Date().toLocaleString('tr-TR')})`,
      };
      const w3 = form.dataset.w3;
      const res = await fetch(w3 ? 'https://api.web3forms.com/submit' : `https://formsubmit.co/ajax/${to}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(w3 ? {
          access_key: w3,
          subject: konu,
          from_name: 'Karaca Design',
          name,
          email,
          ...alanlar,
        } : {
          Ad: name,
          email,
          ...alanlar,
          _replyto: email,
          _subject: konu,
          _template: 'table',
          _captcha: 'false',
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && String(data.success) === 'true') {
        form.reset();
        if (form.onay) form.onay.removeAttribute('aria-invalid');
        form.querySelectorAll('select').forEach((s) => s.dispatchEvent(new Event('change', { bubbles: true })));
        taslakSil();
        showStatus('ok', YAZI.tesekkurler(name, email));
      } else if (/activ/i.test(data.message || '')) {
        // FormSubmit'te ilk mesajdan sonra site sahibinin onaylaması gerekir
        showStatus('error', YAZI.etkinDegil, yedek);
      } else {
        throw new Error(data.message || `HTTP ${res.status}`);
      }
    } catch (err) {
      showStatus('error', YAZI.gonderilemedi, yedek);
    } finally {
      clearTimeout(timer);
      clearTimeout(yavasTimer);
      sending = false;
      btn.disabled = false;
      btn.classList.remove('is-gonderiliyor');
      btnLabel.textContent = btnText;
    }
  });
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Kaydırınca beliren bölümler ----------
function setupReveal() {
  const items = document.querySelectorAll('[data-reveal], [data-reveal-project]');
  if (!items.length || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('reveal-on');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 6% 0px' });

  items.forEach((el) => observer.observe(el));
}

// ---------- Menü: açık bölüm ----------
// Sayfa kaydırıldıkça ekranın üstten %40'ını geçen son bölümün bağlantısı vurgulanır.
function setupScrollSpy() {
  const links = [...document.querySelectorAll('.mnav__link')];
  if (!links.length) return;
  const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  const ctas = document.querySelectorAll('.topbar__cta');
  let active = -2;

  const setActive = (i) => {
    if (i === active) return;
    active = i;
    links.forEach((a, k) => {
      a.classList.toggle('is-active', k === i);
      if (k === i) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    const last = i === links.length - 1;
    ctas.forEach((c) => c.classList.toggle('is-active', last));
  };

  const above = new Set();
  let locked = false;
  let unlockTimer = 0;

  const pick = () => {
    if (locked) return;
    let index = -1;
    targets.forEach((el, i) => { if (el && above.has(el)) index = i; });
    const docH = document.documentElement.scrollHeight;
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= docH - 2) index = targets.length - 1;
    setActive(index);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) above.add(e.target);
      else above.delete(e.target);
    });
    pick();
  }, { rootMargin: '100000px 0px -60% 0px' });
  targets.forEach((el) => el && io.observe(el));

  let pending = false;
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; pick(); });
  }, { passive: true });

  // Tıklayınca hemen o bağlantı yanar; kaydırma bitene kadar aradaki bölümler onu çekmez
  const unlock = () => { clearTimeout(unlockTimer); locked = false; pick(); };
  const onClick = (i) => () => {
    setActive(i);
    locked = true;
    clearTimeout(unlockTimer);
    unlockTimer = setTimeout(unlock, 1600);
  };
  links.forEach((a, i) => a.addEventListener('click', onClick(i)));
  ctas.forEach((c) => c.addEventListener('click', onClick(links.length - 1)));
  window.addEventListener('scrollend', () => { if (locked) unlock(); });

  pick();
}

// ---------- Kaydırınca üst menüye gölge ----------
function setupHeaderShadow() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// ---------- İmleci izleyen ışık ----------
function setupHeroGlow() {
  if (prefersReducedMotion() || !window.matchMedia('(hover: hover)').matches) return;

  // 404 sayfası: ışık pencerenin içinde
  const box = document.querySelector('.hero__window');
  if (!box) return;
  let frame = 0;
  let x = 0;
  let y = 0;
  box.addEventListener('pointermove', (e) => {
    const rect = box.getBoundingClientRect();
    x = e.clientX - rect.left;
    y = e.clientY - rect.top;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      box.style.setProperty('--mx', `${x}px`);
      box.style.setProperty('--my', `${y}px`);
      frame = 0;
    });
  });
  box.addEventListener('pointerenter', () => box.classList.add('is-pointer'));
  box.addEventListener('pointerleave', () => box.classList.remove('is-pointer'));
}

// ---------- Kart kaydırıcıları (Projeler ve Örnek tasarımlar) ----------
// Ortadaki proje önde, öncekiyle sonraki yanlarda bulanık görünür. Kendiliğinden geçmez;
// oklar, noktalar, klavye ok tuşları, yan karta tıklama ve sürükleme (fare, parmak) ile geçilir.
function setupDeste() {
  document.querySelectorAll('[data-deste]').forEach(kurDeste);
}

function kurDeste(kutu) {
  const liste = kutu.querySelector('.projects');
  const kartlar = [...liste.children].filter((el) => el.classList.contains('project'));
  const asil = kartlar.length;
  const kontrol = kutu.querySelector('.deste__kontrol');
  if (asil < 2 || !kontrol) return;
  // Yalnızca iki kart varsa birer kopyaları eklenir: iki yan da dolu görünür, geçiş hep aynı yöne akar
  if (asil === 2) {
    kartlar.slice().forEach((k) => { const kopya = k.cloneNode(true); liste.append(kopya); kartlar.push(kopya); });
  }
  const n = kartlar.length;
  const noktalar = [...kutu.querySelectorAll('[data-deste-nokta]')];
  const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  let aktif = 0;
  let surukleniyor = false;
  const konumlar = new Array(n).fill(0);

  liste.classList.add('is-deste');
  liste.setAttribute('aria-live', 'polite');
  kontrol.hidden = false;

  // Kartın ortaya göre yeri: 0 ortada, -1 solda, 1 sağda (dairesel)
  const yerBul = (i) => {
    let o = (i - aktif + n) % n;
    if (o > (n - 1) / 2) o -= n;
    return o;
  };
  const yerlestir = (k, konum) => {
    const m = Math.min(Math.abs(konum), 2);
    k.style.setProperty('--k', konum.toFixed(3));
    k.style.setProperty('--m', m.toFixed(3));
    k.style.zIndex = String(10 - Math.round(m * 3));
  };

  const ciz = (atla) => {
    kartlar.forEach((k, i) => {
      const yer = yerBul(i);
      const eski = konumlar[i];
      konumlar[i] = yer;
      // Bir uçtan öbür uca geçen kart ortadan geçmesin: görünmeden dış kenara alınır, oradan kayarak gelir
      if (atla && Math.abs(yer - eski) > 1.5 && !azHareket.matches) {
        k.classList.add('is-atla');
        yerlestir(k, yer + Math.sign(yer || 1));
        void k.offsetWidth;
        k.classList.remove('is-atla');
      }
      yerlestir(k, yer);
      const onde = yer === 0;
      k.classList.toggle('is-onde', onde);
      k.inert = !onde;
      if (onde) k.removeAttribute('aria-hidden');
      else k.setAttribute('aria-hidden', 'true');
    });
    noktalar.forEach((d, i) => d.setAttribute('aria-current', i === aktif % asil ? 'true' : 'false'));
  };

  const git = (hedef) => {
    const yeni = ((hedef % n) + n) % n;
    if (yeni === aktif) { ciz(false); return; }
    aktif = yeni;
    ciz(true);
  };

  kutu.querySelector('[data-deste-onceki]')?.addEventListener('click', () => git(aktif - 1));
  kutu.querySelector('[data-deste-sonraki]')?.addEventListener('click', () => git(aktif + 1));
  noktalar.forEach((d, i) => d.addEventListener('click', () => git(aktif + i - (aktif % asil))));

  // Girişteki vitrin görsellerine basınca o proje ortaya gelir
  if (!kutu.classList.contains('deste--ornek')) document.querySelectorAll('[data-proje-git], [data-hv-link]').forEach((a) => {
    a.addEventListener('click', () => {
      if (a.dataset.projeGit === undefined) return; // canlı siteyi yeni sekmede açıyor
      const i = Number(a.dataset.projeGit);
      if (i >= 0 && i < n) git(i);
    });
  });

  kutu.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); git(aktif + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); git(aktif - 1); }
  });

  // Sürükleme (fare, parmak, kalem): kartlar imleci izler; bırakınca en yakın projeye oturur.
  // Sürüklemeden tıklanan yan karta basınca o proje ortaya gelir.
  kutu.addEventListener('dragstart', (e) => e.preventDefault());
  let basX = 0;
  let basY = 0;
  let basZaman = 0;
  let izleniyor = false;
  let tikEngelle = false;
  const adim = () => (kartlar[aktif].offsetWidth || 1) * parseFloat(getComputedStyle(liste).getPropertyValue('--adim-oran') || '0.8');
  kutu.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('.deste__kontrol')) return;
    basX = e.clientX; basY = e.clientY; basZaman = performance.now();
    izleniyor = true; surukleniyor = false; tikEngelle = false;
  });
  kutu.addEventListener('pointermove', (e) => {
    if (!izleniyor) return;
    const dx = e.clientX - basX;
    const dy = e.clientY - basY;
    if (!surukleniyor) {
      if (e.pointerType !== 'mouse' && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { izleniyor = false; return; }
      if (Math.abs(dx) < 8) return;
      surukleniyor = true;
      liste.classList.add('is-surukle');
      try { kutu.setPointerCapture(e.pointerId); } catch (_) {}
    }
    let f = dx / adim();
    f = Math.max(-1.15, Math.min(1.15, f));
    kartlar.forEach((k, i) => yerlestir(k, konumlar[i] + f));
  });
  const birak = (e) => {
    if (!izleniyor) return;
    izleniyor = false;
    if (!surukleniyor) {
      // sürüklemeden tıklama: yandaki karta basıldıysa ona geç
      if (e.type !== 'pointerup') return;
      const r = kartlar[aktif].getBoundingClientRect();
      if (e.clientX < r.left) git(aktif - 1);
      else if (e.clientX > r.right) git(aktif + 1);
      return;
    }
    surukleniyor = false;
    tikEngelle = true;
    liste.classList.remove('is-surukle');
    const dx = e.clientX - basX;
    const hiz = dx / Math.max(1, performance.now() - basZaman); // px/ms
    const esik = adim() * 0.18;
    if (dx < -esik || hiz < -0.5) git(aktif + 1);
    else if (dx > esik || hiz > 0.5) git(aktif - 1);
    else ciz(false);
  };
  kutu.addEventListener('pointerup', birak);
  kutu.addEventListener('pointercancel', birak);
  // sürükleyip bırakınca altta kalan bağlantı açılmasın
  kutu.addEventListener('click', (e) => {
    if (tikEngelle) { e.preventDefault(); e.stopPropagation(); tikEngelle = false; }
  }, true);

  ciz(false);
}

// ---------- Telefonda sabit ekran ----------
// Büyütmeyi asıl CSS (touch-action) kapatır. iPhone'da iki parmak hareketi ayrıca "gesture" olayıyla
// geldiği için burada da durdurulur. Bilgisayarda büyütme açık kalır.
function setupSabitEkran() {
  const telefon = window.matchMedia('(max-width: 1023px) and (pointer: coarse)');
  ['gesturestart', 'gesturechange'].forEach((ad) => {
    document.addEventListener(ad, (e) => { if (telefon.matches) e.preventDefault(); }, { passive: false });
  });
}

// ---------- Başa dön düğmesi ----------
// Giriş bölümü ekrandan tamamen çıkınca sağ alt köşede belirir, geri dönünce kaybolur.
function setupToTop() {
  const btn = document.querySelector('.to-top');
  const hero = document.querySelector('.hero--full');
  if (!btn) return;
  // Tıklayınca: ok yukarı fırlar, etrafa halka yayılır (her tıkta baştan oynar).
  // Sayfa çok hızlı yukarı çıksa da düğme animasyon bitene kadar görünür kalır.
  let gorunsun = true;
  // Telefonda teklif formu ekrandayken gizlenir: yazıların ve alanların üstünü kapatmasın
  let formda = false;
  const dar = window.matchMedia('(max-width: 1023px)');
  const uygula = () => btn.classList.toggle('is-visible', (gorunsun && !(formda && dar.matches)) || btn.classList.contains('is-firlat'));
  let zaman = 0;
  const bitir = () => {
    clearTimeout(zaman);
    btn.classList.remove('is-firlat');
    uygula();
  };
  btn.addEventListener('click', () => {
    btn.classList.remove('is-firlat');
    void btn.offsetWidth;
    btn.classList.add('is-firlat');
    clearTimeout(zaman);
    zaman = setTimeout(bitir, 450); // animasyon kapalıysa (hareketi azalt) da düğme kaybolsun
    try { navigator.vibrate && navigator.vibrate(8); } catch (_) {}
  });
  btn.addEventListener('animationend', (e) => {
    if (e.target === btn && e.animationName === 'ok-halka') bitir();
  });
  if (!hero || !('IntersectionObserver' in window)) {
    uygula();
    return;
  }
  new IntersectionObserver(([entry]) => {
    gorunsun = !entry.isIntersecting;
    uygula();
  }).observe(hero);
  const form = document.querySelector('[data-contact-form]');
  if (form) {
    new IntersectionObserver(([entry]) => {
      formda = entry.isIntersecting;
      uygula();
    }, { rootMargin: '0px 0px -72px 0px' }).observe(form);
    dar.addEventListener?.('change', uygula);
  }
}

// ---------- Site adına (logo ve yazı) basınca en üste, giriş bölümüne kayar ----------
// Açık telefon menüsü kapanır, adresteki #bölüm silinir. JavaScript yoksa bağlantı ana sayfayı açar.
function setupBasaDon() {
  document.querySelectorAll('[data-basa]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const header = document.querySelector('[data-menu]');
      if (header && header.classList.contains('is-open')) document.querySelector('[data-menu-btn]')?.click();
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  });
}

// ---------- Fiyat paketlerindeki "Teklif al" ----------
// İletişim formuna kaydırır ve mesaj alanı boşsa paket adını içeren bir mesaj yazar.
// ---------- Teklif formundaki seçim kutuları ----------
// Tarayıcının sade açılır listesi yerine sitenin tasarımında, animasyonlu bir liste.
// Asıl <select> gizli olarak formda kalır (değer oradan gönderilir); klavyeyle
// (ok tuşları, Enter, Esc, Home/End, harfle arama) ve ekran okuyucuyla kullanılabilir.
const SELECT_IKONLARI = {
  kurumsal: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/>',
  eticaret: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  isletme: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/>',
  yenileme: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  paket: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12M3.29 7 12 12l8.71-5"/>',
  bos: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
};
const svgIkon = (ad) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SELECT_IKONLARI[ad] || SELECT_IKONLARI.paket}</svg>`;

function setupSelects() {
  document.querySelectorAll('.field select').forEach((select, n) => {
    const label = document.querySelector(`label[for="${select.id}"]`);
    const wrap = document.createElement('div');
    wrap.className = 'dd';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dd__btn';
    btn.id = `${select.id}-dd`;
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    const list = document.createElement('ul');
    list.className = 'dd__list';
    list.id = `${select.id}-liste`;
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    btn.setAttribute('aria-controls', list.id);
    if (label) {
      label.id = label.id || `${select.id}-etiket`;
      btn.setAttribute('aria-labelledby', `${label.id} ${btn.id}`);
      list.setAttribute('aria-labelledby', label.id);
      label.htmlFor = btn.id; // etikete tıklayınca liste düğmesi odaklansın
    }

    const opts = [...select.options].map((o, i) => {
      const li = document.createElement('li');
      li.id = `${select.id}-sec-${i}`;
      li.className = 'dd__opt' + (o.value === '' ? ' dd__opt--bos' : '');
      if (o.value === '') li.hidden = true; // "Seç" yalnızca kutuda yazar, listede seçenek olarak çıkmaz
      li.setAttribute('role', 'option');
      li.dataset.value = o.value;
      const isPaket = select.name === 'paket';
      const ikon = o.value === '' ? 'bos' : (o.dataset.ikon || 'paket');
      const ad = isPaket && o.value ? o.value : o.text;
      li.innerHTML = `<span class="dd__icon">${svgIkon(ikon)}</span><span class="dd__text">${ad}</span>`
        + (o.dataset.fiyat ? `<span class="dd__price">${o.dataset.fiyat}</span>` : '')
        + '<svg class="dd__check" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
      list.append(li);
      return li;
    });

    select.classList.add('dd__native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.before(wrap);
    wrap.append(btn, list, select);

    let active = -1;
    const render = () => {
      const i = select.selectedIndex < 0 ? 0 : select.selectedIndex;
      const o = opts[i];
      btn.innerHTML = `<span class="dd__icon">${o.querySelector('.dd__icon').innerHTML}</span>`
        + `<span class="dd__val${select.value === '' ? ' is-empty' : ''}">${o.querySelector('.dd__text').textContent}</span>`
        + '<svg class="dd__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      opts.forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
    };
    const ilk = opts.findIndex((li) => !li.hidden);
    const setActive = (i) => {
      active = Math.max(ilk, Math.min(opts.length - 1, i));
      opts.forEach((li, k) => li.classList.toggle('is-active', k === active));
      list.setAttribute('aria-activedescendant', opts[active].id);
      opts[active].scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
      if (wrap.classList.contains('is-open')) return;
      document.querySelectorAll('.dd.is-open').forEach((d) => d !== wrap && d.dispatchEvent(new Event('dd-kapat')));
      // altta yer yoksa (telefonda alttaki menü dahil) liste yukarı doğru açılır
      const r = btn.getBoundingClientRect();
      const altMenu = window.innerWidth < 768 ? 100 : 16;
      const listH = Math.min(300, list.scrollHeight + 2);
      const asagi = window.innerHeight - r.bottom - altMenu;
      wrap.classList.toggle('dd--up', asagi < listH + 8 && r.top > asagi);
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      setActive(select.selectedIndex < 0 ? 0 : select.selectedIndex);
      list.focus({ preventScroll: true });
    };
    const close = (focusBtn = true) => {
      if (!wrap.classList.contains('is-open')) return;
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      if (focusBtn) btn.focus({ preventScroll: true });
    };
    const choose = (i) => {
      select.selectedIndex = i;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      close();
      wrap.classList.remove('is-picked');
      void wrap.offsetWidth; // seçim animasyonu her seferinde baştan oynasın
      wrap.classList.add('is-picked');
    };

    wrap.addEventListener('dd-kapat', () => close(false));
    btn.addEventListener('click', () => (wrap.classList.contains('is-open') ? close() : open()));
    btn.addEventListener('keydown', (e) => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
    });
    opts.forEach((li, i) => {
      li.addEventListener('click', () => choose(i));
      li.addEventListener('pointermove', () => { if (active !== i) setActive(i); });
    });
    let aranan = '';
    let aramaZamani = 0;
    list.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(ilk); }
      else if (e.key === 'End') { e.preventDefault(); setActive(opts.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { close(false); }
      else if (e.key.length === 1) {
        const now = Date.now();
        aranan = (now - aramaZamani > 700 ? '' : aranan) + e.key.toLocaleLowerCase('tr');
        aramaZamani = now;
        const k = opts.findIndex((li) => !li.hidden && li.textContent.trim().toLocaleLowerCase('tr').startsWith(aranan));
        if (k >= 0) setActive(k);
      }
    });
    document.addEventListener('pointerdown', (e) => { if (!wrap.contains(e.target)) close(false); });
    select.addEventListener('change', render);
    select.form && select.form.addEventListener('reset', () => setTimeout(render));
    render();
  });
}

function setupPlanCta() {
  const paket = document.getElementById('f-paket');
  const mesaj = document.getElementById('f-mesaj');
  document.querySelectorAll('[data-paket]').forEach((a) => {
    a.addEventListener('click', () => {
      // seçilen paket formda hazır seçili gelir, imleç ihtiyaçlar alanına geçer
      if (paket) {
        paket.value = a.dataset.paket;
        paket.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (!mesaj) return;
      setTimeout(() => mesaj.focus({ preventScroll: true }), 700);
    });
  });
}

// ---------- Paket testi ----------
// Birkaç soruyla uygun paketi önerir. Ürün satılacaksa 3. paket (Premium); çok sayfa ya da
// içerik paneli isteniyorsa 2. paket (Profesyonel); yoksa 1. paket (Başlangıç).
// Sonuçtaki düğme teklif formuna gider ve paketi formda seçili getirir (setupPlanCta).
function setupTest() {
  const kutu = document.querySelector('[data-test]');
  if (!kutu) return;
  kutu.closest('[data-arac]').hidden = false;
  const adimlar = [...kutu.querySelectorAll('[data-adim]')];
  const sonuc = kutu.querySelector('[data-test-sonuc]');
  const paketler = [...kutu.querySelectorAll('[data-sonuc-paket]')];
  const neden = kutu.querySelector('[data-test-neden]');
  const teklif = kutu.querySelector('[data-test-teklif]');
  const cizgi = kutu.querySelector('.test__cizgi span');
  const azHareket = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gecmis = [1];

  const goster = (el, odak) => {
    [...adimlar, sonuc].forEach((x) => { x.hidden = x !== el; x.classList.remove('is-giris'); });
    if (!azHareket()) { void el.offsetWidth; el.classList.add('is-giris'); }
    if (odak) odak.focus({ preventScroll: true });
  };
  const adimaGit = (n, odakla) => {
    const el = adimlar.find((a) => a.dataset.adim === String(n));
    cizgi.style.transform = `scaleX(${(n - 1) / 3})`;
    goster(el, odakla ? el.querySelector('.test__soru') : null);
  };
  const sonucuGoster = (sira, nedenAd) => {
    paketler.forEach((p) => { p.hidden = p.dataset.sonucPaket !== String(sira); });
    const p = paketler.find((x) => !x.hidden);
    teklif.dataset.paket = p.dataset.ad;
    neden.textContent = kutu.dataset[`neden${nedenAd}`] || '';
    cizgi.style.transform = 'scaleX(1)';
    goster(sonuc, p.querySelector('.test__paket-ad'));
    try { navigator.vibrate && navigator.vibrate(8); } catch (_) {}
  };

  kutu.addEventListener('click', (e) => {
    const secenek = e.target.closest('[data-cevap]');
    if (secenek) {
      const c = secenek.dataset.cevap;
      if (c === 'satis') { gecmis.push('sonuc'); sonucuGoster(2, 'Satis'); }
      else if (c === 'tanitim') { gecmis.push(2); adimaGit(2, true); }
      else if (c === 'cok') { gecmis.push('sonuc'); sonucuGoster(1, 'Cok'); }
      else if (c === 'tek') { gecmis.push(3); adimaGit(3, true); }
      else if (c === 'panel') { gecmis.push('sonuc'); sonucuGoster(1, 'Panel'); }
      else if (c === 'panelsiz') { gecmis.push('sonuc'); sonucuGoster(0, 'Tek'); }
      return;
    }
    if (e.target.closest('[data-test-geri]')) {
      gecmis.pop();
      adimaGit(gecmis[gecmis.length - 1] || 1, true);
      return;
    }
    if (e.target.closest('[data-test-tekrar]')) {
      gecmis = [1];
      adimaGit(1, true);
    }
  });
  adimaGit(1, false);
}

// ---------- Telefonda alt çubuk ----------
// Giriş bölümü geçilince altta "Ücretsiz teklif al" ve WhatsApp düğmeleri belirir.
// Teklif formu ya da alt bilgi ekrandayken ve menü açıkken gizlenir.
function setupAltCubuk() {
  const cubuk = document.querySelector('[data-alt-cubuk]');
  const hero = document.querySelector('.hero--full');
  const iletisim = document.querySelector('.contact');
  const altBilgi = document.querySelector('.site-footer');
  const baslik = document.querySelector('.site-header');
  if (!cubuk || !hero || !('IntersectionObserver' in window)) return;
  cubuk.hidden = false;
  const gorunen = new Set();
  let olculdu = false; // gözlemcinin ilk ölçümünden önce çubuk görünmesin (açılışta anlık belirme olmasın)
  const dar = window.matchMedia('(max-width: 1023px)');
  // Telefonda bir kutuya yazı yazılırken (klavye açıkken) çubuk kutunun üstünü kapatmasın
  let yaziyor = false;
  const yaziAlani = (el) => el && el.matches && el.matches('input:not([type=checkbox]):not([type=radio]), textarea, select');
  document.addEventListener('focusin', (e) => { if (yaziAlani(e.target)) { yaziyor = true; guncelle(); } });
  document.addEventListener('focusout', (e) => { if (yaziAlani(e.target)) { yaziyor = false; setTimeout(guncelle, 150); } });
  const guncelle = () => {
    const goster = olculdu && dar.matches && !gorunen.has(hero) && !gorunen.has(iletisim) && !gorunen.has(altBilgi)
      && !(baslik && baslik.classList.contains('is-open')) && !yaziyor;
    cubuk.classList.toggle('is-gorunur', goster);
    cubuk.inert = !goster;
    document.documentElement.classList.toggle('alt-cubuk-acik', goster);
  };
  const io = new IntersectionObserver((girdiler) => {
    girdiler.forEach((g) => (g.isIntersecting ? gorunen.add(g.target) : gorunen.delete(g.target)));
    olculdu = true;
    guncelle();
  });
  [hero, iletisim, altBilgi].forEach((el) => el && io.observe(el));
  if (baslik) new MutationObserver(guncelle).observe(baslik, { attributes: true, attributeFilter: ['class'] });
  dar.addEventListener?.('change', guncelle);
  guncelle();
}

// ---------- Otomatik güncelleme ----------
// Site yeniden yayınlandığında, açık kalan sekmeler eski hâli göstermesin: sekmeye
// dönüldüğünde ve sekme açıkken dakikada bir /surum.json kontrol edilir; sürüm
// değiştiyse sayfa kendiliğinden yenilenir. Formda yazılmış bir şey varsa yazı
// kaybolmasın diye yenilemek yerine küçük bir bildirim gösterilir.
function setupAutoUpdate() {
  const meta = document.querySelector('meta[name="surum"]');
  if (!meta || !window.fetch || location.protocol === 'file:') return;
  const current = meta.content;
  let notified = false;

  const formHasText = () => [...document.querySelectorAll('form input:not([type=hidden]):not([type=checkbox]), form textarea')]
    .some((el) => el.value && el.value.trim());

  const check = async () => {
    if (document.visibilityState !== 'visible') return;
    try {
      const res = await fetch(`/surum.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const { surum } = await res.json();
      if (!surum || surum === current) return;
      // aynı sürüm için yalnızca bir kez yenile (önbellek eski sayfayı verirse döngüye girmesin)
      let tried = null;
      try { tried = sessionStorage.getItem('surum-denendi'); } catch (e) { /* gizli sekme */ }
      if (tried === surum) return;
      if (!formHasText()) {
        try { sessionStorage.setItem('surum-denendi', surum); } catch (e) { /* gizli sekme */ }
        location.reload();
      } else if (!notified && typeof showToast === 'function') {
        notified = true;
        showToast(YAZI.yeniSurum, true);
      }
    } catch (e) { /* çevrimdışı ya da geçici hata: sonra tekrar dene */ }
  };

  document.addEventListener('visibilitychange', check);
  window.addEventListener('focus', check);
  window.addEventListener('pageshow', (e) => { if (e.persisted) check(); });
  setInterval(check, 60000);
}

// ---------- Dil değiştirme ----------
// TR/EN düğmesine basınca öteki dile hemen geçilir; bulunduğun bölüm korunur (Projeler'deysen öteki dilde de Projeler açılır).
const BOLUMLER = { tr: ['hizmetler', 'projeler', 'ornekler', 'neden-biz', 'fiyatlar', 'hakkimizda', 'sss', 'iletisim'], en: ['services', 'projects', 'sample-designs', 'why-us', 'packages', 'about', 'faq', 'contact'] };
function setupLangSwitch() {
  const links = document.querySelectorAll('[data-lang-link]');
  if (!links.length) return;
  let gidiyor = false;

  links.forEach((link) => link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0 || gidiyor) return;
    e.preventDefault();
    gidiyor = true;
    const hedefDil = (link.getAttribute('hreflang') || link.lang || '').slice(0, 2) === 'en' ? 'en' : 'tr';
    let url = link.href.split('#')[0];
    // ana sayfadaysak açık olan bölümü öteki dilde de aç
    const aktif = document.querySelector('.mnav__link.is-active');
    if (aktif) {
      const k = BOLUMLER[DIL].indexOf(aktif.getAttribute('href').slice(1));
      if (k >= 0) url += `#${BOLUMLER[hedefDil][k]}`;
    }
    try { sessionStorage.setItem('dil-gecis', '1'); } catch (err) { /* gizli sekme */ }
    location.href = url;
  }));

  // Geri tuşuyla bu sayfaya dönülürse düğme yeniden çalışsın
  window.addEventListener('pageshow', (e) => { if (e.persisted) gidiyor = false; });
}


// ============ Fiyat hesaplayıcı ============
// Paket + eklentiler seçilir, tahmini toplam canlı hesaplanır.
// "Bu seçimle teklif al" formda paketi seçer ve seçimi mesaj alanına yazar.
function setupHesap() {
  const kutu = document.querySelector('[data-hesap]');
  if (!kutu) return;
  kutu.closest('[data-arac]').hidden = false;

  const d = kutu.dataset;
  const paketler = [...kutu.querySelectorAll('input[name="hesap-paket"]')];
  const ekler = [...kutu.querySelectorAll('.hesap__ek input')];
  const toplamEl = kutu.querySelector('[data-hesap-toplam]');
  const tekEl = kutu.querySelector('[data-hesap-tek]');
  const aylikEl = kutu.querySelector('[data-hesap-aylik]');
  const kalemEl = kutu.querySelector('[data-hesap-kalemler]');
  const teklif = kutu.querySelector('[data-hesap-teklif]');
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');

  const sayi = (v) => { const n = parseInt(String(v || '').replace(/\D/g, ''), 10); return Number.isFinite(n) ? n : null; };
  const tl = (n) => `${n.toLocaleString(DIL === 'en' ? 'en-US' : 'tr-TR')} TL`;

  ekler.forEach((e) => {
    const n = sayi(e.dataset.fiyat);
    const yer = e.closest('.hesap__ek').querySelector('[data-ek-tutar]');
    if (yer && n !== null) yer.textContent = `+${tl(n)}${e.dataset.aylik === '1' ? ` / ${d.ay}` : ''}`;
  });
  if (!paketler.some((r) => r.checked) && paketler[0]) paketler[0].checked = true;

  // Toplam yumuşak geçişle sayarak değişir
  let gosterilen = null;
  let anim = 0;
  const say = (hedef) => {
    cancelAnimationFrame(anim);
    if (gosterilen === null || azHareket.matches) { gosterilen = hedef; toplamEl.textContent = tl(hedef); return; }
    const bas = gosterilen;
    const t0 = performance.now();
    const adim = (t) => {
      const k = Math.min(1, (t - t0) / 450);
      const e = 1 - Math.pow(1 - k, 3);
      gosterilen = Math.round(bas + (hedef - bas) * e);
      toplamEl.textContent = tl(gosterilen);
      if (k < 1) anim = requestAnimationFrame(adim);
    };
    anim = requestAnimationFrame(adim);
  };

  let ozet = '';
  const hesapla = () => {
    const pk = paketler.find((r) => r.checked);
    if (!pk) return;
    const pkFiyat = sayi(pk.dataset.fiyat);
    let tek = pkFiyat || 0;
    let aylik = 0;
    const satirlar = [[pk.dataset.ad, pkFiyat === null ? d.teklife : tl(pkFiyat)]];
    const secilen = [];
    ekler.filter((e) => e.checked).forEach((e) => {
      const n = sayi(e.dataset.fiyat) || 0;
      const ay = e.dataset.aylik === '1';
      if (ay) aylik += n; else tek += n;
      secilen.push(e.dataset.ad);
      satirlar.push([e.dataset.ad, `+${tl(n)}${ay ? ` / ${d.ay}` : ''}`]);
    });
    kutu.querySelectorAll('.hesap__paket, .hesap__ek').forEach((l) => l.classList.toggle('is-secili', l.querySelector('input').checked));

    if (pkFiyat === null) {
      cancelAnimationFrame(anim); gosterilen = null;
      toplamEl.textContent = d.teklife;
      tekEl.hidden = true;
    } else {
      say(tek);
      tekEl.hidden = false;
    }
    aylikEl.hidden = aylik === 0;
    aylikEl.textContent = aylik ? `+ ${tl(aylik)} / ${d.ay}` : '';
    kalemEl.replaceChildren(...satirlar.map(([ad, tutar]) => {
      const li = document.createElement('li');
      const a = document.createElement('span'); a.textContent = ad;
      const b = document.createElement('span'); b.textContent = tutar;
      li.append(a, b);
      return li;
    }));
    teklif.dataset.paket = pk.dataset.ad;
    const fiyatYazi = pkFiyat === null ? d.teklife : `${tl(tek)}${aylik ? ` + ${tl(aylik)} / ${d.ay}` : ''}`;
    ozet = `${d.mesaj} ${[pk.dataset.ad, ...secilen].join(' + ')}. ${d.tahmini}: ${fiyatYazi}.`;
  };

  kutu.addEventListener('change', hesapla);
  hesapla();

  // Teklif: paket setupPlanCta ile seçilir; seçim özeti mesajın başına yazılır (önceki özet varsa değişir)
  teklif.addEventListener('click', () => {
    const mesaj = document.getElementById('f-mesaj');
    if (!mesaj) return;
    const satirlar = mesaj.value.split('\n').filter((l) => !l.startsWith(d.mesaj));
    const kalan = satirlar.join('\n').replace(/^\n+/, '');
    mesaj.value = `${ozet}\n${kalan ? `\n${kalan}` : '\n'}`;
    mesaj.dispatchEvent(new Event('input', { bubbles: true }));
    setTimeout(() => { mesaj.setSelectionRange(mesaj.value.length, mesaj.value.length); }, 720);
  });
}

// ============ "Bu site ne kadar hızlı?" ============
// Halkalar ve sayılar kart görününce dolar. Hareket azaltma açıksa doğrudan son hâli görünür.
function setupHiz() {
  const kart = document.querySelector('[data-hiz]');
  if (!kart || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const sayilar = [...kart.querySelectorAll('[data-hiz-sayi]')];
  kart.classList.add('hiz--hazir');
  sayilar.forEach((b) => { b.textContent = '0'; });
  const io = new IntersectionObserver((girdiler) => {
    if (!girdiler.some((g) => g.isIntersecting)) return;
    io.disconnect();
    kart.classList.add('is-dolu');
    const t0 = performance.now();
    const adim = (t) => {
      const k = Math.min(1, (t - t0) / 1200);
      const e = 1 - Math.pow(1 - k, 3);
      sayilar.forEach((b) => { b.textContent = String(Math.round(Number(b.dataset.hizSayi) * e)); });
      if (k < 1) requestAnimationFrame(adim);
    };
    requestAnimationFrame(adim);
  }, { threshold: 0.4 });
  io.observe(kart);
}

// ============ Telefonda önizleme ============
// Sekmelerle proje seçilir (ok tuşlarıyla da), ekran çerçevenin içinde kaydırılır.
function setupTelefon() {
  const kutu = document.querySelector('[data-telefon]');
  if (!kutu) return;
  const sekmeKutusu = kutu.querySelector('.telefon__sekmeler');
  const sekmeler = [...kutu.querySelectorAll('[data-telefon-sekme]')];
  const canli = kutu.querySelector('[data-telefon-canli]');
  const ekranlar = [...kutu.querySelectorAll('.telefon__ekran')];

  const kaydiIzle = (ekran) => ekran.addEventListener('scroll', () => {
    if (ekran.scrollTop > 24) kutu.classList.add('is-kaydi');
  }, { passive: true });
  ekranlar.forEach(kaydiIzle);

  if (!sekmeler.length) return;
  sekmeKutusu.hidden = false;
  const sec = (sekme, odak) => {
    sekmeler.forEach((s) => {
      const secili = s === sekme;
      s.setAttribute('aria-selected', String(secili));
      s.tabIndex = secili ? 0 : -1;
      const ekran = document.getElementById(s.getAttribute('aria-controls'));
      if (ekran) {
        ekran.hidden = !secili;
        if (secili) ekran.scrollTop = 0;
      }
    });
    if (canli && sekme.dataset.demo) canli.href = sekme.dataset.demo;
    kutu.querySelectorAll('[data-telefon-bilgi]').forEach((b) => { b.hidden = b.dataset.telefonBilgi !== sekme.dataset.telefonSekme; });
    if (odak) sekme.focus();
  };
  sekmeler.forEach((s, i) => {
    s.addEventListener('click', () => sec(s, false));
    s.addEventListener('keydown', (e) => {
      const yon = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (e.key === 'Home' || e.key === 'End' || yon) {
        e.preventDefault();
        const j = e.key === 'Home' ? 0 : e.key === 'End' ? sekmeler.length - 1 : (i + yon + sekmeler.length) % sekmeler.length;
        sec(sekmeler[j], true);
      }
    });
  });
}

// ============ Ekran dışındaki sürekli animasyonlar durur ============
// Kayan şerit ve "Kaydır" ipucu görünürken aynen oynar; ekrandan çıkınca boşuna çizim yapmasın diye durur.
function setupEkranDisiDurdur() {
  const ogeler = document.querySelectorAll('.marquee, [data-telefon], [data-hero]');
  if (!ogeler.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((girdiler) => {
    girdiler.forEach((g) => g.target.classList.toggle('is-durdu', !g.isIntersecting));
  }, { rootMargin: '100px 0px' });
  ogeler.forEach((o) => io.observe(o));
}

// ============ Ücretsiz site kontrolü ============
// Adres yazılınca teklif formunda "Site yenileme" seçilir, mesaj hazır yazılır ve forma gidilir.
function setupKontrol() {
  const form = document.querySelector('[data-kontrol]');
  if (!form) return;
  const girdi = form.querySelector('input');
  const satir = form.querySelector('.kontrol__satir');
  const hata = form.querySelector('.kontrol__hata');
  const d = form.dataset;

  const temizle = (v) => v.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const gecerli = (v) => /^[^\s.\/]+(\.[^\s.\/]+)+(\/\S*)?$/.test(v);
  const hataGoster = (yazi) => {
    hata.textContent = yazi;
    satir.classList.toggle('is-hata', !!yazi);
    if (yazi) girdi.setAttribute('aria-invalid', 'true'); else girdi.removeAttribute('aria-invalid');
  };
  girdi.addEventListener('input', () => {
    // önde "https://" sabit yazıyor; yapıştırılan adresteki protokolü sil
    if (/^\s*https?:\/\//i.test(girdi.value)) girdi.value = girdi.value.replace(/^\s*https?:\/\//i, '');
    if (hata.textContent) hataGoster('');
    const y = form.querySelector('[data-kontrol-yedek]');
    if (y) y.hidden = true;
  });

  // Teklif formunu "Site yenileme" ve hazır mesajla doldurup forma kaydırır
  const formaGit = (adres, ek) => {
    const hizmet = document.getElementById('f-hizmet');
    if (hizmet && d.hizmet) {
      hizmet.value = d.hizmet;
      hizmet.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const mesaj = document.getElementById('f-mesaj');
    if (mesaj) {
      const kalan = mesaj.value.split('\n').filter((l) => l && !l.startsWith(d.mesaj) && !(S.puan_mesaj && l.startsWith(S.puan_mesaj))).join('\n');
      mesaj.value = `${d.mesaj} https://${adres}${ek ? `\n${ek}` : ''}\n${kalan ? `\n${kalan}` : '\n'}`;
      mesaj.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const hedef = document.querySelector(form.getAttribute('action'));
    if (hedef) hedef.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    const ad = document.getElementById('f-ad');
    if (ad) setTimeout(() => ad.focus({ preventScroll: true }), 700);
  };

  const dlg = document.querySelector('[data-sonuc]');
  let S = {};
  try { S = JSON.parse(dlg?.dataset.s || '{}'); } catch (_) {}
  const dugme = form.querySelector('.kontrol__dugme');
  const dugmeYazi = dugme.querySelector('span');
  const ilkYazi = dugmeYazi.textContent;
  const yedek = form.querySelector('[data-kontrol-yedek]');
  let sonAdres = '';
  let sonOzet = '';

  const bekliyor = (acik) => {
    dugme.disabled = acik;
    dugme.classList.toggle('is-bekliyor', acik);
    dugme.setAttribute('aria-busy', String(acik));
    dugmeYazi.textContent = acik ? dugme.dataset.bekle : ilkYazi;
  };
  const renk = (p) => (p >= 90 ? 'iyi' : p >= 50 ? 'orta' : 'kotu');
  const KATLAR = ['hiz', 'mobil', 'seo', 'guven'];
  const el = (etiket, sinif, yazi) => {
    const x = document.createElement(etiket);
    if (sinif) x.className = sinif;
    if (yazi != null) x.textContent = yazi;
    return x;
  };
  const bulguYazi = (k) => {
    const t = S.b?.[k.id]?.[k.durum];
    return t ? t.replace('{d}', k.deger ?? '') : null;
  };

  const goster = (v) => {
    const genel = v.puanlar.genel;
    dlg.querySelector('[data-sonuc-adres]').textContent = v.adres;
    const halka = dlg.querySelector('[data-sonuc-halka]');
    halka.className = `sonuc__halka is-${renk(genel)}`;
    dlg.querySelector('[data-sonuc-yorum]').textContent = S[`yorum_${renk(genel)}`] || '';

    const katlar = dlg.querySelector('[data-sonuc-katlar]');
    katlar.replaceChildren(...KATLAR.map((kat) => {
      const p = v.puanlar[kat];
      const li = el('li', `sonuc__kat is-${renk(p)}`);
      const ust = el('span', 'sonuc__kat-ust');
      ust.append(el('span', 'sonuc__kat-ad', S[`kat_${kat}`]), el('b', '', String(p)));
      const cubuk = el('span', 'sonuc__cubuk');
      const ic = el('i');
      ic.style.setProperty('--p', p / 100);
      cubuk.append(ic);
      li.append(ust, cubuk);
      return li;
    }));

    // Bulgular: önce düzeltilmesi gerekenler (kötü → orta), sonra iyi olanlar (kapalı)
    const sira = { kotu: 0, orta: 1 };
    const sorunlar = v.kontroller.filter((k) => k.durum !== 'iyi' && bulguYazi(k)).sort((a, b) => sira[a.durum] - sira[b.durum]);
    const iyiler = v.kontroller.filter((k) => k.durum === 'iyi' && bulguYazi(k));
    const liste = (dizi) => {
      const ul = el('ul', 'sonuc__liste');
      dizi.forEach((k) => {
        const li = el('li', `is-${k.durum}`);
        li.append(el('span', 'sonuc__kat-etiket', S[`kat_${k.kat}`]), el('span', 'sonuc__bulgu', bulguYazi(k)));
        ul.append(li);
      });
      return ul;
    };
    const bulgular = dlg.querySelector('[data-sonuc-bulgular]');
    const b1 = el('h4', 'sonuc__ara', `${S.gelistir} (${sorunlar.length})`);
    const kisim = [b1, sorunlar.length ? liste(sorunlar) : el('p', 'sonuc__bos', S.sorun_yok)];
    if (iyiler.length) {
      const det = el('details', 'sonuc__iyiler');
      det.append(el('summary', 'sonuc__ara', `${S.iyi} (${iyiler.length})`), liste(iyiler));
      kisim.push(det);
    }
    bulgular.replaceChildren(...kisim);

    sonAdres = v.adres;
    sonOzet = `${S.puan_mesaj} ${genel}/100 (${KATLAR.map((k) => `${S[`kat_${k}`]} ${v.puanlar[k]}`).join(', ')})`;

    document.documentElement.classList.add('is-sonuc-acik');
    dlg.showModal();
    dlg.querySelector('.sonuc__kutu').scrollTop = 0;
    // Halka, sayı ve çubuklar dolarak gelir (hareket azaltılmışsa doğrudan)
    const sayi = dlg.querySelector('[data-sonuc-genel]');
    halka.style.setProperty('--p', 0);
    dlg.classList.remove('is-dolu');
    if (prefersReducedMotion()) {
      sayi.textContent = genel;
      halka.style.setProperty('--p', genel);
      dlg.classList.add('is-dolu');
      return;
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      halka.style.setProperty('--p', genel);
      dlg.classList.add('is-dolu');
    }));
    const bas = performance.now();
    const adim = (an) => {
      const t = Math.min(1, (an - bas) / 1100);
      sayi.textContent = Math.round(genel * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(adim);
    };
    requestAnimationFrame(adim);
  };

  if (dlg) {
    const kapat = () => dlg.close();
    dlg.addEventListener('close', () => document.documentElement.classList.remove('is-sonuc-acik'));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) kapat(); });
    dlg.querySelector('[data-sonuc-kapat]').addEventListener('click', kapat);
    dlg.querySelector('[data-sonuc-yeni]').addEventListener('click', () => {
      kapat();
      girdi.value = '';
      girdi.focus({ preventScroll: true });
    });
    dlg.querySelector('[data-sonuc-teklif]').addEventListener('click', () => {
      kapat();
      formaGit(sonAdres, sonOzet);
    });
  }
  yedek?.addEventListener('click', () => {
    const adres = temizle(girdi.value);
    if (adres) formaGit(adres);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (dugme.disabled) return;
    const adres = temizle(girdi.value);
    if (yedek) yedek.hidden = true;
    if (!adres) { hataGoster(d.bos); girdi.focus(); return; }
    if (!gecerli(adres)) { hataGoster(d.hatali); girdi.focus(); return; }
    hataGoster('');
    // Sonuç penceresi yoksa eski davranış: doğrudan teklif formuna git
    if (!dlg || typeof dlg.showModal !== 'function') { formaGit(adres); return; }

    bekliyor(true);
    let veri = null;
    try {
      const yanit = await fetch(`/api/site-kontrol?url=${encodeURIComponent(adres)}`, { headers: { Accept: 'application/json' } });
      veri = await yanit.json().catch(() => null);
    } catch (_) { veri = null; }
    bekliyor(false);

    if (veri && veri.puanlar) { goster(veri); return; }
    const kod = veri && veri.hata;
    hataGoster(S[`hata_${kod}`] || S.hata_genel || d.hatali);
    // Siteye ulaşılamadıysa ya da kontrol çalışmadıysa formdan istemek için yol göster
    if (yedek && kod !== 'gecersiz' && kod !== 'bulunamadi' && kod !== 'html_degil') yedek.hidden = false;
    if (kod === 'gecersiz' || kod === 'bulunamadi') girdi.focus();
  });
}

// ---------- Girişteki proje vitrini ----------
// Tarayıcı ve telefon görünümü birkaç saniyede bir sıradaki projeye geçer. Fare üstündeyken,
// klavye odağı içindeyken ya da bölüm ekran dışındayken bekler. Hareketi azaltma açıksa
// kendiliğinden geçmez; alttaki proje düğmeleriyle değiştirilir.
function setupHeroVitrin() {
  const kok = document.querySelector('[data-hv]');
  if (!kok) return;
  const hv = kok.querySelector('.hv');
  const resimler = [...kok.querySelectorAll('.hv__resim')];
  const teller = [...kok.querySelectorAll('.hv__tel-resim')];
  const noktalar = [...kok.querySelectorAll('[data-hv-nokta]')];
  const adres = kok.querySelector('[data-hv-adres]');
  const link = kok.querySelector('[data-hv-link]');
  const spot = kok.closest('.spot');
  const n = resimler.length;
  if (n < 2 || !noktalar.length) return;
  const SURE = 6000;
  hv.style.setProperty('--hv-sure', `${SURE}ms`);

  // İlk görsel hemen; diğerleri sayfa yüklendikten sonra
  const yukle = () => [...resimler, ...teller].forEach((img) => {
    if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
    if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
  });
  if (document.readyState === 'complete') setTimeout(yukle, 300); else window.addEventListener('load', () => setTimeout(yukle, 300));

  let aktif = 0, zaman = null, kalan = SURE, basla = 0;
  // Ziyaretçi bir proje seçince otomatik geçiş biter; duraklat düğmesi girişteki bütün hareketleri durdurur
  let secildi = false;
  const hareketBtn = kok.querySelector('[data-hareket]');
  const elleDurdu = () => !!spot && spot.classList.contains('is-elle-durdu');
  const bekliyor = () => secildi || elleDurdu() || hv.classList.contains('is-bekle') || (spot && spot.classList.contains('is-durdu')) || document.hidden;
  const goster = (i) => {
    aktif = (i + n) % n;
    resimler.forEach((r, k) => { r.classList.toggle('is-aktif', k === aktif); r.toggleAttribute('aria-hidden', k !== aktif); });
    teller.forEach((r, k) => r.classList.toggle('is-aktif', k === aktif));
    noktalar.forEach((d, k) => d.setAttribute('aria-pressed', String(k === aktif)));
    const d = noktalar[aktif];
    if (adres && d) adres.textContent = d.dataset.adres;
    if (link && d) {
      // Görsel, adres çubuğunda yazan siteyi açar; bu sitenin kendisiyse Projeler'deki kartına iner
      const demo = d.dataset.demo;
      link.href = demo || link.dataset.bolum;
      link.setAttribute('aria-label', d.dataset.etiket);
      if (demo) { link.target = '_blank'; link.rel = 'noopener'; delete link.dataset.projeGit; }
      else { link.removeAttribute('target'); link.removeAttribute('rel'); link.dataset.projeGit = d.dataset.hvNokta; }
    }
  };
  const durdur = () => { clearTimeout(zaman); zaman = null; };
  const kur = (ms) => {
    durdur();
    if (prefersReducedMotion()) return;
    kalan = ms; basla = Date.now();
    zaman = setTimeout(() => { goster(aktif + 1); yenidenBasla(); }, ms);
  };
  // Çizginin animasyonunu baştan başlat
  const yenidenBasla = () => {
    hv.classList.remove('is-oto'); void hv.offsetWidth;
    if (!prefersReducedMotion() && !secildi) hv.classList.add('is-oto');
    if (!bekliyor()) kur(SURE); else kalan = SURE;
  };
  const beklet = (acik) => {
    if (acik === hv.classList.contains('is-bekle')) return;
    hv.classList.toggle('is-bekle', acik);
    guncelle();
  };
  const guncelle = () => {
    if (bekliyor()) { if (zaman) { kalan = Math.max(0, kalan - (Date.now() - basla)); durdur(); } }
    else if (!zaman) kur(kalan);
  };

  noktalar.forEach((d, i) => d.addEventListener('click', () => { secildi = true; goster(i); yenidenBasla(); }));
  if (hareketBtn && spot) {
    hareketBtn.hidden = false;
    hareketBtn.addEventListener('click', () => {
      const dur = !elleDurdu();
      spot.classList.toggle('is-elle-durdu', dur);
      const ad = dur ? hareketBtn.dataset.baslat : hareketBtn.dataset.durdur;
      hareketBtn.setAttribute('aria-label', ad);
      hareketBtn.title = ad;
      if (!dur) { secildi = false; yenidenBasla(); }
    });
  }
  kok.addEventListener('pointerenter', () => beklet(true));
  kok.addEventListener('pointerleave', () => beklet(false));
  kok.addEventListener('focusin', () => beklet(true));
  kok.addEventListener('focusout', (e) => { if (!kok.contains(e.relatedTarget)) beklet(false); });
  document.addEventListener('visibilitychange', guncelle);
  if (spot) new MutationObserver(guncelle).observe(spot, { attributes: true, attributeFilter: ['class'] });
  goster(0);
  yenidenBasla();
}
