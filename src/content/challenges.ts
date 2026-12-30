import type { Level } from '../core/challenge.ts'
import type { PieceType } from '../core/position.ts'
import data from './captures.json'

export type ChallengeId = 'pawn' | 'queens' | 'tour' | 'solo'
export type Challenge = { id: ChallengeId; icon: PieceType; title: string; summary: string; levels: Level[] }

const pawn = (i: number, text: string, hint: string, done: string): Level =>
  ({ id: `piyon-${i + 1}`, kind: 'pawn', board: data.pawn[i], text, hint, done })
const solo = (i: number, text: string, hint: string, done: string): Level =>
  ({ id: `solo-${i + 1}`, kind: 'solo', board: data.solo[i], text, hint, done })

const TOUR_HINT = 'En küçük rakamlı kareye git. Çıkışı az olan kareler sona kalırsa ulaşılmaz olur.'

export const CHALLENGES: Challenge[] = [
  {
    id: 'pawn', icon: 'p', title: 'Tek piyon', summary: 'Bir piyon hepsini alır',
    levels: [
      pawn(0, 'Tek bir piyonun var ve her hamlede bir taş almak zorundasın. Siyah hiç oynamaz. Hepsini topla.',
        'Piyon çapraz alır, bir kare ileriye.', 'Doğru. Piyon düz gider ama çapraz alır.'),
      pawn(1, 'Piyon son yataya varınca vezir olur ve almaya vezir gibi devam eder. Bu kez yol çatallanıyor.',
        'Piyon geri dönemez. Önünde iki taş varsa, geride kalacak olanı sonra vezir alabilir mi?', 'Doğru. Geride bıraktığını vezir topladı.'),
      pawn(2, 'Aynı kural: her hamlede bir taş. Önce piyonun nerede vezir olacağına karar ver.',
        'Vezir düz ve çapraz gider, ama her hamlesi bir taş almalı.', 'Doğru. Sonu baştan planladın.'),
      pawn(3, 'On bir taş. Tek başına duran taşlara dikkat et, onlara nereden ulaşacaksın?',
        'En uzaktaki taşı bul. Büyük ihtimalle en son o alınır.', 'Doğru. Tersten düşünmek burada işe yarar.'),
      pawn(4, 'Son seviye: on üç taş.',
        'Vezir önündeki ilk taşı alır, arkasındakine atlayamaz. Sıra önemli.', 'Hepsi bir piyondan. Bu meydan okuma tamam.'),
    ],
  },
  {
    id: 'queens', icon: 'q', title: 'Sekiz vezir', summary: 'Hiçbiri ötekini görmesin',
    levels: [
      {
        id: 'vezir-4', kind: 'queens', size: 4, given: [], guide: true,
        text: '4×4 tahtaya 4 vezir koy, hiçbiri ötekini görmesin. Dokununca vezir gelir, yine dokununca kalkar. Karartılan kareler tutulmuş.',
        hint: 'Köşeden başlama. Her sütuna tam bir vezir düşer.',
        done: 'Doğru. Vezirler birbirine at hamlesi uzaklığında durdu.',
      },
      {
        id: 'vezir-6', kind: 'queens', size: 6, given: [], guide: true,
        text: '6×6 tahtaya 6 vezir. Her sütunda ve her yatayda tam bir vezir olacak.',
        hint: 'Yeni veziri öncekinden bir at hamlesi uzağa koymayı dene. Takılırsan son koyduğunu kaldır.',
        done: 'Doğru. Deneyip geri almak burada hata değil, yöntemin kendisi.',
      },
      {
        id: 'vezir-8a', kind: 'queens', size: 8, given: ['a1', 'b5', 'c8', 'd6'], guide: true,
        text: 'Sekiz vezirin dördü yerinde. Siyah görünenler sabit, kalan dördünü sen koy.',
        hint: 'En az boş karesi kalan sütundan başla.',
        done: 'Doğru. En dar yerden başlamak denemeleri azaltır.',
      },
      {
        id: 'vezir-8', kind: 'queens', size: 8, given: [], guide: true,
        text: 'Asıl bulmaca: boş tahtaya sekiz vezir. 1848’den beri soruluyor.',
        hint: 'Sütun sütun ilerle. Bir sütunda yer kalmadıysa bir önceki veziri oynat.',
        done: 'Doğru. Klasik bulmacayı çözdün.',
      },
      {
        id: 'vezir-8b', kind: 'queens', size: 8, given: [], guide: false,
        text: 'Bu kez karartma yok, çizgileri sen göreceksin. 92 farklı çözüm var. Kaç tanesini bulabilirsin?',
        hint: 'Bulduğun bir çözümü yana çevirirsen ya da aynadan bakarsan yeni bir çözüm çıkar.',
        done: 'Doğru. Bütün çizgileri kendin gördün.',
      },
    ],
  },
  {
    id: 'tour', icon: 'n', title: 'At turu', summary: 'Her kareye bir kez',
    levels: [
      {
        id: 'tur-3x4', kind: 'tour', files: 4, ranks: 3, start: 'a1', guide: true,
        text: 'Atı her kareye tam bir kez uğrat. Rakam, o kareden sonra kaç çıkışın kalacağını söyler.',
        hint: TOUR_HINT, done: 'Doğru. En küçük rakam kuralı 1823’ten beri kullanılıyor.',
      },
      {
        id: 'tur-5', kind: 'tour', files: 5, ranks: 5, start: 'a1', guide: true,
        text: '5×5 tahta, 25 kare. Kenar ve köşelerin çıkışı azdır, onları erken topla.',
        hint: TOUR_HINT, done: 'Doğru. Köşeler sona kalmadı.',
      },
      {
        id: 'tur-6', kind: 'tour', files: 6, ranks: 6, start: 'a1', guide: true,
        text: '6×6 tahta, 36 kare. İki rakam eşitse kenara yakın olanı dene.',
        hint: TOUR_HINT, done: 'Doğru. Kural büyüyen tahtada da işliyor.',
      },
      {
        id: 'tur-8', kind: 'tour', files: 8, ranks: 8, start: 'a1', guide: true,
        text: 'Bütün tahta: 64 kare. Acele etme, yarıda bırakırsan kaldığın yerden sürer.',
        hint: TOUR_HINT, done: 'Doğru. At bütün tahtayı dolaştı.',
      },
      {
        id: 'tur-8b', kind: 'tour', files: 8, ranks: 8, start: 'd4', guide: false,
        text: 'Yine 64 kare, bu kez ortadan ve rakamsız. Çıkışları sen sayacaksın.',
        hint: 'Gitmeden önce her adayın kaç çıkışı kaldığını say, en azını seç.',
        done: 'Doğru. Bu meydan okuma tamam.',
      },
    ],
  },
  {
    id: 'solo', icon: 'r', title: 'Tek taş kalsın', summary: 'Kendi taşların birbirini alır',
    levels: [
      solo(0, 'Rakip yok: taşların birbirini alır ve sonunda yalnızca şah kalır. Her hamle bir taş almalı.',
        'Kaleler aynı yatayda birbirini görüyor.', 'Doğru. Son alan şah oldu.'),
      solo(1, 'Bir kural daha: bir taş en fazla iki kez alabilir. Hakkı biten taş siyaha döner. Şah alınamaz.',
        'Hangi taşı yalnızca bir taş alabiliyor? Oradan başla.', 'Doğru. Hakları boşa harcamadın.'),
      solo(2, 'Beş taş. Ortada toplanmaya çalış, uzaktaki taş yalnız kalmasın.',
        'Vezir ve kale uzağa yetişir. Onları erken harcama.', 'Doğru. Uzaktaki taşı önce getirdin.'),
      solo(3, 'Altı taş, üçü piyon. Piyon yalnızca ileri çapraz alır.',
        'Piyonları alan olarak değil, alınan olarak düşün.', 'Doğru. Zayıf taşlar önce gitti.'),
      solo(4, 'Yedi taş. İlk hamleden önce son hamleyi hayal et: şah neyi, nerede alacak?',
        'Şahtan geriye doğru düşün.', 'Doğru. Tersten planladın.'),
      solo(5, 'Son seviye: sekiz taş.',
        'Tek başına kalan taş var mı? Her hamleden önce buna bak.', 'Tek taş kaldı. Bu meydan okuma tamam.'),
    ],
  },
]

export const challengeOf = (id: string): Challenge | undefined => CHALLENGES.find((c) => c.id === id)
