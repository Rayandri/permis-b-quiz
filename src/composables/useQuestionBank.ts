import questionsData from '../data/questions.json'
import type { QuestionSet } from '../types/question'

const allQuestions = questionsData as QuestionSet[]

export function useQuestionBank() {
  function getByNumber(num: string): QuestionSet | undefined {
    return allQuestions.find(q => q.number === num)
  }

  function getActiveQuestions(): QuestionSet[] {
    return allQuestions.filter(q => !q.fullyNeutralized)
  }

  function getRandomSelection(count: number): QuestionSet[] {
    const active = getActiveQuestions()
    const shuffled = [...active].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, Math.min(count, active.length))
  }

  return { allQuestions, getByNumber, getActiveQuestions, getRandomSelection }
}
