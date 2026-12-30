# Chess Player

Sıfırdan başlayan biri için kişisel satranç öğreticisi. Tek sayfa, koyu tema, piksel taşlar. Telefona ana ekrandan kurulur, çevrimdışı çalışır ve kaldığın hamleden devam eder.

**Uygulama:** https://chess-player.chess-player.workers.dev

| Öğren | Çöz | Oyna | Analiz |
|---|---|---|---|
| ![Çatal dersi](docs/ekran/ogren.png) | ![At turu](docs/ekran/coz.png) | ![Motora karşı maç](docs/ekran/oyna.png) | ![Maçtaki kırılma anı](docs/ekran/analiz.png) |

![Bilgisayarda İtalyan açılışı dersi](docs/ekran/masaustu.png)

## Ne yapar

**Öğren.** Tahtanın tanıtımından plan kurmaya 7 bölümde 43 etkileşimli ders. Bunlara eklenen Tekrar bölümü sabit değildir: maçlarında en sık yaptığın hatalardan oluşur, düzelttikçe ve yeni hatalar geldikçe değişir.

**Çöz.** Gerçek oyunlardan 580 konum (en iyi hamle, 1-2 hamlede mat), üç dakikalık hızlı tur, kare bulma ve kendi hataların. Ayrıca klasik meydan okumalar: Tek piyon, Sekiz vezir, At turu, Tek taş kalsın.

**Oyna.** Stockfish'e karşı altı güç seviyesi. Maç bitince en önemli hatalar bulunur ve önce sana sorulur: burada daha iyisi neydi?

## Nasıl çalışır

- Her hamle anında cihaza (IndexedDB) yazılır. Uygulama menüyle değil, kaldığın tahtayla açılır.
- İki cihaz, hesap açmadan rastgele bir anahtarla eşitlenir. Sunucu anahtarın yalnızca özetini saklar.
- Ders ve bulmacalar arayüzden ayrı veridir. Testler her adımın yasal, çözülebilir ve anlatımıyla uyumlu olduğunu denetler.
- Şah + tek taş oyunsonlarında rakip, cihazda hesaplanan kesin bir tabloyla en uzun dayanan hamleyi oynar.

```
src/core/      kurallar, bulmaca, analiz, oyunsonu tablosu (arayüzsüz)
src/content/   dersler, bulmacalar, meydan okumalar
src/board/     tahta ve piksel taşlar
src/modes/     Öğren, Çöz, Oyna ekranları
src/engine/    Stockfish bağlantısı
src/storage/   yerel kayıt ve eşitleme
worker/        eşitleme sunucusu (Cloudflare Worker + D1)
docs/          ürün, tasarım ve mimari kararları
```

React 19, TypeScript, Vite, Zustand, chess.js, Vitest.

## Çalıştırma

```bash
npm install
npm run dev     # geliştirme
npm test        # testler
npm run build   # dist/ klasörüne derler
```

Kendi Cloudflare hesabında yayınlamak için `npx wrangler d1 create <ad>` ile bir veritabanı aç, adını ve kimliğini `wrangler.jsonc` dosyasına yaz, `npx wrangler d1 migrations apply <ad> --remote` çalıştır, sonra `npm run deploy`. Eşitleme dışındaki her şey sunucusuz da çalışır.

## Kaynaklar

- Motor: [Stockfish.js](https://github.com/nmrugg/stockfish.js), GPL-3.0. Dosyalar değiştirilmeden `public/engine/` altında, lisans metniyle birlikte.
- Bulmacalar: [Lichess açık veritabanı](https://database.lichess.org/), CC0.
- Yazı tipleri: Pixelify Sans ve IBM Plex Mono, SIL Open Font License.
- Taş çizimleri bu projeye özgüdür.

## Lisans

Bu proje öğrenmek için yapıldı ve açık kaynaktır: [GPL-3.0](LICENSE) ya da sonrası. Kullanabilir, değiştirebilir ve paylaşabilirsin; değiştirdiğin sürümü dağıtırsan kaynağını aynı lisansla açman gerekir.
