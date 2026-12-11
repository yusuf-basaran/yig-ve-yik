# YIĞ & YIK

Sallanan tahta bir platformun üstüne saçma eşyalar yığıp hedef yükseklik çizgisinde **3 saniye sabit kalmaya** çalıştığınız, yayıncılar ve izleyiciler için tasarlanmış **2D fizik kule oyunu**.

Harici görsel, ses veya derleme adımı yoktur; tamamen HTML, CSS, vanilla JavaScript, Matter.js, Web Audio API ve kodla üretilmiş SVG varlıklardan oluşur.

## Özellikler

- **16 Özgün SVG Eşya & 4 Durumlu Canlı Gözler:** Lastik Ördek, Karpuz, Piyano, Buzdolabı, Kedi, Çapa, Balon, Pizza Kutusu, Muz, Tuğla, Lastik Top, Çaydanlık, Simit, Bavul, Sandalye ve Kaktüs Saksısı — her biri duruma göre değişen dinamik Canvas göz ifadeleriyle (`normal`, `falling`, `dizzy`, `happy`).
- **60 Hz Sabit Zaman Adımlı Fizik:** 60, 120 ve 144 Hz ekranlarda aynı fizik hızı; `Matter.js` yerel kopyası (`vendor/matter.min.js`) ve CDN yedeği.
- **Ekrana Ölçekleme & Mobil Destek:** 1280×720 (16:9) letterbox ölçekleme (`devicePixelRatio <= 2`), dikey telefon uyarısı, otomatik açılan yarı şeffaf dokunmatik butonlar ve sürükle-bırak kontrolü.
- **Canlı Sohbet Entegrasyonu (Twitch, Kick & TikTok):** 10 saniyelik `!1`, `!2`, `!3` eşya oylaması, platform renkli izleyici isim etiketleri ve bekleme süreli sabotaj komutları (`!ruzgar`, `!deprem`, `!agir`).
  - **Twitch (`justinfan`):** Şifre/OAuth gerekmeden doğrudan `wss://irc-ws.chat.twitch.tv:443` üzerinden bağlanır.
  - **Kick:** Doğrudan kanal adı veya numeric Chatroom ID üzerinden Kick gerçek zamanlı soketine bağlanır; tarayıcı CORS/Cloudflare engeli çıkarsa Chatroom ID veya WebSocket köprüsü (`?bridge=`) kullanabilirsiniz.
  - **TikTok:** **TikFinity / IndoFinity / Social Stream Ninja** WebSocket köprüsüyle bağlanır; sohbet oylamasına ek olarak **hediyeler de otomatik sabotaj tetikler** (küçük hediye -> `!ruzgar`, 10+ jeton -> `!agir`, 50+ jeton -> `!deprem`).
- **3 Zorluk Seviyesi (Kolay / Orta / Zor):**
  - **Kolay:** 4 can, hafif sallanma, 3:00 tur süresi, 2.5 sn sabit kalma.
  - **Orta:** 3 can, dengeli fizik, 2:30 tur süresi, 3.0 sn sabit kalma.
  - **Zor:** 2 can, daha yüksek hedef çizgisi, ilk turdan itibaren rüzgâr ve sert sallanma, 1:55 süre ve **1.4× puan** çarpanı.
- **Yayıncı & OBS Modu:** Yavaş çekim yıkılma tekrarı (son 5 saniye), tarihe bağlı Günlük Meydan Okuma, Düşük Efekt Modu ve gerçek şeffaf arka plan.

## Kontroller

- **Masaüstü:** `Ok` / `A`–`D` veya fare ile yatay yönlendir, `Q` / `E` veya fare tekerleği ile döndür, `Boşluk` / `S` / tıklama ile bırak, `F2` ile fizik hitboxlarını göster/gizle, `P` / `Esc` ile duraklat.
- **Mobil:** Ekrandaki `SOL`, `SAĞ`, `Dön -`, `Dön +`, `BIRAK` butonları veya sürükle-bırak.

## URL Parametreleri (OBS ve Hızlı Başlatma)

- `?obs=1` — OBS Tarayıcı Kaynağı için gerçek şeffaf arka plan ve büyük okunaklı yayıncı arayüzü.
- `?obs=1&channel=kanaladi` — Belirtilen Twitch kanalına otomatik bağlanır.
- `?obs=1&kick=kanaladi` veya `?obs=1&kick=123456` — Kick kanalına veya doğrudan Chatroom ID'sine bağlanır.
- `?obs=1&tiktok=kullanici&bridge=ws://localhost:21213` — TikFinity/IndoFinity/Social Stream Ninja köprüsüyle TikTok yayınına bağlanır.
- `?platform=kick|tiktok|twitch` — Varsayılan platformu açıkça seçer.
- `?zorluk=kolay|orta|zor` (veya `?difficulty=easy|medium|hard`) — Başlangıç zorluk seviyesini ayarlar.
- `?seed=2026-12-11` — Belirli bir tarih/seed ile sabit eşya dizisi başlatır.

## Yardımcı Sayfalar ve Yayınlama

- `index.html` — Ana oyun (doğrudan tarayıcıda veya statik sunucuda açılabilir).
- `art-preview.html` — Tüm SVG çizimleri, göz ifadeleri, platform, arka plan, ikonlar ve efektlerin önizleme sayfası.
- `tools/og-gorsel.html` — Sosyal medya / Discord paylaşımı için `1200×630` PNG (`og-image.png`) üreticisi.

Derleme adımı olmadığı için tüm klasör olduğu gibi **Vercel**, **GitHub Pages** veya **itch.io** üzerine yüklenebilir.

## Geliştirici

Tasarım, çizimler ve kod: **the_beta (Yusuf Başaran)** — [github.com/yusuf-basaran/yig-ve-yik](https://github.com/yusuf-basaran/yig-ve-yik)
