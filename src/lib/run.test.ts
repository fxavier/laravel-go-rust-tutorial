import { describe, expect, it } from 'vitest'
import { examples } from '../data/playground'
import { isRunnable, parseGo, parseRust } from './run'

describe('parseGo', () => {
  it('erro de compilação conta como falha mesmo com Status 0', () => {
    const r = parseGo({ Errors: './prog.go:2:14: declared and not used: x\n', Events: null, Status: 0 })
    expect(r.ok).toBe(false)
    expect(r.stderr).toContain('declared and not used')
  })
  it('junta stdout e stderr dos eventos', () => {
    const r = parseGo({ Errors: '', Status: 0, Events: [{ Message: 'a\n', Kind: 'stdout' }, { Message: 'warn\n', Kind: 'stderr' }, { Message: 'b\n', Kind: 'stdout' }] })
    expect(r).toEqual({ ok: true, stdout: 'a\nb\n', stderr: 'warn\n' })
  })
  it('exit code diferente de 0 é falha', () => {
    expect(parseGo({ Errors: '', Status: 1, Events: [] }).ok).toBe(false)
  })
})

describe('parseRust', () => {
  it('em sucesso remove o ruído do cargo', () => {
    const r = parseRust({ success: true, stdout: 'ola\n', stderr: '   Compiling playground v0.0.1 (/playground)\n    Finished `dev` profile\n     Running `target/debug/playground`\n' })
    expect(r).toEqual({ ok: true, stdout: 'ola\n', stderr: '' })
  })
  it('em falha mantém o stderr completo', () => {
    const r = parseRust({ success: false, stdout: '', stderr: '   Compiling playground\nerror[E0382]: borrow of moved value', exitDetail: 'Exited with status 101' })
    expect(r.ok).toBe(false)
    expect(r.stderr).toContain('E0382')
  })
})

describe('isRunnable', () => {
  it('só programas completos', () => {
    expect(isRunnable('go', 'package main\n\nfunc main() {}')).toBe(true)
    expect(isRunnable('go', 'func main() {}')).toBe(false)
    expect(isRunnable('go', 'package main\n\nfunc main() {}\n\npackage orders\n')).toBe(false) // vários ficheiros
    expect(isRunnable('rust', 'fn helper() {}')).toBe(false)
    expect(isRunnable('bash', 'fn main() {}')).toBe(false)
  })
  it('todos os exemplos do Playground são executáveis', () => {
    for (const lang of ['go', 'rust'] as const) for (const ex of examples[lang]) expect(isRunnable(lang, ex.code), ex.title).toBe(true)
  })
})
