// Sitenin kendini gösteren görsellerini yeniler: projelerdeki "Karaca Design" ekran görüntüleri
// (bilgisayar + telefon) ve link paylaşınca çıkan kapak resmi (assets/og.jpg, şablonu: araclar/kapak.html).
// Kullanım: bundle exec jekyll build -q && node araclar/gorsel-yenile.js   (Playwright ve Python Pillow ister)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..'), SITE = path.join(KOK, '_site');
const TUR = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
const GIZLE = '.alt-cubuk,.to-top,[data-alt-cubuk],[data-to-top]{display:none!important}';
const CEVIR = `
import os, re, sys
from PIL import Image
g, kok = sys.argv[1:]
U = kok + '/assets/uploads/'
m = Image.open(g + '/masa.png').convert('RGB')
m.save(U + 'karaca-design-8.jpg', quality=86, optimize=True, progressive=True)
m.save(U + 'karaca-design-8.webp', quality=82, method=6)
m.resize((960, 600), Image.LANCZOS).save(U + 'karaca-design-8-960.webp', quality=82, method=6)
Image.open(g + '/mobil.png').convert('RGB').crop((0, 0, 660, 3723)).save(U + 'karaca-design-mobil.webp', quality=78, method=6)
Image.open(g + '/kapak.png').convert('RGB').resize((1200, 630), Image.LANCZOS).save(g + '/og.jpg', quality=90, optimize=True, progressive=True, subsampling=0)
yeni, eski = open(g + '/og.jpg', 'rb').read(), open(kok + '/assets/og.jpg', 'rb').read()
if yeni != eski:
    open(kok + '/assets/og.jpg', 'wb').write(yeni)
    # adresteki ?v= artar: WhatsApp gibi uygulamalar eski kapağı önbellekten göstermesin
    for d in ('_layouts/anasayfa.html', '_includes/blog-bas.html'):
        s = open(kok + '/' + d).read()
        open(kok + '/' + d, 'w').write(re.sub(r"(og\\.jpg' \\| absolute_url \\}\\}\\?v=)(\\d+)", lambda e: e[1] + str(int(e[2]) + 1), s))
    print('kapak yenilendi')
else:
    print('kapak aynı')
print('ekran görüntüleri yenilendi')
`;
(async () => {
  const sunucu = http.createServer((q, r) => {
    let p = path.join(SITE, decodeURIComponent(q.url.split('?')[0]));
    if (p.endsWith('/')) p += 'index.html';
    if (!p.startsWith(SITE) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TUR[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
  });
  await new Promise((t) => sunucu.listen(0, '127.0.0.1', t));
  const adres = `http://127.0.0.1:${sunucu.address().port}/`;
  const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'gorsel-'));
  const b = await chromium.launch();
  try {
    const cek = async (ad, secenek) => {
      const p = await b.newPage(secenek);
      await p.goto(adres, { waitUntil: 'networkidle' });
      await p.addStyleTag({ content: GIZLE }); await p.waitForTimeout(2500);
      const baslik = await p.evaluate(() => document.querySelector('.spot__title').textContent.replace(/\s+/g, ''));
      await p.screenshot({ path: `${gecici}/${ad}.png` }); await p.close();
      return baslik;
    };
    const kapak = async () => {
      const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
      await p.goto('file://' + path.join(__dirname, 'kapak.html'), { waitUntil: 'networkidle' });
      const baslik = await p.evaluate(() => document.querySelector('h1').textContent.replace(/\s+/g, ''));
      await p.screenshot({ path: `${gecici}/kapak.png` }); await p.close();
      return baslik;
    };
    const [site, , kapakta] = await Promise.all([
      cek('masa', { viewport: { width: 1600, height: 1000 } }),
      cek('mobil', { viewport: { width: 330, height: 1862 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
      kapak(),
    ]);
    if (site !== kapakta) throw new Error(`Kapaktaki başlık siteyle aynı değil, araclar/kapak.html dosyasını düzelt:\n  site:  ${site}\n  kapak: ${kapakta}`);
    process.stdout.write(execFileSync('python3', ['-c', CEVIR, gecici, KOK]));
  } finally { await b.close(); sunucu.close(); fs.rmSync(gecici, { recursive: true, force: true }); }
})().catch((e) => { console.error(e.message); process.exit(1); });
