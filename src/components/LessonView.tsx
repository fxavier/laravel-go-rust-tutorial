import type { Lesson, Track } from '../data/types'
import { Exercise } from './Exercise'
import { Quiz } from './Quiz'
import { Blocks } from './ui'

interface Props {
  track: Track
  lesson: Lesson
  index: number
  done: { exercise?: boolean; quiz?: boolean }
  onMark: (part: 'exercise' | 'quiz') => void
  go: (hash: string) => void
}

export function LessonView({ track, lesson, index, done, onMark, go }: Props) {
  const prev = track.lessons[index - 1]
  const next = track.lessons[index + 1]
  const codeLang = track.id
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-6 py-8">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">
          {lesson.part} · Lição {index + 1} de {track.lessons.length}
        </p>
        <h2 className="mt-1 text-3xl font-bold">{lesson.title}</h2>
        <p className="mt-2 text-slate-400">{lesson.summary}</p>
      </header>

      <Blocks blocks={lesson.blocks} />

      <hr className="border-slate-800" />
      <Exercise key={`${track.id}/${lesson.slug}/ex`} exercise={lesson.exercise} lang={codeLang} done={!!done.exercise} onComplete={() => onMark('exercise')} />
      <hr className="border-slate-800" />
      <Quiz key={`${track.id}/${lesson.slug}/quiz`} questions={lesson.quiz} done={!!done.quiz} onComplete={() => onMark('quiz')} />

      <p className="text-sm text-slate-500">
        Fonte:{' '}
        <a className="text-cyan-400 underline" href={lesson.source.url} target="_blank" rel="noreferrer">
          {lesson.source.label}
        </a>{' '}
        (documentação oficial)
      </p>

      <nav className="flex justify-between border-t border-slate-800 pt-4 text-sm">
        {prev ? (
          <button onClick={() => go(`#/${track.id}/${prev.slug}`)} className="text-cyan-400 hover:underline">
            ← {prev.title}
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button onClick={() => go(`#/${track.id}/${next.slug}`)} className="text-cyan-400 hover:underline">
            {next.title} →
          </button>
        ) : (
          <button onClick={() => go('#/comparar')} className="text-cyan-400 hover:underline">
            Síntese: a API em Spring Boot, Go e Rust →
          </button>
        )}
      </nav>
    </article>
  )
}
