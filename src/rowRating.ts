/** Ordered best to worst: a game's label is the worst any reason has. */
export const SEVERITIES = ['ok', 'caution', 'hard', 'impossible'] as const

export type Severity = (typeof SEVERITIES)[number]

/** How many achievements have each severity as their worst. */
export type SeverityCounts = Record<Severity, number>

export type RowRating =
  /** `flags` are the reasons, worst first. Only notes when it's `ok`. */
  | {
      status: 'rated'
      severity: Severity
      flags: { rule: string; severity: Severity; reason: string }[]
      achievementCounts: SeverityCounts
    }
  /** The site hasn't read all of it yet, so ask again in a while. */
  | { status: 'checking' }
  | { status: 'noAchievements' }
  /** SteamHunters doesn't have the game. */
  | { status: 'unknown' }
  /** The site couldn't be reached just now. */
  | { status: 'unavailable' }

/** `checking` and `none` are for a game without a label. */
export type LabelKind = Severity | 'checking' | 'none'

export const getLabelKind = (rating: RowRating): LabelKind => {
  if (rating.status === 'rated') return rating.severity
  return rating.status === 'checking' ? 'checking' : 'none'
}
