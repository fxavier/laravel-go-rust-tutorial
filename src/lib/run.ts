/**
 * Executa código nos playgrounds oficiais. O código sai do browser:
 * Go → play.golang.org (go.dev/_/compile não envia CORS), Rust → play.rust-lang.org.
 */

export type RunLang = 'go' | 'rust'

export interface RunResult {
  ok: boolean
  stdout: string
  stderr: string
}

interface GoResponse {
  Errors?: string
  Events?: { Message: string; Kind: 'stdout' | 'stderr' }[] | null
  Status?: number
  VetErrors?: string
}

interface RustResponse {
  success: boolean
  stdout: string
  stderr: string
  exitDetail?: string
}

/** O Go devolve erros de compilação em `Errors` com `Status: 0`, por isso `Errors` também conta como falha. */
export function parseGo(r: GoResponse): RunResult {
  if (r.Errors) return { ok: false, stdout: '', stderr: r.Errors }
  const events = r.Events ?? []
  const stdout = events.filter((e) => e.Kind === 'stdout').map((e) => e.Message).join('')
  const stderr = [r.VetErrors, ...events.filter((e) => e.Kind === 'stderr').map((e) => e.Message)].filter(Boolean).join('')
  return { ok: (r.Status ?? 0) === 0, stdout, stderr }
}

const CARGO_NOISE = /^\s*(Compiling|Finished|Running|Updating|Downloaded?|Locking) /

/** Em sucesso, tira o ruído do cargo (Compiling/Finished/Running) e fica só com o stderr do programa. */
export function parseRust(r: RustResponse): RunResult {
  const stderr = r.success ? r.stderr.split('\n').filter((l) => !CARGO_NOISE.test(l)).join('\n').trim() : r.stderr
  return { ok: r.success, stdout: r.stdout, stderr: r.success ? stderr : `${stderr}\n${r.exitDetail ?? ''}`.trim() }
}

export async function run(lang: RunLang, code: string, signal?: AbortSignal): Promise<RunResult> {
  if (lang === 'go') {
    // form-urlencoded é um "simple request": sem preflight CORS
    const body = new URLSearchParams({ version: '2', withVet: 'true', body: code })
    const res = await fetch('https://play.golang.org/compile', { method: 'POST', body, signal })
    if (!res.ok) throw new Error(`Go Playground respondeu ${res.status}`)
    return parseGo(await res.json())
  }
  const res = await fetch('https://play.rust-lang.org/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channel: 'stable', mode: 'debug', edition: '2024', crateType: 'bin', tests: false, backtrace: false, code }),
    signal,
  })
  if (!res.ok) throw new Error(`Rust Playground respondeu ${res.status}`)
  return parseRust(await res.json())
}

/** Um bloco das lições só é executável se for um programa completo. */
export function isRunnable(lang: string, code: string): lang is RunLang {
  // Um só ficheiro: exactamente uma cláusula package, e é main (blocos com vários ficheiros não correm no playground).
  if (lang === 'go') {
    const pkgs = code.match(/^package \w+/gm) ?? []
    return pkgs.length === 1 && pkgs[0] === 'package main' && /\bfunc main\(\)/.test(code)
  }
  if (lang === 'rust') return /\bfn main\(\)/.test(code)
  return false
}

export const HANDOFF = 'laravel-go-rust-tutorial:playground-handoff'

/** Chamado por um bloco de código das lições: abre o Playground com esse código. */
export function openInPlayground(lang: RunLang, code: string) {
  sessionStorage.setItem(HANDOFF, JSON.stringify({ lang, code }))
  window.location.hash = '#/playground'
}
