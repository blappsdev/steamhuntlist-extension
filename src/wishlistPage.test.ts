// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { watchWishlist } from './wishlistPage'

const toRated = (severity: string) => ({
  url: 'https://steamhuntlist.com/game/1',
  rating: {
    status: 'rated',
    severity,
    flags: [
      { rule: 'dlc', severity, reason: '4 achievements in 1 DLC.' },
      { rule: 'completionTime', severity, reason: 'Takes about 60 hours.' },
    ],
    achievementCounts: { ok: 1, caution: 4, hard: 0, impossible: 0 },
  },
})
const CHECKING = {
  url: 'https://steamhuntlist.com/game/1',
  rating: { status: 'checking' },
}

/** By app id. What isn't in here isn't a game. */
const answers = new Map<number, unknown>()
const fetchMock = vi.fn(async (url: string) => {
  const answer = answers.get(Number(url.split('/').at(-1)))
  return answer
    ? Response.json(answer)
    : Response.json({ error: 'Not a game' }, { status: 404 })
})

const toRow = (appId: number) => `
  <div data-index="0">
    <a class="cover" href="https://store.steampowered.com/app/${appId}/Zoo?snr=1"><img></a>
    <div><a class="title" href="https://store.steampowered.com/app/${appId}/Zoo?snr=1">Zoo</a></div>
    <div class="strip"><div></div></div>
  </div>`

const observers: MutationObserver[] = []
const start = async () => {
  observers.push(watchWishlist())
  await vi.advanceTimersByTimeAsync(300)
}

const getCovers = () => [
  ...document.querySelectorAll<HTMLAnchorElement>('.cover'),
]
const getStrips = () => [...document.querySelectorAll('.strip')]
const getLabels = () =>
  getStrips().map((strip) =>
    [...strip.children].flatMap((element) =>
      element.shadowRoot
        ? [
            element.shadowRoot.querySelector('[title] > span:last-child')
              ?.textContent,
          ]
        : [],
    ),
  )

beforeEach(() => {
  vi.useFakeTimers()
  answers.clear()
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  document.body.innerHTML = ''
})

afterEach(() => {
  observers.splice(0).forEach((observer) => observer.disconnect())
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('watchWishlist', () => {
  it('puts the label below the title, with the reasons on hover', async () => {
    answers.set(1, toRated('caution')).set(2, toRated('hard'))
    document.body.innerHTML = toRow(1) + toRow(2)
    await start()
    expect(getLabels()).toEqual([['Caution'], ['Hard']])
    const line =
      getStrips()[0].firstElementChild?.shadowRoot?.querySelector('[title]')
    expect(line?.textContent).toBe('Achievements:Caution')
    expect(line?.getAttribute('title')).toBe(
      '4 achievements in 1 DLC.\nTakes about 60 hours.',
    )
    expect(getCovers()[0].children).toHaveLength(1)
  })

  it('does not say achievements twice when there are none', async () => {
    answers.set(1, { ...CHECKING, rating: { status: 'noAchievements' } })
    document.body.innerHTML = toRow(1)
    await start()
    expect(
      getStrips()[0].firstElementChild?.shadowRoot?.querySelector('[title]')
        ?.textContent,
    ).toBe('No achievements')
  })

  it('leaves DLC as it is', async () => {
    document.body.innerHTML = toRow(3)
    await start()
    expect(getLabels()).toEqual([[]])
  })

  it('labels rows that are added later', async () => {
    answers.set(1, toRated('ok'))
    await start()
    document.body.innerHTML = toRow(1)
    await vi.advanceTimersByTimeAsync(300)
    expect(getLabels()).toEqual([['100% friendly']])
  })

  it('changes the label when a row is used for another game', async () => {
    answers.set(1, toRated('caution')).set(2, toRated('hard'))
    document.body.innerHTML = toRow(1)
    await start()
    getCovers()[0].href = 'https://store.steampowered.com/app/2/Other'
    await vi.advanceTimersByTimeAsync(0)
    expect(getLabels()).toEqual([[]])
    await vi.advanceTimersByTimeAsync(300)
    expect(getLabels()).toEqual([['Hard']])
  })

  it('puts a label back that Steam removed', async () => {
    answers.set(1, toRated('ok'))
    document.body.innerHTML = toRow(1)
    await start()
    getStrips()[0].firstElementChild?.remove()
    await vi.advanceTimersByTimeAsync(0)
    expect(getLabels()).toEqual([['100% friendly']])
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('labels the rows of a page that Steam replaced', async () => {
    answers.set(1, toRated('ok'))
    document.body.innerHTML = toRow(1)
    await start()
    const body = document.createElement('body')
    body.innerHTML = toRow(1)
    document.body.replaceWith(body)
    await vi.advanceTimersByTimeAsync(300)
    expect(getLabels()).toEqual([['100% friendly']])
  })

  it('does not ask for rows that are only scrolled past', async () => {
    answers.set(1, toRated('ok'))
    document.body.innerHTML = toRow(1)
    observers.push(watchWishlist())
    await vi.advanceTimersByTimeAsync(200)
    document.body.innerHTML = ''
    await vi.advanceTimersByTimeAsync(1_000)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('asks again while a game is being checked', async () => {
    answers.set(1, CHECKING)
    document.body.innerHTML = toRow(1)
    await start()
    expect(getLabels()).toEqual([['Rating…']])
    answers.set(1, toRated('ok'))
    await vi.advanceTimersByTimeAsync(15_000)
    expect(getLabels()).toEqual([['100% friendly']])
    await vi.advanceTimersByTimeAsync(60_000)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('shows nothing while the site is down, and tries again', async () => {
    fetchMock.mockRejectedValueOnce(new Error('down'))
    answers.set(1, toRated('ok'))
    document.body.innerHTML = toRow(1)
    await start()
    expect(getLabels()).toEqual([[]])
    await vi.advanceTimersByTimeAsync(15_000)
    expect(getLabels()).toEqual([['100% friendly']])
  })
})
