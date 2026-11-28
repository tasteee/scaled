import summaryCatalog from './data/performanceSummaries.json'
import voicingCatalog from './data/voicings.json'
import type { ScaledT } from './types.js'
import { checkPerformanceAvailability } from './performanceAvailability.js'

const performanceNamePrefixes: Readonly<Record<string, string>> = {
  Bass: 'Bass',
  Grooves: 'Groove',
  Melody: 'Melody',
  Passages: 'Passage',
  Phrases: 'Phrase',
  Rhythms: 'Rhythm',
  Sequences: 'Sequence',
  StrummedSequences: 'Strummed'
}

const performanceDescription = /^(Basic|Chordal|Common|Fast|Progression|Riff|Slow|Straight|Synth|Theme)\b/

const buildPerformanceSummaries = (): readonly ScaledT.PerformanceSummaryT[] => {
  const countsByCategory = new Map<string, number>()
  return summaryCatalog.filter(checkPerformanceAvailability).map((summary) => {
    const index = (countsByCategory.get(summary.category) ?? 0) + 1
    countsByCategory.set(summary.category, index)
    const number = String(index).padStart(3, '0')
    const prefix = performanceNamePrefixes[summary.category] ?? summary.category
    const meter = summary.name.match(/\b\d+\/\d+\b/)?.[0]
    const isTriplet = /\btriplet\b/i.test(`${summary.name} ${summary.subcategory}`)
    const timing = meter ?? (isTriplet ? 'Triplet' : undefined)
    const description = summary.category === 'Grooves' ? undefined : summary.name.match(performanceDescription)?.[0]
    const qualifier = timing ?? description
    const suffix = qualifier ? ` (${qualifier})` : ''
    return { ...summary, name: `${prefix} ${number}${suffix}` }
  })
}

export const performanceSummaries = buildPerformanceSummaries()
export const performanceNamesById = new Map(performanceSummaries.map(({ id, name }) => [id, name]))

export const voicingPresets: readonly ScaledT.VoicingPresetT[] = voicingCatalog
