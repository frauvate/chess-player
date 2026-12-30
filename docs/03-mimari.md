# Mimari

## Teknoloji kararları

Sürümler 30.12.2026'da npm üzerinden kontrol edildi.

| Konu | Karar | Gerekçe |
|---|---|---|
| Temel | React 19, TypeScript, Vite 8 | Sunucu tarafı render gerekmiyor |
| PWA | vite-plugin-pwa | Kurulum ve çevrimdışı önbellek |
| Kurallar | chess.js (BSD-2) | Yasal hamle, FEN, PGN |
| Motor | stockfish (GPL-3.0), lite tek iş parçacıklı sürüm | Özel sunucu başlığı gerektirmez, Web Worker'da çalışır |
| Tahta | Kendi bileşenimiz | Piksel ölçekleme ve ders işaretleri tam kontrol ister |
| Durum | Zustand | Küçük, React dışından da erişilebilir |
| Yerel kayıt | IndexedDB (idb) | Çevrimdışı ana kaynak |
| Tekrar | Kendi basit takvimimiz | 1, 3, 7, 16, 35 günlük aralıklar; cevap kaydından hesaplanır (`core/puzzle.ts`) |
| Barındırma, eşitleme | Cloudflare (statik dosyalar, Worker, D1) | Uygulama ve eşitleme tek yerde |

Lite motor yaklaşık 1,8 MB. İlk maçta indirilir, açılışı bekletmez.

Motor değiştirilmeden, lisans metni ve kaynak bağlantısıyla birlikte dağıtılır (`public/engine/`). Uygulama onunla yalnızca Web Worker üzerinden, UCI metin komutlarıyla konuşur.

## Katmanlar

```
Arayüz (React)       tahta, paneller, modlar
      │
Oturum (Zustand)     aktif mod, konum, adım
      │
Çekirdek (saf TS)    kurallar, ders yürütücü, tekrar, analiz
      │
Altyapı              IndexedDB │ motor Worker │ eşitleme
```

Çekirdek React'e bağımlı değildir, bu yüzden arayüzsüz test edilir.

Önerilen klasörler:

```
src/
  board/      tahta, sprite, işaretler
  modes/      learn, solve, play
  core/       kurallar, ders yürütücü, tekrar
  engine/     Stockfish worker bağlantısı
  storage/    IndexedDB, eşitleme
  content/    dersler ve bulmacalar (JSON)
worker/       eşitleme API'si
```

## Veri modeli

| Kayıt | İçerik | Birleştirme |
|---|---|---|
| `session` (mod başına bir) | Mod, kaynak kimliği, başlangıç FEN, hamleler, adım | Son yazan kazanır |
| `app` | Son aktif mod | Son yazan kazanır |
| `lessonProgress` | Ders, tamamlanan adımlar | Adımların birleşimi |
| `progress:reviews-YYYY-AA` | Konum, sonuç, tarih | Yalnızca eklenir |
| `progress:game-*` | Bir maçın kırılma anları | Yalnızca eklenir |
| `progress:puzzles`, `progress:scores`, `progress:challenges` | Çözülenler, rekorlar, biten meydan okumalar | Yalnızca eklenir |
| `settings` | Ses, hareket, koordinatlar | Son yazan kazanır |

- Konum tek başına FEN olarak değil, **başlangıç FEN + hamle listesi** olarak saklanır. Geri alma ve üç tekrar kuralı buna bağlıdır.
- Tekrar takvimi saklanmaz, `reviewLog`'dan hesaplanır. İki cihazın kayıtları böylece çakışmaz.
- Her kayıtta `id`, `updatedAt`, `schemaVersion` bulunur.

## Eşitleme

1. Değişiklik önce IndexedDB'ye, sonra gönderim kuyruğuna yazılır.
2. Kuyruk; değişiklikten kısa süre sonra, uygulama arka plana geçerken ve bağlantı gelince gönderilir.
3. Uygulama açılırken ve öne gelirken yeni kayıtlar çekilir.
4. Arayüz ağı beklemez. Yerel oturum hemen açılır.
5. Sen hamle yapmadan daha yeni bir oturum gelirse tahta ona geçer. Hamle yaptıysan hangisinden devam edeceğin sorulur.

Arka plana geçerken gönderim garanti değildir. Bu yüzden asıl gönderim her değişiklikten sonra yapılır.

Her tur önce çeker, sonra gönderir. Böylece başka cihazdaki oturum habersiz ezilmez. İlerleme kayıtları sunucuda birleştirilir, oturumda son yazan kazanır. Adres herkese açık olduğu için sunucu en fazla 10 anahtar kabul eder. `ALLOW_NEW_KEYS` "true" değilse yeni anahtar hiç verilmez; yayındaki sürümde kapalıdır.

### Kimlik

Hesap ve parola yok. İlk cihaz 16 karakterlik, rastgele bir **eşleştirme anahtarı** üretir, ikinci cihaza bir kez girilir. Sunucu anahtarın yalnızca özetini saklar.

- iPhone'da ana ekrandaki uygulama ile Safari'nin depoları ayrıdır. Anahtar, ana ekrana eklenen uygulamanın **içinde** girilmelidir.
- Anahtar kaybolursa bağlı bir cihazdan yeniden görüntülenir. JSON dışa aktarma henüz yok.

## Motor gücü

Stockfish'in düşük ayarları bile yeni başlayana sert gelebilir. Son seviye dışındakilerde bütün aday hamleler puanlanır, kayba göre ağırlıklı rastgele biri seçilir (`src/core/bot.ts`). Açılışta seçim daraltılır ki ilk hamleler rastgele görünmesin.

Ölçüm (30.12.2026, eşleşme başına 14-15 maç): her seviye bir alttakini %93-100 yendi. Çırak, bedava taşı alan ama plan yapmayan basit bir oyuncuya karşı %93 puan kaybetti. Değerler değişirse ölçüm tekrarlanmalı.

Motor dosyaları `public/engine/` altında, lisansıyla birlikte ve değiştirilmeden durur.

## İçerik

- Dersler `src/content/` altında, arayüzden ayrı TypeScript verisidir: dizilim, adım türü, hedefler, ipuçları, metin. JSON yerine TS seçildi, çünkü yazım hatalarını derleyici yakalar.
- Bulmacalar Lichess'in açık veritabanından seçildi (CC0, 30.12.2026'da doğrulandı): 320 taktik, 260 mat. Ölçüt: beğeni 92+, 1000+ oynanma, temalar ve puan dilimleri dengeli. `src/content/puzzles.json`.
- Otomatik test her adımı açar: dizilim geçerli mi, hedefe ulaşılabiliyor mu, "bütün kareler" cevabı kurallarla aynı mı?
- Taş tanıtım dersleri şahsız konumlar kullandığı için `core/position.ts` içindeki sade kurallarla çalışır. Bölüm 1'in `play` adımları ise `core/play.ts` üzerinden chess.js ile tam kurallarla oynanır; rakibin cevapları ders verisinde yazılıdır.

## Yol haritası

**Durum (31.12.2026):** Bütün aşamalar yayında. Yayınlama: `npm run deploy`. Ders yürütücü ve bölüm 0-6 hazır, müfredat tamam. Bölüm 7 (Tekrar) `core/topics.ts` ile kayıtlı hatalardan hesaplanır, ayrı kayıt tutmaz. `finish` adımlarında savunma ve ipucu `core/endgame.ts` içindeki kesin tablodan gelir (şah + vezir/kale/piyon, çevrimdışı). Yeni ders kuralı: bir adım, henüz öğretilmemiş bir taşın hareketini bilmeyi gerektirmemeli. Oyna modu (aşama 6) hazır, maç analizi (`core/analysis.ts`) kazanma şansını en çok düşüren en fazla 3 hamleyi bulur. Çöz modu (aşama 7) hazır: En iyi hamle, Mat bul, Hızlı tur, Kare bul, Hatalarım. Meydan okumalar (`core/challenge.ts`, `content/challenges.ts`): Tek piyon, Sekiz vezir, At turu, Tek taş kalsın; alma konumları üretildi, çözülebilirlikleri testte denetlenir.

| Aşama | Çıktı | Bitti sayılması için |
|---|---|---|
| 1. Görsel deneme | Sprite'lar, renkler, statik tahta | Gerçek telefonda net, siluet testi geçiyor |
| 2. Oynanabilir tahta | Tüm kurallar, dokunma, geri alma | Rok, geçerken alma, terfi testli |
| 3. Kalıcılık ve PWA | Otomatik kayıt, kurulum, çevrimdışı | Uygulama kapatılıp uçak modunda açılınca aynı konum |
| 4. Eşitleme | Worker, D1, eşleştirme | Bilgisayardaki oturum telefonda sürüyor |
| 5. Öğren | Ders yürütücü, bölüm 0-3 | Bir ders ortasında bırakılıp sürdürülüyor |
| 6. Oyna | Motor, seviyeler, analiz | Telefonda arayüz takılmıyor |
| 7. Çöz | Bulmacalar, hata tekrarı | Hatalı konum zamanı gelince dönüyor |

Kalıcılık ve eşitleme derslerden önce gelir. Uygulamanın ana sözü bu olduğundan, sonraki modlar hazır bir temele oturur.

## Riskler

| Risk | Önlem |
|---|---|
| Ders içeriği yazmak koddan uzun sürer | Önce 3 dersle biçimi sına, sonra çoğalt |
| Piksel taşlar küçük ekranda karışır | Aşama 1 gerçek telefonda onaylanmadan ilerleme |
| Motor telefonu ısıtır | Düşünme süresini sınırla, arka planda durdur |
| Şema değişikliği ilerlemeyi bozar | `schemaVersion` ve geçiş testleri |
