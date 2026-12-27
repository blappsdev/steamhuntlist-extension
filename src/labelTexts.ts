import type { RowRating, Severity } from './rowRating'

/** For a game's label. */
export const SEVERITY_LABELS: Record<Severity, string> = {
  ok: '100% friendly',
  caution: 'Caution',
  hard: 'Hard',
  impossible: 'Not possible',
}

/** For its achievements. */
export const ACHIEVEMENT_NAMES: Record<Severity, string> = {
  ok: 'clear',
  caution: 'caution',
  hard: 'hard',
  impossible: 'not possible',
}

/** What a game without a label shows instead. */
export const NO_LABEL: Record<
  Exclude<RowRating['status'], 'rated'>,
  { label: string; reason: string }
> = {
  checking: { label: 'Rating…', reason: 'Checking achievements' },
  noAchievements: { label: 'No achievements', reason: 'Nothing to complete' },
  unknown: { label: 'No data', reason: 'Not on SteamHunters' },
  unavailable: {
    label: 'No data',
    reason: "Couldn't be read, trying again soon",
  },
}
