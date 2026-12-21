// Ücretsiz site kontrolü (Vercel sunucusuz fonksiyonu): /api/site-kontrol?url=ornek.com
// Girilen sitenin ana sayfasını indirir; hız, telefona uyum, Google görünürlüğü ve güvenlik
// için hızlı bir ön kontrol yapar. Sonuçları sayfadaki "Ücretsiz kontrol" penceresi gösterir.
// Yazılar burada değil, sitede (arayuz.yml) tutulur; burası yalnızca ölçüm sonucunu döner.
//
// Güvenlik: yalnızca http/https; yerel ve özel ağ adresleri (localhost, 10.x, 192.168.x vb.)
// reddedilir, her yönlendirmede yeniden denetlenir. En çok 5 yönlendirme, 8 sn, 2 MB okunur.

const dns = require('dns').promises;
const net = require('net');

const ZAMAN = 8000;
const EN_COK = 2 * 1024 * 1024;
const TARAYICI = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36 KaracaDesignSiteKontrol/1.0';

// ---------- Özel / yerel ağ adresi mi? ----------
function ozelIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const k = ip.toLowerCase();
  if (k.startsWith('::ffff:')) return ozelIp(k.slice(7));
  return k === '::' || k === '::1' || k.startsWith('fc') || k.startsWith('fd') || k.startsWith('fe80');
}

async function adresGuvenli(u) {
  if (!/^https?:$/.test(u.protocol)) return false;
  if (u.port && !['80', '443', ''].includes(u.port)) return false;
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return false;
  if (net.isIP(host)) return !ozelIp(host);
  try {
    const kayitlar = await dns.lookup(host, { all: true });
    return kayitlar.length > 0 && kayitlar.every((k) => !ozelIp(k.address));
  } catch (_) {
    return null; // alan adı bulunamadı
  }
}

// ---------- Yönlendirmeleri tek tek izleyerek getir ----------
async function getir(baslangic, sinyal) {
  let url = baslangic;
  const zincir = [];
  for (let i = 0; i <= 5; i++) {
    const u = new URL(url);
    const guvenli = await adresGuvenli(u);
    if (guvenli === null) throw Object.assign(new Error('bulunamadi'), { kod: 'bulunamadi' });
    if (!guvenli) throw Object.assign(new Error('gecersiz'), { kod: 'gecersiz' });
    const bas = Date.now();
    const yanit = await fetch(url, {
      redirect: 'manual', signal: sinyal,
      headers: { 'user-agent': TARAYICI, accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5', 'accept-encoding': 'gzip, deflate, br', 'accept-language': 'tr,en;q=0.8' },
    });
    const ilkBayt = Date.now() - bas;
    zincir.push({ url, durum: yanit.status });
    if (yanit.status >= 300 && yanit.status < 400 && yanit.headers.get('location')) {
      url = new URL(yanit.headers.get('location'), url).toString();
      try { await yanit.body?.cancel(); } catch (_) {}
      continue;
    }
    return { yanit, url, ilkBayt, zincir };
  }
  throw Object.assign(new Error('yonlendirme'), { kod: 'ulasilamadi' });
}

async function govdeOku(yanit) {
  const okuyucu = yanit.body.getReader();
  const parcalar = [];
  let boyut = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    boyut += value.length;
    if (boyut > EN_COK) { try { await okuyucu.cancel(); } catch (_) {} break; }
    parcalar.push(value);
  }
  return Buffer.concat(parcalar).toString('utf8');
}

// ---------- HTML'den bilgi çıkar (basit düzenli ifadeler; tam ayrıştırıcı gerekmiyor) ----------
const etiketler = (html, ad) => html.match(new RegExp(`<${ad}\\b[^>]*>`, 'gi')) || [];
const nitelik = (etiket, ad) => {
  const m = etiket.match(new RegExp(`\\s${ad}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null;
};
const metaBul = (metalar, anahtar, deger) => metalar.find((m) => (nitelik(m, anahtar) || '').toLowerCase() === deger);
const yaziTemizle = (s) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

function incele(html, son, yanit, ilkBayt, toplamSure, httpYonlenir) {
  const k = [];
  const ekle = (id, kat, durum, deger) => k.push({ id, kat, durum, ...(deger !== undefined ? { deger } : {}) });
  const bas = html.slice(0, 200000);
  const metalar = etiketler(bas, 'meta');
  const linkler = etiketler(bas, 'link');
  const imgler = etiketler(html, 'img');
  const kaynaklar = etiketler(html, 'source');

  // --- Hız ---
  ekle('yanit', 'hiz', ilkBayt <= 600 ? 'iyi' : ilkBayt <= 1500 ? 'orta' : 'kotu', ilkBayt);
  const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
  ekle('boyut', 'hiz', kb <= 150 ? 'iyi' : kb <= 500 ? 'orta' : 'kotu', kb);
  const sikistirma = (yanit.headers.get('content-encoding') || '').toLowerCase();
  ekle('sikistirma', 'hiz', /br|gzip|deflate|zstd/.test(sikistirma) ? 'iyi' : 'kotu', sikistirma || null);
  if (imgler.length) {
    const modern = (s) => /\.(webp|avif|svg)(\?|#|$)/i.test(s || '');
    const modernSay = imgler.filter((i) => modern(nitelik(i, 'src')) || modern(nitelik(i, 'srcset'))).length
      + kaynaklar.filter((s) => /image\/(webp|avif)/i.test(nitelik(s, 'type') || '') || modern(nitelik(s, 'srcset'))).length;
    const oran = Math.min(1, modernSay / imgler.length);
    ekle('gorsel_format', 'hiz', oran >= 0.5 ? 'iyi' : oran > 0 ? 'orta' : 'kotu', Math.round(oran * 100));
    if (imgler.length > 3) {
      const tembel = imgler.filter((i) => (nitelik(i, 'loading') || '').toLowerCase() === 'lazy').length;
      ekle('tembel', 'hiz', tembel > 0 ? 'iyi' : 'orta', tembel);
    }
  }

  // --- Telefon ---
  const vp = metaBul(metalar, 'name', 'viewport');
  const vpIcerik = vp ? (nitelik(vp, 'content') || '').toLowerCase() : '';
  ekle('viewport', 'mobil', /width\s*=\s*device-width/.test(vpIcerik) ? 'iyi' : 'kotu');
  if (vp) ekle('yakinlastirma', 'mobil', /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/.test(vpIcerik) ? 'orta' : 'iyi');
  const dokunmaSimgesi = linkler.some((l) => /apple-touch-icon|manifest/i.test(nitelik(l, 'rel') || ''));
  ekle('uygulama_simgesi', 'mobil', dokunmaSimgesi ? 'iyi' : 'orta');

  // --- Google ---
  const baslikM = bas.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const baslik = baslikM ? yaziTemizle(baslikM[1]) : '';
  ekle('baslik', 'seo', !baslik ? 'kotu' : baslik.length >= 10 && baslik.length <= 65 ? 'iyi' : 'orta', baslik.length);
  const acik = metaBul(metalar, 'name', 'description');
  const acikYazi = acik ? (nitelik(acik, 'content') || '').trim() : '';
  ekle('aciklama', 'seo', !acikYazi ? 'kotu' : acikYazi.length >= 50 && acikYazi.length <= 170 ? 'iyi' : 'orta', acikYazi.length);
  const h1 = (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []).filter((h) => yaziTemizle(h));
  ekle('h1', 'seo', h1.length === 1 ? 'iyi' : h1.length > 1 ? 'orta' : 'kotu', h1.length);
  const htmlEtiket = etiketler(bas, 'html')[0] || '';
  ekle('dil', 'seo', nitelik(htmlEtiket, 'lang') ? 'iyi' : 'orta');
  const robots = metaBul(metalar, 'name', 'robots');
  const xRobots = (yanit.headers.get('x-robots-tag') || '').toLowerCase();
  ekle('dizin', 'seo', /noindex/.test(((robots && nitelik(robots, 'content')) || '').toLowerCase() + xRobots) ? 'kotu' : 'iyi');
  const og = metaBul(metalar, 'property', 'og:image') || metaBul(metalar, 'name', 'og:image');
  ekle('paylasim', 'seo', og ? 'iyi' : 'orta');
  const simge = linkler.some((l) => /(^|\s)icon(\s|$)|shortcut icon/i.test(nitelik(l, 'rel') || ''));
  ekle('simge', 'seo', simge ? 'iyi' : 'orta');
  if (imgler.length) {
    const altsiz = imgler.filter((i) => nitelik(i, 'alt') === null).length;
    ekle('alt', 'seo', altsiz === 0 ? 'iyi' : altsiz / imgler.length <= 0.3 ? 'orta' : 'kotu', altsiz);
  }

  // --- Güvenlik ---
  const https = son.startsWith('https://');
  ekle('https', 'guven', https ? 'iyi' : 'kotu');
  if (https) ekle('yonlendirme', 'guven', httpYonlenir === true ? 'iyi' : httpYonlenir === false ? 'kotu' : 'orta');
  ekle('hsts', 'guven', https && yanit.headers.get('strict-transport-security') ? 'iyi' : 'orta');
  ekle('karisik', 'guven', https && /\s(src|href)\s*=\s*["']http:\/\/(?!localhost)/i.test(html.replace(/<a\b[^>]*>/gi, '')) ? 'orta' : 'iyi');

  // --- Puanlar: iyi 1, orta 0,5, kötü 0 ---
  const deger = { iyi: 1, orta: 0.5, kotu: 0 };
  const puanlar = {};
  for (const kat of ['hiz', 'mobil', 'seo', 'guven']) {
    const liste = k.filter((x) => x.kat === kat);
    puanlar[kat] = liste.length ? Math.round((liste.reduce((t, x) => t + deger[x.durum], 0) / liste.length) * 100) : 100;
  }
  puanlar.genel = Math.round(puanlar.hiz * 0.3 + puanlar.mobil * 0.25 + puanlar.seo * 0.25 + puanlar.guven * 0.2);
  return { kontroller: k, puanlar, sure: toplamSure };
}

// http:// sürümü https'e yönleniyor mu? (yalnızca bilgi; hata olursa "bilinmiyor")
async function httpYonleniyorMu(host, sinyal) {
  try {
    const { url } = await getir(`http://${host}/`, sinyal);
    return url.startsWith('https://');
  } catch (_) {
    return null;
  }
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const gonder = (durum, veri, onbellek) => {
    res.statusCode = durum;
    res.setHeader('Cache-Control', onbellek ? 'public, s-maxage=600, max-age=0' : 'no-store');
    res.end(JSON.stringify(veri));
  };
  if (req.method !== 'GET') return gonder(405, { hata: 'yontem' });

  let ham = String((req.query && req.query.url) || new URL(req.url, 'http://x').searchParams.get('url') || '').trim();
  if (!ham || ham.length > 300) return gonder(400, { hata: 'gecersiz' });
  if (!/^https?:\/\//i.test(ham)) ham = `https://${ham}`;
  let hedef;
  try { hedef = new URL(ham); } catch (_) { return gonder(400, { hata: 'gecersiz' }); }
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(hedef.hostname.replace(/^xn--/, 'x'))) return gonder(400, { hata: 'gecersiz' });
  hedef.hash = '';

  const denetci = new AbortController();
  const zamanlayici = setTimeout(() => denetci.abort(), ZAMAN);
  try {
    const bas = Date.now();
    let sonuc;
    try {
      sonuc = await getir(hedef.toString(), denetci.signal);
    } catch (e) {
      // https açılmıyorsa http ile bir kez dene (eski siteler)
      if (hedef.protocol === 'https:' && !e.kod) {
        hedef.protocol = 'http:';
        sonuc = await getir(hedef.toString(), denetci.signal);
      } else throw e;
    }
    const { yanit, url } = sonuc;
    if (yanit.status >= 400) return gonder(502, { hata: 'ulasilamadi', durum: yanit.status });
    const tur = (yanit.headers.get('content-type') || '').toLowerCase();
    if (tur && !tur.includes('html')) return gonder(422, { hata: 'html_degil' });
    const [html, httpYon] = await Promise.all([
      govdeOku(yanit),
      url.startsWith('https://') ? httpYonleniyorMu(new URL(url).host, denetci.signal) : Promise.resolve(null),
    ]);
    const toplam = Date.now() - bas;
    const veri = incele(html, url, yanit, sonuc.ilkBayt, toplam, httpYon);
    return gonder(200, { adres: hedef.hostname, sonAdres: url, ...veri }, true);
  } catch (e) {
    if (e.kod === 'gecersiz') return gonder(400, { hata: 'gecersiz' });
    if (e.kod === 'bulunamadi') return gonder(404, { hata: 'bulunamadi' });
    if (e.name === 'AbortError' || denetci.signal.aborted) return gonder(504, { hata: 'zaman_asimi' });
    return gonder(502, { hata: 'ulasilamadi' });
  } finally {
    clearTimeout(zamanlayici);
  }
};
