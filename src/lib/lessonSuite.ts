import { describe, expect, it } from 'vitest'
import type { Lesson } from '../data/types'
import { allPassed, runChecks } from './checks'

/** Valida um conjunto de lições: exercícios, quizzes e metadados. Usado por cada ficheiro em src/data. */
export function describeLessons(name: string, lessons: Lesson[]) {
  describe(name, () => {
    it('slugs únicos', () => {
      expect(new Set(lessons.map((l) => l.slug)).size).toBe(lessons.length)
    })

    for (const lesson of lessons) {
      describe(lesson.title, () => {
        it('metadados preenchidos', () => {
          expect(lesson.part).toBeTruthy()
          expect(lesson.summary).toBeTruthy()
          expect(lesson.blocks.length).toBeGreaterThan(0)
          expect(lesson.quiz.length).toBeGreaterThan(0)
          expect(lesson.source.url).toMatch(/^https:\/\//)
        })

        it('a solução passa todas as verificações', () => {
          const failed = runChecks(lesson.exercise, lesson.exercise.solution)
            .filter((r) => !r.ok)
            .map((r) => r.check.hint)
          expect(failed).toEqual([])
        })

        it('o código inicial não passa', () => {
          expect(allPassed(runChecks(lesson.exercise, lesson.exercise.starter))).toBe(false)
        })

        it('o quiz tem respostas válidas', () => {
          for (const q of lesson.quiz) {
            expect(q.answer).toBeGreaterThanOrEqual(0)
            expect(q.answer).toBeLessThan(q.options.length)
          }
        })

        it('um comentário não satisfaz uma verificação', () => {
          const commented = lesson.exercise.solution
            .split('\n')
            .map((l) => '// ' + l)
            .join('\n')
          expect(allPassed(runChecks(lesson.exercise, commented))).toBe(false)
        })
      })
    }
  })
}
