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
    const active = [...getActiveQuestions()]
    // Fisher-Yates shuffle
    for (let i = active.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [active[i], active[j]] = [active[j], active[i]]
    }
    return active.slice(0, Math.min(count, active.length))
  }

  return { allQuestions, getByNumber, getActiveQuestions, getRandomSelection }
}
