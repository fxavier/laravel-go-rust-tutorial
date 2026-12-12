import { useMemo, useState } from 'react'
import { glossary } from '../data/glossary'
import { goTrack } from '../data/go'
import { rustTrack } from '../data/rust'
import type { TermCategory } from '../data/types'
import { fold } from '../lib/text'
import { CodeBlock, Rich } from './ui'

const CATEGORIES: TermCategory[] = ['Go', 'Rust', 'Algoritmos', 'Laravel', 'Geral']
const BADGE: Record<TermCategory, string> = {
  Go: 'bg-cyan-500/15 text-cyan-300',
  Rust: 'bg-orange-500/15 text-orange-300',
  Algoritmos: 'bg-violet-500/15 text-violet-300',
  Laravel: 'bg-rose-500/15 text-rose-300',
  Geral: 'bg-slate-500/20 text-slate-300',
}
const TRACKS = { go: goTrack, rust: rustTrack }

export function Glossary() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<TermCategory | null>(null)

  const terms = useMemo(() => {
    const q = fold(query.trim())
    return glossary
      .filter((t) => !category || t.category === category)
      .filter((t) => !q || fold(`${t.term} ${t.definition}`).includes(q))
      .sort((a, b) => fold(a.term).localeCompare(fold(b.term)))
  }, [query, category])

  // Agrupar pela primeira letra (sem acentos) para o índice A–Z.
  const byLetter = useMemo(() => {
    const m = new Map<string, typeof terms>()
    for (const t of terms) {
      const k = /[a-z]/.test(fold(t.term)[0]) ? fold(t.term)[0].toUpperCase() : '#'
      m.set(k, [...(m.get(k) ?? []), t])
    }
    return [...m.entries()]
  }, [terms])

  return (
    <article className="mx-auto max-w-4xl space-y-5 px-6 py-8">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">Ferramentas</p>
        <h2 className="mt-1 text-3xl font-bold">Glossário</h2>
        <p className="mt-2 text-slate-400">{glossary.length} termos de Go, Rust, algoritmos e Laravel, cada um com links para as lições onde aparece.</p>
      </header>

      <div className="sticky top-12 z-10 space-y-3 bg-slate-950/95 py-2 backdrop-blur md:top-0">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquisar termos…"
          aria-label="Pesquisar termos"
          className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none placeholder:text-slate-600 focus:border-cyan-500"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Categoria">
          {[null, ...CATEGORIES].map((c) => (
            <button
              key={c ?? 'todas'}
              onClick={() => setCategory(c)}
              aria-pressed={category === c}
              className={`rounded-full border px-3 py-1 text-xs ${category === c ? 'border-slate-400 bg-slate-700 text-white' : 'border-slate-700 text-slate-400 hover:bg-slate-800'}`}
            >
              {c ?? 'Todas'} <span className="text-slate-500">{c ? glossary.filter((t) => t.category === c).length : glossary.length}</span>
            </button>
          ))}
        </div>
        {byLetter.length > 1 && (
          <nav aria-label="Índice alfabético" className="flex flex-wrap gap-1 text-xs">
            {byLetter.map(([letter]) => (
              <a key={letter} href={`#glossario-${letter}`} onClick={(e) => { e.preventDefault(); document.getElementById(`glossario-${letter}`)?.scrollIntoView({ behavior: 'smooth' }) }} className="rounded px-1.5 py-0.5 text-slate-400 hover:bg-slate-800 hover:text-white">
                {letter}
              </a>
            ))}
          </nav>
        )}
      </div>

      {terms.length === 0 && <p className="text-slate-500">Nenhum termo encontrado.</p>}

      {byLetter.map(([letter, items]) => (
        <section key={letter} id={`glossario-${letter}`} className="scroll-mt-48 space-y-3">
          <h3 className="border-b border-slate-800 pb-1 text-lg font-semibold text-slate-400">{letter}</h3>
          <dl className="space-y-4">
            {items.map((t) => (
              <div key={`${t.category}/${t.term}`} className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
                <dt className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-white">{t.term}</span>
                  <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${BADGE[t.category]}`}>{t.category}</span>
                </dt>
                <dd className="mt-1 space-y-2 text-sm leading-relaxed text-slate-300">
                  <p>
                    <Rich text={t.definition} />
                  </p>
                  {t.example && <CodeBlock code={t.example.code} lang={t.example.lang} runnable={false} />}
                  <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                    {t.refs.map((r) => {
                      const lesson = TRACKS[r.track].lessons.find((l) => l.slug === r.slug)
                      return (
                        <a key={`${r.track}/${r.slug}`} href={`#/${r.track}/${r.slug}`} className={r.track === 'go' ? 'text-cyan-400 hover:underline' : 'text-orange-400 hover:underline'}>
                          {r.track === 'go' ? 'Go' : 'Rust'} · {lesson?.title ?? r.slug} →
                        </a>
                      )
                    })}
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </article>
  )
}
