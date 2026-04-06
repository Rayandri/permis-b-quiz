<script setup lang="ts">
import { computed } from 'vue'
import type { QuizResult } from '../types/question'

const props = defineProps<{ result: QuizResult }>()
defineEmits<{ home: []; retry: [] }>()

const percentage = computed(() =>
  Math.round((props.result.totalCorrect / props.result.totalQuestions) * 100)
)

const scoreColor = computed(() => {
  if (percentage.value >= 80) return 'text-emerald-600'
  if (percentage.value >= 50) return 'text-amber-600'
  return 'text-red-600'
})

const categories = computed(() => [
  { label: 'Vérification', ...props.result.scores.verification, color: 'bg-blue-500' },
  { label: 'Sécurité Routière', ...props.result.scores.qser, color: 'bg-amber-500' },
  { label: 'Premiers Secours', ...props.result.scores.premierSecours, color: 'bg-rose-500' },
])
</script>

<template>
  <div class="max-w-sm mx-auto px-4 py-8 text-center">
    <h2 class="text-2xl font-bold text-slate-800 mb-2">Résultat</h2>
    <p class="text-slate-500 text-sm mb-8">
      {{ result.mode === 'exam' ? 'Mode Examen' : 'Mode Entraînement' }}
      — {{ new Date(result.date).toLocaleDateString('fr-FR') }}
    </p>

    <!-- Score circle -->
    <div class="mb-8">
      <div :class="['text-6xl font-bold', scoreColor]">
        {{ percentage }}%
      </div>
      <p class="text-slate-500 mt-1">
        {{ result.totalCorrect }}/{{ result.totalQuestions }} bonnes réponses
      </p>
    </div>

    <!-- Breakdown -->
    <div class="space-y-3 mb-8">
      <div
        v-for="cat in categories"
        :key="cat.label"
        class="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
      >
        <div class="flex items-center gap-3">
          <div :class="['w-3 h-3 rounded-full', cat.color]" />
          <span class="text-slate-700 text-sm font-medium">{{ cat.label }}</span>
        </div>
        <span class="font-bold text-slate-800">
          {{ cat.correct }}/{{ cat.total }}
        </span>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex flex-col gap-3">
      <button
        @click="$emit('retry')"
        class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all active:scale-95"
      >
        Recommencer
      </button>
      <button
        @click="$emit('home')"
        class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-3 rounded-xl transition-all active:scale-95"
      >
        Accueil
      </button>
    </div>
  </div>
</template>
