import { writeFileSync } from 'node:fs'
import { scaled } from '@tasteee/scaled'

const patternsByCategory = new Map()

for (const { category, name } of scaled.performanceSummaries) {
  if (!patternsByCategory.has(category)) {
    patternsByCategory.set(category, [])
  }

  patternsByCategory.get(category).push(name)
}

const lines = []

for (const [category, names] of patternsByCategory) {
  lines.push(`${category}:`)
  for (const name of names) {
    lines.push(`  - ${JSON.stringify(name)}`)
  }
}

writeFileSync(new URL('./patterns.txt', import.meta.url), `${lines.join('\n')}\n`, 'utf8')
