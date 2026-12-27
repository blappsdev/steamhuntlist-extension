// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getPathAppId } from './appPath'
import { showPanel } from './storePage'

const RATED = {
  appId: 620,
  name: 'Portal 2',
  url: 'https://steamhuntlist.com/game/620',
  rating: {
    status: 'rated',
    severity: 'caution',
    flags: [
      {
        rule: 'missable',
        severity: 'caution',
        reason: '8 achievements can be missed.',
      },
      {
        rule: 'completionTime',
        severity: 'caution',
        reason: 'Takes about 60 hours.',
      },
    ],
    achievementCounts: { ok: 43, caution: 8, hard: 0, impossible: 0 },
  },
}

const toAnswer = (rating: object) => ({ ...RATED, rating })

const COLUMN = `
  <div class="rightcol"></div>
  <div class="rightcol game_meta_data">
    <div id="responsive_apppage_details_left_ctn"></div>
    <div id="category_block"></div>
  </div>`

const fetchMock = vi.fn<typeof fetch>()

const answerWith = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValueOnce(Response.json(body, { status }))

const getColumn = () => document.querySelector('.game_meta_data')
const getRoots = () =>
  [...document.querySelectorAll('*')].flatMap((element) =>
    element.shadowRoot ? [element.shadowRoot] : [],
  )
const getSection = () => getRoots().at(0)?.querySelector('section') ?? null

beforeEach(() => {
  vi.useFakeTimers()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  document.body.innerHTML = COLUMN
  history.replaceState(null, '', '/app/620/Portal_2/')
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it.each([
  ['/app/620/Portal_2/', 620],
  ['/app/620', 620],
  ['/app/zoo/', null],
  ['/sub/620/', null],
])('reads the app id of %s', (pathname, appId) => {
  expect(getPathAppId(pathname)).toBe(appId)
})

describe('a game with a label', () => {
  it('has the label, the reasons, the bar and a link', async () => {
    answerWith(RATED)
    await showPanel()
    const section = getSection()
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'https://steamhuntlist.com/api/rating/620',
    )
    expect(section?.textContent).toContain('Caution')
    expect(
      [...(section?.querySelectorAll('li') ?? [])].map(
        (item) => item.textContent,
      ),
    ).toEqual(['8 achievements can be missed.', 'Takes about 60 hours.'])
    expect(section?.querySelector('strong')?.textContent).toBe('8 achievements')
    expect(
      section?.querySelector('[role=img]')?.getAttribute('aria-label'),
    ).toBe('Achievements: 43 clear, 8 caution')
    expect(section?.querySelector('a')?.href).toBe(RATED.url)
    expect(section?.querySelector('a')?.target).toBe('_blank')
  })

  it('says so when nothing is flagged', async () => {
    answerWith(toAnswer({ ...RATED.rating, severity: 'ok', flags: [] }))
    await showPanel()
    expect(getSection()?.textContent).toContain('100% friendly')
    expect(getSection()?.textContent).toContain('Nothing flagged')
  })

  it('shows a reason as text, not as HTML', async () => {
    const reason = '<img src=x> zoo'
    answerWith(
      toAnswer({
        ...RATED.rating,
        flags: [{ rule: 'dlc', severity: 'hard', reason }],
      }),
    )
    await showPanel()
    expect(getSection()?.querySelector('img')).toBeNull()
    expect(getSection()?.textContent).toContain(reason)
  })
})

describe('where it goes', () => {
  const addSteamDb = () => {
    const block = document.createElement('div')
    block.className = 'steamdb_stats'
    getColumn()?.prepend(block)
  }
  const getOrder = () =>
    [...(getColumn()?.children ?? [])].map((element) =>
      element.shadowRoot ? 'panel' : element.id || element.className,
    )
  const ORDER = [
    'steamdb_stats',
    'panel',
    'responsive_apppage_details_left_ctn',
    'category_block',
  ]

  it('is below SteamDB when that came first', async () => {
    addSteamDb()
    answerWith(RATED)
    await showPanel()
    expect(getOrder()).toEqual(ORDER)
  })

  it('is below SteamDB when that comes later', async () => {
    answerWith(RATED)
    await showPanel()
    addSteamDb()
    expect(getOrder()).toEqual(ORDER)
  })

  it('is on top of a column without the container', async () => {
    document.body.innerHTML =
      '<div class="rightcol game_meta_data"><div id="category_block"></div></div>'
    answerWith(RATED)
    await showPanel()
    expect(getOrder()).toEqual(['panel', 'category_block'])
  })
})

describe('a game that is being checked', () => {
  const CHECKING = toAnswer({ status: 'checking' })

  it('gets its label once it is there, even after a failed try', async () => {
    answerWith(CHECKING)
    const shown = showPanel()
    await vi.advanceTimersByTimeAsync(0)
    expect(getSection()?.textContent).toContain('Rating…')
    answerWith({ error: 'Try again in a minute' }, 503)
    await vi.advanceTimersByTimeAsync(5_000)
    expect(getSection()?.textContent).toContain('Rating…')
    answerWith(RATED)
    await vi.advanceTimersByTimeAsync(5_000)
    await shown
    expect(getRoots()).toHaveLength(1)
    expect(getSection()?.textContent).toContain('Caution')
  })

  it('goes away when it turns out to be no game', async () => {
    answerWith(CHECKING)
    const shown = showPanel()
    answerWith({ error: 'Not a game' }, 404)
    await vi.advanceTimersByTimeAsync(5_000)
    await shown
    expect(getRoots()).toEqual([])
  })

  it('stops asking after 5 minutes', async () => {
    fetchMock.mockImplementation(async () => Response.json(CHECKING))
    const shown = showPanel()
    await vi.advanceTimersByTimeAsync(10 * 60_000)
    await shown
    expect(fetchMock).toHaveBeenCalledTimes(61)
  })
})

describe('without a label', () => {
  it.each([
    ['unknown', 'No achievement data for this game'],
    ['noAchievements', 'Nothing to complete'],
  ])('says why: %s', async (status, text) => {
    answerWith(toAnswer({ status }))
    await showPanel()
    expect(getSection()?.textContent).toContain(text)
    expect(getSection()?.querySelector('a')).toBeNull()
  })

  it.each([
    ['the site fails', () => answerWith({ error: 'zoo' }, 503)],
    ['the site is down', () => fetchMock.mockRejectedValueOnce(new Error())],
    ['the answer has a new shape', () => answerWith(toAnswer({ status: 'x' }))],
    [
      'the link is no web address',
      () => answerWith({ ...RATED, url: 'javascript:alert(1)' }),
    ],
  ])('says there is no data when %s', async (_name, answer) => {
    answer()
    void showPanel()
    await vi.advanceTimersByTimeAsync(0)
    expect(getSection()?.textContent).toContain('No data')
  })

  it('gets the label when the first try failed', async () => {
    answerWith({ error: 'Try again in a minute' }, 503)
    const shown = showPanel()
    answerWith(toAnswer({ status: 'checking' }))
    await vi.advanceTimersByTimeAsync(5_000)
    expect(getSection()?.textContent).toContain('Rating…')
    answerWith(RATED)
    await vi.advanceTimersByTimeAsync(5_000)
    await shown
    expect(getRoots()).toHaveLength(1)
    expect(getSection()?.textContent).toContain('Caution')
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })
})

describe('no panel', () => {
  it('for what is not a game', async () => {
    answerWith({ error: 'Not a game' }, 404)
    await showPanel()
    expect(getRoots()).toEqual([])
  })

  it('on an age check, which asks nothing', async () => {
    document.body.innerHTML = '<div id="app_agegate"></div>'
    await showPanel()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
