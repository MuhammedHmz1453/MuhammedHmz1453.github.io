# Karaca Design

Web tasarım işinin tanıtım sitesi: Jekyll, Vercel'de yayında (`main` dalı) → https://karacadesign.vercel.app

## Tasarım işine başlamadan önce

- **Arayüz veya görsel tasarım içeren her işte önce `ui-ux-pro-max` skill'ini kullan** (`.claude/skills/ui-ux-pro-max`). Önerileri sitenin mevcut görünümüne uyarla; kullanıcının seçtiği renk ve düzenleri kendiliğinden değiştirme.

## Her görsel değişiklikten sonra

- **Sitenin görünümü ya da giriş yazısı değiştiyse görselleri kullanıcıya sormadan yenile:** "Karaca Design" ekran görüntüleri ve link paylaşınca çıkan kapak resmi.
  ```
  bundle exec jekyll build -q && node araclar/gorsel-yenile.js
  ```
  Sonuca bakıp değişiklikle birlikte yayına al.
- Zemin, renk ya da logo değiştiyse kapak şablonunu da (`araclar/kapak.html`) aynı görünüme getir. Ana başlık değişince şablondaki başlığı güncelle; araç farklıysa hata verir.

## Örnek tasarımlar

- Hayali işletmeler için hazırlanan siteler `ornekler/<ad>/` klasöründe durur (kendi CSS, JS, yazı tipi ve görselleriyle) ve ana sayfada **Projeler'den ayrı** "Örnek tasarımlar" bölümünde, Projeler ile aynı kart kaydırıcısında görünür (`_data/ornekler.yml`, İngilizcesi `_data/en/ornekler.yml`).
- Her örnekte üstte "Örnek tasarım, hayali işletme" şeridi ve `noindex` bulunur; gerçek müşteri gibi gösterilmez.
- Örneğin görünümü değişince kart görsellerini yenile: `bundle exec jekyll build -q && node araclar/ornek-gorsel.js`

## SEO

- Başlık, açıklama, canonical, Open Graph ve Twitter etiketleri tek yerden gelir: `_includes/seo-meta.html`. Yeni sayfa düzeni açılırsa bunu kullan; başlık en çok ~60, açıklama en çok 160 karakter ve her sayfada özgün olsun.
- Şehir ve sektör sayfaları `sayfalar/*.md` (düzen: `_layouts/hizmet.html`). Yalnızca şehir adı değişen kopya sayfa açılmaz. Olmayan adres, yorum, puan ya da müşteri yazılmaz; hizmet Türkiye geneline uzaktan verilir. İçerik değişince `guncelleme` tarihini yenile (site haritasına yazılır).
- Yapılandırılmış veri: `_includes/yapisal-veri.html` (WebSite, Organization). Gerçek iş yeri adresi olmadan LocalBusiness/ProfessionalService ekleme.
- SEO danışmanlığı ya da SEO hizmeti satılmıyor; sitede böyle bir hizmet varmış gibi yazma. Hizmetler: kurumsal, küçük işletme, restoran/kafe, e-ticaret, kişisel/portföy, bakım ve güncelleme.
- Google'da sıralama garantisi veren cümle yazma.

## Yazı dili

- Türkçe yazılarda ziyaretçiye her zaman "siz" diye hitap et (size, siteniz, yazın). "Teklif al" gibi kısa düğme adları olduğu gibi kalır.
