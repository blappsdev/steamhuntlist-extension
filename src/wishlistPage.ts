import { getPathAppId } from './appPath'
import { createRowLabel } from './panel'
import { fetchRating } from './rating'
import { wait } from './wait'

/** So rows that are only scrolled past aren't asked for. */
const SETTLE_MS = 300

/** Slower than a game's own page, as many rows can be waiting. */
const POLL_MS = 15_000

/** 5 minutes, as on a game's own page. */
const MAX_POLLS = 20

/** The link around a row's cover. Steam's class names change, this doesn't. */
const COVER = '[data-index] a[href*="/app/"]:has(img)'

/** The empty strip below the title, which comes right after the cover. */
const getStrip = (cover: Element): Element | null =>
  cover.nextElementSibling?.nextElementSibling ?? null

/** What a row shows. Steam can use it again for another game. */
type RowState = { appId: number | null; label: Element | null }

const pollLabel = async ({
  cover,
  state,
  states,
  pollsLeft,
}: {
  cover: HTMLAnchorElement
  state: RowState
  states: WeakMap<Element, RowState>
  pollsLeft: number
}): Promise<void> => {
  const isGone = () => !cover.isConnected || states.get(cover) !== state
  if (state.appId === null || isGone()) return
  const answer = await fetchRating(state.appId)
  if (isGone()) return
  // The browser keeps settled answers, so scrolling back asks nothing.
  if (!answer) {
    state.label?.remove()
    state.label = null
    return
  }
  // A "No data" on every row would only be in the way.
  if (answer.rating.status !== 'unavailable') {
    const label = createRowLabel(answer.rating)
    state.label?.remove()
    // First, as the strip pushes what comes later to the right.
    getStrip(cover)?.prepend(label)
    state.label = label
  }
  if (answer.rating.status !== 'checking' && answer.url) return
  if (pollsLeft === 0) return
  await wait(POLL_MS)
  return pollLabel({ cover, state, states, pollsLeft: pollsLeft - 1 })
}

const updateRow = async ({
  cover,
  states,
}: {
  cover: HTMLAnchorElement
  states: WeakMap<Element, RowState>
}): Promise<void> => {
  const appId = getPathAppId(cover.pathname)
  const before = states.get(cover)
  if (before && before.appId === appId) {
    // Steam's script can remove it when it takes over the page.
    const strip = getStrip(cover)
    if (before.label && before.label.parentElement !== strip)
      strip?.prepend(before.label)
    return
  }
  before?.label?.remove()
  const state: RowState = { appId, label: null }
  states.set(cover, state)
  await wait(SETTLE_MS)
  await pollLabel({ cover, state, states, pollsLeft: MAX_POLLS })
}

/** Puts each game's label below its title, also for the rows Steam adds later. */
export const watchWishlist = (): MutationObserver => {
  const states = new WeakMap<Element, RowState>()
  const update = () =>
    document
      .querySelectorAll<HTMLAnchorElement>(COVER)
      .forEach((cover) => void updateRow({ cover, states }))
  const observer = new MutationObserver(update)
  // Not only the body, which Steam's script can replace.
  observer.observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['href'],
  })
  update()
  return observer
}
