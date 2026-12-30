import type { Lesson } from '../core/lesson.ts'

export const CHAPTER_3: Lesson[] = [
  {
    id: 'catal', icon: 'n', title: 'Çatal', summary: 'Tek taş, iki hedef',
    steps: [
      {
        id: 'nedir', kind: 'show', board: 'r3k3/2N5/8/8/8/8/5PPP/6K1',
        text: 'Tek taşla aynı anda iki hedefe saldırmaya çatal denir. At hem şaha hem kaleye saldırıyor. Siyah şahını kurtarmak zorunda, kale gidecek.',
      },
      {
        id: 'at', kind: 'play', board: 'r3k3/8/8/3N4/8/8/5PPP/6K1 w - - 0 1',
        turns: [
          { goal: ['Nc7+'], reply: 'Kd7' },
          { goal: ['Nxa8'], text: 'Şah kaçtı. Şimdi ikinci hedefi al.', hint: 'Kale hâlâ a8’de.', wrong: 'Kale a8’de bekliyor. Atla al.' },
        ],
        text: 'Çatalı sen at.',
        hint: 'e8 ve a8’e aynı anda bir L uzaklıktaki kare hangisi?',
        wrong: 'O kareden şah ve kale aynı anda görünmüyor.',
        done: 'Doğru. Şaha saldıran çatal en güçlüsüdür, çünkü rakibin seçeneği kalmaz.',
      },
      {
        id: 'piyon', kind: 'play', board: '6k1/5ppp/2n1b3/8/3P4/8/5PPP/3R2K1 w - - 0 1',
        turns: [
          { goal: ['d5'], reply: 'Bxd5' },
          { goal: ['Rxd5'], text: 'Siyah piyonu fille aldı. d1’deki kalen orayı koruyordu.', hint: 'Kale d sütununda.', wrong: 'Fili kaleyle geri al.' },
        ],
        text: 'Piyon da çatal atar. İki taşa birden saldır.',
        hint: 'Piyon çapraz vurur: c6 ve e6’nın ortasına gir.',
        wrong: 'd piyonu bir kare ilerlerse iki taşa birden saldırır.',
        done: 'Doğru. Bir piyon verip bir fil aldın.',
      },
      {
        id: 'vezir', kind: 'play', board: '6k1/5p1p/6p1/r7/8/8/5PPP/3Q2K1 w - - 0 1',
        turns: [
          { goal: ['Qd8+'], reply: 'Kg7' },
          { goal: ['Qxa5'], text: 'Şah kaçtı. Çatalın öbür ucunu al.', hint: 'd8’den a5’e bir çapraz var.', wrong: 'a5’teki kale korunmuyor. Al.' },
        ],
        text: 'Vezirle hem şaha hem kaleye saldıran kareyi bul.',
        hint: 'd8: son yataydan şaha, çaprazdan a5’e bakar.',
        wrong: 'O hamle iki hedefi birden vurmuyor. Şah çeken kareleri dene.',
        done: 'Doğru. Asılı bir taş, çatalın en sevdiği hedeftir.',
      },
    ],
  },
  {
    id: 'acmaz', icon: 'b', title: 'Açmaz', summary: 'Yerinden oynayamayan taş',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/8/8/4n3/8/8/5PPP/4R1K1',
        text: 'Kale ata bakıyor, atın arkasında şah var. At çekilirse şah açıkta kalır, yani at oynayamaz. Buna açmaz denir.',
      },
      {
        id: 'oynar-mi', kind: 'choice', board: '4k3/3n4/8/1B6/8/8/5PPP/6K1', options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Sıra siyahta. d7’deki at oynayabilir mi?',
        wrong: 'Filin çaprazını atın arkasına kadar uzat.',
        done: 'Doğru. Fil, at ve şah aynı çaprazda.',
      },
      {
        id: 'kur', kind: 'play', board: '4k3/8/2n5/8/8/8/4BPPP/6K1 w - - 0 1', turns: [{ goal: ['Bb5'] }],
        text: 'c6’daki atı filinle açmaza al.',
        hint: 'Fil, at ve şah aynı çaprazda olmalı.',
        wrong: 'At hâlâ serbest. Fili e8, d7, c6 çaprazının ucuna getir.',
        done: 'Doğru. At artık kıpırdayamaz.',
      },
      {
        id: 'kullan', kind: 'play', board: '4k3/8/3p4/4n3/8/8/3P1PPP/4R1K1 w - - 0 1',
        turns: [
          { goal: ['d4', 'f4'], reply: 'Kd7' },
          { goal: ['dxe5', 'fxe5'], text: 'Siyah açmazdan çıktı ama geç kaldı. Atı al.', hint: 'Piyonun e5’e çapraz.', wrong: 'Atı piyonunla al.' },
        ],
        text: 'Açmazdaki taş kaçamaz, o hâlde ona ucuz bir taşla saldır. Bir piyonunu kullan.',
        hint: 'd ya da f piyonunu iki kare sür.',
        wrong: 'Ata bir piyonla saldır: d4 ya da f4.',
        done: 'Doğru. Açmaza al, sonra piyonla saldır: çok sık işe yarar.',
      },
    ],
  },
  {
    id: 'sis', icon: 'r', title: 'Şiş', summary: 'Öndeki kaçar, arkadaki gider',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '8/8/8/8/R3k2q/8/8/6K1',
        text: 'Şiş, açmazın tersidir. Değerli taş öndedir ve kaçmak zorundadır. Kaçınca arkasındaki taş açıkta kalır.',
      },
      {
        id: 'kale', kind: 'play', board: '8/8/8/4k2q/8/8/8/R5K1 w - - 0 1',
        turns: [
          { goal: ['Ra5+'], reply: 'Ke4' },
          { goal: ['Rxh5'], text: 'Şah yoldan çekildi. Arkasında ne vardı?', hint: 'Vezir h5’te.', wrong: 'Yatayın öbür ucuna bak.' },
        ],
        text: 'Şah ile vezir aynı yatayda. Kaleyle şişle.',
        hint: 'Kaleyi 5. yataya getir.',
        wrong: 'Kalenin şahı ve veziri aynı hatta görmesi gerek.',
        done: 'Doğru. Bir hamlede vezir kazandın.',
      },
      {
        id: 'fil', kind: 'play', board: '6q1/8/8/3k4/8/8/5P1K/3B4 w - - 0 1',
        turns: [
          { goal: ['Bb3+'], reply: 'Kd6' },
          { goal: ['Bxg8'], text: 'Çapraz açıldı. Veziri al.', hint: 'b3’ten g8’e kadar yol boş.', wrong: 'Vezir çaprazın öbür ucunda, g8’de.' },
        ],
        text: 'Aynısını çaprazda yap. Fille şişle.',
        hint: 'g8, d5 ve b3 aynı çaprazda.',
        wrong: 'Filin, şahın durduğu çaprazın öbür ucuna geçmeli.',
        done: 'Doğru. Rakibin şahı ve veziri aynı hattaysa hep şiş ara.',
      },
    ],
  },
  {
    id: 'acarak', icon: 'q', title: 'Açarak saldırı', summary: 'Çekil, arkadaki vursun',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/5ppp/q7/8/4B3/8/5PPP/4R1K1',
        text: 'Filin, kalenin yolunu kapatıyor. Fil çekildiği anda kale şah çeker. Fil de bu arada istediği yere saldırır: tek hamlede iki saldırı.',
      },
      {
        id: 'fil', kind: 'play', board: '4k3/5ppp/q7/8/4B3/8/5PPP/4R1K1 w - - 0 1',
        turns: [
          { goal: ['Bd3+'], reply: 'Kf8' },
          { goal: ['Bxa6'], text: 'Şah kaçtı. Filin nereye bakıyor?', hint: 'd3’ten a6’ya bir çapraz var.', wrong: 'Vezir a6’da ve filin onu görüyor.' },
        ],
        text: 'Fili öyle bir kareye çek ki siyah vezire saldırsın.',
        hint: 'a6’dan geçen çaprazda, d3.',
        wrong: 'Fil o kareden veziri kazandırmaz. a6’nın çaprazına güvenle yerleş.',
        done: 'Doğru. Siyah iki saldırıya birden cevap veremedi.',
      },
      {
        id: 'at', kind: 'play', board: '3q4/5p2/6pk/8/3N4/8/5PPP/3R2K1 w - - 0 1',
        turns: [
          { goal: ['Nf5+'], reply: 'Kh7' },
          { goal: ['Rxd8'], text: 'd sütunu açıldı.', hint: 'Kale d1’den d8’i görüyor.', wrong: 'Kalenin önü açık. Veziri al.' },
        ],
        text: 'Atın çekilirse kalen veziri görecek. Atı şah çekerek çek ki siyahın veziri kaçırmaya vakti olmasın.',
        hint: 'Hangi kareden h6’ya bir L var?',
        wrong: 'Şah çekmezsen siyah vezirini kurtarır.',
        done: 'Doğru. Siyah atını alsaydı bile vezir giderdi.',
      },
    ],
  },
  {
    id: 'savunucu', icon: 'b', title: 'Savunucuyu almak', summary: 'Önce koruyanı kaldır',
    steps: [
      {
        id: 'bul', kind: 'tap', board: '6k1/5ppp/5n2/3b2B1/8/8/5PPP/3R2K1', targets: ['f6'],
        text: 'Kalen d5’teki file saldırıyor, ama fili bir taş koruyor. Koruyan hangisi?',
        hint: 'd5’e bir L uzaklıkta.',
        wrong: 'O değil. Kale d5’i alırsa kim geri alır?',
        done: 'Doğru. O at giderse fil asılı kalır.',
      },
      {
        id: 'al', kind: 'play', board: '6k1/5ppp/5n2/3b2B1/8/8/5PPP/3R2K1 w - - 0 1',
        turns: [
          { goal: ['Bxf6'], reply: 'gxf6' },
          { goal: ['Rxd5'], text: 'Eşit bir değişim oldu. Ama d5’i artık kim koruyor?', hint: 'Hiç kimse. Kaleyle al.', wrong: 'd5’teki fil asılı kaldı.' },
        ],
        text: 'Önce koruyanı ortadan kaldır, sonra asıl hedefi al.',
        hint: 'Filin atı görüyor.',
        wrong: 'Önce f6’daki atı al.',
        done: 'Doğru. Bir taş önde çıktın.',
      },
    ],
  },
  {
    id: 'kaliplar', icon: 'k', title: 'Mat kalıpları', summary: 'Tekrar tekrar çıkan matlar',
    steps: [
      {
        id: 'vezir-fil', kind: 'play', board: 'r4rk1/5ppp/8/7Q/8/3B4/5PPP/6K1 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'Vezir ve fil aynı noktaya bakıyor: h7. Bitir.',
        hint: 'Vezir vurur, fil onu korur.',
        wrong: 'Mat değil. Filin çaprazının vardığı yere bak.',
        done: 'Mat. Rok yapmış şaha karşı en sık görülen kalıplardan biri.',
      },
      {
        id: 'bogmaca', kind: 'play', board: '6rk/6pp/8/4N3/8/8/5PPP/6K1 w - - 0 1', turns: [{ goal: 'mate' }],
        text: 'Siyah şahın çevresi kendi taşlarıyla dolu. Tek bir at yeter.',
        hint: 'h8’e bir L uzaklıktaki kare: f7.',
        wrong: 'Mat değil. At şaha saldırmalı.',
        done: 'Mat. Kendi taşları şahı boğduğu için adı boğmaca mat.',
      },
      {
        id: 'feda', kind: 'play', board: '3r2k1/5ppp/8/8/4Q3/8/5PPP/4R1K1 w - - 0 1',
        turns: [
          { goal: ['Qe8+'], reply: 'Rxe8' },
          { goal: 'mate', text: 'Vezir gitti, ama son yatayı koruyan kale de yerinden oldu.', hint: 'Kalen e sütununda.', wrong: 'Tek hamlede mat var. e sütununa bak.' },
        ],
        text: 'İki hamlede mat. Bazen kazanmak için en değerli taşını verirsin.',
        hint: 'Son yatayı tek bir kale koruyor. Onu üstüne çek.',
        wrong: 'Bu, matı zorlamaz. Son yataya şah çekerek gir.',
        done: 'Mat. Buna feda denir: sonucu hesaplayabildiğinde yapılır.',
      },
    ],
  },
]
