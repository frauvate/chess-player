/* İstemci ve Worker'ın ortak sözleşmesi. */
export type SyncRecord = { id: string; updatedAt: number; device: string; data: unknown }
export type SyncRequest = { since: number; changes: SyncRecord[] }
export type SyncResponse = { seq: number; records: SyncRecord[] }

/** Yalnızca büyüyen kayıtlar: iki cihazın adımları birleştirilir, hiçbiri silinmez. */
export const isUnion = (id: string) => id.startsWith('progress:')

/** 0/O ve 1/I/L karışmasın diye bu harfler alfabede yok. 16 karakter = 80 bit. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

export function createKey(): string {
  return [...crypto.getRandomValues(new Uint8Array(16))].map((b) => ALPHABET[b % 32]).join('')
}

/** Elle yazılan anahtarı düzeltir; geçersizse null. */
export function normalizeKey(input: string): string | null {
  const key = input.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[ILİ]/g, '1')
  return key.length === 16 && [...key].every((c) => ALPHABET.includes(c)) ? key : null
}

export const formatKey = (key: string) => key.match(/.{4}/g)!.join('-')
