import type { D1Database } from '@cloudflare/workers-types'
import { isUnion, normalizeKey } from '../src/core/sync.ts'
import type { SyncRecord, SyncRequest, SyncResponse } from '../src/core/sync.ts'

type Env = {
  DB: D1Database
  /** "true" ise yeni eşitleme anahtarı oluşturulabilir. Var olan anahtarlar her durumda çalışır. */
  ALLOW_NEW_KEYS?: string
}

/** Adres herkese açık; yabancıların veritabanını doldurmasını sınırlar. */
const MAX_VAULTS = 10
const MAX_BODY = 256 * 1024
const ID = /^(session|progress):[a-z0-9-]{1,64}$/

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/** Anahtarın kendisi saklanmaz, yalnızca özeti. */
async function vaultOf(req: Request): Promise<string | null> {
  const key = normalizeKey(req.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '')
  if (!key) return null
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function validChange(c: SyncRecord): boolean {
  return (
    typeof c?.id === 'string' && ID.test(c.id) &&
    Number.isSafeInteger(c.updatedAt) && c.updatedAt > 0 &&
    typeof c.device === 'string' && c.device.length <= 64 &&
    (isUnion(c.id)
      ? Array.isArray(c.data) && c.data.every((x) => typeof x === 'string')
      : typeof c.data === 'object' && c.data !== null)
  )
}

const NEXT_SEQ = '(SELECT COALESCE(MAX(seq), 0) + 1 FROM records WHERE vault = ?1)'
const INSERT = `INSERT INTO records (vault, id, updated_at, seq, device, data)
  VALUES (?1, ?2, ?3, ${NEXT_SEQ}, ?4, ?5)
  ON CONFLICT (vault, id) DO UPDATE SET seq = excluded.seq, device = excluded.device,`
const PUT_LATEST = `${INSERT}
  updated_at = excluded.updated_at, data = excluded.data
  WHERE excluded.updated_at > records.updated_at`
const PUT_UNION = `${INSERT}
  updated_at = MAX(records.updated_at, excluded.updated_at),
  data = (SELECT json_group_array(value) FROM (
    SELECT value FROM json_each(records.data) UNION SELECT value FROM json_each(excluded.data)))`

async function sync(req: Request, db: D1Database, vault: string): Promise<Response> {
  const text = await req.text()
  if (text.length > MAX_BODY) return json({ error: 'too-large' }, 413)
  let body: SyncRequest
  try {
    body = JSON.parse(text)
  } catch {
    return json({ error: 'bad-json' }, 400)
  }
  const { since, changes } = body ?? {}
  if (!Number.isSafeInteger(since) || since < 0 || !Array.isArray(changes) || changes.length > 100 || !changes.every(validChange)) {
    return json({ error: 'bad-request' }, 400)
  }

  if (!(await db.prepare('SELECT 1 FROM vaults WHERE hash = ?').bind(vault).first())) {
    return json({ error: 'unknown-key' }, 404)
  }

  // batch tek işlemdir: yazma ve okuma arasına başka cihaz giremez.
  const results = await db.batch<{ id: string; updated_at: number; seq: number; device: string; data: string }>([
    ...changes.map((c) =>
      db.prepare(isUnion(c.id) ? PUT_UNION : PUT_LATEST)
        .bind(vault, c.id, c.updatedAt, c.device, JSON.stringify(c.data)),
    ),
    db.prepare('SELECT id, updated_at, seq, device, data FROM records WHERE vault = ? AND seq > ? ORDER BY seq')
      .bind(vault, since),
  ])
  const rows = results.at(-1)!.results
  const response: SyncResponse = {
    seq: rows.at(-1)?.seq ?? since,
    records: rows.map((r) => ({ id: r.id, updatedAt: r.updated_at, device: r.device, data: JSON.parse(r.data) })),
  }
  return json(response)
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url)
    if (pathname !== '/api/sync' && pathname !== '/api/vault') return new Response('Not found', { status: 404 })
    const open = env.ALLOW_NEW_KEYS === 'true'
    if (req.method === 'GET' && pathname === '/api/vault') return json({ open })
    if (req.method !== 'POST') return json({ error: 'method' }, 405)
    const vault = await vaultOf(req)
    if (!vault) return json({ error: 'unknown-key' }, 401)
    if (pathname === '/api/sync') return sync(req, env.DB, vault)

    if (!open) return json({ error: 'closed' }, 403)
    await env.DB.prepare(
      'INSERT OR IGNORE INTO vaults (hash, created_at) SELECT ?, ? WHERE (SELECT COUNT(*) FROM vaults) < ?',
    ).bind(vault, Date.now(), MAX_VAULTS).run()
    const made = await env.DB.prepare('SELECT 1 FROM vaults WHERE hash = ?').bind(vault).first()
    return made ? json({ ok: true }) : json({ error: 'full' }, 403)
  },
}
