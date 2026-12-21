<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { useUserData } from '~/composables/useUserData'
import { useFavoritesStore } from '~/stores/favorites'
import { useToast } from '~/composables/useToast'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Profilim | Akor Müzik', description: 'Akor Müzik hesap bilgilerinizi ve özetinizi yönetin.' })

const { user, updateProfile, isLoading, error: profileError } = useAuth()
const favoritesStore = useFavoritesStore()
const { fetchOrders, fetchAddresses } = useUserData()
const { errors, rules, validateForm, clearFieldError } = useFormValidation()
const toast = useToast()
const form = reactive({ displayName: '', phone: '' })
const counts = reactive({ orders: 0, addresses: 0, favorites: 0 })
const isLoadingSummary = ref(true)
const summaryError = ref('')
const submitError = ref('')
const successMessage = ref('')

onMounted(() => {
  form.displayName = user.value?.displayName ?? ''
  form.phone = user.value?.phone ?? ''
  void loadSummary()
})

async function loadSummary() {
  isLoadingSummary.value = true
  summaryError.value = ''
  try {
    const [orders, addresses] = await Promise.all([fetchOrders(), fetchAddresses()])
    await favoritesStore.initFavorites()
    counts.orders = orders.length
    counts.addresses = addresses.length
    counts.favorites = favoritesStore.count
  } catch (error) {
    summaryError.value = error instanceof Error ? error.message : 'Hesap özeti yüklenemedi.'
  } finally {
    isLoadingSummary.value = false
  }
}

async function handleSubmit() {
  submitError.value = ''
  successMessage.value = ''
  if (!validateForm(
    { displayName: form.displayName, phone: form.phone },
    {
      displayName: [rules.required('Ad soyad zorunludur.'), rules.minLength(3)],
      phone: [rules.phoneTr()]
    }
  )) return

  const saved = await updateProfile({ displayName: form.displayName, phone: form.phone })
  if (saved) {
    successMessage.value = 'Profil bilgileriniz güncellendi.'
    toast.success('Profil güncellendi')
  } else {
    submitError.value = profileError.value || 'Profil güncellenemedi. Lütfen tekrar deneyin.'
  }
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Hesap Bilgileri</p>
      <h2 class="mt-1 text-2xl font-black">Profilim</h2>
    </header>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label="Hesap özeti">
      <NuxtLink to="/account/orders" class="rounded border border-[#E5E5E5] bg-white p-4 hover:border-[#111111]">
        <span class="block text-xs font-semibold text-[#888888]">Siparişler</span>
        <span class="mt-1 block text-2xl font-black">{{ isLoadingSummary ? '—' : counts.orders }}</span>
      </NuxtLink>
      <NuxtLink to="/account/addresses" class="rounded border border-[#E5E5E5] bg-white p-4 hover:border-[#111111]">
        <span class="block text-xs font-semibold text-[#888888]">Adresler</span>
        <span class="mt-1 block text-2xl font-black">{{ isLoadingSummary ? '—' : counts.addresses }}</span>
      </NuxtLink>
      <NuxtLink to="/account/favorites" class="rounded border border-[#E5E5E5] bg-white p-4 hover:border-[#111111]">
        <span class="block text-xs font-semibold text-[#888888]">Favoriler</span>
        <span class="mt-1 block text-2xl font-black">{{ isLoadingSummary ? '—' : counts.favorites }}</span>
      </NuxtLink>
    </section>
    <p v-if="summaryError" role="alert" class="text-sm text-[#D92027]">{{ summaryError }}</p>
    <div v-if="isLoadingSummary" role="status" class="text-sm text-[#555555]">Hesap özetiniz yükleniyor...</div>

    <section class="rounded border border-[#E5E5E5] bg-white p-5 sm:p-6">
      <h3 class="text-base font-extrabold">Kişisel Bilgiler</h3>
      <form class="mt-4 max-w-xl space-y-4" novalidate @submit.prevent="handleSubmit">
        <p v-if="submitError" role="alert" class="rounded bg-red-50 p-3 text-sm text-[#D92027]">{{ submitError }}</p>
        <p v-if="successMessage" role="status" class="rounded bg-emerald-50 p-3 text-sm text-emerald-800">{{ successMessage }}</p>
        <FormField label="Ad soyad" html-for="profile-name" required :error="errors.displayName">
          <BaseInput id="profile-name" v-model="form.displayName" autocomplete="name" @update:model-value="clearFieldError('displayName')" />
        </FormField>
        <FormField label="E-posta adresi" html-for="profile-email" help-text="E-posta adresiniz değiştirilemez.">
          <BaseInput id="profile-email" :model-value="user?.email ?? ''" type="email" readonly />
        </FormField>
        <FormField label="Telefon" html-for="profile-phone" :error="errors.phone">
          <BaseInput id="profile-phone" v-model="form.phone" type="tel" autocomplete="tel" placeholder="05XX XXX XX XX" @update:model-value="clearFieldError('phone')" />
        </FormField>
        <BaseButton type="submit" variant="primary" size="md" :loading="isLoading">Değişiklikleri Kaydet</BaseButton>
      </form>
    </section>
  </div>
</template>
