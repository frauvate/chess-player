import type { Lesson } from '../core/lesson.ts'

const EP = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1'

export const CHAPTER_1: Lesson[] = [
  {
    id: 'sah-cekme', icon: 'r', title: 'Şah çekme', summary: 'Şaha saldırmak',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/8/8/8/8/8/8/4R1K1',
        text: 'Bir taş rakip şaha saldırıyorsa buna şah çekmek denir. Beyaz kale, e sütunu boyunca siyah şaha saldırıyor.',
      },
      {
        id: 'kale', kind: 'play', board: '4k3/8/8/8/8/8/8/R5K1 w - - 0 1', turns: [{ goal: 'check' }],
        text: 'Kalenle siyah şaha şah çek.',
        hint: 'Kaleyi şahla aynı sütuna ya da aynı yataya getir.',
        wrong: 'Bu hamle şaha saldırmıyor. Kale oradan şahı görmeli.',
        done: 'Doğru. Siyah şimdi bu saldırıya cevap vermek zorunda.',
      },
      {
        id: 'at', kind: 'play', board: '4k3/8/8/8/4N3/8/8/6K1 w - - 0 1', turns: [{ goal: 'check' }],
        text: 'Şimdi atla şah çek.',
        hint: 'Atın, bir sonraki L’sinde e8’e ulaşacağı kareyi ara.',
        wrong: 'At oradan e8’i vurmuyor. L’yi şahtan geriye doğru say.',
        done: 'Doğru. Şaha her taş saldırabilir, şah dışında.',
      },
      {
        id: 'gorme', kind: 'choice', board: '4k3/4p3/8/8/8/8/8/4R1K1', options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Siyahın e7’de bir piyonu var. Bu kale şu an şah çekiyor mu?',
        wrong: 'Kale taşların üstünden geçemez. Yolunda ne var?',
        done: 'Doğru. Piyon araya girip hattı kapatıyor.',
      },
    ],
  },
  {
    id: 'sahtan-cikma', icon: 'k', title: 'Şahtan çıkma', summary: 'Kaç, araya gir, al',
    steps: [
      {
        id: 'uc-yol', kind: 'show', board: '4r1k1/8/8/8/8/8/8/4K3',
        text: 'Şahına saldırılırsa başka iş yapamazsın, önce onu kurtarırsın. Üç yol var: kaçmak, araya girmek ya da saldıran taşı almak.',
      },
      {
        id: 'kac', kind: 'play', board: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', turns: [{ goal: 'any' }],
        text: 'Birinci yol: kaç. Şahını kalenin hattından çıkar.',
        hint: 'e sütununda kalma. Yandaki sütunlardan birine geç.',
        wrong: 'Önce şahını kurtar.',
        done: 'Doğru. Kale artık şahına ulaşamıyor.',
      },
      {
        id: 'araya-gir', kind: 'play', board: '6k1/8/8/8/8/3B4/5PPP/4r1K1 w - - 0 1', turns: [{ goal: ['Bf1'] }],
        text: 'İkinci yol: araya gir. Şahın kaçamıyor, kendi piyonları önünü kapatmış. Hattı bir taşla kes.',
        hint: 'Kale ile şah arasında tek kare var: f1.',
        wrong: 'Önce şahını kurtar.',
        done: 'Doğru. Fil kalkan oldu.',
      },
      {
        id: 'al', kind: 'play', board: '6k1/8/8/8/8/2B5/5PPP/4r1K1 w - - 0 1', turns: [{ goal: ['Bxe1'] }],
        text: 'Üçüncü yol: saldıranı al. Kaleye hangi taşın ulaşabiliyor?',
        hint: 'Fil c3’ten e1’e uzanan çaprazda.',
        wrong: 'Önce şahını kurtar.',
        done: 'Doğru. Çoğunlukla en iyi yol budur, çünkü taş da kazanırsın.',
      },
      {
        id: 'at-sahi', kind: 'play', board: '6k1/8/8/8/8/5n2/5PPP/6K1 w - - 0 1', turns: [{ goal: ['gxf3'] }],
        text: 'At şah çekince araya girilemez, çünkü at sıçrar. Ya kaçarsın ya da onu alırsın. Atı al.',
        hint: 'Piyon çapraz alır.',
        wrong: 'Şahın kurtulur ama at yerinde kalır. Onu alabilecek taşı bul.',
        done: 'Doğru. Hem kurtuldun hem at kazandın.',
      },
    ],
  },
  {
    id: 'mat', icon: 'q', title: 'Mat', summary: 'Oyunu kazanmak',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4R1k1/5ppp/8/8/8/8/8/6K1',
        text: 'Şaha saldırı var ve üç yolun hiçbiri işlemiyorsa bu mattır. Oyun biter, mat eden kazanır. Burada siyah şahı kendi piyonları hapsetmiş.',
      },
      {
        id: 'son-yatay', kind: 'play', board: '6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'Aynı matı sen yap: tek hamlede.',
        hint: 'Kaleyi son yataya götür.',
        wrong: 'Bu mat değil. Siyah şahın kaçamadığı yataya bak.',
        done: 'Mat. Buna son yatay matı denir ve çok sık görülür.',
      },
      {
        id: 'kacis', kind: 'choice', board: '4R1k1/5pp1/7p/8/8/8/8/6K1',
        options: ['Yalnızca şah', 'Mat'], answer: 'Yalnızca şah',
        text: 'Bu kez siyahın h piyonu bir kare ilerlemiş. Mat mı, yalnızca şah mı?',
        wrong: 'Siyah şahın çevresindeki karelere tek tek bak. Biri boş.',
        done: 'Doğru. Şah h7’ye kaçabilir. Tek kare her şeyi değiştirir.',
      },
      {
        id: 'iki-kale', kind: 'play', board: '4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'a7’deki kale bütün 7. yatayı tutuyor. Öteki kaleyle mat et.',
        hint: 'Şah 7. yataya inemez. Ona 8. yataydan saldır.',
        wrong: 'Bu mat değil. a7’deki kale yerinde kalsın, öteki şah çeksin.',
        done: 'Mat. Bir kale kaçışı kapattı, öteki vurdu.',
      },
      {
        id: 'vezir', kind: 'play', board: '4k3/7Q/4K3/8/8/8/8/8 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'Vezir ve şah birlikte de mat edebilir. Tek hamlede bitir.',
        hint: 'Vezirin, şahının koruduğu e7’ye konarsa alınamaz.',
        wrong: 'Bu mat değil. Siyahın kaçabileceği ya da cevap verebileceği bir yol kalıyor.',
        done: 'Mat. Şahın kaçış karelerini tuttu, vezir işi bitirdi.',
      },
      {
        id: 'merdiven', kind: 'play', board: '8/8/4k3/R7/8/8/8/1R4K1 w - - 0 1',
        turns: [{ goal: ['Rb6+'], reply: 'Ke7' }, { goal: ['Ra7+'], reply: 'Ke8' }, { goal: 'mate' }],
        text: 'Üç hamlede mat. İki kaleyle şahı basamak basamak yukarı it. Siyah her hamlene cevap verecek.',
        hint: 'Geride kalan kaleyi her seferinde şahın bulunduğu yataya getir.',
        wrong: 'Bir kale sınırı tutsun, geride kalan öteki kale şahın yatayından şah çeksin.',
        done: 'Mat. Bu yönteme merdiven matı denir.',
      },
    ],
  },
  {
    id: 'pat', icon: 'k', title: 'Pat', summary: 'Kazanırken berabere kalmak',
    steps: [
      {
        id: 'nedir', kind: 'show', board: 'k7/2Q5/8/8/8/8/8/6K1',
        text: 'Sıra siyahta. Şahına saldırı yok ama yapabileceği hiçbir hamle de yok. Buna pat denir ve oyun berabere biter.',
      },
      {
        id: 'ayirt-1', kind: 'choice', board: '7k/5Q2/6K1/8/8/8/8/8', options: ['Mat', 'Pat'], answer: 'Pat',
        text: 'Sıra siyahta ve hiçbir hamlesi yok. Mat mı, pat mı?',
        wrong: 'Vezir şu an siyah şaha saldırıyor mu?',
        done: 'Doğru. Saldırı yoksa mat olmaz.',
      },
      {
        id: 'ayirt-2', kind: 'choice', board: '7k/6Q1/6K1/8/8/8/8/8', options: ['Mat', 'Pat'], answer: 'Mat',
        text: 'Vezir bir kare yana geçti. Sıra yine siyahta. Mat mı, pat mı?',
        wrong: 'Vezir h8’i çaprazdan vuruyor ve kendi şahı tarafından korunuyor.',
        done: 'Doğru. Saldırı var, kaçış yok.',
      },
      {
        id: 'kacin', kind: 'play', board: '7k/5K2/8/8/8/8/8/6Q1 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'Tek hamlede mat et, ama dikkat: yanlış vezir hamlesi pat yapar.',
        hint: 'h sütunundan ya da şahının yanından saldır.',
        wrong: 'Bu mat değil. Vezir siyah şaha saldırmalı ve kaçış bırakmamalı.',
        done: 'Mat. Öndeyken her hamlede sor: rakibin oynayacak bir hamlesi kalıyor mu?',
      },
    ],
  },
  {
    id: 'rok', icon: 'r', title: 'Rok', summary: 'Şahı güvene almak',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/8/8/8/8/8/5PPP/4K2R', marks: ['g1', 'f1'],
        text: 'Rok, iki taşın birden oynadığı tek hamledir. Şah kaleye doğru iki kare gider, kale de şahın öbür yanına geçer.',
      },
      {
        id: 'kisa', kind: 'play', board: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', turns: [{ goal: ['O-O'] }],
        text: 'Rok yap: şahını iki kare sağa, g1’e götür. Kale kendiliğinden gelir.',
        hint: 'Kaleyi değil şahı oynat: e1’den g1’e.',
        wrong: 'Bu rok değil. Şahı e1’den g1’e götür.',
        done: 'Doğru. Şah piyonların arkasında, kale oyunun içinde. Buna kısa rok denir.',
      },
      {
        id: 'uzun', kind: 'play', board: '4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1', turns: [{ goal: ['O-O-O'] }],
        text: 'Öbür tarafa da yapılır. Şah yine iki kare gider: c1’e.',
        hint: 'Şah e1’den c1’e.',
        wrong: 'Bu rok değil. Şahı e1’den c1’e götür.',
        done: 'Doğru. Bu, uzun rok.',
      },
      {
        id: 'kosullar', kind: 'show', board: '4k3/8/8/8/8/8/5PPP/4K2R',
        text: 'Koşullar: şah ve o kale hiç oynamamış, araları boş olmalı. Şahına saldırı varken rok olmaz. Şahın geçtiği ve vardığı kare de saldırı altında olamaz.',
      },
      {
        id: 'gecis', kind: 'choice', board: '4kr2/8/8/8/8/8/6PP/4K2R', options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Şahın ve kalen hiç oynamadı. Şimdi kısa rok yapabilir misin?',
        wrong: 'f8’deki siyah kalenin hattını aşağı kadar izle.',
        done: 'Doğru. Şah f1’den geçecekti ve orası saldırı altında.',
      },
      {
        id: 'taraf', kind: 'play', board: '4kr2/8/8/8/8/8/PPP3PP/R3K2R w KQ - 0 1', turns: [{ goal: ['O-O-O'] }],
        text: 'İki taraftan yalnızca birinde rok yapabilirsin. Doğru tarafa yap.',
        hint: 'f1 saldırı altında, öbür taraf açık.',
        wrong: 'Bu rok değil. Şahı iki kare yana götür.',
        done: 'Doğru. Uzun rokun yolunda saldırı yoktu.',
      },
    ],
  },
  {
    id: 'gecerken', icon: 'p', title: 'Geçerken alma', summary: 'Piyonun tuhaf kuralı',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/8/8/3pP3/8/8/8/4K3', marks: ['d7', 'd6'],
        text: 'Siyah piyon az önce d7’den d5’e iki kare atladı ve senin piyonunun yanına geldi. Onu, sanki d6’da durmuş gibi çaprazdan alabilirsin.',
      },
      {
        id: 'al', kind: 'play', board: EP, turns: [{ goal: ['exd6'] }],
        text: 'Geçerken al: e5’teki piyonunu d6’ya oyna.',
        hint: 'e5’ten sol çapraza, boş kareye.',
        wrong: 'Bu geçerken alma değil. Piyonunu d6’ya götür.',
        done: 'Doğru. Boş kareye gittin, d5’teki piyon yine de çıktı.',
      },
      {
        id: 'hemen', kind: 'play', board: '4k3/3p1p2/8/8/4P3/8/8/4K3 w - - 0 1',
        turns: [{ goal: ['e5'], reply: 'f5' }, { goal: ['exf6'] }],
        text: 'Bu hak yalnızca hemen sonraki hamlede geçerlidir. Piyonunu e5’e sür, siyahın cevabını gör, sonra geçerken al.',
        hint: 'Önce e5. Siyah iki kare atlarsa onun arkasındaki boş kareye al.',
        wrong: 'Önce piyonu e5’e sür. Siyah iki kare atlayınca hemen geçerken al.',
        done: 'Doğru. Bir hamle bekleseydin hakkın biterdi.',
      },
      {
        id: 'tek-kare', kind: 'choice', board: '4k3/8/8/3pP3/8/8/8/4K3', marks: ['d6'],
        options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Bu kez siyah piyon d6’dan d5’e, yani bir kare geldi. Geçerken alabilir misin?',
        wrong: 'Kural yalnızca iki kare atlayan piyon için geçerli.',
        done: 'Doğru. İki kare atlamadıysa geçerken alma yok.',
      },
    ],
  },
  {
    id: 'terfi', icon: 'q', title: 'Terfi', summary: 'Doğru taşı seçmek',
    steps: [
      {
        id: 'vezir', kind: 'play', board: '8/P5k1/8/8/8/8/8/6K1 w - - 0 1', turns: [{ goal: ['a8=Q'] }],
        text: 'Son yataya ulaşan piyon vezir, kale, fil ya da at olur. Seçim senin. Piyonu ilerlet ve vezir yap.',
        hint: 'Piyonu a8’e götür, sonra veziri seç.',
        wrong: 'Burada en güçlüsü işine yarar: piyonu vezir yap.',
        done: 'Doğru. Çoğu zaman cevap vezirdir.',
      },
      {
        id: 'at', kind: 'play', board: '8/2q1P1k1/8/8/8/8/8/6K1 w - - 0 1',
        turns: [{ goal: ['e8=N+'], reply: 'Kf7' }, { goal: ['Nxc7'] }],
        text: 'Bazen değil. Öyle bir taş seç ki hem siyah şaha hem siyah vezire aynı anda saldırsın. Sonra veziri al.',
        hint: 'e8’den g7’ye ve c7’ye birer L var.',
        wrong: 'O hamle siyah veziri kazandırmaz. e8’den aynı anda g7’yi ve c7’yi vuran taşı ara.',
        done: 'Doğru. Şah kaçmak zorundaydı, vezir de sana kaldı.',
      },
      {
        id: 'kale', kind: 'play', board: '8/5P1k/5K2/8/8/8/8/8 w - - 0 1',
        turns: [{ goal: ['f8=R'], reply: 'Kh6' }, { goal: 'mate' }],
        text: 'Burada vezir pat yapar. Siyaha bir hamle bırakan taşı seç, sonra mat et.',
        hint: 'Kale, vezir gibi h6’yı tutmaz. Siyah oraya gidince h sütunundan vur.',
        wrong: 'Bu, matı getirmez. Kale seçip h sütununa geçmeyi düşün.',
        done: 'Mat. En güçlü taş her zaman en doğru taş değildir.',
      },
    ],
  },
  {
    id: 'karisik', icon: 'n', title: 'Karışık', summary: 'Hepsinden biraz',
    steps: [
      {
        id: 'coban', kind: 'play', board: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
        turns: [{ goal: 'mate' }],
        text: 'Gerçek bir oyundan: dört hamlede mat. Son hamleyi sen yap.',
        hint: 'Vezir ve fil aynı kareye bakıyor: f7.',
        wrong: 'Mat değil. Siyah şahın yanındaki en zayıf kareyi bul.',
        done: 'Mat. Fil veziri koruduğu için şah onu alamaz. Adı çoban matı.',
      },
      {
        id: 'durum', kind: 'choice', board: '8/8/8/8/8/1Q6/8/k1K5', options: ['Şah', 'Mat', 'Pat'], answer: 'Pat',
        text: 'Sıra siyahta. Durum ne?',
        wrong: 'Önce saldırı var mı diye bak, sonra gidebileceği kareleri say.',
        done: 'Doğru. Saldırı yok, hamle de yok.',
      },
      {
        id: 'kurtul', kind: 'play', board: '4k3/8/8/8/7q/6P1/5P1P/3R1K2 w - - 0 1', turns: [{ goal: ['gxh4'] }],
        text: 'Rakip dikkatsiz davrandı. Sıra sende. En kârlı hamleyi bul.',
        hint: 'Korunmayan en değerli taş hangisi?',
        wrong: 'Olur, ama daha iyisi var. Bedavaya duran 9 puana bak.',
        done: 'Doğru. Her hamleden önce sor: bedava bir şey var mı?',
      },
      {
        id: 'kale-mat', kind: 'play', board: '7k/8/6K1/8/8/8/8/R7 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'Son soru. Tek hamlede mat.',
        hint: 'Şahın kaçışları zaten tutuyor. Kaleye son yatay kaldı.',
        wrong: 'Bu mat değil. Siyah şah köşede, hangi yatayda?',
        done: 'Mat. Artık bir oyunun nasıl bittiğini biliyorsun.',
      },
    ],
  },
]
