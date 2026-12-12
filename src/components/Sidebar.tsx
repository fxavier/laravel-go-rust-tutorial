import { useEffect, useRef, useState } from 'react'
import type { Lesson, Track } from '../data/types'
import type { Progress } from '../hooks/useProgress'
import { fold } from '../lib/text'

export const ACCENT: Record<string, { text: string; bg: string; border: string; bar: string }> = {
  cyan: { text: 'text-cyan-300', bg: 'bg-cyan-500/10', border: 'border-cyan-500/40', bar: 'bg-cyan-400' },
  orange: { text: 'text-orange-300', bg: 'bg-orange-500/10', border: 'border-orange-500/40', bar: 'bg-orange-400' },
}

interface Props {
  tracks: Track[]
  hash: string
  trackId?: string
  slug?: string
  progress: Progress
  onReset: () => void
}


export function groupByPart(lessons: Lesson[]) {
  const groups: { part: string; items: { l: Lesson; i: number }[] }[] = []
  lessons.forEach((l, i) => {
    if (groups.at(-1)?.part !== l.part) groups.push({ part: l.part, items: [] })
    groups.at(-1)!.items.push({ l, i })
  })
  return groups
}

export function Sidebar({ tracks, hash, trackId, slug, progress, onReset }: Props) {
  const [drawer, setDrawer] = useState(false)
  const [query, setQuery] = useState('')
  const [openTracks, setOpenTracks] = useState<Record<string, boolean>>(() => (trackId ? { [trackId]: true } : {}))
  const navRef = useRef<HTMLDivElement>(null)

  // Ao navegar: fecha a gaveta (telemóvel), abre a trilha da lição e mostra a lição activa no menu.
  useEffect(() => {
    setDrawer(false)
    if (trackId) setOpenTracks((o) => (o[trackId] ? o : { ...o, [trackId]: true }))
  }, [hash, trackId])

  // Só quando o menu está visível (desktop ou gaveta aberta), para não mexer no scroll da página.
  useEffect(() => {
    if (!drawer && !window.matchMedia('(min-width: 768px)').matches) return
    requestAnimationFrame(() => navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
  }, [hash, drawer])

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawer])

  const isDone = (t: Track, l: Lesson) => !!(progress[`${t.id}/${l.slug}`]?.exercise && progress[`${t.id}/${l.slug}`]?.quiz)
  const total = tracks.reduce((n, t) => n + t.lessons.length * 2, 0)
  // Só lições contam (a síntese e os laboratórios têm progresso próprio).
  const doneParts = tracks.reduce(
    (n, t) => n + t.lessons.reduce((m, l) => m + (progress[`${t.id}/${l.slug}`]?.exercise ? 1 : 0) + (progress[`${t.id}/${l.slug}`]?.quiz ? 1 : 0), 0),
    0,
  )

  const q = fold(query.trim())
  const results = q
    ? tracks.flatMap((t) => t.lessons.map((l, i) => ({ t, l, i })).filter(({ l }) => fold(`${l.title} ${l.part} ${l.summary}`).includes(q)))
    : []

  const lessonLink = (t: Track, l: Lesson, i: number, sub?: string) => {
    const a = ACCENT[t.accent]
    const active = t.id === trackId && l.slug === slug
    const done = isDone(t, l)
    return (
      <li key={`${t.id}/${l.slug}`}>
        <a
          href={`#/${t.id}/${l.slug}`}
          aria-current={active ? 'page' : undefined}
          className={`flex items-start gap-2 rounded-md border px-2 py-1.5 text-sm ${active ? `${a.bg} ${a.border} text-white` : 'border-transparent text-slate-300 hover:bg-slate-800 hover:text-white'}`}
        >
          <span className={`mt-0.5 w-5 shrink-0 text-right text-xs tabular-nums ${done ? 'text-emerald-400' : 'text-slate-600'}`}>{done ? '✓' : i + 1}</span>
          <span>
            {l.title}
            {sub && <span className="block text-xs text-slate-500">{sub}</span>}
          </span>
        </a>
      </li>
    )
  }

  return (
    <>
      {/* Barra superior só no telemóvel */}
      <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-800 bg-slate-950/95 px-4 py-2 backdrop-blur md:hidden">
        <button
          onClick={() => setDrawer(true)}
          aria-label="Abrir menu"
          aria-expanded={drawer}
          aria-controls="sidebar"
          className="rounded-md border border-slate-700 px-3 py-1.5 text-lg leading-none hover:bg-slate-800"
        >
          ☰
        </button>
        <a href="#/" className="truncate font-semibold">Laravel Go e Rust</a>
      </div>

      {drawer && <div className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setDrawer(false)} aria-hidden="true" />}

      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-80 max-w-[85vw] flex-col border-r border-slate-800 bg-slate-900 transition-transform md:sticky md:top-0 md:h-screen md:w-80 md:max-w-none md:translate-x-0 md:bg-slate-900/60 ${drawer ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="space-y-3 border-b border-slate-800 p-4">
          <div className="flex items-start justify-between gap-2">
            <a href="#/" className="block">
              <h1 className="text-lg font-bold leading-tight">Laravel Go e Rust</h1>
              <p className="text-xs text-slate-500">Tutorial interactivo para quem vem de Spring</p>
            </a>
            <button onClick={() => setDrawer(false)} aria-label="Fechar menu" className="rounded-md px-2 py-1 text-slate-400 hover:bg-slate-800 md:hidden">
              ✕
            </button>
          </div>
          <div aria-label="Progresso">
            <div className="h-1.5 overflow-hidden rounded bg-slate-800">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(doneParts / total) * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-500">{doneParts} de {total} partes concluídas</p>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              if (results[0]) window.location.hash = `#/${results[0].t.id}/${results[0].l.slug}`
            }}
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar lições…"
              aria-label="Pesquisar lições"
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm outline-none placeholder:text-slate-600 focus:border-cyan-500"
            />
          </form>
        </div>

        <div ref={navRef} className="flex-1 overflow-y-auto p-3">
          {q ? (
            <nav aria-label="Resultados da pesquisa">
              <p className="px-2 pb-2 text-xs text-slate-500">
                {results.length === 0 ? 'Nenhuma lição encontrada.' : `${results.length} ${results.length === 1 ? 'lição' : 'lições'} · Enter abre a primeira`}
              </p>
              <ul className="space-y-0.5">{results.map(({ t, l, i }) => lessonLink(t, l, i, `${t.name} · ${l.part}`))}</ul>
            </nav>
          ) : (
            tracks.map((t) => {
              const a = ACCENT[t.accent]
              const open = !!openTracks[t.id]
              const trackDone = t.lessons.filter((l) => isDone(t, l)).length
              return (
                <nav key={t.id} aria-label={t.name} className="mb-2">
                  <button
                    onClick={() => setOpenTracks((o) => ({ ...o, [t.id]: !open }))}
                    aria-expanded={open}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left font-semibold hover:bg-slate-800 ${a.text}`}
                  >
                    <span className={`text-xs transition-transform ${open ? 'rotate-90' : ''}`} aria-hidden="true">▶</span>
                    <span className="flex-1">{t.name}</span>
                    <span className="text-xs font-normal text-slate-500 tabular-nums">{trackDone}/{t.lessons.length}</span>
                  </button>

                  {open &&
                    groupByPart(t.lessons).map(({ part, items }) => {
                      const done = items.filter(({ l }) => isDone(t, l)).length
                      const hasActive = t.id === trackId && items.some(({ l }) => l.slug === slug)
                      return (
                        // ponytail: <details> nativo dá abrir/fechar e teclado de graça; a parte da lição activa abre sozinha
                        <details key={part} open={hasActive} className="group ml-2 border-l border-slate-800 pl-2">
                          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-2 py-2 text-sm text-slate-200 select-none hover:bg-slate-800 [&::-webkit-details-marker]:hidden">
                            <span className="text-[10px] text-slate-500 transition-transform group-open:rotate-90" aria-hidden="true">▶</span>
                            <span className="flex-1">{part}</span>
                            <span className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                              <span className="h-1 w-8 overflow-hidden rounded bg-slate-800" aria-hidden="true">
                                <span className={`block h-full ${a.bar}`} style={{ width: `${(done / items.length) * 100}%` }} />
                              </span>
                              {done}/{items.length}
                            </span>
                          </summary>
                          <ul className="mb-1 space-y-0.5">{items.map(({ l, i }) => lessonLink(t, l, i))}</ul>
                        </details>
                      )
                    })}
                </nav>
              )
            })
          )}

          {!q && (
            <a
              href="#/comparar"
              aria-current={hash === '#/comparar' ? 'page' : undefined}
              className={`mt-2 block rounded-md border px-2 py-2 text-sm font-semibold ${hash === '#/comparar' ? 'border-slate-600 bg-slate-800' : 'border-transparent hover:bg-slate-800'}`}
            >
              Síntese: Spring Boot · Go · Rust
            </a>
          )}

          {!q && (
            <nav aria-label="Ferramentas" className="mt-4 border-t border-slate-800 pt-3">
              <h2 className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Ferramentas</h2>
              <ul className="space-y-0.5">
                {[
                  ['#/playground', '▶', 'Playground', 'Executar Go e Rust'],
                  ['#/laboratorio', '⚗', 'Laboratório', 'Projectos guiados locais'],
                  ['#/glossario', '§', 'Glossário', 'Termos e definições'],
                ].map(([href, icon, label, hint]) => {
                  const active = hash === href || hash.startsWith(`${href}/`)
                  return (
                    <li key={href}>
                      <a
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center gap-2 rounded-md border px-2 py-2 text-sm ${active ? 'border-slate-600 bg-slate-800 text-white' : 'border-transparent text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                      >
                        <span className="w-5 text-center text-slate-500" aria-hidden="true">{icon}</span>
                        <span className="flex-1">{label}</span>
                        <span className="text-xs text-slate-500">{hint}</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          )}
        </div>

        <div className="border-t border-slate-800 p-3">
          <button onClick={() => { if (confirm('Apagar o progresso guardado neste browser?')) onReset() }} className="px-2 text-xs text-slate-500 hover:text-slate-300">
            Repor progresso
          </button>
        </div>
      </aside>
    </>
  )
}
