import type { Check, Exercise } from '../data/types'

export interface CheckResult {
  check: Check
  ok: boolean
}

/** Remove comentários `//` e `/* *\/` para que um comentário não satisfaça um padrão. */
export function stripComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:"'`])\/\/.*$/gm, '$1')
}

export function runChecks(exercise: Exercise, userCode: string): CheckResult[] {
  const code = stripComments(userCode)
  return exercise.checks.map((check) => {
    let ok = false
    try {
      ok = new RegExp(check.pattern, check.flags ?? 's').test(code)
    } catch {
      ok = false
    }
    return { check, ok }
  })
}

export function allPassed(results: CheckResult[]): boolean {
  return results.length > 0 && results.every((r) => r.ok)
}
