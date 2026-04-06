<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps<{
  category: string
  question: string
  answer: string
  neutralized: boolean
  questionNumber: string
}>()

const emit = defineEmits<{
  evaluate: [correct: boolean]
}>()

const revealed = ref(false)

const categoryColors: Record<string, string> = {
  VI: 'bg-blue-100 text-blue-700',
  VE: 'bg-blue-100 text-blue-700',
  QSER: 'bg-amber-100 text-amber-700',
  '1ers secours': 'bg-rose-100 text-rose-700',
}

function reveal() {
  revealed.value = true
}

function respond(correct: boolean) {
  revealed.value = false
  emit('evaluate', correct)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.code === 'Space' && !revealed.value) {
    e.preventDefault()
    reveal()
  } else if (e.code === 'ArrowRight' && revealed.value) {
    respond(true)
  } else if (e.code === 'ArrowLeft' && revealed.value) {
    respond(false)
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

// Reset revealed state when card changes
watch(() => props.question, () => {
  revealed.value = false
})
</script>

<template>
  <div class="bg-white rounded-2xl shadow-lg overflow-hidden w-full max-w-lg mx-auto">
    <!-- Header -->
    <div class="flex items-center gap-3 px-6 pt-5 pb-3">
      <span :class="['text-xs font-bold px-3 py-1 rounded-full', categoryColors[category] ?? 'bg-slate-100 text-slate-600']">
        {{ category }}
      </span>
      <span class="text-xs text-slate-400 font-mono">N°{{ questionNumber }}</span>
    </div>

    <!-- Question -->
    <div class="px-6 pb-4">
      <p class="text-lg text-slate-800 leading-relaxed">{{ question }}</p>
    </div>

    <!-- Answer (revealed) -->
    <transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 max-h-0"
      enter-to-class="opacity-100 max-h-96"
    >
      <div v-if="revealed" class="border-t border-slate-100 bg-slate-50 px-6 py-4">
        <p
          class="text-slate-700 leading-relaxed whitespace-pre-line"
        >{{ answer }}</p>
      </div>
    </transition>

    <!-- Actions -->
    <div class="px-6 py-4 border-t border-slate-100">
      <button
        v-if="!revealed"
        @click="reveal"
        class="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-3 rounded-xl transition-all active:scale-95"
      >
        Voir la réponse
        <span class="text-slate-400 text-sm ml-2">Espace</span>
      </button>

      <div v-else class="flex gap-3">
        <button
          @click="respond(false)"
          class="flex-1 bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-3 rounded-xl transition-all active:scale-95 border border-red-200"
        >
          ✗ Pas bon
          <span class="text-red-300 text-xs ml-1">←</span>
        </button>
        <button
          @click="respond(true)"
          class="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 font-semibold py-3 rounded-xl transition-all active:scale-95 border border-emerald-200"
        >
          ✓ Bon
          <span class="text-emerald-300 text-xs ml-1">→</span>
        </button>
      </div>
    </div>
  </div>
</template>
