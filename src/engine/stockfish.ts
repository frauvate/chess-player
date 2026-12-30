import { parseInfo } from '../core/bot.ts'
import type { Candidate } from '../core/bot.ts'

const URL = '/engine/stockfish-19-lite-single.js'
const LOAD_TIMEOUT = 60_000
const SEARCH_TIMEOUT = 20_000

let worker: Worker | null = null
let ready: Promise<Worker> | null = null
let queue: Promise<unknown> = Promise.resolve()

function shutdown() {
  worker?.terminate()
  worker = ready = null
}

/** Komutu gönderir, `until` ile başlayan satıra kadar gelen satırları toplar. */
function ask(w: Worker, commands: string[], until: string, timeout: number): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const lines: string[] = []
    const finish = (error?: Error) => {
      clearTimeout(timer)
      w.onmessage = w.onerror = null
      if (error) reject(error)
      else resolve(lines)
    }
    const timer = setTimeout(() => finish(new Error('Motor yanıt vermedi')), timeout)
    w.onerror = () => finish(new Error('Motor yüklenemedi'))
    w.onmessage = (e: MessageEvent<string>) => {
      const line = String(e.data)
      lines.push(line)
      if (line.startsWith(until)) finish()
    }
    for (const c of commands) w.postMessage(c)
  })
}

/** Motor ilk maça kadar indirilmez. */
function start(): Promise<Worker> {
  return (ready ??= (async () => {
    const w = (worker = new Worker(URL))
    await ask(w, ['uci'], 'uciok', LOAD_TIMEOUT)
    return w
  })())
}

/** `fen` verilmezse başlangıç konumundan sayılır; hamleler verilince motor tekrarları da görür. */
export type Search = { fen?: string; moves: string[]; depth: number; all: boolean }

async function search({ fen, moves, depth, all }: Search): Promise<Candidate[]> {
  const w = await start()
  const lines = await ask(w, [
    `setoption name MultiPV value ${all ? 250 : 1}`,
    `position ${fen ? `fen ${fen}` : 'startpos'}${moves.length ? ` moves ${moves.join(' ')}` : ''}`,
    `go depth ${depth}`,
  ], 'bestmove', SEARCH_TIMEOUT)
  // Derinlik arttıkça satırlar yenilenir; her hamlenin son puanı geçerlidir.
  const latest = new Map<string, Candidate>()
  for (const line of lines) {
    const c = parseInfo(line)
    if (c) latest.set(c.uci, c)
  }
  const best = lines.at(-1)!.split(' ')[1]
  return all ? [...latest.values()] : [latest.get(best) ?? { uci: best, score: 0 }]
}

/** Aramalar sıraya girer. iPhone arka planda işçiyi öldürebildiği için bir kez yeniden başlatılır. */
export function analyse(request: Search): Promise<Candidate[]> {
  const run = queue.then(() =>
    search(request).catch(() => {
      shutdown()
      return search(request)
    }),
  )
  queue = run.catch(shutdown)
  return run
}
