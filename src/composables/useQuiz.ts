import { ref, computed, reactive } from 'vue'
import type { QuestionSet, QuizConfig } from '../types/question'
import { useQuestionBank } from './useQuestionBank'

export type SubPart = 'verification' | 'qser' | 'premierSecours'

export function useQuiz(config: QuizConfig) {
  const { getByNumber, getRandomSelection } = useQuestionBank()

  // Build question list
  let selected: QuestionSet[]
  if (config.mode === 'exam' && config.questionNumbers?.length) {
    selected = config.questionNumbers
      .map(n => getByNumber(n))
      .filter((q): q is QuestionSet => q !== undefined)
  } else {
    selected = getRandomSelection(config.count ?? 10)
  }

  const questions = ref(selected)
  const currentQuestionIndex = ref(0)
  const currentSubPart = ref<SubPart>('verification')
  const isComplete = ref(false)

  const scores = reactive({
    verification: { correct: 0, total: 0 },
    qser: { correct: 0, total: 0 },
    premierSecours: { correct: 0, total: 0 },
  })

  const currentQuestion = computed(() => questions.value[currentQuestionIndex.value])

  const currentCard = computed(() => {
    const q = currentQuestion.value
    if (!q) return null
    const part = currentSubPart.value
    if (part === 'verification') {
      return {
        category: q.verification.type as string,
        question: q.verification.instruction,
        answer: q.verification.note ?? 'Vérification visuelle — évaluez-vous.',
        neutralized: q.verification.neutralized,
      }
    } else if (part === 'qser') {
      return {
        category: 'QSER',
        question: q.qser.question,
        answer: q.qser.answer,
        neutralized: q.qser.neutralized,
      }
    } else {
      return {
        category: '1ers secours',
        question: q.premierSecours.question,
        answer: q.premierSecours.answer,
        neutralized: q.premierSecours.neutralized,
      }
    }
  })

  const subPartLabel = computed(() => {
    const labels: Record<SubPart, string> = {
      verification: currentQuestion.value?.verification.type === 'VE' ? 'Vérification Extérieure' : 'Vérification Intérieure',
      qser: 'Sécurité Routière',
      premierSecours: 'Premiers Secours',
    }
    return labels[currentSubPart.value]
  })

  const totalCards = computed(() => {
    let count = 0
    for (const q of questions.value) {
      if (!q.verification.neutralized) count++
      if (!q.qser.neutralized) count++
      if (!q.premierSecours.neutralized) count++
    }
    return count
  })

  const completedCards = computed(() => {
    let count = 0
    for (let i = 0; i < currentQuestionIndex.value; i++) {
      const q = questions.value[i]
      if (!q.verification.neutralized) count++
      if (!q.qser.neutralized) count++
      if (!q.premierSecours.neutralized) count++
    }
    // Add sub-parts completed in current question
    const subParts: SubPart[] = ['verification', 'qser', 'premierSecours']
    const currentIdx = subParts.indexOf(currentSubPart.value)
    const q = currentQuestion.value
    if (q) {
      for (let i = 0; i < currentIdx; i++) {
        const sp = subParts[i]
        if (sp === 'verification' && !q.verification.neutralized) count++
        if (sp === 'qser' && !q.qser.neutralized) count++
        if (sp === 'premierSecours' && !q.premierSecours.neutralized) count++
      }
    }
    return count
  })

  const progress = computed(() => ({
    current: completedCards.value + 1,
    total: totalCards.value,
    questionIndex: currentQuestionIndex.value + 1,
    questionTotal: questions.value.length,
    subPartLabel: subPartLabel.value,
  }))

  function isSubPartNeutralized(q: QuestionSet, part: SubPart): boolean {
    if (part === 'verification') return q.verification.neutralized
    if (part === 'qser') return q.qser.neutralized
    return q.premierSecours.neutralized
  }

  function advanceToNextValidCard(): void {
    const subParts: SubPart[] = ['verification', 'qser', 'premierSecours']
    let qIdx = currentQuestionIndex.value
    let spIdx = subParts.indexOf(currentSubPart.value) + 1

    while (qIdx < questions.value.length) {
      while (spIdx < subParts.length) {
        if (!isSubPartNeutralized(questions.value[qIdx], subParts[spIdx])) {
          currentQuestionIndex.value = qIdx
          currentSubPart.value = subParts[spIdx]
          return
        }
        spIdx++
      }
      qIdx++
      spIdx = 0
    }

    isComplete.value = true
  }

  function evaluate(correct: boolean): void {
    const part = currentSubPart.value
    scores[part].total++
    if (correct) scores[part].correct++
    advanceToNextValidCard()
  }

  // Skip to first valid card if current is neutralized
  if (currentQuestion.value && isSubPartNeutralized(currentQuestion.value, currentSubPart.value)) {
    advanceToNextValidCard()
  }

  return {
    questions,
    currentQuestion,
    currentCard,
    progress,
    scores,
    isComplete,
    evaluate,
  }
}
