<script setup lang="ts">
import { ref } from 'vue'
import type { QuizConfig, QuizResult } from './types/question'
import { useHistory } from './composables/useHistory'
import HomeScreen from './components/HomeScreen.vue'
import QuizSetup from './components/QuizSetup.vue'
import QuizPlayer from './components/QuizPlayer.vue'
import ScoreScreen from './components/ScoreScreen.vue'
import HistoryScreen from './components/HistoryScreen.vue'

type View = 'home' | 'setup-exam' | 'setup-practice' | 'playing' | 'score' | 'history'

const currentView = ref<View>('home')
const quizConfig = ref<QuizConfig | null>(null)
const lastResult = ref<QuizResult | null>(null)
const quizKey = ref(0) // force re-mount of QuizPlayer

const { saveResult } = useHistory()

function navigate(view: View) {
  currentView.value = view
}

function startQuiz(config: QuizConfig) {
  quizConfig.value = config
  quizKey.value++
  currentView.value = 'playing'
}

function onComplete(result: QuizResult) {
  saveResult(result)
  lastResult.value = result
  currentView.value = 'score'
}

function retry() {
  if (quizConfig.value) {
    quizKey.value++
    currentView.value = 'playing'
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <HomeScreen
      v-if="currentView === 'home'"
      @navigate="navigate"
    />

    <QuizSetup
      v-else-if="currentView === 'setup-exam'"
      mode="exam"
      @start="startQuiz"
      @back="navigate('home')"
    />

    <QuizSetup
      v-else-if="currentView === 'setup-practice'"
      mode="practice"
      @start="startQuiz"
      @back="navigate('home')"
    />

    <QuizPlayer
      v-else-if="currentView === 'playing' && quizConfig"
      :key="quizKey"
      :config="quizConfig"
      @complete="onComplete"
      @quit="navigate('home')"
    />

    <ScoreScreen
      v-else-if="currentView === 'score' && lastResult"
      :result="lastResult"
      @home="navigate('home')"
      @retry="retry"
    />

    <HistoryScreen
      v-else-if="currentView === 'history'"
      @back="navigate('home')"
    />
  </div>
</template>
