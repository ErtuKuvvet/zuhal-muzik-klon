<script setup lang="ts">
import { reactive, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import type { Address } from '~/types'
import { useUiStore } from '~/stores/ui'
import { useFormValidation } from '~/composables/useFormValidation'
import { useUserData } from '~/composables/useUserData'
import { useToast } from '~/composables/useToast'

const emit = defineEmits<{
  saved: [address: Address]
}>()

const uiStore = useUiStore()
const { isAddressModalOpen, editingAddress } = storeToRefs(uiStore)
const { errors, rules, validateForm, clearFieldError, resetErrors } = useFormValidation()
const { saveAddress } = useUserData()
const toast = useToast()

const isSaving = ref(false)
const submitError = ref('')

const form = reactive({
  title: '',
  fullName: '',
  phone: '',
  city: '',
  district: '',
  neighborhood: '',
  streetAddress: '',
  postalCode: '',
  isDefault: false
})

function populateForm(address: Address | null) {
  form.title = address?.title ?? ''
  form.fullName = address?.fullName ?? ''
  form.phone = address?.phone ?? ''
  form.city = address?.city ?? ''
  form.district = address?.district ?? ''
  form.neighborhood = address?.neighborhood ?? ''
  form.streetAddress = address?.streetAddress ?? ''
  form.postalCode = address?.postalCode ?? ''
  form.isDefault = address?.isDefault ?? false
}

watch(
  () => [isAddressModalOpen.value, editingAddress.value],
  ([open]) => {
    if (open) {
      submitError.value = ''
      resetErrors()
      populateForm(editingAddress.value)
    }
  }
)

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isAddressModalOpen.value) {
    uiStore.closeAddressModal()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
})

async function handleSubmit() {
  submitError.value = ''
  const isValid = validateForm(
    {
      title: form.title,
      fullName: form.fullName,
      phone: form.phone,
      city: form.city,
      district: form.district,
      neighborhood: form.neighborhood,
      streetAddress: form.streetAddress,
      postalCode: form.postalCode
    },
    {
      title: [rules.required('Adres başlığı zorunludur.')],
      fullName: [rules.required('Ad soyad zorunludur.'), rules.minLength(3)],
      phone: [rules.required('Telefon numarası zorunludur.'), rules.phoneTr()],
      city: [rules.required('İl zorunludur.')],
      district: [rules.required('İlçe zorunludur.')],
      neighborhood: [rules.required('Mahalle zorunludur.')],
      streetAddress: [rules.required('Açık adres zorunludur.'), rules.minLength(10)],
      postalCode: [rules.required('Posta kodu zorunludur.'), rules.postalCode()]
    }
  )
  if (!isValid) return

  isSaving.value = true
  try {
    const saved = await saveAddress({
      id: editingAddress.value?.id,
      title: form.title,
      fullName: form.fullName,
      phone: form.phone,
      city: form.city,
      district: form.district,
      neighborhood: form.neighborhood,
      streetAddress: form.streetAddress,
      postalCode: form.postalCode,
      isDefault: form.isDefault
    })
    toast.success(
      editingAddress.value ? 'Adres güncellendi' : 'Yeni adres eklendi',
      saved.title
    )
    emit('saved', saved)
    uiStore.closeAddressModal()
  } catch (err) {
    submitError.value = err instanceof Error ? err.message : 'Adres kaydedilirken bir hata oluştu.'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        v-if="isAddressModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="editingAddress ? 'Adresi Düzenle' : 'Yeni Adres Ekle'"
      >
        <div
          class="fixed inset-0 bg-black/55 transition-opacity"
          @click="uiStore.closeAddressModal()"
        />

        <div class="relative w-full max-w-lg max-h-[90vh] flex flex-col bg-white border border-[#E5E5E5] rounded shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 bg-[#111111] text-white shrink-0">
            <h2 class="text-base font-extrabold uppercase tracking-wide">
              {{ editingAddress ? 'Adresi Düzenle' : 'Yeni Adres Ekle' }}
            </h2>
            <button
              type="button"
              class="p-1 rounded text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Pencereyi kapat"
              @click="uiStore.closeAddressModal()"
            >
              <BaseIcon name="close" :size="20" />
            </button>
          </div>

          <!-- Form Body -->
          <form class="flex-1 overflow-y-auto p-6 space-y-4" novalidate @submit.prevent="handleSubmit">
            <div
              v-if="submitError"
              role="alert"
              class="flex items-start gap-2.5 p-3 rounded bg-[#D92027]/10 border border-[#D92027]/30 text-xs font-medium text-[#D92027]"
            >
              <BaseIcon name="alert" :size="16" class="mt-0.5 shrink-0" />
              <span>{{ submitError }}</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Adres Başlığı" html-for="addr-title" required :error="errors.title">
                <BaseInput
                  id="addr-title"
                  v-model="form.title"
                  placeholder="Örn: Ev, Stüdyo, İş"
                  @update:model-value="clearFieldError('title')"
                />
              </FormField>

              <FormField label="Ad Soyad" html-for="addr-fullname" required :error="errors.fullName">
                <BaseInput
                  id="addr-fullname"
                  v-model="form.fullName"
                  placeholder="Teslim alacak kişi"
                  @update:model-value="clearFieldError('fullName')"
                />
              </FormField>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Telefon" html-for="addr-phone" required :error="errors.phone">
                <BaseInput
                  id="addr-phone"
                  v-model="form.phone"
                  type="tel"
                  placeholder="05XX XXX XX XX"
                  @update:model-value="clearFieldError('phone')"
                />
              </FormField>

              <FormField label="Posta Kodu" html-for="addr-postal" required :error="errors.postalCode">
                <BaseInput
                  id="addr-postal"
                  v-model="form.postalCode"
                  :maxlength="5"
                  placeholder="34420"
                  @update:model-value="clearFieldError('postalCode')"
                />
              </FormField>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField label="İl" html-for="addr-city" required :error="errors.city">
                <BaseInput
                  id="addr-city"
                  v-model="form.city"
                  placeholder="İstanbul"
                  @update:model-value="clearFieldError('city')"
                />
              </FormField>

              <FormField label="İlçe" html-for="addr-district" required :error="errors.district">
                <BaseInput
                  id="addr-district"
                  v-model="form.district"
                  placeholder="Beyoğlu"
                  @update:model-value="clearFieldError('district')"
                />
              </FormField>

              <FormField label="Mahalle" html-for="addr-neighborhood" required :error="errors.neighborhood">
                <BaseInput
                  id="addr-neighborhood"
                  v-model="form.neighborhood"
                  placeholder="Şahkulu Mah."
                  @update:model-value="clearFieldError('neighborhood')"
                />
              </FormField>
            </div>

            <FormField label="Açık Adres" html-for="addr-street" required :error="errors.streetAddress">
              <BaseTextarea
                id="addr-street"
                v-model="form.streetAddress"
                :rows="3"
                placeholder="Cadde, sokak, bina ve daire bilgileri"
                @update:model-value="clearFieldError('streetAddress')"
              />
            </FormField>

            <BaseCheckbox
              id="addr-default"
              v-model="form.isDefault"
              label="Varsayılan teslimat adresi olarak kaydet"
            />

            <div class="pt-2 flex items-center justify-end gap-2.5">
              <BaseButton type="button" variant="outline" size="md" @click="uiStore.closeAddressModal()">
                Vazgeç
              </BaseButton>
              <BaseButton type="submit" variant="primary" size="md" :loading="isSaving">
                {{ editingAddress ? 'Güncelle' : 'Adresi Kaydet' }}
              </BaseButton>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </ClientOnly>
</template>
