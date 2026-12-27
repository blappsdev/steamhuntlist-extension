// Packs the extension into the files the Chrome Web Store and Firefox Add-ons
// take.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const STORES = [
  { store: 'chrome', folder: 'dist' },
  { store: 'firefox', folder: 'dist-firefox' },
]

const zip = ({ store, folder }) => {
  const buildDir = path.join(ROOT, folder)
  const files = Object.fromEntries(
    fs
      .readdirSync(buildDir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const full = path.join(entry.parentPath, entry.name)
        const name = path.relative(buildDir, full).replaceAll('\\', '/')
        return [name, fs.readFileSync(full)]
      }),
  )
  const { version } = JSON.parse(files['manifest.json'].toString())
  const target = path.join(
    ROOT,
    'zips',
    `steamhuntlist-${store}-${version}.zip`,
  )
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, zipSync(files))
  console.log(
    `${path.relative(ROOT, target)}: ${Object.keys(files).join(', ')}`,
  )
}

STORES.forEach(zip)
