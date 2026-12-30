import type { Lesson, PlayStep } from '../core/lesson.ts'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

type Turn = [san: string, reply: string | undefined, text: string, where: string]

/** Aynı açılışı iki kez kurar: önce her hamle anlatılarak, sonra ezberden. */
function opening(name: string, line: Turn[], done: string): { guided: PlayStep; solo: PlayStep } {
  return {
    guided: {
      id: 'kur', kind: 'play', board: START, text: '', hint: '', wrong: '', done,
      turns: line.map(([san, reply, text, where]) => ({
        goal: [san], reply, text, hint: where, wrong: `Bu açılışta sıradaki hamle başka. ${where}`,
      })),
    },
    solo: {
      id: 'tekrar', kind: 'play', board: START,
      text: `Şimdi ${name} baştan, anlatımsız kur.`,
      hint: '', wrong: '',
      done: `Doğru. ${line.length} hamleyi kendin buldun.`,
      turns: line.map(([san, reply, , where]) => ({
        goal: [san], reply, hint: where, wrong: 'Sıradaki hamle bu değil. Hatırlamazsan ipucu al.',
      })),
    },
  }
}

const italian = opening('İtalyan açılışını', [
  ['e4', 'e5', 'Merkeze bir piyonla gir: e4. Bu hamle filinin ve vezirinin de yolunu açar.', 'e2 piyonunu iki kare sür.'],
  ['Nf3', 'Nc6', 'Atını f3’e çıkar. Hem gelişirsin hem e5 piyonuna saldırırsın.', 'Sağdaki atı f3’e götür.'],
  ['Bc4', 'Bc5', 'Siyah piyonunu atıyla korudu. Filini c4’e çıkar: siyahın zayıf noktası f7’ye bakar.', 'Açık kare filini c4’e götür.'],
  ['c3', 'Nf6', 'c piyonunu bir kare sür. İleride d4 ile merkezi genişletmeye hazırlanır.', 'c2 piyonunu bir kare sür.'],
  ['d3', 'd6', 'Siyah at e4’e saldırdı. d3 ile piyonunu koru.', 'd2 piyonunu bir kare sür.'],
  ['O-O', undefined, 'Şah ile kale arası boş. Rok yap.', 'Şahını g1’e götür.'],
], 'İtalyan açılışını kurdun. Merkezde piyon, dışarıda iki taş, şah güvende.')

const spanish = opening('İspanyol açılışını', [
  ['e4', 'e5', 'İlk hamle yine e4.', 'e2 piyonunu iki kare sür.'],
  ['Nf3', 'Nc6', 'Atı f3’e çıkar, e5’e saldır.', 'Sağdaki atı f3’e götür.'],
  ['Bb5', 'a6', 'İtalyan’dan farkı burada: fil b5’e gider ve e5’i koruyan ata baskı yapar.', 'Açık kare filini b5’e götür.'],
  ['Ba4', 'Nf6', 'Siyah piyonla filine saldırdı. Baskıyı bırakmadan geri çekil: a4.', 'Fili aynı çaprazda bir kare geri al.'],
  ['O-O', undefined, 'e4 saldırı altında ama rok yapmak iyi bir cevap. Şahını güvene al.', 'Şahını g1’e götür.'],
], 'İspanyol açılışını kurdun. Yüzyıllardır en çok oynanan açılışlardan biri.')

const queens = opening('Vezir gambitini', [
  ['d4', 'd5', 'Bu kez merkeze vezirin önündeki piyonla gir: d4.', 'd2 piyonunu iki kare sür.'],
  ['c4', 'e6', 'c piyonunu iki kare sür ve d5’e yandan saldır. Bir piyon sunuyorsun, buna gambit denir.', 'c2 piyonunu iki kare sür.'],
  ['Nc3', 'Nf6', 'Siyah almadı, d5’i sağlamlaştırdı. Atını c3’e çıkar, d5’e bir saldıran daha ekle.', 'Soldaki atı c3’e götür.'],
  ['Bg5', 'Be7', 'Filini g5’e çıkar. f6’daki atın arkasında vezir var: bu bir açmaz.', 'Koyu kare filini g5’e götür.'],
  ['e3', 'O-O', 'e3 ile merkezini destekle ve öteki filinin yolunu aç.', 'e2 piyonunu bir kare sür.'],
  ['Nf3', undefined, 'Son atını da çıkar.', 'Sağdaki atı f3’e götür.'],
], 'Vezir gambitini kurdun. Üç hafif taşın oyunda, d5 baskı altında.')

const london = opening('Londra sistemini', [
  ['d4', 'd5', 'd4 ile başla.', 'd2 piyonunu iki kare sür.'],
  ['Bf4', 'Nf6', 'Filini hemen f4’e çıkar. Birazdan e3 oynayınca içeride kalmasın.', 'Koyu kare filini f4’e götür.'],
  ['e3', 'e6', 'Şimdi e3. d4’ü destekler, öteki filin yolunu açar.', 'e2 piyonunu bir kare sür.'],
  ['Nf3', 'Bd6', 'Atını f3’e çıkar.', 'Sağdaki atı f3’e götür.'],
  ['Bg3', 'O-O', 'Siyah fil seninkine saldırdı. g3’e çekil. Siyah orada alırsa h piyonunla geri alırsın.', 'Fili aynı çaprazda bir kare geri al.'],
  ['Bd3', 'c5', 'Öteki filini d3’e çıkar. Siyahın şah kanadına bakar.', 'Açık kare filini d3’e götür.'],
  ['c3', undefined, 'Siyah merkezine saldırdı. c3 ile d4’ü destekle.', 'c2 piyonunu bir kare sür.'],
], 'Londra sistemini kurdun. c3, d4, e3 piyonları bir üçgen oluşturur ve rakip ne oynarsa oynasın kurulum pek değişmez.')

export const CHAPTER_4: Lesson[] = [
  {
    id: 'ilkeler', icon: 'p', title: 'Açılış ilkeleri', summary: 'İlk on hamlenin üç işi',
    steps: [
      {
        id: 'merkez', kind: 'tap', board: START.split(' ')[0], targets: ['d4', 'e4', 'd5', 'e5'],
        text: 'Açılışta üç işin var: merkezi tut, taşlarını çıkar, şahını güvene al. Merkez, tahtanın tam ortasındaki dört karedir. Onlara dokun.',
        hint: 'd ve e sütunları, 4. ve 5. yatay.',
        wrong: '{kare} merkezde değil. Tam ortadaki dört kareyi ara.',
        done: 'Doğru. Merkezdeki taş her yere yetişir.',
      },
      {
        id: 'ilk-hamle', kind: 'play', board: START, turns: [{ goal: ['e4', 'd4'] }],
        text: 'Birinci iş: merkeze bir piyonla gir.',
        hint: 'd ya da e piyonunu iki kare sür.',
        wrong: 'Bu oynanabilir ama merkeze girmiyor. d4 ya da e4 ile başla.',
        done: 'Doğru. En çok oynanan iki ilk hamle bunlar.',
      },
      {
        id: 'gelistir', kind: 'play', board: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        turns: [{ goal: ['Nf3', 'Nc3', 'Bc4', 'Bb5', 'Be2', 'Ne2'] }],
        text: 'İkinci iş: bir at ya da fil çıkar.',
        hint: 'Atı f3’e çıkarırsan e5’e de saldırırsın.',
        wrong: 'Bir at ya da filini, kendi piyonlarının önünü kesmeden merkeze yakın bir kareye çıkar.',
        done: 'Doğru. En sık oynananı at f3: gelişirken saldırır.',
      },
      {
        id: 'erken-vezir', kind: 'choice', board: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR',
        options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Beyaz ikinci hamlede vezirini çıkarmış. Bu genelde iyi bir alışkanlık mı?',
        wrong: 'Siyah her yeni taşını çıkarırken vezire saldırabilir.',
        done: 'Doğru. Vezir kaçarken rakip taşlarını çıkarır. Önce atlar ve filler.',
      },
      {
        id: 'guven', kind: 'play', board: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5', turns: [{ goal: ['O-O'] }],
        text: 'Üçüncü iş: şahını güvene al.',
        hint: 'Kısa rok yolu açık. Şahını g1’e götür.',
        wrong: 'Olur, ama burada istenen rok. Şahını g1’e götür.',
        done: 'Doğru. Üç iş de tamam.',
      },
    ],
  },
  {
    id: 'italyan', icon: 'b', title: 'İtalyan açılışı', summary: 'e4, at f3, fil c4',
    steps: [
      italian.guided,
      {
        id: 'fikir', kind: 'tap', board: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R', targets: ['f7'],
        text: 'c4’teki filin bakışını izle. Siyahın hangi piyonunu hedefliyor?',
        hint: 'Çapraz: d5, e6 ve sonrası.',
        wrong: 'O değil. Çaprazı sonuna kadar izle.',
        done: 'Doğru. f7’yi başta yalnızca şah korur, bu yüzden siyahın en zayıf noktasıdır.',
      },
      italian.solo,
    ],
  },
  {
    id: 'ispanyol', icon: 'n', title: 'İspanyol açılışı', summary: 'Fil b5’e',
    steps: [
      spanish.guided,
      {
        id: 'fikir', kind: 'tap', board: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R', targets: ['c6'],
        text: 'e5 piyonuna atın saldırıyor. Onu şu an hangi siyah taş koruyor?',
        hint: 'Filinin baktığı taş.',
        wrong: 'O değil. Sen e5’i alırsan kim geri alır?',
        done: 'Doğru. Savunucuya baskı: önceki bölümdeki fikrin aynısı.',
      },
      spanish.solo,
    ],
  },
  {
    id: 'vezir-gambiti', icon: 'q', title: 'Vezir gambiti', summary: 'd4 ve c4',
    steps: [
      queens.guided,
      {
        id: 'kabul', kind: 'play', board: 'rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
        turns: [
          { goal: ['e3'], reply: 'Nf6' },
          { goal: ['Bxc4'], text: 'Piyon hâlâ orada. Geri al.', hint: 'Açık kare filin c4’ü görüyor.', wrong: 'c4’teki piyonu filinle al.' },
        ],
        text: 'Siyah sunduğun piyonu alırsa kaybetmezsin. e piyonunu bir kare sür: filinin yolu açılır.',
        hint: 'e2 piyonunu e3’e sür.',
        wrong: 'e piyonunu bir kare sür, filinin yolu açılsın.',
        done: 'Doğru. Piyonunu geri aldın, üstelik filin de gelişti.',
      },
      queens.solo,
    ],
  },
  {
    id: 'londra', icon: 'b', title: 'Londra sistemi', summary: 'Her şeye aynı kurulum',
    steps: [london.guided, london.solo],
  },
  {
    id: 'cevaplar', icon: 'p', title: 'Siyahın cevapları', summary: 'e5 dışındaki yollar',
    steps: [
      {
        id: 'sicilya', kind: 'play', board: START, text: '', hint: '', wrong: '',
        done: 'Doğru. Siyah yandan savaşır, sen daha hızlı gelişirsin. Çok sık oynanan, keskin bir savunmadır.',
        turns: [
          { goal: ['e4'], reply: 'c5', text: 'e4’e siyah her zaman e5 demez. e4 oyna, cevabı gör.', hint: 'e2 piyonunu iki kare sür.', wrong: 'e4 ile başla.' },
          { goal: ['Nf3'], reply: 'd6', text: 'c5: bu Sicilya savunması. Atını f3’e çıkar, d4’ü hazırla.', hint: 'Sağdaki atı f3’e götür.', wrong: 'Atını f3’e çıkar.' },
          { goal: ['d4'], reply: 'cxd4', text: 'Merkezi aç: d4.', hint: 'd2 piyonunu iki kare sür.', wrong: 'd piyonunu iki kare sür.' },
          { goal: ['Nxd4'], reply: 'Nf6', text: 'Piyonu atınla geri al.', hint: 'At f3’ten d4’e.', wrong: 'd4’teki piyonu atınla al.' },
          { goal: ['Nc3'], text: 'Siyah e4’e saldırdı. Öteki atını çıkararak koru.', hint: 'Soldaki atı c3’e götür.', wrong: 'e4’ü atınla koru: c3.' },
        ],
      },
      {
        id: 'fransiz', kind: 'show', board: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR', marks: ['e6', 'd5'],
        text: 'Siyah önce e6, sonra d5 oynarsa bu Fransız savunmasıdır. Sağlamdır, ama c8’deki siyah fil e6 piyonunun arkasında kalır.',
      },
      {
        id: 'caro', kind: 'show', board: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR', marks: ['c6', 'd5'],
        text: 'Önce c6, sonra d5 gelirse bu Caro-Kann savunmasıdır. Yine d5’i destekler, ama c8’deki filin yolunu kapatmaz.',
      },
      {
        id: 'hangisi', kind: 'choice', board: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR',
        options: ['Sicilya', 'Fransız', 'Caro-Kann'], answer: 'Sicilya',
        text: 'Siyah e4’e böyle cevap verdi. Hangi savunma?',
        wrong: 'Siyah c piyonunu iki kare sürmüş.',
        done: 'Doğru. c5, Sicilya.',
      },
      {
        id: 'hangisi-2', kind: 'choice', board: 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR',
        options: ['Sicilya', 'Fransız', 'Caro-Kann'], answer: 'Fransız',
        text: 'Peki bu?',
        wrong: 'Siyah e piyonunu yalnızca bir kare sürmüş.',
        done: 'Doğru. e6, Fransız. Hangisi gelirse gelsin ilkeler aynı: merkez, gelişim, rok.',
      },
    ],
  },
]
