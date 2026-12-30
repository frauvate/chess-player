import type { MistakeKind } from '../core/analysis.ts'
import type { PieceType } from '../core/position.ts'

/** 7. bölümün dersleri: konumlar kendi maçlarından gelir, burada yalnızca anlatım durur. */
export type Topic = { kind: MistakeKind; icon: PieceType; title: string; text: string; lesson: string }

export const TOPICS: Topic[] = [
  {
    kind: 'into-danger', icon: 'n', title: 'Tehlikeli kareye gitmek', lesson: 'sayma',
    text: 'Taşını rakibin alabileceği bir kareye götürdün. Bırakmadan önce sor: gittiği yerde onu kim alabilir, kim koruyor?',
  },
  {
    kind: 'left-hanging', icon: 'b', title: 'Açıkta taş bırakmak', lesson: 'tehdit',
    text: 'Bir taşını oynarken başka bir taşın alınabilir kaldı. Hamleden önce sor: rakip şu an neye saldırıyor, oynadığım taş neyi koruyordu?',
  },
  {
    kind: 'allowed-mate', icon: 'k', title: 'Mata izin vermek', lesson: 'tehdit',
    text: 'Hamlenden sonra rakibin mat yolu açıldı. Hamleden önce sor: rakip bir sonraki hamlede şah çekebilir mi, kaçacak karem var mı?',
  },
  {
    kind: 'missed-mate', icon: 'q', title: 'Matı kaçırmak', lesson: 'kaliplar',
    text: 'Mat varken başka hamle oynadın. Rakip şahın çevresi daraldıysa önce şah çeken her hamleye bak.',
  },
  {
    kind: 'missed-capture', icon: 'r', title: 'Bedava taşı kaçırmak', lesson: 'asili',
    text: 'Alabileceğin bir taş vardı. Kendi planından önce sor: alabileceğim bir şey var mı?',
  },
  {
    kind: 'quiet', icon: 'p', title: 'Sessiz hatalar', lesson: 'plan',
    text: 'Hemen taş kaybettirmedi ama rakibin işini kolaylaştırdı. Dört soruyu sor: tehdit, alma, zayıf yer, en kötü taşım.',
  },
]
