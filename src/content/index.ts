import type { Lesson } from '../core/lesson.ts'
import { CHAPTER_0 } from './chapter0.ts'
import { CHAPTER_1 } from './chapter1.ts'
import { CHAPTER_2 } from './chapter2.ts'
import { CHAPTER_3 } from './chapter3.ts'
import { CHAPTER_4 } from './chapter4.ts'
import { CHAPTER_5 } from './chapter5.ts'
import { CHAPTER_6 } from './chapter6.ts'

export type Chapter = { title: string; done: string; lessons: Lesson[] }

export const CHAPTERS: Chapter[] = [
  { title: 'Tahta ve taşlar', done: 'Bölüm bitti. Tahtayı ve bütün taşları tanıyorsun.', lessons: CHAPTER_0 },
  { title: 'Kurallar', done: 'Bölüm bitti. Bir oyunu baştan sona oynayacak kadar kural biliyorsun.', lessons: CHAPTER_1 },
  { title: 'Güvenlik', done: 'Bölüm bitti. Artık bedava taş vermemek ve bedava olanı görmek için bir yöntemin var.', lessons: CHAPTER_2 },
  { title: 'Oyun yöntemleri', done: 'Bölüm bitti. En sık kazandıran yöntemleri biliyorsun.', lessons: CHAPTER_3 },
  { title: 'Açılışlar', done: 'Bölüm bitti. Oyuna nasıl başlayacağını biliyorsun.', lessons: CHAPTER_4 },
  { title: 'Oyunsonu', done: 'Bölüm bitti. Öndeyken oyunu bitirmeyi, gerideyken kurtarmayı biliyorsun.', lessons: CHAPTER_5 },
  { title: 'Plan kurma', done: 'Bölüm bitti, bütün dersler tamam. Sıradaki öğretmenin kendi maçların: oyna, analiz et, hatalarını tekrarla.', lessons: CHAPTER_6 },
]

export const LESSONS: Lesson[] = CHAPTERS.flatMap((c) => c.lessons)
