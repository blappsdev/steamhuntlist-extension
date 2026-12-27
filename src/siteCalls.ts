import { getSiteUrl } from './siteUrl'

/** What the site said. `null` when the call failed. */
export type SiteAnswer = { status: number; body: unknown } | null

type Runtime = {
  getManifest: () => { background?: unknown }
  sendMessage: (appId: number) => Promise<SiteAnswer | undefined>
  onMessage: {
    addListener: (
      listener: (
        appId: unknown,
        sender: unknown,
        answer: (value: SiteAnswer) => void,
      ) => boolean,
    ) => void
  }
}

const getRuntime = (): Runtime | null =>
  (globalThis as { chrome?: { runtime?: Runtime } }).chrome?.runtime ?? null

const callSite = async (appId: number): Promise<SiteAnswer> => {
  try {
    const response = await fetch(
      `${getSiteUrl(import.meta.env.MODE)}/api/rating/${appId}`,
    )
    return {
      status: response.status,
      body: response.ok ? await response.json() : null,
    }
  } catch {
    return null
  }
}

/** In Firefox through the background script: see `firefoxManifest.ts`. */
export const fetchFromSite = async (appId: number): Promise<SiteAnswer> => {
  const runtime = getRuntime()
  if (!runtime?.getManifest().background) return callSite(appId)
  try {
    return (await runtime.sendMessage(appId)) ?? null
  } catch {
    return null
  }
}

/** For the background script. */
export const answerPages = (): void => {
  getRuntime()?.onMessage.addListener((appId, _sender, answer) => {
    if (typeof appId !== 'number') return false
    void callSite(appId).then(answer)
    // The answer comes later.
    return true
  })
}
