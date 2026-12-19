<script setup lang="ts">
import BaseIcon from '../atoms/BaseIcon.vue'
import type { IconName } from '../atoms/BaseIcon.vue'
import BaseButton from '../atoms/BaseButton.vue'

withDefaults(
  defineProps<{
    icon?: IconName
    title: string
    description?: string
    actionLabel?: string
  }>(),
  {
    icon: 'package',
    description: '',
    actionLabel: ''
  }
)

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center text-center py-12 px-6 bg-[#F5F5F5] border border-[#E5E5E5] rounded">
    <div class="w-14 h-14 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#111111] mb-4">
      <BaseIcon :name="icon" :size="26" />
    </div>
    <h3 class="text-base font-bold text-[#111111]">
      {{ title }}
    </h3>
    <p v-if="description" class="mt-1.5 text-sm text-[#555555] max-w-md">
      {{ description }}
    </p>
    <BaseButton
      v-if="actionLabel"
      variant="primary"
      size="md"
      class="mt-5"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </BaseButton>
  </div>
</template>
