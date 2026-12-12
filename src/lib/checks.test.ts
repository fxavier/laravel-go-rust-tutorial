import { describe, expect, it } from 'vitest'
import { goTrack } from '../data/go'
import { rustTrack } from '../data/rust'
import { resolveBlock } from '../components/Compare'
import { apiTopics } from '../data/compare'
import { stripComments } from './checks'
import { describeLessons } from './lessonSuite'

for (const track of [goTrack, rustTrack]) {
  describeLessons(track.name, track.lessons)

  describe(`${track.name} (estrutura)`, () => {
    it('cada parte aparece num só bloco contíguo', () => {
      const seen: string[] = []
      for (const l of track.lessons) if (seen.at(-1) !== l.part) seen.push(l.part)
      expect(new Set(seen).size).toBe(seen.length)
    })
  })
}

describe('stripComments', () => {
  it('preserva URLs em strings', () => {
    expect(stripComments('x := "https://a.b" // c')).toContain('https://a.b')
  })
})

describe('síntese', () => {
  it('cada excerpto Go/Rust existe nas lições', () => {
    for (const t of apiTopics) {
      expect(resolveBlock(goTrack, t.go), `go: ${t.go.slug} / ${t.go.block}`).toBeDefined()
      expect(resolveBlock(rustTrack, t.rust), `rust: ${t.rust.slug} / ${t.rust.block}`).toBeDefined()
    }
  })
})
