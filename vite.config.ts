import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

import { toFirefoxManifest } from './firefoxManifest'
import { getSiteUrl } from './src/siteUrl'

const toPath = (relative: string): string =>
  fileURLToPath(new URL(relative, import.meta.url))

const CHROME_DIR = toPath('dist')
const FIREFOX_DIR = toPath('dist-firefox')

/** The same script, with a manifest of its own. */
const buildForFirefox = (mode: string): Plugin => ({
  name: 'firefox',
  closeBundle: () => {
    const manifest = JSON.parse(
      fs.readFileSync(path.join(CHROME_DIR, 'manifest.json'), 'utf8'),
    )
    fs.mkdirSync(FIREFOX_DIR, { recursive: true })
    fs.copyFileSync(
      path.join(CHROME_DIR, 'content.js'),
      path.join(FIREFOX_DIR, 'content.js'),
    )
    fs.writeFileSync(
      path.join(FIREFOX_DIR, 'manifest.json'),
      JSON.stringify(
        toFirefoxManifest({ manifest, siteUrl: getSiteUrl(mode) }),
        null,
        2,
      ),
    )
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss(), buildForFirefox(mode)],
  build: {
    outDir: CHROME_DIR,
    // So anyone can read what they installed.
    minify: false,
    // One plain script: browsers don't load content scripts as modules.
    lib: {
      entry: toPath('src/content.ts'),
      formats: ['iife'],
      name: 'steamHuntList',
      fileName: () => 'content.js',
    },
  },
}))
