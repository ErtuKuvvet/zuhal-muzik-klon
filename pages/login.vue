<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'

definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Giriş Yap | Akor Müzik', description: 'Akor Müzik hesabınıza güvenle giriş yapın.' })

const route = useRoute()
const { login, isLoading, error, translateAuthError } = useAuth()
const { errors, rules, validateForm, clearFieldError } = useFormValidation()
const form = reactive({ email: '', password: '' })
const submitError = ref('')
const successMessage = ref('')

function getRedirectPath(): string {
  const redirect = route.query.redirect
  if (typeof redirect !== 'string' || !redirect.startsWith('/') || redirect.startsWith('//')) {
    return '/account'
  }
  return redirect
}

async function handleSubmit() {
  submitError.value = ''
  successMessage.value = ''
  if (!validateForm(form, {
    email: [rules.required('E-posta adresi zorunludur.'), rules.email()],
    password: [rules.required('Şifre zorunludur.'), rules.minLength(6, 'Şifre en az 6 karakter olmalıdır.')]
  })) return

  const ok = await login(form.email, form.password)
  if (ok) {
    successMessage.value = 'Giriş başarılı. Hesabınıza yönlendiriliyorsunuz.'
    await navigateTo(getRedirectPath())
  } else {
    submitError.value = translateAuthError(error.value || '')
  }
}
</script>

<template>
  <section class="rounded border border-[#E5E5E5] bg-white p-6 sm:p-8">
    <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Hesabım</p>
    <h1 class="mt-1 text-2xl font-black">Giriş Yap</h1>
    <p class="mt-2 text-sm text-[#555555]">Siparişlerinizi ve favorilerinizi görüntülemek için giriş yapın.</p>

    <form class="mt-6 space-y-4" novalidate @submit.prevent="handleSubmit">
      <p v-if="submitError" role="alert" class="rounded border border-red-200 bg-red-50 p-3 text-sm text-[#D92027]">{{ submitError }}</p>
      <p v-if="successMessage" role="status" class="rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ successMessage }}</p>
      <FormField label="E-posta adresi" html-for="login-email" required :error="errors.email">
        <BaseInput id="login-email" v-model="form.email" type="email" autocomplete="email" placeholder="ornek@eposta.com" @update:model-value="clearFieldError('email')" />
      </FormField>
      <FormField label="Şifre" html-for="login-password" required :error="errors.password">
        <BaseInput id="login-password" v-model="form.password" type="password" autocomplete="current-password" @update:model-value="clearFieldError('password')" />
      </FormField>
      <div class="text-right">
        <NuxtLink to="/forgot-password" class="text-xs font-semibold hover:underline">Şifremi unuttum</NuxtLink>
      </div>
      <BaseButton type="submit" variant="primary" size="lg" full-width :loading="isLoading">Giriş Yap</BaseButton>
    </form>
    <p class="mt-5 text-center text-sm text-[#555555]">
      Henüz hesabınız yok mu?
      <NuxtLink :to="{ path: '/register', query: route.query.redirect ? { redirect: route.query.redirect } : {} }" class="ml-1 font-bold text-[#D92027] hover:underline">Kayıt Ol</NuxtLink>
    </p>
  </section>
</template>
