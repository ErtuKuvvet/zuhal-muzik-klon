<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import BaseInput from '../atoms/BaseInput.vue'
import BaseButton from '../atoms/BaseButton.vue'
import BaseIcon from '../atoms/BaseIcon.vue'
import BasePrice from '../atoms/BasePrice.vue'

export interface SearchSuggestionItem {
  id: string
  label: string
  sublabel?: string
  type: 'product' | 'brand' | 'category'
  to: string
  imageUrl?: string
  price?: number
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    suggestions?: SearchSuggestionItem[]
    loading?: boolean
    showSuggestions?: boolean
  }>(),
  {
    placeholder: 'Ürün, marka veya kategori ara...',
    suggestions: () => [],
    loading: false,
    showSuggestions: true
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: [query: string]
  'select-suggestion': [item: SearchSuggestionItem]
}>()

const wrapperRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)

function handleUpdate(value: string) {
  emit('update:modelValue', value)
  isOpen.value = true
}

function handleSubmit() {
  isOpen.value = false
  emit('search', props.modelValue.trim())
}

function handleSelect(item: SearchSuggestionItem) {
  isOpen.value = false
  emit('select-suggestion', item)
}

function handleOutsideClick(event: MouseEvent) {
  if (wrapperRef.value && !wrapperRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
})
</script>

<template>
  <div ref="wrapperRef" class="relative w-full">
    <form class="flex items-stretch w-full" @submit.prevent="handleSubmit">
      <div class="flex-1 min-w-0">
        <BaseInput
          :model-value="modelValue"
          type="search"
          :placeholder="placeholder"
          autocomplete="off"
          class="[&_input]:rounded-r-none [&_input]:border-r-0 [&_input]:h-10"
          @update:model-value="handleUpdate"
          @focus="isOpen = true"
        />
      </div>
      <BaseButton
        type="submit"
        variant="primary"
        size="md"
        class="rounded-l-none h-10 px-5 shrink-0"
        aria-label="Ara"
      >
        <BaseIcon name="search" :size="16" />
        <span>ARA</span>
      </BaseButton>
    </form>

    <div
      v-if="showSuggestions && isOpen && modelValue.trim().length > 0 && (loading || suggestions.length > 0)"
      class="absolute left-0 right-0 top-full z-40 mt-1 bg-white border border-[#E5E5E5] rounded shadow-lg overflow-hidden max-h-80 overflow-y-auto"
    >
      <div v-if="loading" class="px-4 py-3 text-xs text-[#888888]">
        Öneriler aranıyor...
      </div>
      <ul v-else class="divide-y divide-[#F5F5F5]">
        <li v-for="item in suggestions" :key="`${item.type}-${item.id}`">
          <button
            type="button"
            class="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            @click="handleSelect(item)"
          >
            <img
              v-if="item.imageUrl"
              :src="item.imageUrl"
              :alt="item.label"
              class="w-9 h-9 object-contain bg-white border border-[#E5E5E5] rounded shrink-0"
            />
            <span
              v-else
              class="w-9 h-9 rounded bg-[#F5F5F5] text-[#555555] flex items-center justify-center shrink-0"
            >
              <BaseIcon name="search" :size="14" />
            </span>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-[#111111] truncate">
                {{ item.label }}
              </p>
              <p v-if="item.sublabel" class="text-[11px] text-[#888888] truncate">
                {{ item.sublabel }}
              </p>
            </div>
            <BasePrice v-if="item.price !== undefined" :amount="item.price" variant="default" />
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
