/** Motorun bir aday hamlesi. `score`, hamleyi yapan taraf açısından yüzde piyon; mat ±10000'e yakın. */
export type Candidate = { uci: string; score: number }

export type Level = {
  /** Yardım işaretleri gösterilebilir mi? Orta ve üstünde asla. */
  aids: boolean
  /** İpucu düğmesi var mı? Zor ve üstünde yok. */
  hints: boolean
  name: string
  note: string
  depth: number
  /** Verilirse bütün adaylar puanlanır ve kayba göre rastgele seçilir. Yoksa motor kendi hamlesini oynar. */
  sloppy?: { temperature: number; maxLoss: number }
}

/* Stockfish'in kendi zayıflatması yeni başlayan için hâlâ güçlü; son seviye dışındakiler bu yüzden burada ayarlanır. */
export const LEVELS: Level[] = [
  { name: 'Çırak', aids: true, hints: true, note: 'Taşlarını sık sık açıkta bırakır', depth: 2, sloppy: { temperature: 400, maxLoss: 1000 } },
  { name: 'Acemi', aids: true, hints: true, note: 'Ara sıra taş verir', depth: 3, sloppy: { temperature: 200, maxLoss: 600 } },
  { name: 'Kolay', aids: true, hints: true, note: 'Büyük hataları azdır', depth: 4, sloppy: { temperature: 120, maxLoss: 400 } },
  { name: 'Orta', aids: false, hints: true, note: 'Küçük hatalar yapar', depth: 5, sloppy: { temperature: 65, maxLoss: 250 } },
  { name: 'Zor', aids: false, hints: false, note: 'Nadiren hata yapar', depth: 7, sloppy: { temperature: 30, maxLoss: 120 } },
  { name: 'Acımasız', aids: false, hints: false, note: 'Neredeyse hiç hata yapmaz', depth: 13 },
]

/** Açılışta neredeyse her hamlenin kaybı küçüktür; dar tutulmazsa ilk hamleler rastgele görünür. */
const OPENING_PLIES = 8
const OPENING_TEMPERATURE = 15

export function pickMove(candidates: Candidate[], level: Level, ply: number, random = Math.random): string {
  const sorted = candidates.toSorted((a, b) => b.score - a.score)
  const best = sorted[0]
  if (!level.sloppy) return best.uci
  const temperature = ply < OPENING_PLIES
    ? Math.min(OPENING_TEMPERATURE, level.sloppy.temperature)
    : level.sloppy.temperature
  // Mat puanları ile normal puanlar arasındaki uçurum, matı görmeyi garanti etmesin.
  const clamp = (s: number) => Math.max(-1500, Math.min(1500, s))
  const pool = sorted
    .map((c) => ({ uci: c.uci, loss: clamp(best.score) - clamp(c.score) }))
    .filter((c) => c.loss <= level.sloppy!.maxLoss)
    .map((c) => ({ uci: c.uci, weight: Math.exp(-c.loss / temperature) }))
  let roll = random() * pool.reduce((sum, c) => sum + c.weight, 0)
  for (const c of pool) if ((roll -= c.weight) < 0) return c.uci
  return best.uci
}

/** "info ... score cp 34 ... pv e2e4 ..." satırını okur. */
export function parseInfo(line: string): Candidate | null {
  const m = line.match(/^info .*\bscore (cp|mate) (-?\d+) .*\bpv (\S+)/)
  // Sınır satırları kesin puan değildir.
  if (!m || /(lower|upper)bound/.test(line)) return null
  const n = Number(m[2])
  return { uci: m[3], score: m[1] === 'cp' ? n : n > 0 ? 10000 - n : -10000 - n }
}
