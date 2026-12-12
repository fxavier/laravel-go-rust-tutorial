import { useEffect, useState } from 'react'
import { Compare } from './components/Compare'
import { Glossary } from './components/Glossary'
import { LABS, LabsIndex, LabView, labKey } from './components/Labs'
import { LessonView } from './components/LessonView'
import { Playground } from './components/Playground'
import { goTrack } from './data/go'
import { rustTrack } from './data/rust'
import { ACCENT, Sidebar } from './components/Sidebar'
import type { Track } from './data/types'
import { useProgress } from './hooks/useProgress'

const TRACKS: Track[] = [goTrack, rustTrack]

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash || '#/')
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash || '#/')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return [hash, (h: string) => { window.location.hash = h }] as const
}

export default function App() {
  const [hash, go] = useHash()
  const { progress, mark, reset } = useProgress()
  const [, section, a, b] = hash.split('/')
  const isTrack = section === 'go' || section === 'rust'
  const trackId = isTrack ? section : undefined
  const slug = isTrack ? a : undefined
  const track = TRACKS.find((t) => t.id === trackId)
  const lab = section === 'laboratorio' && (a === 'go' || a === 'rust') ? LABS[a].find((l) => l.slug === b) : undefined
  const index = track ? track.lessons.findIndex((l) => l.slug === slug) : -1
  const lesson = track && index >= 0 ? track.lessons[index] : undefined

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar tracks={TRACKS} hash={hash} trackId={trackId} slug={slug} progress={progress} onReset={reset} />

      <main className="min-w-0 flex-1">
        {section === 'playground' ? (
          <Playground />
        ) : section === 'glossario' ? (
          <Glossary />
        ) : lab ? (
          <LabView key={labKey(lab)} lab={lab} done={!!progress[labKey(lab)]?.exercise} onDone={() => mark(labKey(lab), 'exercise')} />
        ) : section === 'laboratorio' ? (
          <LabsIndex isDone={(l) => !!progress[labKey(l)]?.exercise} />
        ) : hash === '#/comparar' ? (
          <Compare quizDone={!!progress['sintese/api']?.quiz} onQuizDone={() => mark('sintese/api', 'quiz')} />
        ) : track && lesson ? (
          <LessonView
            key={`${track.id}/${lesson.slug}`}
            track={track}
            lesson={lesson}
            index={index}
            done={progress[`${track.id}/${lesson.slug}`] ?? {}}
            onMark={(part) => mark(`${track.id}/${lesson.slug}`, part)}
            go={go}
          />
        ) : (
          <Home go={go} />
        )}
      </main>
    </div>
  )
}

function Home({ go }: { go: (h: string) => void }) {
  return (
    <section className="mx-auto max-w-3xl space-y-6 px-6 py-12">
      <h2 className="text-4xl font-bold">Laravel Go e Laravel Rust</h2>
      <p className="text-lg text-slate-300">
        Duas trilhas completas: a linguagem (Go ou Rust) de iniciante a avançado, o framework Laravel correspondente e, no fim, uma API de
        encomendas de restaurante construída passo a passo. Termina com uma síntese que compara a mesma API em Spring Boot.
      </p>
      <p className="rounded-lg border border-amber-700/50 bg-amber-950/40 p-4 text-sm text-amber-100">
        Ambos os frameworks estão em beta público. Os exemplos vêm da documentação consultada em dezembro de 2026 e podem mudar.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {TRACKS.map((t) => {
          const a = ACCENT[t.accent]
          return (
            <button key={t.id} onClick={() => go(`#/${t.id}/${t.lessons[0].slug}`)} className={`rounded-xl border p-5 text-left transition hover:brightness-125 ${a.bg} ${a.border}`}>
              <h3 className={`text-xl font-semibold ${a.text}`}>{t.name}</h3>
              <p className="mt-1 text-sm text-slate-300">{t.tagline}</p>
              <p className="mt-3 text-xs text-slate-500">{t.lessons.length} lições · começar →</p>
            </button>
          )
        })}
      </div>
    </section>
  )
}
