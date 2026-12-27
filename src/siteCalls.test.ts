import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { answerPages, fetchFromSite } from './siteCalls'

const fetchMock = vi.fn<typeof fetch>()
const sendMessage = vi.fn()
const addListener = vi.fn()

const stubBrowser = (manifest: object) =>
  vi.stubGlobal('chrome', {
    runtime: {
      getManifest: () => manifest,
      sendMessage,
      onMessage: { addListener },
    },
  })

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
  fetchMock.mockImplementation(async () => Response.json({ appId: 620 }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

it('calls the site from the page in Chrome, which has no background', async () => {
  stubBrowser({})
  expect(await fetchFromSite(620)).toEqual({
    status: 200,
    body: { appId: 620 },
  })
  expect(sendMessage).not.toHaveBeenCalled()
})

it('asks the background script in Firefox', async () => {
  stubBrowser({ background: {} })
  sendMessage.mockResolvedValue({ status: 404, body: null })
  expect(await fetchFromSite(620)).toEqual({ status: 404, body: null })
  expect(sendMessage).toHaveBeenCalledWith(620)
  expect(fetchMock).not.toHaveBeenCalled()
})

it('has no answer when the background script is gone', async () => {
  stubBrowser({ background: {} })
  sendMessage.mockRejectedValue(new Error('Extension context invalidated.'))
  expect(await fetchFromSite(620)).toBeNull()
})

it('answers pages from the background', async () => {
  stubBrowser({ background: {} })
  answerPages()
  const [listener] = addListener.mock.calls[0]
  const answer = vi.fn()
  expect(listener(620, null, answer)).toBe(true)
  await vi.waitFor(() =>
    expect(answer).toHaveBeenCalledWith({ status: 200, body: { appId: 620 } }),
  )
})

it('ignores a message that is no app id', () => {
  stubBrowser({ background: {} })
  answerPages()
  const [listener] = addListener.mock.calls[0]
  expect(listener('https://example.com', null, vi.fn())).toBe(false)
  expect(fetchMock).not.toHaveBeenCalled()
})
