<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useUiStore } from '~/stores/ui'

const uiStore = useUiStore()
const { toasts } = storeToRefs(uiStore)
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        v-if="toasts.length > 0"
        class="fixed bottom-4 right-4 z-[80] flex flex-col gap-2.5 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
        aria-live="polite"
        aria-atomic="false"
      >
        <div
          v-for="item in toasts"
          :key="item.id"
          class="pointer-events-auto"
        >
          <ToastItem
            :toast="item"
            @close="uiStore.removeToast"
          />
        </div>
      </div>
    </Teleport>
  </ClientOnly>
</template>
