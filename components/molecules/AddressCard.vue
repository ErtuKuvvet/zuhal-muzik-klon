<script setup lang="ts">
import type { Address } from '~/types'
import BaseBadge from '../atoms/BaseBadge.vue'
import BaseButton from '../atoms/BaseButton.vue'
import BaseIcon from '../atoms/BaseIcon.vue'

withDefaults(
  defineProps<{
    address: Address
    selected?: boolean
    selectable?: boolean
  }>(),
  {
    selected: false,
    selectable: false
  }
)

const emit = defineEmits<{
  select: [address: Address]
  edit: [address: Address]
  delete: [addressId: string]
}>()
</script>

<template>
  <article
    :class="[
      'flex flex-col justify-between p-4 bg-white border rounded transition-colors',
      selected ? 'border-[#111111] ring-1 ring-[#111111]' : 'border-[#E5E5E5] hover:border-[#111111]/60',
      selectable ? 'cursor-pointer' : ''
    ]"
    @click="selectable ? emit('select', address) : undefined"
  >
    <div>
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <BaseIcon name="map-pin" :size="16" class="text-[#111111] shrink-0" />
          <h3 class="text-sm font-bold text-[#111111] truncate">
            {{ address.title }}
          </h3>
        </div>
        <BaseBadge v-if="address.isDefault" variant="accent" shape="square" size="sm">
          Varsayılan
        </BaseBadge>
      </div>

      <p class="mt-2.5 text-sm font-semibold text-[#111111]">
        {{ address.fullName }}
      </p>
      <p class="mt-1 text-xs text-[#555555] leading-relaxed">
        {{ address.neighborhood }} {{ address.streetAddress }}
      </p>
      <p class="mt-1 text-xs font-medium text-[#111111]">
        {{ address.district }} / {{ address.city }} {{ address.postalCode }}
      </p>
      <p class="mt-1 text-xs text-[#888888]">
        {{ address.phone }}
      </p>
    </div>

    <div class="mt-4 pt-3 border-t border-[#F5F5F5] flex items-center justify-end gap-2">
      <BaseButton
        v-if="selectable && !selected"
        variant="outline"
        size="sm"
        @click.stop="emit('select', address)"
      >
        Seç
      </BaseButton>
      <BaseButton
        variant="ghost"
        size="sm"
        @click.stop="emit('edit', address)"
      >
        <BaseIcon name="edit" :size="14" />
        <span>Düzenle</span>
      </BaseButton>
      <BaseButton
        variant="ghost"
        size="sm"
        class="!text-[#D92027] hover:!bg-red-50"
        @click.stop="emit('delete', address.id)"
      >
        <BaseIcon name="trash" :size="14" />
        <span>Sil</span>
      </BaseButton>
    </div>
  </article>
</template>
