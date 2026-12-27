import { getPathAppId } from './appPath'
import { createPanel } from './panel'
import { fetchRating } from './rating'
import type { RowRating } from './rowRating'
import { wait } from './wait'

const POLL_MS = 5_000

/** 5 minutes. After that it stays as it is until the page is reloaded. */
const MAX_POLLS = 60

const addPanel = ({ column, panel }: { column: Element; panel: Element }) => {
  // Steam's first container. SteamDB's extension puts its block at the very top
  // of the column, so before this one is below it, whichever comes first.
  const first = column.querySelector(
    ':scope > #responsive_apppage_details_left_ctn',
  )
  if (first) return first.before(panel)
  column.prepend(panel)
}

/** Until there's a label, or a reason why there's none. */
const pollRating = async ({
  appId,
  panel,
  status,
  pollsLeft,
}: {
  appId: number
  panel: Element
  /** What the panel shows now. */
  status: RowRating['status']
  pollsLeft: number
}): Promise<void> => {
  const isWaiting = status === 'checking' || status === 'unavailable'
  if (!isWaiting || pollsLeft === 0) return
  await wait(POLL_MS)
  const answer = await fetchRating(appId)
  if (!answer) return panel.remove()
  const next = answer.rating.status
  // One failed try isn't worth showing: the next can work.
  if (next === 'unavailable' || next === status)
    return pollRating({ appId, panel, status, pollsLeft: pollsLeft - 1 })
  const nextPanel = createPanel(answer)
  panel.replaceWith(nextPanel)
  return pollRating({
    appId,
    panel: nextPanel,
    status: next,
    pollsLeft: pollsLeft - 1,
  })
}

/** Adds the panel to the store page of a game. Other pages stay as they are. */
export const showPanel = async (): Promise<void> => {
  const appId = getPathAppId(location.pathname)
  const column = document.querySelector('.rightcol.game_meta_data')
  // An age check has no column.
  if (appId === null || !column) return
  const answer = await fetchRating(appId)
  if (!answer) return
  const panel = createPanel(answer)
  addPanel({ column, panel })
  await pollRating({
    appId,
    panel,
    status: answer.rating.status,
    pollsLeft: MAX_POLLS,
  })
}
