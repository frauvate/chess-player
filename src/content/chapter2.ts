import type { Lesson } from '../core/lesson.ts'

export const CHAPTER_2: Lesson[] = [
  {
    id: 'asili', icon: 'n', title: 'Asılı taş', summary: 'Bedava olanı görmek',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '4k3/8/8/3n4/8/8/8/3RK3',
        text: 'Hiçbir taşın korumadığı taşa asılı taş denir. Siyah atı koruyan yok ve kalen onu görüyor. Yeni başlayanların oyunlarını çoğunlukla bu belirler.',
      },
      {
        id: 'al', kind: 'play', board: '4k3/8/8/3n4/8/8/8/3RK3 w - - 0 1', turns: [{ goal: ['Rxd5'] }],
        text: 'Bedava duran atı al.',
        hint: 'Kale ile at aynı sütunda.',
        wrong: 'At hâlâ orada duruyor. Onu alabilen taşı bul.',
        done: 'Doğru. Karşılıksız 3 puan.',
      },
      {
        id: 'bul', kind: 'tap', board: '3r2k1/1p3ppp/2n5/5b2/8/8/5PPP/6K1', targets: ['b7', 'f5'],
        text: 'Siyahın iki taşını hiçbir taş korumuyor. İkisini de bul.',
        hint: 'Her siyah taş için sor: bu alınsa, geri alabilen var mı?',
        wrong: '{kare} aradığın değil. Ya boş ya da orayı koruyan bir siyah taş var.',
        done: 'Doğru. Piyonlar da asılı kalabilir.',
      },
      {
        id: 'kurtar', kind: 'play', board: '4r1k1/5ppp/8/4N3/8/7P/3P1PP1/6K1 w - - 0 1',
        turns: [{ goal: ['d4', 'f4', 'Nf3', 'Nd3', 'Nc4', 'Ng4', 'Nc6', 'Nd7'] }],
        text: 'Bu kez senin atın asılı ve siyah kale ona saldırıyor. Onu kurtar: ya koru ya da güvenli bir kareye kaçır.',
        hint: 'd ya da f piyonu iki kare gidince e5’i korur.',
        wrong: 'At hâlâ kaybediliyor. Onu koru ya da saldırı olmayan bir kareye götür.',
        done: 'Doğru. At güvende.',
      },
    ],
  },
  {
    id: 'sayma', icon: 'r', title: 'Sayma', summary: 'Saldıran ve koruyan',
    steps: [
      {
        id: 'nedir', kind: 'show', board: '3r2k1/5ppp/8/3p4/8/2N5/3R1PPP/6K1',
        text: 'd5 piyonuna iki taşın saldırıyor: at ve kale. Onu tek taş koruyor: siyah kale. Saldıranlar fazlaysa almak çoğunlukla kârlıdır.',
      },
      {
        id: 'ucuzla', kind: 'play', board: '3r2k1/5ppp/8/3p4/8/2N5/3R1PPP/6K1 w - - 0 1', turns: [{ goal: ['Nxd5'] }],
        text: 'Piyonu al. Birden fazla taşla alabiliyorsan önce en ucuzunu kullan.',
        hint: 'At 3, kale 5.',
        wrong: 'd5’i en ucuz taşınla al: atla.',
        done: 'Doğru. Siyah geri alırsa, bu kez sen onun kalesini alırsın.',
      },
      {
        id: 'esit', kind: 'choice', board: '3r2k1/5ppp/4p3/3p4/8/2N5/3R1PPP/6K1', options: ['Evet', 'Hayır'], answer: 'Hayır',
        text: 'Şimdi d5’i e6 piyonu da koruyor: iki saldıran, iki koruyan. Atla almak kârlı mı?',
        wrong: 'Dene: at piyonu alır, piyon atı alır. Kim ne kazandı?',
        done: 'Doğru. 1 puan alır, 3 puan verirdin.',
      },
      {
        id: 'say', kind: 'choice', board: '3q2k1/5ppp/2p1p3/3n4/8/1B6/5PPP/3Q2K1', options: ['1', '2', '3'], answer: '3',
        text: 'd5’teki siyah atı kaç taş koruyor?',
        wrong: 'Yeniden say: çapraz vuran piyonlar ve arkadaki vezir.',
        done: 'Doğru. İki piyon ve vezir. Senin iki saldıranın yetmez.',
      },
    ],
  },
  {
    id: 'degisim', icon: 'b', title: 'Değişim', summary: 'Ver ve al',
    steps: [
      {
        id: 'nedir', kind: 'show', board: 'r2r2k1/5ppp/8/8/7B/8/5PPP/4R1K1',
        text: 'Korunan bir taşı almak da kârlı olabilir. Önemli olan ne verip ne aldığındır. Filin d8’deki kaleyi görüyor.',
      },
      {
        id: 'kar', kind: 'play', board: 'r2r2k1/5ppp/8/8/7B/8/5PPP/4R1K1 w - - 0 1', turns: [{ goal: ['Bxd8'], reply: 'Rxd8' }],
        text: 'Kaleyi filinle al. Siyah geri alacak.',
        hint: 'h4’ten d8’e uzanan çaprazı izle.',
        wrong: 'Fille d8’deki kaleyi al.',
        done: 'Doğru. 3 verdin, 5 aldın: 2 puan kâr.',
      },
      {
        id: 'zarar', kind: 'choice', board: '6k1/5ppp/4p3/3n4/8/8/5PPP/3R2K1', options: ['Kâr', 'Zarar'], answer: 'Zarar',
        text: 'Kalen d5’teki atı alabilir, ama e6 piyonu onu koruyor. Bu değişim kâr mı, zarar mı?',
        wrong: 'Kale 5, at 3.',
        done: 'Doğru. 5 verip 3 alırdın.',
      },
      {
        id: 'ondeyken', kind: 'play', board: '3qk3/5pp1/7p/8/8/8/3Q1PPP/R5K1 w - - 0 1', turns: [{ goal: ['Qxd8+'], reply: 'Kxd8' }],
        text: 'Bir kale öndesin. Öndeyken eşit değişimler işine gelir: rakibin karşı koyacak taşı azalır. Vezirleri değiş.',
        hint: 'Vezirler aynı sütunda karşı karşıya.',
        wrong: 'Vezirleri değiş: d8’dekini al.',
        done: 'Doğru. Kalen duruyor, siyahın yalnızca piyonları kaldı.',
      },
    ],
  },
  {
    id: 'tehdit', icon: 'k', title: 'Tehdidi görmek', summary: 'Rakip ne istiyor?',
    steps: [
      {
        id: 'soru', kind: 'show', board: '6k1/5ppp/8/8/1b6/8/3R1PPP/6K1', marks: ['b4'],
        text: 'Rakip her oynadığında kendine tek soru sor: bu hamle neyi tehdit ediyor? Siyah az önce filini b4’e getirdi.',
      },
      {
        id: 'hedef', kind: 'tap', board: '6k1/5ppp/8/8/1b6/8/3R1PPP/6K1', targets: ['d2'],
        text: 'Fil hangi taşına saldırıyor?',
        hint: 'b4’ten sağ aşağı uzanan çaprazı izle.',
        wrong: 'O değil. Filin çaprazlarına bak.',
        done: 'Doğru. Görmeseydin 3’e karşı 5 kaybedecektin.',
      },
      {
        id: 'mat-tehdidi', kind: 'play', board: '3r2k1/5ppp/8/8/8/8/P1R2PPP/6K1 w - - 0 1',
        turns: [{ goal: ['h3', 'h4', 'g3', 'g4', 'f3', 'f4', 'Kf1', 'Rc1'] }],
        text: 'Siyah kale d1’e inip son yataydan mat etmekle tehdit ediyor. Bunu önle.',
        hint: 'Şahına bir kaçış karesi aç. Örneğin h piyonunu sür.',
        wrong: 'Siyah yine d1’e inebilir. Şahına kaçış aç ya da son yatayı tut.',
        done: 'Doğru. h3 gibi küçük bir hamle, son yatay matını oyun boyunca engeller.',
      },
    ],
  },
]
