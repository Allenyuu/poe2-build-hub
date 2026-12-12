import type { Accent, GemTag } from '../types/build'

export interface AccentStyle {
  text: string
  border: string
  borderStrong: string
  bg: string
  bgStrong: string
  solid: string
  ring: string
  hex: string
}

/** Tailwind 需要完整靜態類名，因此集中在此對照 */
export const accentStyles: Record<Accent, AccentStyle> = {
  gold: {
    text: 'text-gold',
    border: 'border-gold/25',
    borderStrong: 'border-gold/60',
    bg: 'bg-gold/10',
    bgStrong: 'bg-gold/20',
    solid: 'bg-gold',
    ring: 'ring-gold/60',
    hex: '#c8a86b',
  },
  ice: {
    text: 'text-ice',
    border: 'border-ice/25',
    borderStrong: 'border-ice/60',
    bg: 'bg-ice/10',
    bgStrong: 'bg-ice/20',
    solid: 'bg-ice',
    ring: 'ring-ice/60',
    hex: '#38bdf8',
  },
  gas: {
    text: 'text-gas',
    border: 'border-gas/25',
    borderStrong: 'border-gas/60',
    bg: 'bg-gas/10',
    bgStrong: 'bg-gas/20',
    solid: 'bg-gas',
    ring: 'ring-gas/60',
    hex: '#4ade80',
  },
  fire: {
    text: 'text-fire',
    border: 'border-fire/25',
    borderStrong: 'border-fire/60',
    bg: 'bg-fire/10',
    bgStrong: 'bg-fire/20',
    solid: 'bg-fire',
    ring: 'ring-fire/60',
    hex: '#fb923c',
  },
}

export interface GemTagStyle {
  text: string
  dot: string
  border: string
  bg: string
  hex: string
}

export const gemTagStyles: Record<GemTag, GemTagStyle> = {
  ice: { text: 'text-ice', dot: 'bg-ice', border: 'border-ice/50', bg: 'bg-ice/10', hex: '#38bdf8' },
  gas: { text: 'text-gas', dot: 'bg-gas', border: 'border-gas/50', bg: 'bg-gas/10', hex: '#4ade80' },
  fire: { text: 'text-fire', dot: 'bg-fire', border: 'border-fire/50', bg: 'bg-fire/10', hex: '#fb923c' },
  phys: { text: 'text-gold', dot: 'bg-gold', border: 'border-gold/50', bg: 'bg-gold/10', hex: '#c8a86b' },
  utility: {
    text: 'text-slate-300',
    dot: 'bg-slate-400',
    border: 'border-slate-400/50',
    bg: 'bg-slate-400/10',
    hex: '#94a3b8',
  },
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}
