import performanceCatalog from './data/performances.json'
import voicingCatalog from './data/voicings.json'
import type { ScaledT } from './types.js'
import { checkPerformanceAvailability } from './performanceAvailability.js'
import { performanceNamesById } from './baseCatalog.js'

export const performanceTemplates: readonly ScaledT.PerformanceTemplateT[] = (performanceCatalog as ScaledT.PerformanceTemplateT[])
  .filter(checkPerformanceAvailability)
  .map((template) => ({ ...template, name: performanceNamesById.get(template.id) ?? template.name }))
export const voicingPresets: readonly ScaledT.VoicingPresetT[] = voicingCatalog

