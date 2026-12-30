import type { Lesson } from '../core/lesson.ts'

const EMPTY = '8/8/8/8/8/8/8/8'
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'

export const CHAPTER_0: Lesson[] = [
  {
    id: 'tahta',
    icon: 'p',
    title: 'Tahta',
    summary: 'Kareler ve adları',
    steps: [
      {
        id: 'giris', kind: 'show', board: EMPTY,
        text: 'Oyun bu tahtada geçer: 8 satır, 8 sütun, 64 kare. Kareler bir açık, bir koyu dizilir.',
      },
      {
        id: 'sutun', kind: 'show', board: EMPTY,
        marks: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8'],
        text: 'Yukarı doğru uzanan şeritlere sütun denir. Soldan sağa a’dan h’ye harf alırlar. İşaretli olan, e sütunu.',
      },
      {
        id: 'yatay', kind: 'show', board: EMPTY,
        marks: ['a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4'],
        text: 'Yana uzanan şeritlere yatay denir. Alttan üste 1’den 8’e numaralanırlar. İşaretli olan, 4. yatay.',
      },
      {
        id: 'e4', kind: 'tap', board: EMPTY, targets: ['e4'],
        text: 'Bir karenin adı, sütun harfi ile yatay numarasının birleşimidir. e4 karesine dokun.',
        hint: 'Alt kenarda e harfini bul, sonra 4. yataya kadar yukarı çık.',
        wrong: 'Orası {kare}. Önce harfi, sonra sayıyı ara.',
        done: 'Doğru. e sütunu ile 4. yatayın kesiştiği kare.',
      },
      {
        id: 'b7', kind: 'tap', board: EMPTY, targets: ['b7'],
        text: 'Bir tane daha: b7.',
        hint: 'b, soldan ikinci sütun.',
        wrong: 'Orası {kare}. b sütununda, üste yakın bir kare arıyorsun.',
        done: 'Doğru. Hamleler de bu adlarla yazılır.',
      },
      {
        id: 'capraz', kind: 'show', board: EMPTY,
        marks: ['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'],
        text: 'Köşeden köşeye değen kareler çapraz oluşturur. Bir çaprazdaki karelerin hepsi aynı renktir.',
      },
      {
        id: 'h1', kind: 'tap', board: EMPTY, targets: ['h1'],
        text: 'Tahta her zaman, sağ alt köşen açık renk olacak şekilde konur. O köşeye dokun.',
        hint: 'h sütunu, 1. yatay.',
        wrong: 'Orası {kare}. Sağ alt köşeyi arıyorsun.',
        done: 'h1 açık renk. Tahta doğru duruyor.',
      },
    ],
  },
  {
    id: 'dizilis',
    icon: 'k',
    title: 'Diziliş',
    summary: 'Altı taş ve başlangıç yerleri',
    steps: [
      {
        id: 'giris', kind: 'show', board: START,
        text: 'Her tarafın 16 taşı var. Sen altta, beyazsın. Beyaz başlar, sonra taraflar sırayla birer hamle yapar.',
      },
      {
        id: 'piyon', kind: 'show', board: START,
        marks: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2'],
        text: 'Öndeki sekiz küçük taş piyon. Diğer taşların önünde bir duvar gibi dizilirler.',
      },
      {
        id: 'kale', kind: 'tap', board: START, targets: ['a1', 'h1'],
        text: 'Kale, tepesi mazgallı bir kuledir ve köşelerde durur. İki beyaz kaleye dokun.',
        hint: 'En alt yatayın iki ucu.',
        wrong: 'Bu kale değil. Beyazın iki köşesine bak.',
        done: 'İki kale, iki köşe.',
      },
      {
        id: 'at', kind: 'tap', board: START, targets: ['b1', 'g1'],
        text: 'Kalelerin yanında atlar durur. İki beyaz ata dokun.',
        hint: 'At başı şeklindeler, köşelerin hemen yanında.',
        wrong: 'Bu at değil. Kalelerin bitişiğine bak.',
        done: 'Doğru, atlar.',
      },
      {
        id: 'fil', kind: 'tap', board: START, targets: ['c1', 'f1'],
        text: 'Atların yanında, başında çapraz bir yarık olan taşlar fil. İki beyaz file dokun.',
        hint: 'Atlardan bir kare içeride.',
        wrong: 'Bu fil değil. Başında yarık olan taşı ara.',
        done: 'Doğru, filler.',
      },
      {
        id: 'vezir', kind: 'tap', board: START, targets: ['d1'],
        text: 'Ortada iki taş kaldı. Sivri uçlu taç takan vezirdir ve kendi renginde kareye konur: beyaz vezir açık kareye. Ona dokun.',
        hint: 'd sütununda, en altta.',
        wrong: 'Bu beyaz vezir değil. Ortadaki iki taştan açık karede olanına bak.',
        done: 'Doğru. Vezir d1’de başlar.',
      },
      {
        id: 'sah', kind: 'tap', board: START, targets: ['e1'],
        text: 'Vezirin yanındaki, tepesinde haç olan taş şah. Oyunun bütün derdi onu korumak. Beyaz şaha dokun.',
        hint: 'Vezirin hemen sağında.',
        wrong: 'Bu beyaz şah değil. Tepesinde haç olan taşı ara.',
        done: 'Doğru. Şah e1’de başlar.',
      },
      {
        id: 'siyah-vezir', kind: 'tap', board: START, targets: ['d8'],
        text: 'Siyahın dizilişi seninkinin karşıdan yansımasıdır. Siyah vezir nerede?',
        hint: 'Vezirler aynı sütunda karşı karşıya başlar.',
        wrong: 'Bu siyah vezir değil. Kendi vezirinin sütununu yukarı takip et.',
        done: 'Doğru. d8, koyu kare: siyah vezir de kendi renginde.',
      },
    ],
  },
  {
    id: 'kale',
    icon: 'r',
    title: 'Kale',
    summary: 'Düz çizgiler',
    steps: [
      {
        id: 'hareket', kind: 'show', board: '8/8/8/8/3R4/8/8/8', showMoves: 'd4',
        text: 'Kale düz gider: yukarı, aşağı, sağa, sola. Yolu boşsa istediği kadar kare ilerler.',
      },
      {
        id: 'ilk', kind: 'reach', board: '8/8/8/8/8/8/8/R7', targets: ['a6'],
        text: 'Kaleyi işaretli kareye götür. Önce kaleye, sonra gideceği kareye dokun. İstersen sürükle.',
        hint: 'Kale ile hedef aynı sütunda.',
        done: 'Doğru. Tek hamlede beş kare.',
      },
      {
        id: 'iki', kind: 'reach', board: '8/8/8/8/8/8/1R6/8', targets: ['b7', 'g7'],
        text: 'Şimdi iki hedef var. İkisine de uğra.',
        hint: 'Önce yukarı, sonra yana.',
        done: 'Doğru. Bir sütun, bir yatay.',
      },
      {
        id: 'engel', kind: 'reach', board: '8/8/8/8/8/P7/8/R7', targets: ['a6'],
        text: 'Kale, taşların üstünden atlayamaz. Önünde kendi piyonun var. Etrafından dolaş.',
        hint: 'Yandaki sütuna geç, yukarı çık, geri dön.',
        done: 'Doğru. Kendi taşların da yolunu keser.',
      },
      {
        id: 'alma', kind: 'reach', board: '8/3p4/8/8/8/3R4/8/8', targets: ['d7'],
        text: 'Rakip taşın karesine girersen onu alırsın: taş tahtadan çıkar, yerine sen geçersin. Siyah piyonu al.',
        hint: 'Piyon kaleyle aynı sütunda, arada engel yok.',
        done: 'Aldın. Almak zorunlu değildir, bir seçenektir.',
      },
      {
        id: 'kareler', kind: 'tap', board: '8/8/3P4/8/3R1n2/8/8/8',
        targets: ['a4', 'b4', 'c4', 'e4', 'f4', 'd5', 'd3', 'd2', 'd1'],
        text: 'Bu kalenin gidebileceği bütün karelere dokun. Yolunda bir beyaz piyon ve bir siyah at var.',
        hint: 'Kendi taşından önce durur. Rakip taşın karesine girer ama ötesine geçemez.',
        wrong: 'Kale {kare} karesine gidemez.',
        done: 'Tamam. Dokuz kare, biri alma.',
      },
    ],
  },
  {
    id: 'fil',
    icon: 'b',
    title: 'Fil',
    summary: 'Çaprazlar',
    steps: [
      {
        id: 'hareket', kind: 'show', board: '8/8/8/8/3B4/8/8/8', showMoves: 'd4',
        text: 'Fil yalnızca çapraz gider. Yolu boşsa istediği kadar ilerler.',
      },
      {
        id: 'ilk', kind: 'reach', board: '8/8/8/8/8/8/8/2B5', targets: ['h6'],
        text: 'Fili işaretli kareye götür.',
        hint: 'c1’den sağ yukarı uzanan çaprazı izle.',
        done: 'Doğru. Bir çapraz boyunca tek hamle.',
      },
      {
        id: 'iki', kind: 'reach', board: '8/8/8/8/8/8/8/5B2', targets: ['c4', 'f7'],
        text: 'İki hedefe de uğra.',
        hint: 'Önce sol yukarı, sonra sağ yukarı.',
        done: 'Doğru.',
      },
      {
        id: 'renk', kind: 'tap', board: '8/8/2pp4/8/6p1/8/8/5B2', targets: ['d6'],
        text: 'Çapraz giden taş, başladığı rengin dışına hiç çıkamaz. Bu fil hangi piyonu asla alamaz?',
        hint: 'Fil açık karede. Koyu karedeki piyonu bul.',
        wrong: '{kare} filin bulunduğu renkte, yani oraya bir gün ulaşabilir.',
        done: 'Doğru. d6 koyu kare. Bu yüzden her tarafın iki fili var: biri açık, biri koyu kareler için.',
      },
      {
        id: 'engel', kind: 'reach', board: '8/8/8/8/8/8/3P4/2B5', targets: ['f4'],
        text: 'Fil de taşların üstünden atlayamaz. Piyonun etrafından dolaş.',
        hint: 'Sol taraftan çık: önce b2 ya da a3.',
        done: 'Doğru.',
      },
    ],
  },
  {
    id: 'vezir',
    icon: 'q',
    title: 'Vezir',
    summary: 'Kale ve fil bir arada',
    steps: [
      {
        id: 'hareket', kind: 'show', board: '8/8/8/8/3Q4/8/8/8', showMoves: 'd4',
        text: 'Vezir hem kale gibi düz, hem fil gibi çapraz gider. Tahtanın en güçlü taşıdır.',
      },
      {
        id: 'iki', kind: 'reach', board: '8/8/8/8/8/8/8/3Q4', targets: ['d5', 'h1'],
        text: 'İki hedefe de uğra.',
        hint: 'Düz bir hamle, ardından çapraz bir hamle.',
        done: 'Doğru.',
      },
      {
        id: 'alma', kind: 'reach', board: '8/8/8/p3p3/8/8/7p/Q7', targets: ['a5', 'e5', 'h2'],
        text: 'Üç siyah piyonun hepsini al.',
        hint: 'Sütun, yatay, çapraz: üç yönü de kullanacaksın.',
        done: 'Üç hamle, üç piyon.',
      },
      {
        id: 'kareler', kind: 'tap', board: '8/8/8/8/8/P1P5/8/Q2P4', targets: ['a2', 'b1', 'c1', 'b2'],
        text: 'Güçlü taş da sıkışabilir. Bu vezirin gidebileceği bütün karelere dokun.',
        hint: 'Üç yönün üçünde de kendi piyonun var.',
        wrong: 'Vezir {kare} karesine gidemez. O da taşların üstünden atlayamaz.',
        done: 'Yalnızca dört kare. Taşların önünü açmak bu yüzden önemlidir.',
      },
    ],
  },
  {
    id: 'sah',
    icon: 'k',
    title: 'Şah',
    summary: 'En değerli taş',
    steps: [
      {
        id: 'hareket', kind: 'show', board: '8/8/8/8/3K4/8/8/8', showMoves: 'd4',
        text: 'Şah her yöne gider, ama yalnızca bir kare. Yavaştır, yine de en değerli taştır: şahı kurtulamayan taraf oyunu kaybeder.',
      },
      {
        id: 'ilk', kind: 'reach', board: '8/8/8/8/8/8/8/4K3', targets: ['g3'],
        text: 'Şahı işaretli kareye götür.',
        hint: 'Çapraz adım, hem yana hem yukarı götürür.',
        done: 'Vardın. Şah için iki çapraz adım en kısa yoldu.',
      },
      {
        id: 'tehdit', kind: 'tap', board: '3r4/8/8/8/4K3/8/8/8', targets: ['e3', 'e5', 'f3', 'f4', 'f5'],
        text: 'Şah, rakibin gidebileceği bir kareye adım atamaz. Siyah kale d sütununu tutuyor. Şahın gidebileceği karelere dokun.',
        hint: 'd sütunundaki kareleri ele, kalanlar güvenli.',
        wrong: 'Şah {kare} karesine gidemez. Ya kalenin yolunda ya da bir adımdan uzak.',
        done: 'Doğru. Kale, şahın üç karesini uzaktan kapatıyor.',
      },
      {
        id: 'koruma-nedir', kind: 'show', board: '3r4/8/8/3r4/4K3/8/8/8', marks: ['d8'],
        text: 'Şahın d5’teki kaleyi alırsa, d8’deki kale aynı sütundan şahına saldırır. Yani d8, d5’i koruyor. Şah, korunan bir taşı alamaz.',
      },
      {
        id: 'koruma', kind: 'tap', board: '3r4/8/8/3r4/4Kb2/8/8/8', targets: ['f4'],
        text: 'Şimdi yanında bir kale ve bir fil var. Şahın hangisini alabilir?',
        hint: 'd5’i d8’deki kale koruyor. Peki f4’e ulaşabilen bir siyah taş var mı?',
        wrong: 'O değil. Alınca şahının saldırı altında kalmayacağı taşı ara.',
        done: 'Doğru. f4’teki fili koruyan taş yok, şah onu güvenle alır.',
      },
    ],
  },
  {
    id: 'at',
    icon: 'n',
    title: 'At',
    summary: 'L şekli ve sıçrama',
    steps: [
      {
        id: 'hareket', kind: 'show', board: '8/8/8/8/3N4/8/8/8', showMoves: 'd4',
        text: 'At, L çizer: iki kare düz, bir kare yana. Her hamlede bastığı karenin rengi değişir.',
      },
      {
        id: 'ilk', kind: 'reach', board: '8/8/8/8/8/8/8/1N6', targets: ['c3'],
        text: 'Atı işaretli kareye götür.',
        hint: 'İki yukarı, bir sağa.',
        done: 'Doğru. Bu, gerçek oyunların en sık ilk hamlelerinden biridir.',
      },
      {
        id: 'sicrama', kind: 'reach', board: '8/8/8/8/8/8/PPPP4/RNB5', targets: ['d5'],
        text: 'Taşların üstünden atlayabilen tek taş attır. Etrafı dolu olsa da çıkabilir. Atı hedefe götür.',
        hint: 'Önce c3, sonra bir L daha.',
        done: 'Doğru. Diğer taşlar burada kapalı kalırdı.',
      },
      {
        id: 'kareler', kind: 'tap', board: '8/8/8/8/8/8/8/6N1', targets: ['e2', 'f3', 'h3'],
        text: 'Bu atın gidebileceği bütün karelere dokun.',
        hint: 'İki yukarı bir yana, ya da iki yana bir yukarı.',
        wrong: 'At {kare} karesine gidemez. L’yi yeniden say.',
        done: 'Üç kare. At kenarda zayıflar, ortada sekiz karesi olur.',
      },
      {
        id: 'yakin', kind: 'reach', board: '8/8/8/8/4N3/8/8/8', targets: ['e5'],
        text: 'At için yakın kare uzak olabilir. Hemen üstteki kareye ulaş.',
        hint: 'Tek hamlede olmaz. En kısa yol üç hamle.',
        done: 'Vardın. Atla oynarken birkaç hamle ilerisini düşün.',
      },
      {
        id: 'alma', kind: 'reach', board: '6p1/8/5p2/3p4/8/2N5/8/8', targets: ['d5', 'f6', 'g8'],
        text: 'Üç piyonu da al.',
        hint: 'En yakından başla: d5.',
        done: 'Üç L, üç piyon.',
      },
    ],
  },
  {
    id: 'piyon',
    icon: 'p',
    title: 'Piyon',
    summary: 'Küçük taş, özel kurallar',
    steps: [
      {
        id: 'hareket', kind: 'show', board: '8/8/8/8/4P3/8/8/8', showMoves: 'e4',
        text: 'Piyon yalnızca ileri gider ve bir kare ilerler. Geri dönemeyen tek taştır.',
      },
      {
        id: 'cift', kind: 'reach', board: '8/8/8/8/8/8/4P3/8', targets: ['e4'],
        text: 'Başlangıç karesindeki piyon, istersen ilk hamlesinde iki kare gidebilir. e4’e götür.',
        hint: 'e2’den e4’e tek hamlede gidebilirsin.',
        done: 'Doğru. Bu hak yalnızca başlangıç karesinde geçerlidir.',
      },
      {
        id: 'hangisi', kind: 'tap', board: '8/8/8/3np3/4P3/8/8/8', targets: ['d5'],
        text: 'Piyon düz gider ama çapraz alır. Önündeki taşı alamaz, orada durur. Bu piyon hangi taşı alabilir?',
        hint: 'Bir kare ileri çapraza bak.',
        wrong: 'O taş alınamaz. Piyon tam önündekini alamaz.',
        done: 'Doğru. e5 yolunu kapatıyor, d5 ise alınabilir.',
      },
      {
        id: 'alma', kind: 'reach', board: '8/8/4p3/3p4/4P3/8/8/8', targets: ['d5', 'e6'],
        text: 'İki siyah piyonu da al.',
        hint: 'Önce sol çapraz, sonra sağ çapraz.',
        done: 'Doğru. Piyon ancak alarak sütun değiştirir.',
      },
      {
        id: 'terfi', kind: 'reach', board: '8/8/P7/8/8/8/8/8', targets: ['a8', 'h1'],
        text: 'Son yataya ulaşan piyon başka bir taşa dönüşür. Buna terfi denir ve çoğunlukla vezir seçilir. Terfi et, sonra yeni vezirinle h1’e git.',
        hint: 'a8’e kadar yürü. Oradan h1’e bir çapraz iner.',
        done: 'Doğru. En küçük taş, en güçlüsüne dönüşebilir.',
      },
    ],
  },
  {
    id: 'degerler',
    icon: 'q',
    title: 'Değerler',
    summary: 'Hangi taş kaç eder',
    steps: [
      {
        id: 'tablo', kind: 'show', board: '8/8/8/8/8/8/8/PNBRQ3',
        text: 'Taşlara kabaca puan verilir: piyon 1, at 3, fil 3, kale 5, vezir 9. Şahın puanı yoktur, çünkü o kaybedilemez.',
      },
      {
        id: 'at-secimi', kind: 'tap', board: '8/5r2/2b5/4N3/8/8/8/8', targets: ['f7'],
        text: 'Atın iki taşa da ulaşabiliyor. Hangisini almak daha kârlı?',
        hint: 'Fil 3, kale 5.',
        wrong: 'Daha değerlisi var. Puanları karşılaştır.',
        done: 'Doğru. Kale 5, fil 3 eder.',
      },
      {
        id: 'fil-secimi', kind: 'tap', board: '8/7n/q7/8/8/3B4/8/8', targets: ['a6'],
        text: 'Filin iki çaprazında da bir taş var. Hangisini alırsın?',
        hint: 'Vezir 9, at 3.',
        wrong: 'Daha değerlisi var. Öteki çapraza bak.',
        done: 'Doğru. Vezir, tahtadaki en büyük kazanç.',
      },
      {
        id: 'korumali', kind: 'tap', board: '8/8/2p5/3p3n/8/8/8/3Q4', targets: ['h5'],
        text: 'Aldığın taş korunuyorsa, rakip de senin taşını alır. Vezirin hangi taşı güvenle alabilir?',
        hint: 'd5 piyonunu c6 piyonu koruyor.',
        wrong: 'O piyon korunuyor. 1 puan alır, 9 puan verirdin.',
        done: 'Doğru. h5’teki atı koruyan yok: karşılıksız 3 puan.',
      },
    ],
  },
]
