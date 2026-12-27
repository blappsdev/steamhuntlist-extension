import { describe, expect, it } from 'vitest'

import { PIP_COUNT, getPips } from './pips'
import type { SeverityCounts } from './rowRating'

const countPips = (counts: Partial<SeverityCounts>) => {
  const pips = getPips({
    ok: 0,
    caution: 0,
    hard: 0,
    impossible: 0,
    ...counts,
  })
  return {
    ok: pips.filter((pip) => pip === 'ok').length,
    caution: pips.filter((pip) => pip === 'caution').length,
    hard: pips.filter((pip) => pip === 'hard').length,
    impossible: pips.filter((pip) => pip === 'impossible').length,
  }
}

describe('getPips', () => {
  it('splits the blocks like the achievements', () => {
    expect(countPips({ ok: 10, caution: 5, hard: 5 })).toEqual({
      ok: 20,
      caution: 10,
      hard: 10,
      impossible: 0,
    })
  })

  it('puts the worst last', () => {
    const pips = getPips({ ok: 1, caution: 0, hard: 0, impossible: 1 })
    expect([pips[0], pips.at(-1)]).toEqual(['ok', 'impossible'])
  })

  it('shows one achievement in a thousand', () => {
    expect(countPips({ ok: 997, caution: 1, hard: 1, impossible: 1 })).toEqual({
      ok: 37,
      caution: 1,
      hard: 1,
      impossible: 1,
    })
  })

  it.each([
    { ok: 35, caution: 466 },
    { ok: 72, caution: 28, hard: 1 },
    { ok: 1, caution: 1, hard: 1 },
    { ok: 33, hard: 5, impossible: 2 },
    { impossible: 1 },
  ])('always fills the bar: %o', (counts) => {
    const pips = countPips(counts)
    expect(Object.values(pips).reduce((sum, count) => sum + count)).toBe(
      PIP_COUNT,
    )
  })

  it('has none without achievements', () => {
    expect(getPips({ ok: 0, caution: 0, hard: 0, impossible: 0 })).toEqual([])
  })
})
