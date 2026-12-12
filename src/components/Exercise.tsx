import { useState } from 'react'
import type { Exercise as ExerciseData, Lang } from '../data/types'
import { allPassed, runChecks, type CheckResult } from '../lib/checks'
import { CodeBlock, Rich } from './ui'

export function Exercise({ exercise, lang, done, onComplete }: { exercise: ExerciseData; lang: Lang; done: boolean; onComplete: () => void }) {
  const [code, setCode] = useState(exercise.starter)
  const [results, setResults] = useState<CheckResult[] | null>(null)
  const [showSolution, setShowSolution] = useState(false)

  const verify = () => {
    const r = runChecks(exercise, code)
    setResults(r)
    if (allPassed(r)) onComplete()
  }
  const passed = results ? allPassed(results) : false

  return (
    <section aria-label="Exercício" className="space-y-3">
      <h3 className="text-lg font-semibold">Exercício</h3>
      <p className="text-sm text-slate-300">
        <Rich text={exercise.prompt} />
      </p>
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        aria-label="Editor de código"
        rows={Math.max(8, code.split('\n').length + 1)}
        className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900 p-4 font-mono text-[13px] leading-relaxed text-slate-100 outline-none focus:border-cyan-500"
      />
      <div className="flex flex-wrap gap-2">
        <button onClick={verify} className="rounded-lg bg-cyan-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-cyan-500">
          Verificar
        </button>
        <button onClick={() => { setCode(exercise.starter); setResults(null) }} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700">
          Repor
        </button>
        <button onClick={() => setShowSolution((s) => !s)} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700">
          {showSolution ? 'Esconder solução' : 'Ver solução'}
        </button>
      </div>
      {results && (
        <ul className="space-y-1 text-sm" role="status">
          {results.map((r, i) => (
            <li key={i} className={r.ok ? 'text-emerald-400' : 'text-red-300'}>
              {r.ok ? '✓' : '✗'} {r.ok ? 'Correcto' : <Rich text={r.check.hint} />}
            </li>
          ))}
        </ul>
      )}
      {(passed || done) && <p className="text-sm font-medium text-emerald-400">Exercício concluído.</p>}
      <p className="text-xs text-slate-500">
        A verificação é por padrões no código (não compila nem executa). Serve para confirmar que usaste as APIs certas.
      </p>
      {showSolution && <CodeBlock code={exercise.solution} lang={lang} title="Solução" />}
    </section>
  )
}
