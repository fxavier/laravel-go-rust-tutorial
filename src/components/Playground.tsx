import { useEffect, useRef, useState } from 'react'
import { examples } from '../data/playground'
import { HANDOFF, run, type RunLang, type RunResult } from '../lib/run'
import { CodeBlock } from './ui'

const STORE = 'laravel-go-rust-tutorial:playground:'
const TIMEOUT_MS = 30_000

function load(lang: RunLang) {
  return localStorage.getItem(STORE + lang) ?? examples[lang][0].code
}

export function Playground() {
  const [lang, setLang] = useState<RunLang>('go')
  const [code, setCode] = useState(() => load('go'))
  const [result, setResult] = useState<RunResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const abort = useRef<AbortController | null>(null)

  // Código vindo de uma lição tem prioridade sobre o que estava guardado.
  useEffect(() => {
    const raw = sessionStorage.getItem(HANDOFF)
    if (!raw) return
    sessionStorage.removeItem(HANDOFF)
    const h = JSON.parse(raw) as { lang: RunLang; code: string }
    setLang(h.lang)
    setCode(h.code)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORE + lang, code)
  }, [lang, code])

  useEffect(() => () => abort.current?.abort(), [])

  const switchLang = (l: RunLang) => {
    setLang(l)
    setCode(load(l))
    setResult(null)
    setError(null)
  }

  const execute = async () => {
    abort.current?.abort()
    const ctrl = new AbortController()
    abort.current = ctrl
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    setRunning(true)
    setError(null)
    setResult(null)
    try {
      setResult(await run(lang, code, ctrl.signal))
    } catch (e) {
      setError(ctrl.signal.aborted ? `Sem resposta em ${TIMEOUT_MS / 1000} s. Tenta outra vez.` : `Não foi possível contactar o playground: ${(e as Error).message}`)
    } finally {
      clearTimeout(timer)
      setRunning(false)
    }
  }

  const service = lang === 'go' ? 'play.golang.org' : 'play.rust-lang.org'

  return (
    <article className="mx-auto max-w-5xl space-y-5 px-6 py-8">
      <header>
        <p className="text-xs uppercase tracking-wide text-slate-500">Ferramentas</p>
        <h2 className="mt-1 text-3xl font-bold">Playground</h2>
        <p className="mt-2 text-slate-400">Escreve e executa programas Go e Rust completos. Os blocos das lições com <code className="rounded bg-slate-800 px-1.5 py-0.5 text-[0.85em] text-cyan-200">main</code> têm um botão «Executar» que os abre aqui.</p>
      </header>

      <p className="rounded-lg border border-amber-700/50 bg-amber-950/40 p-3 text-sm text-amber-100">
        O código é enviado para o playground oficial ({service}) e executado lá. Não coloques segredos no código. Laravel Go e Laravel Rust não estão
        disponíveis nos playgrounds; em Rust tens as crates mais populares (por exemplo serde, serde_json, tokio).
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Linguagem" className="flex rounded-lg border border-slate-700 p-0.5">
          {(['go', 'rust'] as const).map((l) => (
            <button
              key={l}
              role="tab"
              aria-selected={lang === l}
              onClick={() => switchLang(l)}
              className={`rounded-md px-3 py-1 text-sm font-medium ${lang === l ? (l === 'go' ? 'bg-cyan-600 text-white' : 'bg-orange-600 text-white') : 'text-slate-300 hover:bg-slate-800'}`}
            >
              {l === 'go' ? 'Go' : 'Rust'}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-400">
          Exemplo
          <select
            value=""
            onChange={(e) => {
              const ex = examples[lang][Number(e.target.value)]
              if (ex) setCode(ex.code)
            }}
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
          >
            <option value="">Carregar…</option>
            {examples[lang].map((ex, i) => (
              <option key={ex.title} value={i}>
                {ex.title}
              </option>
            ))}
          </select>
        </label>
        <span className="flex-1" />
        <button
          onClick={execute}
          disabled={running}
          className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:cursor-wait disabled:opacity-60"
        >
          {running ? 'A executar…' : '▶ Executar'}
        </button>
      </div>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault()
            execute()
          }
          // Tab insere indentação em vez de sair do editor
          if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault()
            const t = e.currentTarget
            const { selectionStart: s, selectionEnd: end } = t
            setCode(code.slice(0, s) + '    ' + code.slice(end))
            requestAnimationFrame(() => t.setSelectionRange(s + 4, s + 4))
          }
        }}
        spellCheck={false}
        aria-label={`Editor de código ${lang === 'go' ? 'Go' : 'Rust'}`}
        rows={Math.max(14, code.split('\n').length + 1)}
        className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900 p-4 font-mono text-[13px] leading-relaxed text-slate-100 outline-none focus:border-cyan-500"
      />
      <p className="text-xs text-slate-500">Ctrl/⌘ + Enter executa. O código fica guardado neste browser, por linguagem.</p>

      <section aria-live="polite" aria-label="Resultado" className="space-y-2">
        {error && <p className="rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
        {result && (
          <>
            <p className={`text-sm font-medium ${result.ok ? 'text-emerald-400' : 'text-red-300'}`}>
              {result.ok ? '✓ Executado com sucesso' : '✗ Falhou a compilar ou a executar'}
            </p>
            {result.stdout && <CodeBlock code={result.stdout} lang="text" title="stdout" />}
            {result.stderr && <CodeBlock code={result.stderr} lang="text" title={result.ok ? 'stderr' : 'erros'} />}
            {result.ok && !result.stdout && !result.stderr && <p className="text-sm text-slate-500">(sem output)</p>}
          </>
        )}
      </section>
    </article>
  )
}
