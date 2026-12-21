<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'

definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Üye Ol | Akor Müzik', description: 'Akor Müzik üyeliğinizi oluşturun.' })

const route = useRoute()
const { register, isLoading, error, translateAuthError } = useAuth()
const { errors, rules, validateForm, clearFieldError } = useFormValidation()
const form = reactive({
  fullName: '',
  email: '',
  password: '',
  passwordConfirm: '',
  acceptedTerms: false
})
const submitError = ref('')
const successMessage = ref('')

function getRedirectPath(): string {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : '/account'
}

async function handleSubmit() {
  submitError.value = ''
  successMessage.value = ''
  const values = {
    fullName: form.fullName,
    email: form.email,
    password: form.password,
    passwordConfirm: form.passwordConfirm,
    acceptedTerms: form.acceptedTerms ? 'onaylandı' : ''
  }
  if (!validateForm(values, {
    fullName: [rules.required('Ad soyad zorunludur.'), rules.minLength(3)],
    email: [rules.required('E-posta adresi zorunludur.'), rules.email()],
    password: [rules.required('Şifre zorunludur.'), rules.minLength(6, 'Şifre en az 6 karakter olmalıdır.')],
    passwordConfirm: [rules.required('Şifre tekrarını girin.'), rules.passwordMatch('password')],
    acceptedTerms: [rules.required('Üyelik sözleşmesini onaylamalısınız.')]
  })) return

  const ok = await register(form.fullName, form.email, form.password)
  if (ok) {
    successMessage.value = 'Üyeliğiniz oluşturuldu. Hesabınıza yönlendiriliyorsunuz.'
    await navigateTo(getRedirectPath())
  } else {
    submitError.value = translateAuthError(error.value || '')
  }
}
</script>

<template>
  <section class="rounded border border-[#E5E5E5] bg-white p-6 sm:p-8">
    <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Yeni Üyelik</p>
    <h1 class="mt-1 text-2xl font-black">Hesap Oluştur</h1>
    <form class="mt-6 space-y-4" novalidate @submit.prevent="handleSubmit">
      <p v-if="submitError" role="alert" class="rounded border border-red-200 bg-red-50 p-3 text-sm text-[#D92027]">{{ submitError }}</p>
      <p v-if="successMessage" role="status" class="rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ successMessage }}</p>
      <FormField label="Ad soyad" html-for="register-name" required :error="errors.fullName">
        <BaseInput id="register-name" v-model="form.fullName" autocomplete="name" @update:model-value="clearFieldError('fullName')" />
      </FormField>
      <FormField label="E-posta adresi" html-for="register-email" required :error="errors.email">
        <BaseInput id="register-email" v-model="form.email" type="email" autocomplete="email" @update:model-value="clearFieldError('email')" />
      </FormField>
      <FormField label="Şifre" html-for="register-password" required :error="errors.password">
        <BaseInput id="register-password" v-model="form.password" type="password" autocomplete="new-password" @update:model-value="clearFieldError('password')" />
      </FormField>
      <FormField label="Şifre tekrarı" html-for="register-confirm" required :error="errors.passwordConfirm">
        <BaseInput id="register-confirm" v-model="form.passwordConfirm" type="password" autocomplete="new-password" @update:model-value="clearFieldError('passwordConfirm')" />
      </FormField>
      <div>
        <BaseCheckbox id="register-terms" v-model="form.acceptedTerms" label="Üyelik sözleşmesini okudum ve kabul ediyorum." @update:model-value="clearFieldError('acceptedTerms')" />
        <p v-if="errors.acceptedTerms" class="mt-1 text-xs text-[#D92027]">{{ errors.acceptedTerms }}</p>
      </div>
      <BaseButton type="submit" variant="primary" size="lg" full-width :loading="isLoading">Üye Ol</BaseButton>
    </form>
    <p class="mt-5 text-center text-sm text-[#555555]">
      Zaten hesabınız var mı? <NuxtLink :to="{ path: '/login', query: route.query.redirect ? { redirect: route.query.redirect } : {} }" class="font-bold text-[#D92027] hover:underline">Giriş Yap</NuxtLink>
    </p>
  </section>
</template>
