import type { Lang } from '../data/types'

export type TokenKind = 'kw' | 'str' | 'com' | 'num' | 'ty' | 'txt'
export interface Token {
  kind: TokenKind
  text: string
}

const GO_KW = 'package|import|func|return|if|else|for|range|var|const|type|struct|interface|map|chan|go|defer|switch|case|default|nil|true|false|string|int|int64|bool|error|any'
const RUST_KW = 'use|pub|fn|async|await|let|mut|struct|enum|impl|trait|match|if|else|for|in|return|self|Self|crate|mod|where|dyn|move|true|false|Some|None|Ok|Err'

const JAVA_KW = 'package|import|public|private|protected|class|record|interface|enum|static|final|void|return|if|else|for|new|this|throws|throw|try|catch|var|true|false|null|int|long|boolean|extends|implements|switch|case|default'
const SQL_KW = 'SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|REFERENCES|NOT|NULL|DEFAULT|AND|OR|ORDER|BY|LIMIT|JOIN|ON|BEGIN|COMMIT|ROLLBACK|INDEX|UNIQUE|CHECK|bigint|text|integer|boolean|timestamptz'

const RULES: Record<Lang, RegExp> = {
  go: new RegExp(`(\\/\\/.*$)|("(?:[^"\\\\]|\\\\.)*"|\`[^\`]*\`)|\\b(${GO_KW})\\b|\\b(\\d+)\\b|\\b([A-Z]\\w*)\\b`, 'gm'),
  rust: new RegExp(`(\\/\\/.*$)|("(?:[^"\\\\]|\\\\.)*")|\\b(${RUST_KW})\\b|\\b(\\d+)\\b|\\b([A-Z]\\w*)\\b`, 'gm'),
  java: new RegExp(`(\\/\\/.*$)|("(?:[^"\\\\]|\\\\.)*")|\\b(${JAVA_KW})\\b|\\b(\\d+)\\b|(@\\w+|\\b[A-Z]\\w*\\b)`, 'gm'),
  sql: new RegExp(`(--.*$)|('(?:[^']|'')*')|\\b(${SQL_KW})\\b|\\b(\\d+)\\b|(\\b\\B)`, 'gmi'),
  text: /(\b\B)/g,
  bash: /(#.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|\b(curl|cd|npm|cargo|go|laravel|sh)\b|(\b\d+\b)|(\b\B)/gm,
  json: /(\b\B)|("(?:[^"\\]|\\.)*")|\b(true|false|null)\b|(-?\b\d+\b)|(\b\B)/gm,
  html: /(<!--[\s\S]*?-->)|("[^"]*")|(<\/?[a-z][\w-]*|\/?>)|(\b\B)|(\b\B)/gm,
}

const KINDS: TokenKind[] = ['com', 'str', 'kw', 'num', 'ty']

export function tokenize(code: string, lang: Lang): Token[] {
  const re = new RegExp(RULES[lang].source, RULES[lang].flags)
  const out: Token[] = []
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(code))) {
    if (m[0] === '') {
      re.lastIndex++
      continue
    }
    if (m.index > last) out.push({ kind: 'txt', text: code.slice(last, m.index) })
    const idx = m.slice(1).findIndex((g) => g !== undefined)
    out.push({ kind: KINDS[idx] ?? 'txt', text: m[0] })
    last = m.index + m[0].length
  }
  if (last < code.length) out.push({ kind: 'txt', text: code.slice(last) })
  return out
}
