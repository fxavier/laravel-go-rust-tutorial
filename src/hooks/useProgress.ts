import { useCallback, useEffect, useState } from 'react'

const KEY = 'laravel-go-rust-tutorial:progress:v1'

export interface Progress {
  /** chave `${track}/${lesson}` → partes concluídas */
  [lessonKey: string]: { exercise?: boolean; quiz?: boolean }
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Progress) : {}
  } catch {
    return {}
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress))
    } catch {
      /* armazenamento indisponível: o progresso fica só em memória */
    }
  }, [progress])

  const mark = useCallback((lessonKey: string, part: 'exercise' | 'quiz') => {
    setProgress((p) => ({ ...p, [lessonKey]: { ...p[lessonKey], [part]: true } }))
  }, [])

  const reset = useCallback(() => setProgress({}), [])

  return { progress, mark, reset }
}
