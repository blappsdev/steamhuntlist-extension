import { SEVERITIES } from './rowRating'
import type { Severity, SeverityCounts } from './rowRating'

/** How many blocks the panel's bar has, however many achievements there are. */
export const PIP_COUNT = 40

/** Each block's severity, the worst last. A severity that's there has at least one. */
export const getPips = (counts: SeverityCounts): Severity[] => {
  const total = SEVERITIES.reduce((sum, severity) => sum + counts[severity], 0)
  if (total === 0) return []
  const shares = SEVERITIES.filter((severity) => counts[severity] > 0).map(
    (severity) => {
      const exact = (counts[severity] / total) * PIP_COUNT
      const pips = Math.max(1, Math.floor(exact))
      return { severity, pips, missing: exact - pips }
    },
  )
  const left = PIP_COUNT - shares.reduce((sum, { pips }) => sum + pips, 0)
  // Blocks left over go to those furthest below their share.
  const receivers = [...shares]
    .sort((a, b) => b.missing - a.missing)
    .slice(0, Math.max(0, left))
  // Too many, as small shares were rounded up to one: the largest gives them.
  const [largest] = [...shares].sort((a, b) => b.pips - a.pips)
  return shares.flatMap((share) => {
    const extra = receivers.includes(share) ? 1 : 0
    const excess = share === largest ? Math.min(0, left) : 0
    return Array.from(
      { length: share.pips + extra + excess },
      () => share.severity,
    )
  })
}
