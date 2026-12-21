<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { Brand, FilterParams, SortOption, SubCategory } from '~/types'
import { SORT_OPTIONS } from '~/utils/constants'
import { formatPrice } from '~/utils/format'
import { useUiStore } from '~/stores/ui'

const props = withDefaults(
  defineProps<{
    filters: FilterParams
    subCategories?: SubCategory[]
    brands?: Brand[]
    totalCount?: number
  }>(),
  {
    subCategories: () => [],
    brands: () => [],
    totalCount: undefined
  }
)

const emit = defineEmits<{
  'update:filters': [filters: FilterParams]
  reset: []
}>()

const uiStore = useUiStore()

const minPriceInput = ref<string>(props.filters.minPrice !== undefined ? String(props.filters.minPrice) : '')
const maxPriceInput = ref<string>(props.filters.maxPrice !== undefined ? String(props.filters.maxPrice) : '')

watch(
  () => [props.filters.minPrice, props.filters.maxPrice],
  ([min, max]) => {
    minPriceInput.value = min !== undefined ? String(min) : ''
    maxPriceInput.value = max !== undefined ? String(max) : ''
  }
)

const sortSelectOptions = computed(() =>
  SORT_OPTIONS.map((opt) => ({
    value: opt.value,
    label: opt.label
  }))
)

const selectedBrandSlugs = computed(() => props.filters.brandSlugs ?? [])
const hasPriceFilter = computed(
  () => props.filters.minPrice !== undefined || props.filters.maxPrice !== undefined
)

const activeFilterCount = computed(() => {
  let count = 0
  if (props.filters.subCategorySlug) count += 1
  count += selectedBrandSlugs.value.length
  if (hasPriceFilter.value) count += 1
  if (props.filters.inStockOnly) count += 1
  return count
})

const selectedSubCategoryName = computed(() => {
  if (!props.filters.subCategorySlug) return ''
  return (
    props.subCategories.find((s) => s.slug === props.filters.subCategorySlug)?.name ??
    props.filters.subCategorySlug
  )
})

const selectedBrandsList = computed(() =>
  selectedBrandSlugs.value.map((slug) => ({
    slug,
    name: props.brands.find((b) => b.slug === slug)?.name ?? slug
  }))
)

const priceTagLabel = computed(() => {
  const min = props.filters.minPrice
  const max = props.filters.maxPrice
  if (min !== undefined && max !== undefined) return `${formatPrice(min)} - ${formatPrice(max)}`
  if (min !== undefined) return `${formatPrice(min)} ve üzeri`
  if (max !== undefined) return `${formatPrice(max)} ve altı`
  return ''
})

function updateFilter(patch: Partial<FilterParams>) {
  emit('update:filters', {
    ...props.filters,
    ...patch,
    page: 1
  })
}

function toggleBrand(slug: string, checked: boolean) {
  const current = new Set(selectedBrandSlugs.value)
  if (checked) {
    current.add(slug)
  } else {
    current.delete(slug)
  }
  const next = Array.from(current)
  updateFilter({ brandSlugs: next.length > 0 ? next : undefined })
}

function selectSubCategory(slug: string | undefined) {
  updateFilter({ subCategorySlug: slug })
}

function applyPriceRange(closeDropdown?: () => void) {
  const parsedMin = minPriceInput.value.trim() === '' ? undefined : Number(minPriceInput.value)
  const parsedMax = maxPriceInput.value.trim() === '' ? undefined : Number(maxPriceInput.value)

  const minPrice = parsedMin !== undefined && Number.isFinite(parsedMin) && parsedMin >= 0 ? parsedMin : undefined
  const maxPrice = parsedMax !== undefined && Number.isFinite(parsedMax) && parsedMax >= 0 ? parsedMax : undefined

  updateFilter({ minPrice, maxPrice })
  if (closeDropdown) {
    closeDropdown()
  }
}

function clearPriceFilter() {
  minPriceInput.value = ''
  maxPriceInput.value = ''
  updateFilter({ minPrice: undefined, maxPrice: undefined })
}

function handleStockChange(val: boolean) {
  updateFilter({ inStockOnly: val || undefined })
}

function handleSortChange(val: string) {
  updateFilter({ sort: (val || 'featured') as SortOption })
}

function handleReset() {
  minPriceInput.value = ''
  maxPriceInput.value = ''
  emit('reset')
}
</script>

<template>
  <div class="w-full space-y-3">
    <!-- Desktop Horizontal Filter Bar -->
    <div class="hidden lg:flex items-center justify-between gap-3 bg-[#F5F5F5] border border-[#E5E5E5] rounded px-3.5 py-2.5">
      <div class="flex items-center flex-wrap gap-2.5">
        <span class="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#111111] pr-1">
          <BaseIcon name="sliders" :size="15" />
          <span>Filtreler</span>
        </span>

        <!-- Subcategory Dropdown -->
        <FilterDropdown
          v-if="subCategories.length > 0"
          label="Alt Kategori"
          :active-count="filters.subCategorySlug ? 1 : 0"
        >
          <template #default="{ close }">
            <div class="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              <button
                type="button"
                :class="[
                  'w-full text-left px-2.5 py-1.5 text-xs rounded transition-colors cursor-pointer',
                  !filters.subCategorySlug
                    ? 'bg-[#111111] text-white font-semibold'
                    : 'text-[#111111] hover:bg-[#F5F5F5]'
                ]"
                @click="selectSubCategory(undefined); close()"
              >
                Tümü
              </button>
              <button
                v-for="sub in subCategories"
                :key="sub.id"
                type="button"
                :class="[
                  'w-full flex items-center justify-between text-left px-2.5 py-1.5 text-xs rounded transition-colors cursor-pointer',
                  filters.subCategorySlug === sub.slug
                    ? 'bg-[#111111] text-white font-semibold'
                    : 'text-[#111111] hover:bg-[#F5F5F5]'
                ]"
                @click="selectSubCategory(sub.slug); close()"
              >
                <span class="truncate">{{ sub.name }}</span>
                <span class="text-[10px] opacity-70 ml-2">{{ sub.productCount }}</span>
              </button>
            </div>
          </template>
        </FilterDropdown>

        <!-- Brand Dropdown -->
        <FilterDropdown
          v-if="brands.length > 0"
          label="Marka"
          :active-count="selectedBrandSlugs.length"
        >
          <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
            <BaseCheckbox
              v-for="brand in brands"
              :key="brand.id"
              :model-value="selectedBrandSlugs.includes(brand.slug)"
              :label="brand.name"
              class="w-full py-0.5 text-xs"
              @update:model-value="(val) => toggleBrand(brand.slug, val)"
            />
          </div>
        </FilterDropdown>

        <!-- Price Range Dropdown -->
        <FilterDropdown
          label="Fiyat Aralığı"
          :active-count="hasPriceFilter ? 1 : 0"
        >
          <template #default="{ close }">
            <form class="space-y-3" @submit.prevent="applyPriceRange(close)">
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="block text-[10px] font-bold uppercase text-[#555555] mb-1">Min (TL)</label>
                  <BaseInput
                    v-model="minPriceInput"
                    type="number"
                    min="0"
                    placeholder="0"
                    class="[&_input]:py-1.5 [&_input]:text-xs"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-bold uppercase text-[#555555] mb-1">Max (TL)</label>
                  <BaseInput
                    v-model="maxPriceInput"
                    type="number"
                    min="0"
                    placeholder="250000"
                    class="[&_input]:py-1.5 [&_input]:text-xs"
                  />
                </div>
              </div>
              <div class="flex items-center gap-2">
                <BaseButton type="submit" variant="primary" size="sm" full-width>
                  Uygula
                </BaseButton>
                <BaseButton
                  v-if="hasPriceFilter"
                  type="button"
                  variant="ghost"
                  size="sm"
                  @click="clearPriceFilter(); close()"
                >
                  Sil
                </BaseButton>
              </div>
            </form>
          </template>
        </FilterDropdown>

        <!-- In Stock Switch -->
        <div class="pl-2 border-l border-[#E5E5E5]">
          <BaseSwitch
            :model-value="Boolean(filters.inStockOnly)"
            label="Stokta Olanlar"
            @update:model-value="handleStockChange"
          />
        </div>
      </div>

      <!-- Right: Count + Sort -->
      <div class="flex items-center gap-3 shrink-0">
        <span v-if="totalCount !== undefined" class="text-xs font-medium text-[#555555] whitespace-nowrap">
          {{ totalCount }} ürün
        </span>
        <div class="w-52">
          <BaseSelect
            :model-value="filters.sort || 'featured'"
            :options="sortSelectOptions"
            class="[&_select]:py-2 [&_select]:text-xs [&_select]:font-semibold"
            @update:model-value="handleSortChange"
          />
        </div>
      </div>
    </div>

    <!-- Mobile & Tablet Compact Toolbar -->
    <div class="flex lg:hidden items-center justify-between gap-2 bg-[#F5F5F5] border border-[#E5E5E5] rounded px-3 py-2">
      <BaseButton
        variant="outline"
        size="sm"
        class="!bg-white !border-[#E5E5E5] hover:!bg-[#111111]"
        @click="uiStore.openMobileFilter()"
      >
        <BaseIcon name="filter" :size="14" />
        <span>Filtrele</span>
        <span
          v-if="activeFilterCount > 0"
          class="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFD400] text-[#111111] text-[10px] font-extrabold inline-flex items-center justify-center"
        >
          {{ activeFilterCount }}
        </span>
      </BaseButton>

      <div class="flex-1 max-w-[200px]">
        <BaseSelect
          :model-value="filters.sort || 'featured'"
          :options="sortSelectOptions"
          class="[&_select]:py-1.5 [&_select]:text-xs [&_select]:font-semibold"
          @update:model-value="handleSortChange"
        />
      </div>
    </div>

    <!-- Active Filter Tags Row -->
    <div
      v-if="activeFilterCount > 0"
      class="flex items-center flex-wrap gap-2"
    >
      <BaseTag
        v-if="selectedSubCategoryName"
        variant="dark"
        removable
        @remove="selectSubCategory(undefined)"
      >
        {{ selectedSubCategoryName }}
      </BaseTag>

      <BaseTag
        v-for="brand in selectedBrandsList"
        :key="brand.slug"
        variant="default"
        removable
        @remove="toggleBrand(brand.slug, false)"
      >
        {{ brand.name }}
      </BaseTag>

      <BaseTag
        v-if="priceTagLabel"
        variant="accent"
        removable
        @remove="clearPriceFilter"
      >
        {{ priceTagLabel }}
      </BaseTag>

      <BaseTag
        v-if="filters.inStockOnly"
        variant="default"
        removable
        @remove="handleStockChange(false)"
      >
        Stokta Olanlar
      </BaseTag>

      <button
        type="button"
        class="text-xs font-bold text-[#D92027] hover:underline px-1 cursor-pointer"
        @click="handleReset"
      >
        Temizle
      </button>
    </div>

    <!-- Mobile / Tablet Filter Drawer -->
    <ClientOnly>
      <Teleport to="body">
        <div
          v-if="uiStore.isMobileFilterOpen"
          class="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filtreler"
        >
          <!-- Backdrop -->
          <div
            class="fixed inset-0 bg-black/50 transition-opacity"
            @click="uiStore.closeMobileFilter()"
          />

          <!-- Drawer Panel -->
          <div class="relative ml-auto w-full max-w-sm bg-white h-full flex flex-col shadow-2xl">
            <div class="flex items-center justify-between px-4 py-3.5 border-b border-[#E5E5E5]">
              <div class="flex items-center gap-2">
                <BaseIcon name="sliders" :size="18" />
                <h2 class="text-sm font-extrabold uppercase tracking-wide text-[#111111]">
                  Filtrele
                </h2>
              </div>
              <button
                type="button"
                class="p-1.5 rounded text-[#111111] hover:bg-[#F5F5F5] cursor-pointer"
                aria-label="Filtre panelini kapat"
                @click="uiStore.closeMobileFilter()"
              >
                <BaseIcon name="close" :size="20" />
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-4 space-y-6">
              <!-- Stock Toggle -->
              <div class="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
                <span class="text-xs font-bold uppercase tracking-wide text-[#111111]">Sadece Stokta Olanlar</span>
                <BaseSwitch
                  :model-value="Boolean(filters.inStockOnly)"
                  @update:model-value="handleStockChange"
                />
              </div>

              <!-- Subcategories -->
              <div v-if="subCategories.length > 0" class="space-y-2.5 pb-4 border-b border-[#E5E5E5]">
                <h3 class="text-xs font-bold uppercase tracking-wide text-[#111111]">Alt Kategori</h3>
                <div class="space-y-1">
                  <button
                    type="button"
                    :class="[
                      'w-full text-left px-3 py-2 text-xs rounded transition-colors cursor-pointer',
                      !filters.subCategorySlug
                        ? 'bg-[#111111] text-white font-semibold'
                        : 'text-[#111111] hover:bg-[#F5F5F5]'
                    ]"
                    @click="selectSubCategory(undefined)"
                  >
                    Tümü
                  </button>
                  <button
                    v-for="sub in subCategories"
                    :key="sub.id"
                    type="button"
                    :class="[
                      'w-full flex items-center justify-between text-left px-3 py-2 text-xs rounded transition-colors cursor-pointer',
                      filters.subCategorySlug === sub.slug
                        ? 'bg-[#111111] text-white font-semibold'
                        : 'text-[#111111] hover:bg-[#F5F5F5]'
                    ]"
                    @click="selectSubCategory(sub.slug)"
                  >
                    <span>{{ sub.name }}</span>
                    <span class="text-[11px] opacity-70">{{ sub.productCount }}</span>
                  </button>
                </div>
              </div>

              <!-- Brands -->
              <div v-if="brands.length > 0" class="space-y-2.5 pb-4 border-b border-[#E5E5E5]">
                <h3 class="text-xs font-bold uppercase tracking-wide text-[#111111]">Markalar</h3>
                <div class="space-y-2 max-h-52 overflow-y-auto">
                  <BaseCheckbox
                    v-for="brand in brands"
                    :key="brand.id"
                    :model-value="selectedBrandSlugs.includes(brand.slug)"
                    :label="brand.name"
                    class="w-full"
                    @update:model-value="(val) => toggleBrand(brand.slug, val)"
                  />
                </div>
              </div>

              <!-- Price Range -->
              <div class="space-y-2.5">
                <h3 class="text-xs font-bold uppercase tracking-wide text-[#111111]">Fiyat Aralığı (TL)</h3>
                <div class="grid grid-cols-2 gap-2.5">
                  <BaseInput
                    v-model="minPriceInput"
                    type="number"
                    min="0"
                    placeholder="En az"
                  />
                  <BaseInput
                    v-model="maxPriceInput"
                    type="number"
                    min="0"
                    placeholder="En fazla"
                  />
                </div>
                <BaseButton variant="outline" size="sm" full-width @click="applyPriceRange()">
                  Fiyatı Uygula
                </BaseButton>
              </div>
            </div>

            <div class="p-4 border-t border-[#E5E5E5] bg-[#F5F5F5] flex items-center gap-2.5">
              <BaseButton variant="outline" size="md" class="flex-1" @click="handleReset">
                Temizle
              </BaseButton>
              <BaseButton variant="primary" size="md" class="flex-1" @click="uiStore.closeMobileFilter()">
                Sonuçları Gör
              </BaseButton>
            </div>
          </div>
        </div>
      </Teleport>
    </ClientOnly>
  </div>
</template>
