<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useFormValidation } from '~/composables/useFormValidation'

const form = reactive({ name: '', email: '', subject: '', message: '' })
const sent = ref(false)
const { errors, rules, validateForm, clearFieldError } = useFormValidation()

function submitContact() {
  sent.value = false
  const valid = validateForm(form, {
    name: [rules.required('Adınızı yazın.')],
    email: [rules.required('E-posta adresinizi yazın.'), rules.email()],
    subject: [rules.required('Konu alanı zorunludur.')],
    message: [rules.required('Mesajınızı yazın.'), rules.minLength(10, 'Mesajınız en az 10 karakter olmalıdır.')]
  })
  if (!valid) return
  sent.value = true
  form.name = ''
  form.email = ''
  form.subject = ''
  form.message = ''
}

useSeoMeta({
  title: 'İletişim',
  description: 'Akor Müzik örnek destek ekibine ulaşın ve mesaj formunu kullanın.',
  ogTitle: 'Akor Müzik İletişim',
  ogDescription: 'Akor Müzik örnek destek ekibine ulaşın ve mesaj formunu kullanın.'
})
</script>

<template>
  <main class="max-w-5xl mx-auto px-4 py-10 space-y-6">
    <Breadcrumb :items="[{ label: 'İletişim' }]" />
    <header><h1 class="text-3xl font-black">Bize Ulaşın</h1><p class="mt-2 text-sm text-[#555555]">Sorularınız için kurgusal destek ekibimize mesaj bırakın.</p></header>
    <div class="grid md:grid-cols-[0.8fr_1.2fr] gap-6">
      <aside class="bg-[#111111] text-white rounded p-6 space-y-5">
        <div><h2 class="font-bold text-[#FFD400]">E-posta</h2><p class="mt-1 text-sm">destek@akormuzik.example</p></div>
        <div><h2 class="font-bold text-[#FFD400]">Telefon</h2><p class="mt-1 text-sm">0212 000 00 00</p></div>
        <div><h2 class="font-bold text-[#FFD400]">Örnek merkez</h2><p class="mt-1 text-sm">Müzisyenler Cad. No: 48, Beyoğlu / İstanbul</p></div>
        <NuxtLink to="/stores" class="inline-flex text-sm font-bold hover:text-[#FFD400]">Mağazaları görüntüle →</NuxtLink>
      </aside>
      <form class="border border-[#E5E5E5] rounded p-6 space-y-4" novalidate @submit.prevent="submitContact">
        <p v-if="sent" role="status" class="p-3 rounded bg-emerald-50 text-emerald-800 text-sm">Mesajınız örnek formda alındı. Bu demo e-posta göndermez.</p>
        <FormField label="Adınız" html-for="contact-name" required :error="errors.name">
          <BaseInput id="contact-name" v-model="form.name" autocomplete="name" @update:model-value="clearFieldError('name')" />
        </FormField>
        <FormField label="E-posta" html-for="contact-email" required :error="errors.email">
          <BaseInput id="contact-email" v-model="form.email" type="email" autocomplete="email" @update:model-value="clearFieldError('email')" />
        </FormField>
        <FormField label="Konu" html-for="contact-subject" required :error="errors.subject">
          <BaseInput id="contact-subject" v-model="form.subject" @update:model-value="clearFieldError('subject')" />
        </FormField>
        <FormField label="Mesajınız" html-for="contact-message" required :error="errors.message">
          <BaseTextarea id="contact-message" v-model="form.message" :maxlength="1200" @update:model-value="clearFieldError('message')" />
        </FormField>
        <BaseButton type="submit">Mesajı Gönder</BaseButton>
      </form>
    </div>
  </main>
</template>
