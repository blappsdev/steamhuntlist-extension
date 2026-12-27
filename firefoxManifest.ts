type Manifest = Record<string, unknown>

/**
 * Firefox applies the page's rules to a content script's calls, and Steam's
 * don't allow our site. So there `content.js` also runs in the background, with
 * permission for our site, and makes the calls from there.
 */
export const toFirefoxManifest = ({
  manifest,
  siteUrl,
}: {
  /** Chrome's. */
  manifest: Manifest
  siteUrl: string
}): Manifest => ({
  ...manifest,
  // Without the port, which Firefox doesn't take here.
  host_permissions: [
    `${new URL(siteUrl).protocol}//${new URL(siteUrl).hostname}/*`,
  ],
  background: { scripts: ['content.js'] },
  browser_specific_settings: {
    gecko: {
      id: 'extension@steamhuntlist.com',
      // The first that asks people to agree to the data below.
      strict_min_version: '142.0',
      // The game whose page is open, and the games on screen on a wishlist.
      data_collection_permissions: {
        required: ['browsingActivity', 'websiteContent'],
      },
    },
  },
})
