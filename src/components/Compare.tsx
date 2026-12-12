import { apiTopics, compareRows, criteria, officialNotes, synthesisQuiz, type BlockRef } from '../data/compare'
import { goTrack } from '../data/go'
import { rustTrack } from '../data/rust'
import type { Track } from '../data/types'
import { Quiz } from './Quiz'
import { CodeBlock, Rich } from './ui'

/** Encontra o bloco de código de uma lição pelo título. Exportado para o teste garantir que as referências existem. */
export function resolveBlock(track: Track, ref: BlockRef) {
  const lesson = track.lessons.find((l) => l.slug === ref.slug)
  const block = lesson?.blocks.find((b) => b.type === 'code' && b.title === ref.block)
  return lesson && block?.type === 'code' ? { lesson, block } : undefined
}

function Excerpt({ track, at: r, label }: { track: Track; at: BlockRef; label: string }) {
  const found = resolveBlock(track, r)
  if (!found) return <p className="text-sm text-red-300">Excerto em falta: {r.slug} / {r.block}</p>
  return (
    <div className="space-y-1">
      <CodeBlock code={found.block.code} lang={found.block.lang} title={`${label} · ${found.block.title}`} />
      <a href={`#/${track.id}/${found.lesson.slug}`} className="text-xs text-cyan-400 hover:underline">
        Ver na lição «{found.lesson.title}» →
      </a>
    </div>
  )
}

export function Compare({ quizDone, onQuizDone }: { quizDone: boolean; onQuizDone: () => void }) {
  return (
    <article className="mx-auto max-w-6xl space-y-10 px-6 py-8">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">Síntese final</p>
        <h2 className="mt-1 text-3xl font-bold">A mesma API em Spring Boot, Laravel Go e Laravel Rust</h2>
        <p className="mt-2 text-slate-400">
          A API de encomendas construída nas duas trilhas, comparada passo a passo com uma implementação Spring Boot (Java 21+, Spring Data JPA,
          Spring Security). Os excertos Go e Rust são exactamente os das lições.
        </p>
      </header>

      {apiTopics.map((t, i) => (
        <section key={t.title} className="space-y-3">
          <h3 className="text-xl font-semibold">
            {i + 1}. {t.title}
          </h3>
          <p className="leading-relaxed text-slate-300">
            <Rich text={t.text} />
          </p>
          <div className="grid grid-cols-1 gap-4 2xl:grid-cols-3 [&>*]:min-w-0">
            <CodeBlock code={t.spring.code} lang="java" title={`Spring Boot · ${t.spring.title}`} />
            <Excerpt track={goTrack} at={t.go} label="Laravel Go" />
            <Excerpt track={rustTrack} at={t.rust} label="Laravel Rust" />
          </div>
        </section>
      ))}

      <section className="space-y-3">
        <h3 className="text-xl font-semibold">Critérios</h3>
        <p className="text-sm text-amber-200/80">
          Comparação qualitativa, sem números inventados. Para desempenho, mede o teu caso: a mesma rota, a mesma base de dados, com uma ferramenta
          como k6 ou wrk, e compara latência p99 e memória residente.
        </p>
        <Table head={['Critério', 'Spring Boot', 'Laravel Go', 'Laravel Rust']} rows={criteria.map((c) => [c.criterion, c.spring, c.go, c.rust])} />
      </section>

      <section className="space-y-3">
        <h3 className="text-xl font-semibold">Mapa de conceitos</h3>
        <Table head={['Conceito', 'Spring Boot', 'Laravel Go', 'Laravel Rust']} rows={compareRows.map((r) => [r.concept, r.spring, r.go, r.rust])} mono />
      </section>

      <section className="space-y-2">
        <h3 className="text-xl font-semibold">Qual escolher?</h3>
        <p className="text-slate-300">
          Opinião minha, depois de construir a mesma API nos três: para uma equipa vinda de Java/Spring, <strong>Go</strong> é o ponto de partida
          mais pragmático (compilação rápida, linguagem pequena, filas e notificações incluídas). Escolhe <strong>Rust</strong> quando quiseres
          que o compilador valide modelos, queries e extractors e aceitares builds mais lentos e uma curva maior. Mantém <strong>Spring Boot</strong>{' '}
          quando precisares de maturidade, de suporte longo e do ecossistema enterprise. Os dois Laravel estão em beta: valida antes de
          comprometer um produto.
        </p>
        <ul className="list-disc space-y-1 pl-6 text-sm text-slate-400">
          {officialNotes.map((n) => (
            <li key={n.url}>
              <a className="text-cyan-400 underline" href={n.url} target="_blank" rel="noreferrer">{n.label}</a>: {n.text}
            </li>
          ))}
        </ul>
      </section>

      <hr className="border-slate-800" />
      <Quiz questions={synthesisQuiz} done={quizDone} onComplete={onQuizDone} />
    </article>
  )
}

function Table({ head, rows, mono }: { head: string[]; rows: string[][]; mono?: boolean }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-800">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="bg-slate-900 text-xs uppercase tracking-wide text-slate-400">
          <tr>
            {head.map((h, i) => (
              <th key={h} className={`p-3 ${i === 0 ? 'w-36' : ''} ${i === 2 ? 'text-cyan-300' : i === 3 ? 'text-orange-300' : ''}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first} className="border-t border-slate-800 align-top">
              <th className="p-3 font-medium">{first}</th>
              {rest.map((cell, i) => (
                <td key={i} className="p-3 text-slate-300">
                  {mono ? <code className="whitespace-pre-wrap break-words text-[12px]">{cell}</code> : <Rich text={cell} />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
