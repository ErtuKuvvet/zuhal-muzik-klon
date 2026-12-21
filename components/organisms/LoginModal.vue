<script setup lang="ts">
import { reactive, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { useUiStore } from '~/stores/ui'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { useToast } from '~/composables/useToast'

const uiStore = useUiStore()
const { isLoginModalOpen } = storeToRefs(uiStore)
const { login, isLoading, error: authError } = useAuth()
const { errors, rules, validateForm, clearFieldError, resetErrors } = useFormValidation()
const toast = useToast()

const form = reactive({
  email: '',
  password: ''
})

const submitError = ref('')

watch(isLoginModalOpen, (open) => {
  if (open) {
    submitError.value = ''
    resetErrors()
  }
})

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isLoginModalOpen.value) {
    uiStore.closeLoginModal()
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
    { email: form.email, password: form.password },
    {
      email: [rules.required('E-posta adresi zorunludur.'), rules.email()],
      password: [rules.required('Şifre zorunludur.'), rules.minLength(6, 'Şifre en az 6 karakter olmalıdır.')]
    }
  )
  if (!isValid) return

  const ok = await login(form.email, form.password)
  if (ok) {
    toast.success('Hoş geldiniz', 'Hesabınıza başarıyla giriş yaptınız.')
    form.password = ''
    uiStore.closeLoginModal()
  } else {
    submitError.value = authError.value || 'Giriş yapılamadı. Bilgilerinizi kontrol edin.'
  }
}

function goToRoute(path: string) {
  uiStore.closeLoginModal()
  navigateTo(path)
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        v-if="isLoginModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Giriş Yap"
      >
        <div
          class="fixed inset-0 bg-black/55 transition-opacity"
          @click="uiStore.closeLoginModal()"
        />

        <div class="relative w-full max-w-md bg-white border border-[#E5E5E5] rounded shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 bg-[#111111] text-white">
            <h2 class="text-base font-extrabold uppercase tracking-wide">Giriş Yap</h2>
            <button
              type="button"
              class="p-1 rounded text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Pencereyi kapat"
              @click="uiStore.closeLoginModal()"
            >
              <BaseIcon name="close" :size="20" />
            </button>
          </div>

          <!-- Form -->
          <form class="p-6 space-y-4" novalidate @submit.prevent="handleSubmit">
            <div
              v-if="submitError"
              role="alert"
              class="flex items-start gap-2.5 p-3 rounded bg-[#D92027]/10 border border-[#D92027]/30 text-xs font-medium text-[#D92027]"
            >
              <BaseIcon name="alert" :size="16" class="mt-0.5 shrink-0" />
              <span>{{ submitError }}</span>
            </div>

            <FormField label="E-posta Adresi" html-for="login-modal-email" required :error="errors.email">
              <BaseInput
                id="login-modal-email"
                v-model="form.email"
                type="email"
                placeholder="ornek@eposta.com"
                autocomplete="email"
                @update:model-value="clearFieldError('email')"
              />
            </FormField>

            <FormField label="Şifre" html-for="login-modal-password" required :error="errors.password">
              <BaseInput
                id="login-modal-password"
                v-model="form.password"
                type="password"
                placeholder="Şifrenizi girin"
                autocomplete="current-password"
                @update:model-value="clearFieldError('password')"
              />
            </FormField>

            <div class="flex items-center justify-end">
              <button
                type="button"
                class="text-xs font-semibold text-[#555555] hover:text-[#111111] hover:underline cursor-pointer"
                @click="goToRoute('/forgot-password')"
              >
                Şifremi Unuttum
              </button>
            </div>

            <BaseButton type="submit" variant="primary" size="lg" full-width :loading="isLoading">
              Giriş Yap
            </BaseButton>

            <BaseDivider label="veya" />

            <p class="text-center text-xs text-[#555555]">
              Henüz hesabınız yok mu?
              <button
                type="button"
                class="font-bold text-[#D92027] hover:underline ml-1 cursor-pointer"
                @click="goToRoute('/register')"
              >
                Kayıt Ol
              </button>
            </p>
          </form>
        </div>
      </div>
    </Teleport>
  </ClientOnly>
</template>
