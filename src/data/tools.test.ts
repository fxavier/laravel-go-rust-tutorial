import { describe, expect, it } from 'vitest'
import { goTrack } from './go'
import { glossary } from './glossary'
import { goLabs } from './labs-go'
import { rustLabs } from './labs-rust'
import { rustTrack } from './rust'

const TRACKS = { go: goTrack, rust: rustTrack }
const lessonExists = (track: 'go' | 'rust', slug: string) => TRACKS[track].lessons.some((l) => l.slug === slug)

describe('laboratórios', () => {
  for (const [name, labs] of [['go', goLabs], ['rust', rustLabs]] as const) {
    it(`${name}: slugs únicos e trilha correcta`, () => {
      expect(new Set(labs.map((l) => l.slug)).size).toBe(labs.length)
      for (const lab of labs) expect(lab.track).toBe(name)
    })
    for (const lab of labs) {
      it(`${name}/${lab.slug}: pré-requisitos existem e conteúdo preenchido`, () => {
        for (const slug of lab.prerequisites) expect(lessonExists(lab.track, slug), slug).toBe(true)
        expect(lab.objectives.length).toBeGreaterThan(0)
        expect(lab.setup.length).toBeGreaterThan(0)
        expect(lab.steps.length).toBeGreaterThanOrEqual(3)
        for (const s of lab.steps) expect(s.blocks.length, s.title).toBeGreaterThan(0)
      })
    }
  }
})

describe('glossário', () => {
  it('termos únicos (por categoria)', () => {
    const keys = glossary.map((t) => `${t.category}/${t.term.toLowerCase()}`)
    expect(new Set(keys).size).toBe(keys.length)
  })
  it('cada referência aponta para uma lição existente', () => {
    const broken = glossary.flatMap((t) => t.refs.filter((r) => !lessonExists(r.track, r.slug)).map((r) => `${t.term} → ${r.track}/${r.slug}`))
    expect(broken).toEqual([])
  })
  it('cada termo tem definição e pelo menos uma referência', () => {
    for (const t of glossary) {
      expect(t.definition, t.term).toBeTruthy()
      expect(t.refs.length, t.term).toBeGreaterThan(0)
    }
  })
})
