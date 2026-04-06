<script setup lang="ts">
import { ref } from 'vue'
import type { QuizConfig } from '../types/question'
import { useQuestionBank } from '../composables/useQuestionBank'

defineProps<{ mode: 'exam' | 'practice' }>()
const emit = defineEmits<{
  start: [config: QuizConfig]
  back: []
}>()

const { getByNumber } = useQuestionBank()

// Exam mode
const examNumber = ref('')
const examError = ref('')

// Practice mode
const questionCount = ref(10)
const countOptions = [5, 10, 20, 50, 98] // 98 = all active (100 - 2 neutralized)

function startExam() {
  const num = examNumber.value.padStart(2, '0')
  const q = getByNumber(num)
  if (!q) {
    examError.value = 'Numéro invalide (00-99)'
    return
  }
  emit('start', { mode: 'exam', questionNumbers: [num] })
}

function startExamRandom() {
  const active = Array.from({ length: 100 }, (_, i) => i.toString().padStart(2, '0'))
    .filter(n => {
      const q = getByNumber(n)
      return q && !q.fullyNeutralized
    })
  const random = active[Math.floor(Math.random() * active.length)]
  emit('start', { mode: 'exam', questionNumbers: [random] })
}

function startPractice() {
  emit('start', { mode: 'practice', count: questionCount.value })
}
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-[80vh] px-4">
    <button
      @click="$emit('back')"
      class="self-start mb-8 text-slate-500 hover:text-slate-700 transition-colors"
    >
      ← Retour
    </button>

    <!-- Exam mode -->
    <div v-if="mode === 'exam'" class="w-full max-w-sm">
      <h2 class="text-2xl font-bold text-slate-800 mb-6 text-center">Mode Examen</h2>

      <div class="bg-white rounded-xl shadow-lg p-6 mb-4">
        <label class="block text-sm font-medium text-slate-600 mb-2">
          2 derniers chiffres du compteur kilométrique
        </label>
        <input
          v-model="examNumber"
          type="text"
          inputmode="numeric"
          maxlength="2"
          placeholder="00 – 99"
          class="w-full border border-slate-300 rounded-lg px-4 py-3 text-center text-2xl font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          @keyup.enter="startExam"
        />
        <p v-if="examError" class="text-red-500 text-sm mt-2 text-center">{{ examError }}</p>

        <button
          @click="startExam"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl mt-4 transition-all active:scale-95"
        >
          Commencer
        </button>
      </div>

      <div class="text-center text-slate-400 text-sm mb-4">ou</div>

      <button
        @click="startExamRandom"
        class="w-full bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold py-3 rounded-xl transition-all active:scale-95"
      >
        Tirage aléatoire
      </button>
    </div>

    <!-- Practice mode -->
    <div v-else class="w-full max-w-sm">
      <h2 class="text-2xl font-bold text-slate-800 mb-6 text-center">Mode Entraînement</h2>

      <div class="bg-white rounded-xl shadow-lg p-6">
        <label class="block text-sm font-medium text-slate-600 mb-4">
          Nombre de questions
        </label>

        <div class="grid grid-cols-3 gap-2 mb-6">
          <button
            v-for="opt in countOptions"
            :key="opt"
            @click="questionCount = opt"
            :class="[
              'py-3 rounded-lg font-semibold transition-all',
              questionCount === opt
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            ]"
          >
            {{ opt === 98 ? 'Toutes' : opt }}
          </button>
        </div>

        <button
          @click="startPractice"
          class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-all active:scale-95"
        >
          Commencer ({{ questionCount === 98 ? '98' : questionCount }} questions)
        </button>
      </div>
    </div>
  </div>
</template>
