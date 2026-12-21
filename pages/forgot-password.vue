<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'

definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Şifremi Unuttum | Akor Müzik', description: 'E-posta adresinize şifre sıfırlama bağlantısı gönderin.' })

const { resetPassword, isLoading, error, translateAuthError } = useAuth()
const { errors, rules, validateForm, clearFieldError } = useFormValidation()
const form = reactive({ email: '' })
const submitError = ref('')
const isSent = ref(false)

async function handleSubmit() {
  submitError.value = ''
  isSent.value = false
  if (!validateForm(form, {
    email: [rules.required('E-posta adresi zorunludur.'), rules.email()]
  })) return
  isSent.value = await resetPassword(form.email)
  if (!isSent.value) submitError.value = translateAuthError(error.value || '')
}
</script>

<template>
  <section class="w-full rounded border border-[#E5E5E5] bg-white p-6 shadow-sm sm:p-8">
    <template v-if="isSent">
      <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <BaseIcon name="mail" :size="24" />
      </div>
      <h1 class="mt-4 text-center text-2xl font-black">E-postanızı kontrol edin</h1>
      <p class="mt-2 text-center text-sm text-[#555555]">
        {{ form.email }} adresine şifre sıfırlama bağlantısı gönderildiyse kısa süre içinde ulaşacaktır.
      </p>
      <NuxtLink to="/login" class="mt-6 block text-center text-sm font-bold text-[#D92027] hover:underline">Giriş sayfasına dön</NuxtLink>
    </template>
    <template v-else>
      <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Hesap Güvenliği</p>
      <h1 class="mt-1 text-2xl font-black">Şifremi Unuttum</h1>
      <p class="mt-2 text-sm text-[#555555]">Hesabınıza bağlı e-posta adresini girin.</p>
      <form class="mt-6 space-y-4" novalidate @submit.prevent="handleSubmit">
        <p v-if="submitError" role="alert" class="rounded border border-red-200 bg-red-50 p-3 text-sm text-[#D92027]">{{ submitError }}</p>
        <FormField label="E-posta adresi" html-for="forgot-email" required :error="errors.email">
          <BaseInput id="forgot-email" v-model="form.email" type="email" autocomplete="email" placeholder="ornek@eposta.com" @update:model-value="clearFieldError('email')" />
        </FormField>
        <BaseButton type="submit" variant="primary" size="lg" full-width :loading="isLoading">Sıfırlama Bağlantısı Gönder</BaseButton>
      </form>
      <NuxtLink to="/login" class="mt-5 block text-center text-sm font-semibold hover:underline">Giriş sayfasına dön</NuxtLink>
    </template>
  </section>
</template>
