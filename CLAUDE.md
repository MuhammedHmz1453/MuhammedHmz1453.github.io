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

## Yazı dili

- Türkçe yazılarda ziyaretçiye her zaman "siz" diye hitap et (size, siteniz, yazın). "Teklif al" gibi kısa düğme adları olduğu gibi kalır.
