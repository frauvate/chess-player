# Ürün

Tek kişilik, kişisel bir satranç öğreticisi. iPhone'da ve bilgisayarda aynı ilerlemeyle çalışır.

**Başlangıç seviyesi:** Sıfır. Hiçbir terim ya da kural bilindiği varsayılmaz; her taş ilk kez tanıtılır.

**Temel söz:** Uygulamayı açtığında menüyle değil, kaldığın tahtayla karşılaşırsın.

## İlkeler

1. **Tahta merkezde.** Ders, bulmaca ve maç ayrı sayfalar değil, aynı tahtanın modlarıdır.
2. **Önce dene, sonra oku.** Her kavram önce tahtada bir hamleyle karşına çıkar, açıklama ardından gelir.
3. **Hata malzemedir.** Yanlış yapılan konum kaybolmaz, tekrar destesine girer.
4. **Kısa oturum yeter.** 3 dakikalık bir oturum da anlamlı ilerleme sayılır.
5. **Suçlamaz.** Seri kaybı uyarısı, can sistemi ve bildirim baskısı yok.

## Modlar

| Mod | Ne yapar | Kaldığın yer |
|---|---|---|
| **Öğren** | Kısa, etkileşimli ders adımları | Ders, adım, tahta konumu |
| **Çöz** | Taktik bulmacaları ve hatalarının tekrarı | Açık bulmaca, yapılan hamleler |
| **Oyna** | Ayarlanabilir güçte motora karşı maç | Hamle listesi, taraf, motor gücü |

Maç bitince **analiz** açılır. Tüm hamleleri dökmez, en çok 3 kırılma anını gösterir ve bunları tekrar destesine ekler.

## "Kaldığın yerden devam"

- Her hamle ve ders adımı anında cihaza yazılır. "Kaydet" düğmesi yoktur.
- Açılışta son aktif oturum doğrudan yüklenir. Üstte tek satır görünür: `ÖĞREN / Çatal / 4-7`.
- Bilgisayarda başlanan oturum telefonda aynı konumdan sürer.
- İnternet yokken çalışır, bağlantı gelince eşitlenir.

## Müfredat

| Bölüm | Konular |
|---|---|
| 0. Tahta | Koordinatlar, taş hareketleri, alma, taş değerleri |
| 1. Kurallar | Şah, mat, pat, rok, geçerken alma, terfi |
| 2. Güvenlik | Asılı taş, saldırı ve savunma sayma, kârlı değişim |
| 3. Taktik | Çatal, açmaz, şiş, açarak saldırı, son yatay matı |
| 4. Açılışlar | İlkeler, İtalyan, İspanyol, Vezir gambiti, Londra, siyahın cevapları |
| 5. Oyunsonu | Vezir + şah, kale + şah, geçer piyon, kare kuralı, opozisyon, yarma |
| 6. Plan kurma | Kötü taşı iyileştirme, zayıf kare, piyon yapısı, açık sütun, plan soruları |

7\. bölüm (Tekrar) sabit değildir: maç bitince analiz kendiliğinden çalışır, hatalar altı türe ayrılır, en sık yapılan tür başa geçer. Bir konum farklı günlerde iki kez temiz çözülünce düzelmiş sayılır; aynı hata yeni bir maçta yapılırsa tür yeniden açılır.

Bölümler kilitli değildir. Bölüm başlarına atlama testi planlandı, henüz yok.

### Ders adımı türleri

- **Göster:** Tahta hamleyi oynar, tek cümle açıklar.
- **Bul:** Doğru hamleyi sen yaparsın.
- **İşaretle:** Kare veya taş seçersin ("korumasız taşları göster").
- **Seç:** Tahtaya bakıp seçeneklerden birini işaretlersin ("mat mı, pat mı?").
- **Oyna:** Tam kurallarla hamle yaparsın, rakip önceden yazılmış cevabını verir.
- **Sürdür:** Oyunsonunu, en iyi savunan şaha karşı sonuna kadar oynarsın.

### İpucu merdiveni

1. Fikir: "Şah ve kale aynı taştan etkilenebilir mi?"
2. Taş: oynanacak taş işaretlenir.
3. Hamle: çözüm gösterilir, konum tekrar destesine girer.

## İlk sürüm (MVP)

- Tahta: dokunma, sürükleme, yasal hamleler, geri alma
- Öğren: bölüm 0-3
- Çöz: seçilmiş küçük bir bulmaca paketi ve hata tekrarı
- Oyna: birkaç güç seviyesi
- Kaldığın yerden devam, cihazlar arası eşitleme, çevrimdışı kullanım

## Kapsam dışı

Çok oyunculu oyun, sohbet, sıralama tablosu, çoklu kullanıcı, mağaza sürümü, açılış veritabanı. Yapay zekâ ile serbest metinli koçluk da ilk sürümde yok: açıklamalar elle yazılmış metinlerden ve motor verisinden gelir.

## Başarı ölçütü

- Uygulamayı açtıktan sonra tek dokunuşla hamle yapabiliyorum.
- Aynı taktik hatasını bir ay sonra daha az yapıyorum. Bu, tekrar destesindeki başarı oranından ölçülür.
