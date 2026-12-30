import { PIECE_NAMES } from '../board/Board.tsx'
import { spriteUrl } from '../board/sprites.ts'
import type { Color, PieceType } from '../core/position.ts'

const CHOICES: PieceType[] = ['q', 'r', 'b', 'n']

export function Promotion({ color, onPick }: { color: Color; onPick: (type: PieceType) => void }) {
  return CHOICES.map((t) => (
    <button key={t} type="button" className="btn promo" aria-label={PIECE_NAMES[t]} onClick={() => onPick(t)}>
      <img src={spriteUrl(t, color)} alt="" />
    </button>
  ))
}
