// Ana sayfadaki "Örnek tasarımlar" bölümünün görsellerini yeniler (bilgisayar + telefon ekran görüntüsü).
// Kullanım: bundle exec jekyll build -q && node araclar/ornek-gorsel.js   (Playwright ve Python Pillow ister)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..'), SITE = path.join(KOK, '_site');
const ORNEKLER = ['kivrim', 'tutam', 'sini', 'perdah'];
const TUR = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const CEVIR = `
import sys
from PIL import Image
g, u, ad = sys.argv[1:]
m = Image.open(g + '/masa.png').convert('RGB').resize((1600, 1000), Image.LANCZOS)
m.save(u + f'ornek-{ad}.webp', quality=84, method=6)
m.resize((960, 600), Image.LANCZOS).save(u + f'ornek-{ad}-960.webp', quality=82, method=6)
t = Image.open(g + '/tel.png').convert('RGB')
t.resize((585, 1266), Image.LANCZOS).save(u + f'ornek-{ad}-mobil.webp', quality=82, method=6)
t.resize((260, 563), Image.LANCZOS).save(u + f'ornek-{ad}-mobil-260.webp', quality=86, method=6)  # kartın köşesindeki küçük telefon
`;
(async () => {
  const sunucu = http.createServer((q, r) => {
    let p = path.join(SITE, decodeURIComponent(q.url.split('?')[0]));
    if (p.endsWith('/')) p += 'index.html';
    if (!p.startsWith(SITE) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TUR[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
  });
  await new Promise((t) => sunucu.listen(0, '127.0.0.1', t));
  const b = await chromium.launch();
  try {
    for (const ad of ORNEKLER) {
      const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'ornek-'));
      const cek = async (dosya, secenek) => {
        const p = await b.newPage(secenek);
        await p.goto(`http://127.0.0.1:${sunucu.address().port}/ornekler/${ad}/`, { waitUntil: 'networkidle' });
        await p.addStyleTag({ content: '.serit{display:none!important}.giris{min-height:100svh!important}' }); // "Örnek tasarım" etiketi kartta zaten var
        await p.waitForTimeout(ad === 'perdah' ? 3500 : 800); // Perdah'ta ustura ilk geçişini bitirsin
        await p.screenshot({ path: `${gecici}/${dosya}.png` }); await p.close();
      };
      await Promise.all([
        cek('masa', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }),
        cek('tel', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }),
      ]);
      execFileSync('python3', ['-c', CEVIR, gecici, path.join(KOK, 'assets/uploads/'), ad]);
      fs.rmSync(gecici, { recursive: true });
      console.log(`${ad}: görseller yenilendi`);
    }
  } finally { await b.close(); sunucu.close(); }
})().catch((e) => { console.error(e.message); process.exit(1); });
