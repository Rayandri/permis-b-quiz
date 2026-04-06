<script setup lang="ts">
defineEmits<{
  navigate: [view: 'setup-exam' | 'setup-practice' | 'history']
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-[80vh] px-4">
    <div class="text-center mb-12">
      <h1 class="text-4xl font-bold text-slate-800 mb-2">Quiz Permis B</h1>
      <p class="text-slate-500">100 questions officielles — DSR/BRPCE 2018</p>
    </div>

    <div class="flex flex-col gap-4 w-full max-w-sm">
      <button
        @click="$emit('navigate', 'setup-exam')"
        class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all active:scale-95"
      >
        <div class="text-lg">Mode Examen</div>
        <div class="text-blue-200 text-sm mt-1">1 numéro = 3 questions comme le jour J</div>
      </button>

      <button
        @click="$emit('navigate', 'setup-practice')"
        class="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all active:scale-95"
      >
        <div class="text-lg">Mode Entraînement</div>
        <div class="text-emerald-200 text-sm mt-1">Choisis le nombre de questions</div>
      </button>

      <button
        @click="$emit('navigate', 'history')"
        class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-3 px-6 rounded-xl transition-all active:scale-95 mt-4"
      >
        Historique
      </button>
    </div>
  </div>
</template>
