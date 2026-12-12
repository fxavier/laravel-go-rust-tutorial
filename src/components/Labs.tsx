import { goTrack } from '../data/go'
import { goLabs } from '../data/labs-go'
import { rustLabs } from '../data/labs-rust'
import { rustTrack } from '../data/rust'
import type { Lab } from '../data/types'
import { Blocks, CodeBlock, Rich } from './ui'

export const LABS: Record<'go' | 'rust', Lab[]> = { go: goLabs, rust: rustLabs }
const TRACKS = { go: goTrack, rust: rustTrack }
const LEVELS: Lab['level'][] = ['Iniciante', 'Intermédio', 'Avançado']
const ACCENT = { go: 'text-cyan-300', rust: 'text-orange-300' }

export const labKey = (lab: Lab) => `lab/${lab.track}/${lab.slug}`

export function LabsIndex({ isDone }: { isDone: (lab: Lab) => boolean }) {
  return (
    <article className="mx-auto max-w-5xl space-y-8 px-6 py-8">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">Ferramentas</p>
        <h2 className="mt-1 text-3xl font-bold">Laboratório</h2>
        <p className="mt-2 text-slate-400">
          Mini-projectos guiados para fazeres na tua máquina, passo a passo, com testes. Cada passo termina num comando de verificação que deve
          passar antes de avançares.
        </p>
      </header>
      <div className="grid gap-8 lg:grid-cols-2">
        {(['go', 'rust'] as const).map((track) => (
          <section key={track} className="space-y-3">
            <h3 className={`text-xl font-semibold ${ACCENT[track]}`}>{track === 'go' ? 'Go' : 'Rust'}</h3>
            {LABS[track].length === 0 && <p className="text-sm text-slate-500">Ainda sem laboratórios.</p>}
            {[...LABS[track]]
              .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level))
              .map((lab) => (
                <a key={lab.slug} href={`#/laboratorio/${track}/${lab.slug}`} className="block rounded-xl border border-slate-800 bg-slate-900/40 p-4 transition hover:border-slate-600 hover:bg-slate-900">
                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    {lab.level} · {lab.steps.length} passos
                    {isDone(lab) && <span className="text-emerald-400">✓ concluído</span>}
                  </p>
                  <h4 className="mt-1 font-semibold text-white">{lab.title}</h4>
                  <p className="mt-1 text-sm text-slate-400">
                    <Rich text={lab.summary} />
                  </p>
                </a>
              ))}
          </section>
        ))}
      </div>
    </article>
  )
}

export function LabView({ lab, done, onDone }: { lab: Lab; done: boolean; onDone: () => void }) {
  const track = TRACKS[lab.track]
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-6 py-8">
      <header>
        <a href="#/laboratorio" className="text-xs text-cyan-400 hover:underline">← Laboratório</a>
        <p className="mt-2 text-xs uppercase tracking-wide text-slate-500">
          Laboratório {lab.track === 'go' ? 'Go' : 'Rust'} · {lab.level} · {lab.steps.length} passos
        </p>
        <h2 className="mt-1 text-3xl font-bold">{lab.title}</h2>
        <p className="mt-2 text-slate-400">
          <Rich text={lab.summary} />
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-lg border border-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-300">Vais aprender a</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
            {lab.objectives.map((o) => (
              <li key={o}><Rich text={o} /></li>
            ))}
          </ul>
        </section>
        <section className="rounded-lg border border-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-300">Antes de começar, revê</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {lab.prerequisites.map((slug) => {
              const l = track.lessons.find((x) => x.slug === slug)
              return (
                <li key={slug}>
                  <a href={`#/${lab.track}/${slug}`} className="text-cyan-400 hover:underline">{l?.title ?? slug} →</a>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <section className="space-y-4">
        <h3 className="text-xl font-semibold">Preparação</h3>
        <Blocks blocks={lab.setup} />
      </section>

      {lab.steps.map((step, i) => (
        <section key={step.title} className="space-y-4 border-t border-slate-800 pt-6">
          <h3 className="text-xl font-semibold">
            <span className="mr-2 text-slate-500">Passo {i + 1}.</span>
            {step.title}
          </h3>
          <Blocks blocks={step.blocks} />
          {step.checkpoint && (
            <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/30 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-300">Verificação: deve passar antes de avançares</p>
              <CodeBlock code={step.checkpoint} lang="bash" runnable={false} />
            </div>
          )}
        </section>
      ))}

      {lab.extensions.length > 0 && (
        <section className="space-y-2 border-t border-slate-800 pt-6">
          <h3 className="text-xl font-semibold">Para ir mais longe</h3>
          <ul className="list-disc space-y-1 pl-5 text-slate-300">
            {lab.extensions.map((x) => (
              <li key={x}><Rich text={x} /></li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex items-center gap-3 border-t border-slate-800 pt-6">
        <button onClick={onDone} disabled={done} className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-60">
          {done ? '✓ Laboratório concluído' : 'Marcar como concluído'}
        </button>
        <a href="#/laboratorio" className="text-sm text-cyan-400 hover:underline">Ver todos os laboratórios</a>
      </div>
    </article>
  )
}
