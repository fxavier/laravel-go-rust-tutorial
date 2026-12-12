import { Fragment, useState, type ReactNode } from 'react'
import type { Block, Lang } from '../data/types'
import { tokenize, type TokenKind } from '../lib/highlight'
import { isRunnable, openInPlayground } from '../lib/run'

const TOKEN_CLASS: Record<TokenKind, string> = {
  kw: 'text-violet-300',
  str: 'text-emerald-300',
  com: 'text-slate-500 italic',
  num: 'text-amber-300',
  ty: 'text-sky-300',
  txt: 'text-slate-200',
}

/** Renderiza `código` e **negrito** em linha. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`') && p.endsWith('`') && p.length > 2)
          return (
            <code key={i} className="rounded bg-slate-800 px-1.5 py-0.5 text-[0.85em] text-cyan-200 [overflow-wrap:anywhere]">
              {p.slice(1, -1)}
            </code>
          )
        if (p.startsWith('**') && p.endsWith('**') && p.length > 4)
          return (
            <strong key={i} className="font-semibold text-white">
              {p.slice(2, -2)}
            </strong>
          )
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

export function CodeBlock({ code, lang, title, runnable = true }: { code: string; lang: Lang; title?: string; runnable?: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard indisponível */
    }
  }
  return (
    <figure className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
      <figcaption className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-xs text-slate-400">
        <span>{title ?? lang}</span>
        <span className="flex shrink-0 gap-1">
          {runnable && isRunnable(lang, code) && (
            <button onClick={() => openInPlayground(lang, code)} className="rounded px-2 py-0.5 text-emerald-400 hover:bg-slate-800 hover:text-emerald-300">
              ▶ Executar
            </button>
          )}
          <button onClick={copy} className="rounded px-2 py-0.5 hover:bg-slate-800 hover:text-white">
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </span>
      </figcaption>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed">
        <code>
          {tokenize(code, lang).map((t, i) => (
            <span key={i} className={TOKEN_CLASS[t.kind]}>
              {t.text}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}

export function Callout({ tone, children }: { tone: 'spring' | 'note'; children: ReactNode }) {
  const styles =
    tone === 'spring'
      ? 'border-emerald-700/50 bg-emerald-950/40 text-emerald-100'
      : 'border-amber-700/50 bg-amber-950/40 text-amber-100'
  return (
    <aside className={`rounded-lg border p-4 text-sm leading-relaxed ${styles}`}>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide opacity-70">
        {tone === 'spring' ? 'Para quem vem de Spring' : 'Nota'}
      </p>
      {children}
    </aside>
  )
}

/** Renderiza os blocos de conteúdo de uma lição ou de um laboratório. */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return (
              <p key={i} className="leading-relaxed text-slate-300">
                <Rich text={b.text} />
              </p>
            )
          case 'code':
            return <CodeBlock key={i} code={b.code} lang={b.lang} title={b.title} />
          case 'spring':
          case 'note':
            return (
              <Callout key={i} tone={b.type}>
                <Rich text={b.text} />
              </Callout>
            )
        }
      })}
    </>
  )
}
