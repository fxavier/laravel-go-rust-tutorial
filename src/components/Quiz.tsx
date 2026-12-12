import { useState } from 'react'
import type { QuizQuestion } from '../data/types'
import { Rich } from './ui'

export function Quiz({ questions, done, onComplete }: { questions: QuizQuestion[]; done: boolean; onComplete: () => void }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))

  const pick = (qi: number, oi: number) => {
    if (picked[qi] !== null) return
    const next = picked.map((p, i) => (i === qi ? oi : p))
    setPicked(next)
    if (next.every((p, i) => p === questions[i].answer)) onComplete()
  }
  const retry = () => setPicked(questions.map(() => null))
  const answered = picked.every((p) => p !== null)
  const allRight = picked.every((p, i) => p === questions[i].answer)

  return (
    <section aria-label="Quiz" className="space-y-5">
      <h3 className="text-lg font-semibold">Quiz</h3>
      {questions.map((q, qi) => (
        <div key={qi} className="space-y-2">
          <p className="font-medium">
            <Rich text={q.q} />
          </p>
          <div className="grid gap-2">
            {q.options.map((o, oi) => {
              const chosen = picked[qi]
              const state =
                chosen === null
                  ? 'border-slate-700 hover:border-slate-500'
                  : oi === q.answer
                    ? 'border-emerald-500 bg-emerald-950/50'
                    : oi === chosen
                      ? 'border-red-500 bg-red-950/50'
                      : 'border-slate-800 opacity-60'
              return (
                <button
                  key={oi}
                  onClick={() => pick(qi, oi)}
                  disabled={chosen !== null}
                  className={`rounded-lg border px-3 py-2 text-left text-sm transition ${state}`}
                >
                  <Rich text={o} />
                </button>
              )
            })}
          </div>
          {picked[qi] !== null && (
            <p className="text-sm text-slate-400">
              <Rich text={q.why} />
            </p>
          )}
        </div>
      ))}
      {answered && !allRight && (
        <button onClick={retry} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700">
          Tentar de novo
        </button>
      )}
      {(done || (answered && allRight)) && <p className="text-sm font-medium text-emerald-400">Quiz concluído.</p>}
    </section>
  )
}
