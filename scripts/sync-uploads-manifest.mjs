/**
 * Writes public/uploads/uploads-manifest.json from files in public/uploads.
 * Excludes logo and non-product marketing assets from the admin picker library.
 */
import { readdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const uploadsDir = resolve(dirname(fileURLToPath(import.meta.url)), '../public/uploads')

const EXCLUDE = new Set([
  'uploads-manifest.json',
  'logo.png',
  'about-hero-maison-verelle.png',
  'aboutus.png',
])

const IMAGE_RE = /\.(png|jpe?g|webp|gif)$/i

const files = readdirSync(uploadsDir)
  .filter((name) => IMAGE_RE.test(name) && !EXCLUDE.has(name))
  .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))

const outPath = resolve(uploadsDir, 'uploads-manifest.json')
writeFileSync(outPath, `${JSON.stringify(files, null, 2)}\n`, 'utf-8')
console.log(`Wrote ${files.length} entries to ${outPath}`)
