import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { scaled } from '../dist/index.mjs'

const catalogPath = new URL('../src/data/performances.json', import.meta.url)
const catalogText = readFileSync(catalogPath, 'utf8')
const catalogTemplates = JSON.parse(catalogText)
const expectedTemplates = catalogTemplates.filter((template) => {
  const isDeferredSequence = template.subcategory === 'Scale Based Sequences'
  return !isDeferredSequence
})
const getTemplateIdentifier = (template) => {
  return template.id
}
const expectedIdentifiers = expectedTemplates.map(getTemplateIdentifier)
const publicIdentifiers = scaled.performanceTemplates.map(getTemplateIdentifier)
const summaryIdentifiers = scaled.performanceSummaries.map(getTemplateIdentifier)
assert.deepEqual(publicIdentifiers, expectedIdentifiers, 'Only Scale Based Sequences should be hidden')
assert.deepEqual(summaryIdentifiers, publicIdentifiers, 'Template summaries must match available performances')

const expectedNamesByCategory = {
  Bass: ['Bass', 234],
  Grooves: ['Groove', 151],
  Melody: ['Melody', 295],
  Passages: ['Passage', 7],
  Phrases: ['Phrase', 183],
  Rhythms: ['Rhythm', 102],
  Sequences: ['Sequence', 58],
  StrummedSequences: ['Strummed', 30]
}
for (const [category, [prefix, count]] of Object.entries(expectedNamesByCategory)) {
  const summaries = scaled.performanceSummaries.filter((summary) => summary.category === category)
  assert.equal(summaries.length, count, category)
  for (const [index, summary] of summaries.entries()) {
    const original = expectedTemplates.find((template) => template.id === summary.id)
    const stem = `${prefix} ${String(index + 1).padStart(3, '0')}`
    const meter = original.name.match(/\b\d+\/\d+\b/)?.[0]
    const isTriplet = /triplet/i.test(original.subcategory)
    const firstWord = original.name.split(' ')[0]
    const clearDescriptions = ['Basic', 'Chordal', 'Common', 'Fast', 'Progression', 'Riff', 'Slow', 'Straight', 'Synth', 'Theme']
    const description = category !== 'Grooves' && clearDescriptions.includes(firstWord) ? firstWord : ''
    const qualifier = meter ?? (isTriplet ? 'Triplet' : description)
    const suffix = qualifier ? ` (${qualifier})` : ''
    assert.equal(summary.name, stem + suffix, original.name)
  }
}
for (const [index, template] of scaled.performanceTemplates.entries()) {
  const { name, ...original } = expectedTemplates[index]
  assert.deepEqual(template, { ...original, name: scaled.performanceSummaries[index].name }, name)
}

const scaleDefinitions = scaled.getScaleDefinitions()
const templates = scaled.performanceTemplates.filter(scaled.canAdaptPerformanceTemplate)
let checkedCount = 0
for (const template of templates) {
  for (const scale of scaleDefinitions) {
    const chord = scaled.getChord({ chord: 'Cmaj7' })
    const pattern = scaled.adaptPerformanceTemplate({ template, midiNotes: chord.midiNotes, key: 'C', scale: scale.name, octave: 4 })
    const clip = scaled.applyPerformance({ progression: [{ chord, durationBeats: pattern.durationBeats }], performance: pattern })
    const hasMatchingDuration = clip.durationBeats === pattern.durationBeats
    assert.ok(hasMatchingDuration)
    for (const note of clip.notes) {
      assert.ok(note.midiNote >= 0 && note.midiNote <= 127)
      assert.ok(note.durationBeats > 0)
      assert.ok(note.startBeat >= 0 && note.startBeat < clip.durationBeats)
      assert.ok(note.velocity > 0 && note.velocity <= 127)
    }
    checkedCount += 1
  }
}
console.log(`Rendered ${templates.length} factory performances across ${scaleDefinitions.length} scales (${checkedCount} checks).`)
