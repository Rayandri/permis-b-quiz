import { ref, watch } from 'vue'
import type { QuizResult } from '../types/question'

const STORAGE_KEY = 'permis-b-quiz-history'

function loadFromStorage(): QuizResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function useHistory() {
  const history = ref<QuizResult[]>(loadFromStorage())

  watch(history, (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
  }, { deep: true })

  function saveResult(result: QuizResult): void {
    history.value.unshift(result)
  }

  function clearHistory(): void {
    history.value = []
    localStorage.removeItem(STORAGE_KEY)
  }

  function getStats() {
    const h = history.value
    if (!h.length) return { totalSessions: 0, averageScore: 0, bestScore: 0 }
    const scores = h.map(r => Math.round((r.totalCorrect / r.totalQuestions) * 100))
    return {
      totalSessions: h.length,
      averageScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      bestScore: Math.max(...scores),
    }
  }

  return { history, saveResult, clearHistory, getStats }
}
