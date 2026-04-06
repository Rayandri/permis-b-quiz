<script setup lang="ts">
import { computed } from 'vue'
import type { QuizConfig, QuizResult } from '../types/question'
import { useQuiz } from '../composables/useQuiz'
import FlashCard from './FlashCard.vue'
import ProgressBar from './ProgressBar.vue'

const props = defineProps<{ config: QuizConfig }>()
const emit = defineEmits<{
  complete: [result: QuizResult]
  quit: []
}>()

const { currentQuestion, currentCard, progress, scores, isComplete, evaluate } = useQuiz(props.config)

const questionNumbers = computed(() =>
  props.config.questionNumbers ?? []
)

function onEvaluate(correct: boolean) {
  evaluate(correct)

  if (isComplete.value) {
    const total = scores.verification.total + scores.qser.total + scores.premierSecours.total
    const correct = scores.verification.correct + scores.qser.correct + scores.premierSecours.correct

    const result: QuizResult = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      mode: props.config.mode,
      questionNumbers: questionNumbers.value,
      scores: { ...scores },
      totalCorrect: correct,
      totalQuestions: total,
    }
    emit('complete', result)
  }
}
</script>

<template>
  <div class="max-w-lg mx-auto px-4 py-6">
    <div class="flex items-center justify-between mb-6">
      <button
        @click="$emit('quit')"
        class="text-slate-400 hover:text-slate-600 transition-colors text-sm"
      >
        ✗ Quitter
      </button>
    </div>

    <ProgressBar v-bind="progress" class="mb-6" />

    <FlashCard
      v-if="currentCard && !isComplete"
      :category="currentCard.category"
      :question="currentCard.question"
      :answer="currentCard.answer"
      :neutralized="currentCard.neutralized"
      :question-number="currentQuestion?.number ?? ''"
      @evaluate="onEvaluate"
    />
  </div>
</template>
