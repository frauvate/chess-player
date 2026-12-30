import type { Lesson } from '../core/lesson.ts'

export const CHAPTER_5: Lesson[] = [
  {
    id: 'vezir-mat', icon: 'q', title: 'Vezir ve şah', summary: 'Kenara sür, mat et',
    steps: [
      {
        id: 'kutu', kind: 'show', board: '8/8/8/4k3/2Q5/8/8/K7', marks: ['c4'],
        text: 'Oyunun sonunda rakibin tek şahı kalırsa onu mat etmeyi bilmen gerekir. Vezirini siyah şahtan bir at hamlesi uzağa koy. Şah küçük bir kutuda kalır.',
      },
      {
        id: 'yerles', kind: 'play', board: '8/8/8/4k3/8/8/8/K6Q w - - 0 1', turns: [{ goal: ['Qf3', 'Qc6'] }],
        text: 'Vezirini siyah şahtan bir at hamlesi uzağa koy.',
        hint: 'e5’ten L çiz: f3 ya da c6 vezirinin yolunda.',
        wrong: 'O kare bir at hamlesi uzakta değil. e5’ten bir L çiz.',
        done: 'Doğru. Şah nereye giderse aynı şekilde izle, kutu küçülür.',
      },
      {
        id: 'kilit', kind: 'show', board: '6k1/4Q3/8/8/8/8/8/4K3', marks: ['g8', 'h8'],
        text: 'Şah kenara sıkıştı: yalnızca g8 ile h8 arasında gidip gelebiliyor. Artık vezirin beklesin, şahın yürüsün. Vezir tek başına mat edemez.',
      },
      {
        id: 'bitir', kind: 'play', board: '6k1/4Q3/6K1/8/8/8/8/8 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'Şahın geldi. Mat et.',
        hint: 'Şahının koruduğu bir kare ya da son yatay.',
        wrong: 'Mat değil. Veziri şahının koruduğu kareye ya da son yataya götür.',
        done: 'Doğru. Kaçış karelerini şahın kapattı.',
      },
      {
        id: 'sonuna-kadar', kind: 'finish', goal: 'mate', board: '8/8/8/3k4/8/8/8/Q3K3 w - - 0 1',
        text: 'Şimdi baştan sona sen yap. Siyah şah olabildiğince uzun kaçacak.',
        hint: 'Şah ortadaysa vezirle bir at hamlesi uzaktan izle. Kenardaysa kendi şahını getir.',
        done: 'Mat.',
      },
    ],
  },
  {
    id: 'kale-sah', icon: 'r', title: 'Kale ve şah', summary: 'Duvar kur, geri it',
    steps: [
      {
        id: 'duvar', kind: 'show', board: '8/8/8/3k4/R7/8/8/4K3', marks: ['a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4', 'h4'],
        text: 'Kale bir duvar kurar: siyah şah 4. yatayı geçemez. Duvarı adım adım iteceksin, bunun için şahının yardımı gerekir.',
      },
      {
        id: 'geri-it', kind: 'play', board: '8/8/3k4/7R/3K4/8/8/8 w - - 0 1', turns: [{ goal: ['Rh6+'] }],
        text: 'Şahlar karşı karşıya, arada bir kare var. Öndeki kareleri şahın kapatıyor. Kaleyle şah çek.',
        hint: 'Kaleyi siyah şahın yatayına götür.',
        wrong: 'Siyah şahın bulunduğu yataya kaleyle in.',
        done: 'Doğru. Şah geri çekilmek zorunda, duvar bir yatay ilerledi.',
      },
      {
        id: 'kose', kind: 'play', board: 'k7/7R/2K5/8/8/8/8/8 w - - 0 1',
        turns: [
          { goal: ['Kb6'], reply: 'Kb8' },
          { goal: ['Rh8#'], text: 'Siyahın tek hamlesi buydu. Şahlar yine karşı karşıya.', hint: 'Son yatay açık.', wrong: 'Kaleyle son yatayda şah çek.' },
        ],
        text: 'Kale 7. yatayı kapatıyor. Şahını öyle bir yere götür ki siyah karşına gelmek zorunda kalsın.',
        hint: 'Şahını b sütununa yaklaştır.',
        wrong: 'Kale yerinde iyi. Şahını b6’ya götür.',
        done: 'Mat. Önce karşı karşıya, sonra kaleyle şah: kalıp hep bu.',
      },
      {
        id: 'sonuna-kadar', kind: 'finish', goal: 'mate', board: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1',
        text: 'Baştan sona sen yap. Vezirden uzun sürer, acele etme.',
        hint: 'Şahlar karşı karşıya gelince kaleyle şah çek. Gelmediyse şahını yaklaştır ya da kaleyle bir hamle bekle.',
        done: 'Mat.',
      },
    ],
  },
  {
    id: 'gecer', icon: 'p', title: 'Geçer piyon', summary: 'Yarışı saymadan bilmek',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/pp3ppp/8/3P4/8/8/PP3PPP/4K3', marks: ['d5'],
        text: 'd5’in önünde ve iki yanındaki sütunlarda onu durduracak siyah piyon yok. Buna geçer piyon denir. Vezir olmaya en yakın piyon odur.',
      },
      {
        id: 'bul', kind: 'tap', board: '4k3/p4p2/8/1P1P4/5P2/8/8/4K3', targets: ['d5'],
        text: 'Beyazın hangi piyonu geçer?',
        hint: 'Her piyonun kendi sütununa ve iki yanındakine bak.',
        wrong: '{kare} değil. Önünde ya da yan sütununda hiç siyah piyon olmayanı ara.',
        done: 'Doğru. b5’i a7, f4’ü f7 durdurabilir.',
      },
      {
        id: 'kare', kind: 'show', board: '8/8/8/8/P4k2/8/8/7K', marks: ['a4', 'a8', 'e8', 'e4'],
        text: 'Şah piyonu yakalar mı? Saymak yerine piyondan son yataya bir kare çiz: a4, a8, e8, e4. Siyah şah kendi hamlesiyle bu karenin içine girebilirse yakalar.',
      },
      {
        id: 'sira-siyahta', kind: 'choice', board: '8/8/8/8/P4k2/8/8/7K', options: ['Evet', 'Hayır'], answer: 'Evet',
        text: 'Sıra siyahta. Piyonu yakalar mı?',
        wrong: 'Şah f4’te. Bir adımda e sütununa girebilir mi?',
        done: 'Doğru. e5’e gelir ve karenin içindedir.',
      },
      {
        id: 'sira-beyazda', kind: 'choice', board: '8/8/8/8/P4k2/8/8/7K', options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Aynı konum, bu kez sıra beyazda. Siyah piyonu yakalar mı?',
        wrong: 'Piyon a5’e gidince kare küçülür: a5, a8, d8, d5.',
        done: 'Doğru. Piyon ilerledikçe kare küçülür, şah dışarıda kalır.',
      },
      {
        id: 'kos', kind: 'finish', goal: 'promote', board: '8/8/8/8/P4k2/8/8/7K w - - 0 1',
        text: 'Sıra sende. Piyonu vezir yap.',
        hint: 'Her hamle önemli. Yalnızca piyonu sür.',
        done: 'Vezir oldun. Piyon 2. yataydaysa kareyi 3. yataydan çiz, çünkü ilk hamlede iki kare gidebilir.',
      },
    ],
  },
  {
    id: 'opozisyon', icon: 'k', title: 'Opozisyon', summary: 'Şahların yol kavgası',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '8/8/4k3/8/4K3/4P3/8/8', marks: ['e5'],
        text: 'Şahlar arada bir kareyle karşı karşıya. Buna opozisyon denir. Sıra kimdeyse yana çekilip yol vermek zorunda kalır.',
      },
      {
        id: 'kimde', kind: 'choice', board: '8/8/4k3/8/4K3/4P3/8/8', options: ['Beyaz', 'Siyah'], answer: 'Siyah',
        text: 'Şahını ilerletip piyonunu vezir yapmak istiyorsun. Sıra kimde olsa işine gelir?',
        wrong: 'Sıra sendeyse yolu sen verirsin. Siyah yine karşına geçer.',
        done: 'Doğru. Siyah çekilir, sen öbür yandan ilerlersin.',
      },
      {
        id: 'al', kind: 'play', board: '8/8/4k3/8/8/3KP3/8/8 w - - 0 1', turns: [{ goal: ['Ke4'] }],
        text: 'Opozisyonu sen al: öyle bir kareye git ki şahlar karşı karşıya gelsin ve sıra siyaha geçsin.',
        hint: 'Siyah şah e6’da. Aynı sütunda, arada bir kare.',
        wrong: 'Bu hamleden sonra opozisyon sende değil. e6’nın tam karşısına geç.',
        done: 'Doğru. Bu konumda kazandıran tek hamle buydu.',
      },
      {
        id: 'yuru', kind: 'finish', goal: 'promote', board: '8/8/4k3/8/8/3KP3/8/8 w - - 0 1',
        text: 'Şimdi sonuna kadar götür. Şahın piyonun önünden yürüsün, piyon arkadan gelsin.',
        hint: 'Siyah yana çekilince öbür yandan ilerle. Karşına geçerse piyonu bir kare sürüp sırayı ona ver.',
        done: 'Vezir oldun. Buradan sonrasını biliyorsun.',
      },
      {
        id: 'kenar', kind: 'choice', board: 'k7/8/K7/P7/8/8/8/8', options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Bir istisna: kenar piyonu. Siyah şah köşede. Beyaz bu oyunu kazanabilir mi?',
        wrong: 'Siyah şahı köşeden çıkarabilir misin? Çıkaramazsan ya piyon geçemez ya pat olur.',
        done: 'Doğru. Köşeye yetişen şah, kenar piyonuna karşı berabere yapar.',
      },
    ],
  },
  {
    id: 'piyon-sonu', icon: 'p', title: 'Piyon oyunsonları', summary: 'Kurtar ve yarıp geç',
    steps: [
      {
        id: 'berabere', kind: 'play', board: '8/8/8/8/3k4/4p3/4K3/8 w - - 0 1',
        turns: [
          { goal: ['Ke1'], reply: 'Kd3' },
          { goal: ['Kd1'], reply: 'e2+', text: 'Şimdi opozisyonu al.', hint: 'Siyah şah d3’te. Tam karşısına geç.', wrong: 'Siyah şahın tam karşısına geç: d1.' },
          { goal: ['Ke1'], reply: 'Ke3', text: 'Piyonun önüne dön.', hint: 'Piyonun önündeki kare e1.', wrong: 'Piyonun önünü kapat.' },
        ],
        text: 'Bu kez bir piyon geridesin ama oyunu kurtarabilirsin. Şahını piyonun sütununda dümdüz geri çek.',
        hint: 'e sütununda bir kare geri.',
        wrong: 'O hamleden sonra siyah kazanır. Dümdüz geri çekil.',
        done: 'Pat, oyun berabere. Gerideyken pat senin kurtuluşundur.',
      },
      {
        id: 'yarma', kind: 'play', board: '8/ppp5/8/PPP5/6k1/8/8/6K1 w - - 0 1',
        turns: [
          { goal: ['b6'], reply: 'axb6' },
          { goal: ['c6'], reply: 'bxc6', text: 'Siyah a piyonuyla aldı. Bir piyon daha ver ki a sütunu tamamen açılsın.', hint: 'Bu kez c piyonu.', wrong: 'b7’yi yerinden oynatman gerek. c piyonunu sür.' },
          { goal: ['a6'], reply: 'Kf5', text: 'a sütunu boş. Koş.', hint: 'a piyonunu sür.', wrong: 'Artık her hamle önemli. a piyonunu sür.' },
          { goal: ['a7'], reply: 'Ke6', text: 'Siyah şah karenin dışında. Devam et.', hint: 'a piyonunu sür.', wrong: 'a piyonunu sür.' },
          { goal: ['a8=Q'], text: 'Son adım.', hint: 'Piyonu a8’e sür, vezir seç.', wrong: 'Piyonu a8’e sür ve vezir seç.' },
        ],
        text: 'Üçe üç piyon, hiçbiri geçer değil. Ama seninkiler daha ileride. Ortadakini sürerek duvarı yar.',
        hint: 'b piyonunu bir kare sür.',
        wrong: 'O hamle duvarı açmaz. Ortadaki piyonu sür.',
        done: 'Doğru. İki piyon verdin, bir vezir aldın. Siyah öteki yandan alsaydı bu kez a piyonunu feda edip c ile geçerdin.',
      },
      {
        id: 'son', kind: 'finish', goal: 'promote', board: '8/8/3k4/8/3K4/8/3P4/8 w - - 0 1',
        text: 'Son iş: opozisyon sende değil, ama piyonun yedek hamlesi var. Vezire kadar götür.',
        hint: 'Piyonu bir kare sür: sıra siyaha geçer.',
        done: 'Vezir oldun. Yedek hamle, opozisyonu geri aldırır.',
      },
    ],
  },
]
