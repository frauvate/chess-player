# Tasarım

**Yön:** Gece yarısı bulunmuş, etiketi sökülmüş bir el konsolu kartuşu. Sert kenarlı, sessiz, biraz tekinsiz. Nostaljik ve şirin değil.

## Kurallar

- Köşe yuvarlaması, bulanık gölge, degrade ve cam efekti yok.
- Derinlik 1-2 piksellik kenar çizgisi ve dither (dama dokusu) ile verilir.
- Piksel estetiği tahta, taşlar, başlıklar ve ikonlarda kullanılır. **Açıklama metinleri pikselli değildir**, çünkü okunması gerekir.
- CRT çizgisi, sürekli glitch ve titreme yok. Bozulma efekti yalnızca mat anında, bir kez oynar.

## Renkler

| Rol | Değer | Kullanım |
|---|---|---|
| Zemin | `#131118` | Sayfa |
| Panel | `#1E1B26` | Ders metni, hamle listesi |
| Koyu kare | `#3A3448` | Tahta |
| Açık kare | `#776E88` | Tahta |
| Kemik | `#EFE6D0` | Beyaz taşlar, ana metin |
| Mürekkep | `#0B0A0F` | Siyah taşlar, konturlar |
| Kül | `#A79FB5` | İkincil metin, siyah taşların kenarı |
| Kükürt | `#E6C72E` | Seçim, yasal hamle, ipucu, ana eylem |
| Kan | `#F0485A` | Şah, tehdit, hata |

Kükürt "yapabileceğin", kan "tehlike" demektir. İkisi de süs olarak kullanılmaz.

Hesaplanan kontrastlar:

| Çift | Oran | Sonuç |
|---|---|---|
| Kemik / zemin | 15.1 | Metin için uygun |
| Kül / panel | 6.7 | Metin için uygun |
| Kan / zemin | 5.2 | Metin için uygun |
| Mürekkep / açık kare | 4.1 | Siyah taş seçilir |
| Mürekkep / koyu kare | 1.7 | **Yetersiz**, siyah taşa kül kenar şart |
| Kükürt / açık kare | 2.9 | **Sınırda**, işarete mürekkep kontur şart |
| Kan / açık kare | 1.3 | **Yetersiz**, işarete mürekkep kontur şart |

Hiçbir durum yalnızca renkle anlatılmaz:

- Seçili taş: köşe işaretleri
- Yardım işaretleri (gidilecek kareler, karartma, rakamlar) Çöz ve Oyna'da ayrı ayrı kapatılır; Oyna'da Orta ve üstünde hiç gösterilmez. İstenen ipucu ve son hamle çerçevesi bu ayara bağlı değildir.
- Yasal hamle: ortada küçük kare
- Alınabilir taş: dört köşede üçgen
- Tehdit: çapraz tarama
- Son hamle: ince iç çerçeve

## Taşlar

- 16×16 piksel, önden görünüş, 6 taş × 2 renk = 12 sprite.
- Beyaz: kemik gövde, mürekkep kontur. Siyah: mürekkep gövde, kül kenar.
- Edgy dokunuş ayrıntıda kalır: atın tek piksellik kan rengi gözü, vezirin kırık tacı, filin yarığı.
- **Siluet testi:** Tek renge boyandığında 6 taş da ayırt edilmeli. Özellikle piyon/fil ve şah/vezir çiftleri kontrol edilir.
- Taşlar özgün çizilir, hazır set kullanılmaz.

### Keskin ölçekleme

Sprite, **cihaz pikselinin** tam katına ölçeklenir. Aksi halde pikseller eşit olmayan boyutlarda görünür.

| Ekran | Bir kare | Ölçek | Sprite |
|---|---|---|---|
| 360 px, 3x | 135 cihaz pikseli | 8 | 128 |
| 390 px, 3x | 146 cihaz pikseli | 9 | 144 |
| Masaüstü, 640 px tahta, 1x | 80 cihaz pikseli | 5 | 80 |

## Tipografi

| Rol | Aday | Not |
|---|---|---|
| Başlık, etiket | Pixelify Sans | Kısa metinler |
| Metin, notasyon, koordinatlar | IBM Plex Mono | Pixelify Sans'ta 5 ve 7 küçük boyda okunmuyor |

Seçim kesinleşmeden `ğ Ğ ş Ş ı İ ö ü ç` karakterleri gerçek boyutta denenir. Büyük harf dönüşümü Türkçe yerel ayarıyla yapılır (`i → İ`). Fontlar projeyle birlikte gelir, çevrimdışı da çalışır.

## Yerleşim

Telefon (dikey):

```
┌──────────────────────┐
│ ÖĞREN / Çatal    4-7 │  durum satırı
├──────────────────────┤
│                      │
│        TAHTA         │  kenardan kenara
│                      │
├──────────────────────┤
│ At iki taşı birden   │
│ tehdit edebilir.     │  açıklama
│ Kareyi bul.          │
│                      │
│ [İpucu]    [Geri al] │  eylemler
├──────────────────────┤
│ ÖĞREN │ ÇÖZ  │ OYNA  │  mod geçişi
└──────────────────────┘
```

Masaüstünde tahta solda, açıklama, hamle listesi ve eylemler sağdadır.

- Sayfa kaymaz. Uzun metin ders adımlarına bölünür.
- Mod değiştirmek önceki moddaki oturumu silmez.
- Dokunma hedefi en az 44 px. Dar ekranda tahta kareleri de bu sınırı korur.
- Telefonda önce dokun-dokun, ek olarak sürükleme. Masaüstünde ayrıca klavye.

## Hareket ve ses

- Taş hareketi 120 ms, kademeli (piksel adımlı).
- Yanlış hamlede taş geri döner, kare bir kez kan rengine geçer.
- Mat: tahta tek seferlik dither ile kararır, mat eden taş aydınlık kalır.
- `prefers-reduced-motion` açıksa hareketler anlık olur.
- Ses kısa ve 8-bit: hamle, alma, şah, mat. Başlangıçta kapalı.

## Metin dili

Kısa, sakin, doğrudan. "Harikasın!" yerine "Doğru. At, şahı ve kaleyi aynı anda tehdit ediyor."
