// Fails when EN and SQ do not have exactly the same keys, or a value is empty.
import { translations } from '../src/i18n/translations.js'

function flatten(node, prefix = '') {
  return Object.entries(node).flatMap(([key, value]) =>
    value && typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value]],
  )
}

const en = new Map(flatten(translations.en))
const sq = new Map(flatten(translations.sq))
const problems = [
  ...[...en.keys()].filter((k) => !sq.has(k)).map((k) => `missing in sq: ${k}`),
  ...[...sq.keys()].filter((k) => !en.has(k)).map((k) => `missing in en: ${k}`),
  ...[...en, ...sq].filter(([, v]) => !String(v).trim()).map(([k]) => `empty value: ${k}`),
]

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`Translations OK: ${en.size} keys in both languages.`)
