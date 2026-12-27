import type { LabelKind, Severity } from './rowRating'

/** Drawn in a 16 by 16 box. */
export const LABEL_ICON_PATHS: Record<LabelKind, string> = {
  ok: 'M3 8.5l3.2 3.2L13 4.5',
  caution: 'M8 2.5v7M8 11.5v2',
  hard: 'M3.5 8L8 3.5 12.5 8M3.5 13L8 8.5 12.5 13',
  impossible: 'M4 4l8 8M12 4l-8 8',
  checking: 'M2 8h2.5M6.75 8h2.5M11.5 8h2.5',
  none: 'M4 8h8',
}

export const BADGE_STYLES: Record<LabelKind, { body: string; icon: string }> = {
  ok: { body: 'bg-ok text-badge-ink', icon: 'bg-ok-edge' },
  caution: { body: 'bg-caution text-badge-ink', icon: 'bg-caution-edge' },
  hard: { body: 'bg-hard text-badge-ink', icon: 'bg-hard-edge' },
  impossible: {
    body: 'bg-impossible text-badge-ink',
    icon: 'bg-impossible-edge',
  },
  checking: { body: 'bg-neutral text-neutral-ink', icon: 'bg-neutral-edge' },
  none: { body: 'bg-neutral text-neutral-ink', icon: 'bg-neutral-edge' },
}

export const DOT_COLORS: Record<Severity, string> = {
  ok: 'bg-ok',
  caution: 'bg-caution',
  hard: 'bg-hard',
  impossible: 'bg-impossible',
}

export const BAR_STYLES: Record<Severity, { body: string; edge: string }> = {
  ok: { body: 'fill-brand', edge: 'fill-brand-edge' },
  caution: { body: 'fill-caution', edge: 'fill-caution-edge' },
  hard: { body: 'fill-hard', edge: 'fill-hard-edge' },
  impossible: { body: 'fill-impossible', edge: 'fill-impossible-edge' },
}
