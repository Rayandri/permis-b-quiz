<script setup lang="ts">
import { useHistory } from '../composables/useHistory'

defineEmits<{ back: [] }>()

const { history, clearHistory, getStats } = useHistory()
const stats = getStats()

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatScore(correct: number, total: number) {
  return total > 0 ? Math.round((correct / total) * 100) : 0
}

function confirmClear() {
  if (confirm('Effacer tout l\'historique ?')) {
    clearHistory()
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto px-4 py-6">
    <button
      @click="$emit('back')"
      class="text-slate-500 hover:text-slate-700 transition-colors mb-6 block"
    >
      ← Retour
    </button>

    <h2 class="text-2xl font-bold text-slate-800 mb-6">Historique</h2>

    <!-- Stats summary -->
    <div v-if="history.length" class="grid grid-cols-3 gap-3 mb-6">
      <div class="bg-white rounded-xl p-3 shadow-sm text-center">
        <div class="text-2xl font-bold text-slate-800">{{ stats.totalSessions }}</div>
        <div class="text-xs text-slate-500">Sessions</div>
      </div>
      <div class="bg-white rounded-xl p-3 shadow-sm text-center">
        <div class="text-2xl font-bold text-blue-600">{{ stats.averageScore }}%</div>
        <div class="text-xs text-slate-500">Moyenne</div>
      </div>
      <div class="bg-white rounded-xl p-3 shadow-sm text-center">
        <div class="text-2xl font-bold text-emerald-600">{{ stats.bestScore }}%</div>
        <div class="text-xs text-slate-500">Meilleur</div>
      </div>
    </div>

    <!-- Session list -->
    <div v-if="history.length" class="space-y-2 mb-6">
      <div
        v-for="session in history"
        :key="session.id"
        class="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
      >
        <div>
          <div class="text-sm font-medium text-slate-700">
            {{ session.mode === 'exam' ? 'Examen' : 'Entraînement' }}
            <span class="text-slate-400 ml-1">{{ session.totalQuestions }}q</span>
          </div>
          <div class="text-xs text-slate-400">{{ formatDate(session.date) }}</div>
        </div>
        <div
          :class="[
            'text-lg font-bold',
            formatScore(session.totalCorrect, session.totalQuestions) >= 80 ? 'text-emerald-600' :
            formatScore(session.totalCorrect, session.totalQuestions) >= 50 ? 'text-amber-600' : 'text-red-600'
          ]"
        >
          {{ formatScore(session.totalCorrect, session.totalQuestions) }}%
        </div>
      </div>
    </div>

    <div v-else class="text-center text-slate-400 py-12">
      Aucun historique pour le moment.
    </div>

    <button
      v-if="history.length"
      @click="confirmClear"
      class="w-full text-red-500 hover:text-red-600 text-sm py-2 transition-colors"
    >
      Effacer l'historique
    </button>
  </div>
</template>
