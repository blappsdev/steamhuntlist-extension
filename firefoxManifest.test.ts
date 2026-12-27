import { expect, it } from 'vitest'

import { toFirefoxManifest } from './firefoxManifest'

it.each([
  {
    siteUrl: 'https://steamhuntlist.com',
    permission: 'https://steamhuntlist.com/*',
  },
  { siteUrl: 'http://localhost:3000', permission: 'http://localhost/*' },
])('asks only for our site: $siteUrl', ({ siteUrl, permission }) => {
  const manifest = toFirefoxManifest({ manifest: { version: '1' }, siteUrl })
  expect(manifest).toMatchObject({
    version: '1',
    host_permissions: [permission],
  })
})
