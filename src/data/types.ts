export type Lang = 'go' | 'rust' | 'bash' | 'html' | 'json' | 'java' | 'sql' | 'text'

export type Block =
  | { type: 'p'; text: string }
  | { type: 'code'; lang: Lang; title?: string; code: string }
  | { type: 'spring'; text: string }
  | { type: 'note'; text: string }

/** Verificação de um exercício: o padrão (regex) tem de existir no código do utilizador. */
export interface Check {
  pattern: string
  flags?: string
  hint: string
}

export interface Exercise {
  prompt: string
  starter: string
  checks: Check[]
  solution: string
}

export interface QuizQuestion {
  q: string
  options: string[]
  answer: number
  why: string
}

export interface Lesson {
  slug: string
  /** Parte da trilha a que a lição pertence (agrupa a navegação), ex.: 'Linguagem Go · Iniciante'. */
  part: string
  title: string
  summary: string
  blocks: Block[]
  exercise: Exercise
  quiz: QuizQuestion[]
  source: { label: string; url: string }
}

export interface Track {
  id: 'go' | 'rust'
  name: string
  tagline: string
  accent: string
  lessons: Lesson[]
}

/** Laboratório: mini-projecto guiado para fazer localmente. */
export interface LabStep {
  title: string
  blocks: Block[]
  /** Comando que deve passar no fim do passo, ex.: `go test ./...`. */
  checkpoint?: string
}

export interface Lab {
  slug: string
  track: 'go' | 'rust'
  level: 'Iniciante' | 'Intermédio' | 'Avançado'
  title: string
  summary: string
  /** O que vais saber fazer no fim. */
  objectives: string[]
  /** Slugs de lições da mesma trilha que convém ter feito antes. */
  prerequisites: string[]
  /** Criar o projecto, dependências, estrutura de ficheiros. */
  setup: Block[]
  steps: LabStep[]
  /** Ideias para continuar sozinho. */
  extensions: string[]
}

export type TermCategory = 'Go' | 'Rust' | 'Algoritmos' | 'Laravel' | 'Geral'

export interface Term {
  term: string
  category: TermCategory
  /** Definição curta (1–3 frases), com `código` e **negrito** permitidos. */
  definition: string
  example?: { lang: Lang; code: string }
  /** Lições onde o termo é ensinado ou usado (track + slug). */
  refs: { track: 'go' | 'rust'; slug: string }[]
}
