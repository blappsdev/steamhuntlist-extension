import { z } from 'zod/mini'

import { SEVERITIES } from './rowRating'
import type { RowRating } from './rowRating'
import { fetchFromSite } from './siteCalls'

const severitySchema = z.enum(SEVERITIES)

/** Checked, as the site can be newer than an installed extension. */
const answerSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  rating: z.discriminatedUnion('status', [
    z.object({
      status: z.literal('rated'),
      severity: severitySchema,
      flags: z.array(
        z.object({
          rule: z.string(),
          severity: severitySchema,
          reason: z.string(),
        }),
      ),
      achievementCounts: z.object({
        ok: z.number(),
        caution: z.number(),
        hard: z.number(),
        impossible: z.number(),
      }),
    }),
    z.object({ status: z.literal('checking') }),
    z.object({ status: z.literal('noAchievements') }),
    z.object({ status: z.literal('unknown') }),
  ]),
})

export type PanelRating = {
  rating: RowRating
  /** The game's page on our site. `null` when it couldn't be read. */
  url: string | null
}

const UNAVAILABLE: PanelRating = {
  rating: { status: 'unavailable' },
  url: null,
}

/** `null` for what isn't a game. */
export const fetchRating = async (
  appId: number,
): Promise<PanelRating | null> => {
  const siteAnswer = await fetchFromSite(appId)
  if (siteAnswer?.status === 404) return null
  const answer = answerSchema.safeParse(siteAnswer?.body)
  return answer.success ? answer.data : UNAVAILABLE
}
