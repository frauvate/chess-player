import type { Lesson } from '../core/lesson.ts'

export const CHAPTER_6: Lesson[] = [
  {
    id: 'kotu-tas', icon: 'n', title: 'En kötü taşın', summary: 'Boşta duranı işe sok',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/8/4p3/3pP3/3P4/2P1B3/8/4K3', showMoves: 'e3',
        text: 'Alınacak taş yoksa ne oynarsın? Kötü duran taşını düzeltirsin. Bu fil e3’te sıkışık: piyonların onunla aynı renk karelerde duruyor ve yolunu kesiyor.',
      },
      {
        id: 'bul', kind: 'tap', board: '2b1rbk1/ppp2ppp/2n5/4p3/2B5/2P2N2/PP3PPP/N2R2K1', targets: ['a1'],
        text: 'Beyazın en az işe yarayan taşı hangisi?',
        hint: 'Her taşın kaç kareye gidebildiğine bak.',
        wrong: '{kare} değil. Köşede unutulmuş bir taş var.',
        done: 'Doğru. a1’deki atın yalnızca iki karesi var, merkezde sekiz olurdu.',
      },
      {
        id: 'duzelt', kind: 'play', board: '2b1rbk1/ppp2ppp/2n5/4p3/2B5/2P2N2/PP3PPP/N2R2K1 w - - 0 1',
        turns: [
          { goal: ['Nc2'], reply: 'h6' },
          { goal: ['Ne3'], reply: 'a6', text: 'Yola devam et, merkeze yaklaş.', hint: 'c2’den e3’e.', wrong: 'Atın yolculuğu bitmedi. e3’e götür.' },
          { goal: ['Nd5'], text: 'Son adım: merkezde güçlü bir kare seç.', hint: 'Siyah piyonların saldıramadığı merkez karesi.', wrong: 'Atı d5’e yerleştir.' },
        ],
        text: 'Atı merkeze taşı. Üç hamle sürecek, ilk durağı c2.',
        hint: 'a1’den c2’ye.',
        wrong: 'Oynanabilir, ama şu an en geride kalan taş a1’deki at.',
        done: 'Doğru. Köşedeki at tahtanın en iyi taşı oldu.',
      },
    ],
  },
  {
    id: 'zayif-kare', icon: 'b', title: 'Zayıf kare', summary: 'Piyonun kovamadığı yer',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/pp3ppp/3p4/8/4P3/2N5/PPP2PPP/4K3', marks: ['d5'],
        text: 'Siyahın c ve e piyonları yok. Bu yüzden d5’e yerleşen taşına hiçbir siyah piyon saldıramaz. Böyle karelere zayıf kare denir.',
      },
      {
        id: 'hangisi', kind: 'choice', board: '4k3/pp3ppp/3p4/8/4P3/2N5/PPP2PPP/4K3', options: ['b5', 'd5', 'g5'], answer: 'd5',
        text: 'Siyahın bir piyonla asla saldıramayacağı kare hangisi?',
        wrong: 'Orayı a ya da h piyonu bir kare ilerleyip kovabilir.',
        done: 'Doğru. b5’e a6, g5’e h6 gelir. d5’e gelecek piyon yok.',
      },
      {
        id: 'yerles', kind: 'play', board: '4k3/pp2bppp/3p4/8/4P3/2N5/PPP2PPP/4K3 w - - 0 1', turns: [{ goal: ['Nd5'] }],
        text: 'Atını zayıf kareye yerleştir.',
        hint: 'c3’ten d5’e.',
        wrong: 'Zayıf kare d5. Atın oraya bir hamle uzakta.',
        done: 'Doğru. Üstelik kendi piyonun da onu koruyor.',
      },
      {
        id: 'bekciyi-al', kind: 'play', board: '5rk1/pp2bpp1/3p1n1p/6B1/4P3/2N5/PPP2PPP/5RK1 w - - 0 1',
        turns: [
          { goal: ['Bxf6'], reply: 'Bxf6' },
          { goal: ['Nd5'], text: 'Kalan siyah fil koyu karelerde gezer, d5 ise açık.', hint: 'Atın c3’te hazır.', wrong: 'Zayıf kare boş bekliyor. Atını d5’e götür.' },
        ],
        text: 'Bu kez d5’i f6’daki at koruyor. Önce o bekçiyi ortadan kaldır.',
        hint: 'g5’teki fil f6’yı görüyor.',
        wrong: 'd5’i koruyan atı filinle al.',
        done: 'Doğru. Atını artık ne piyon ne fil kovabilir.',
      },
    ],
  },
  {
    id: 'piyon-yapisi', icon: 'p', title: 'Piyon yapısı', summary: 'Zayıf piyonu tanı',
    steps: [
      {
        id: 'yalniz', kind: 'show', board: '4k3/pp3ppp/8/3p4/8/4P3/PP3PPP/4K3', marks: ['d5'],
        text: 'd5’in iki yanındaki sütunlarda siyah piyon yok. Buna yalnız piyon denir. Onu hiçbir piyon koruyamaz, taşlar bekçilik etmek zorunda kalır.',
      },
      {
        id: 'bul', kind: 'tap', board: '4k3/p1p2ppp/8/8/8/8/PPP2PPP/4K3', targets: ['a7', 'c7'],
        text: 'Siyahın iki yalnız piyonu var. İkisini de bul.',
        hint: 'Komşu sütununda arkadaşı olmayanları ara.',
        wrong: '{kare} değil. Yan sütunlarına bak: arkadaşı var mı?',
        done: 'Doğru. b piyonu olmayınca ikisi de yalnız kaldı.',
      },
      {
        id: 'ikili', kind: 'show', board: '4k3/ppp2ppp/2p5/8/4P3/8/PPP2PPP/4K3', marks: ['c7', 'c6'],
        text: 'Aynı sütunda üst üste iki piyon: çift piyon. Birbirlerini koruyamazlar, arkadaki öndekini beklemek zorundadır.',
      },
      {
        id: 'durdur', kind: 'play', board: '4k3/pp3ppp/5n2/3p4/8/4PN2/PP3PPP/4K3 w - - 0 1', turns: [{ goal: ['Nd4'] }],
        text: 'Yalnız piyonun önündeki kare de zayıftır. Atını oraya koy ve piyonu durdur.',
        hint: 'd5’in önü d4.',
        wrong: 'Piyonun tam önüne yerleş: d4.',
        done: 'Doğru. Piyon yürüyemez, atına da saldıramaz.',
      },
      {
        id: 'kusat', kind: 'play', board: '2br2k1/pp3ppp/5n2/3p4/8/2N1P3/PP2BPPP/3R2K1 w - - 0 1',
        turns: [
          { goal: ['Bf3'], reply: 'Kf8' },
          { goal: ['Nxd5'], reply: 'Nxd5', text: 'Üç saldıran, iki koruyan. Atınla al.', hint: 'c3’ten d5’e.', wrong: 'Sayma senden yana. d5’i atınla al.' },
          { goal: ['Rxd5'], reply: 'Rxd5', text: 'Kalenle geri al. Kaleler de değişir, piyon cebinde kalır.', hint: 'd1’deki kale d5’i görüyor.', wrong: 'd5’teki atı kalenle al.' },
          { goal: ['Bxd5'], text: 'Son alan sensin.', hint: 'Fil f3’ten d5’i görüyor.', wrong: 'd5’teki kaleyi filinle al.' },
        ],
        text: 'd5’e iki taşın saldırıyor, iki taş koruyor. Bir saldıran daha ekle.',
        hint: 'Fil hangi kareden d5’e bakar?',
        wrong: 'd5’e üçüncü bir saldıran gerek. Filini uzun çapraza koy.',
        done: 'Doğru. Önce durdur, sonra kuşat, sonunda al.',
      },
    ],
  },
  {
    id: 'acik-sutun', icon: 'r', title: 'Açık sütun', summary: 'Kalelere yol ver',
    steps: [
      {
        id: 'nedir', kind: 'show', board: 'r4rk1/ppp2ppp/3b4/4p3/4P3/3B4/PPP2PPP/R4RK1', marks: ['d1', 'd2', 'd4', 'd5', 'd7', 'd8'],
        text: 'd sütununda hiç piyon yok. Buna açık sütun denir. Kaleler piyonların arkasında uyur, açık sütunda bütün tahtayı görür.',
      },
      {
        id: 'tut', kind: 'play', board: 'r4rk1/ppp2ppp/8/4p3/4P3/8/PPP2PPP/R4RK1 w - - 0 1', turns: [{ goal: ['Rad1', 'Rfd1'] }],
        text: 'Açık sütuna ilk giren sen ol.',
        hint: 'Kalelerinden biri d1’e gelsin.',
        wrong: 'Açık sütun d. Bir kaleni d1’e götür.',
        done: 'Doğru. Sütun senin, siyah kaleler girmek için izin ister.',
      },
      {
        id: 'ikile', kind: 'play', board: '3r1rk1/pp3pp1/7p/8/8/7P/PP1R1PP1/R5K1 w - - 0 1',
        turns: [
          { goal: ['Rad1'], reply: 'Rxd2' },
          { goal: ['Rxd2'], text: 'Siyah değişti. Geri al.', hint: 'd1’deki kale d2’yi görüyor.', wrong: 'Kaleni geri al.' },
        ],
        text: 'İki taraf da sütunda. Öteki kaleni arkadan destek olarak getir.',
        hint: 'a1’deki kale d1’e.',
        wrong: 'd2’deki kaleye destek gerek: öteki kaleni d1’e getir.',
        done: 'Doğru. Değişimden sonra sütunda yalnız senin kalen kaldı.',
      },
      {
        id: 'yedinci', kind: 'play', board: '2r3k1/pp3ppp/8/8/8/7P/PP3PP1/3R2K1 w - - 0 1',
        turns: [
          { goal: ['Rd7'], reply: 'b6' },
          { goal: ['Rxa7'], text: 'Siyah b piyonunu kurtardı. Öteki ne olacak?', hint: '7. yatayda sola bak.', wrong: 'a7’deki piyonu kimse korumuyor.' },
        ],
        text: 'Açık sütunun ödülü 7. yataydır: siyah piyonların çoğu orada durur. Kaleni oraya sok.',
        hint: 'd1’den d7’ye.',
        wrong: 'Kaleni 7. yataya götür.',
        done: 'Doğru. 7. yataydaki kale aynı anda birkaç piyona saldırır.',
      },
    ],
  },
  {
    id: 'plan', icon: 'k', title: 'Plan yapmak', summary: 'Her hamlede dört soru',
    steps: [
      {
        id: 'sorular', kind: 'show', board: 'r2r2k1/pp1b1pp1/5n1p/3p4/8/2N1PN1P/PP3PP1/R4RK1',
        text: 'Ne oynayacağını bilmiyorsan sırayla sor: Rakip ne tehdit ediyor? Alabileceğim bir şey var mı? Rakibin zayıf yeri neresi? En kötü taşım hangisi?',
      },
      {
        id: 'once-guven', kind: 'play', board: '2r3k1/pp3pp1/7p/8/8/8/PP3PPP/3R2K1 w - - 0 1',
        turns: [{ goal: ['h3', 'g3', 'h4', 'g4', 'f3', 'f4', 'Kf1'] }],
        text: 'Kalen d7’ye giderse siyah c1’den şah çeker ve mat eder. Önce şahına bir kaçış karesi aç.',
        hint: 'Şahının önündeki piyonlardan birini oynat, kaçacak kare açılsın.',
        wrong: 'Bu hamle son yatay sorununu çözmüyor. Şahına bir kaçış karesi aç.',
        done: 'Doğru. Artık kalen serbestçe gezebilir.',
      },
      {
        id: 'zayiflik', kind: 'tap', board: 'r2r2k1/pp1b1pp1/5n1p/3p4/8/2N1PN1P/PP3PP1/R4RK1', targets: ['d5'],
        text: 'Tehdit yok, alınacak taş yok. Siyahın zayıf piyonu hangisi?',
        hint: 'Yalnız piyonu ara.',
        wrong: '{kare} değil. Komşu sütunlarında arkadaşı olmayan piyon hangisi?',
        done: 'Doğru. Planın belli oldu: d5’i durdur ve kuşat.',
      },
      {
        id: 'uygula', kind: 'play', board: 'r2r2k1/pp1b1pp1/5n1p/3p4/8/2N1PN1P/PP3PP1/R4RK1 w - - 0 1',
        turns: [
          { goal: ['Nd4'], reply: 'Rac8' },
          { goal: ['Rfd1', 'Rad1'], reply: 'a6', text: 'Piyon durdu. Şimdi bir kaleni d5’in sütununa getir.', hint: 'd1’e bir kale.', wrong: 'Kaleyi d sütununa getir, baskı artsın.' },
          { goal: ['Nb3', 'Nde2', 'Nf3', 'Nc2'], text: 'Siyah boş bir hamle yaptı. d4’teki atı çek, arkasındaki kale d5’i görsün.', hint: 'Atı güvenli bir kareye oynat, d sütunu açılsın.', wrong: 'd4’teki atı siyahın alamayacağı bir kareye çek.' },
        ],
        text: 'Planı uygula. Önce piyonun önünü kapat.',
        hint: 'd5’in önü d4. Hangi atın oraya gider?',
        wrong: 'Planın ilk adımı piyonu durdurmak: at d4’e.',
        done: 'Doğru. Üç hamle, tek hedef. Plan budur.',
      },
      {
        id: 'sec', kind: 'choice', board: 'r4rk1/pp3ppp/2np4/4p3/4P3/2N2N2/PPP2PPP/R4RK1', options: ['At d5', 'Şah h1', 'Piyon a3'], answer: 'At d5',
        text: 'Son soru. Sıra sende, tehdit yok. Hangi hamlenin arkasında bir plan var?',
        wrong: 'Zararsız ama bir amacı yok. Siyahın zayıf karesini ara.',
        done: 'Doğru. Piyonun kovamadığı kareye yerleşen at uzun süre orada kalır.',
      },
    ],
  },
]
