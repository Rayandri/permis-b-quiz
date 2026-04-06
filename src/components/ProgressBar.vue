<script setup lang="ts">
defineProps<{
  current: number
  total: number
  questionIndex: number
  questionTotal: number
  subPartLabel: string
}>()
</script>

<template>
  <div class="w-full">
    <div class="flex justify-between items-center text-sm text-slate-500 mb-1">
      <span>Question {{ questionIndex }}/{{ questionTotal }} — {{ subPartLabel }}</span>
      <span>{{ current }}/{{ total }}</span>
    </div>
    <div
      class="w-full bg-slate-200 rounded-full h-2"
      role="progressbar"
      :aria-valuenow="current"
      :aria-valuemin="1"
      :aria-valuemax="total"
      :aria-label="`Progression : ${current} sur ${total}`"
    >
      <div
        class="bg-blue-600 h-2 rounded-full transition-all duration-300"
        :style="{ width: `${(current / total) * 100}%` }"
      />
    </div>
  </div>
</template>
