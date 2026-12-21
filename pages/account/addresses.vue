<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import type { Address } from '~/types'
import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'
import { useUserData } from '~/composables/useUserData'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Adreslerim | Akor Müzik', description: 'Teslimat adreslerinizi ekleyin ve yönetin.' })

const uiStore = useUiStore()
const toast = useToast()
const { fetchAddresses, deleteAddress, setDefaultAddress } = useUserData()
const addresses = ref<Address[]>([])
const isLoading = ref(true)
const loadError = ref('')

watch(
  () => uiStore.isAddressModalOpen,
  (isOpen, wasOpen) => {
    if (!isOpen && wasOpen) void loadAddresses()
  }
)

onMounted(() => {
  void loadAddresses()
})

async function loadAddresses() {
  isLoading.value = true
  loadError.value = ''
  try {
    addresses.value = await fetchAddresses()
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Adresler yüklenemedi.'
  } finally {
    isLoading.value = false
  }
}

async function handleDelete(addressId: string) {
  if (!window.confirm('Bu adresi silmek istediğinize emin misiniz?')) return
  try {
    await deleteAddress(addressId)
    await loadAddresses()
    toast.success('Adres silindi')
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Adres silinemedi.'
  }
}

async function handleSetDefault(addressId: string) {
  try {
    await setDefaultAddress(addressId)
    await loadAddresses()
    toast.success('Varsayılan adres güncellendi')
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Varsayılan adres değiştirilemedi.'
  }
}
</script>

<template>
  <div class="space-y-5">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Hesap Bilgileri</p>
        <h2 class="mt-1 text-2xl font-black">Adreslerim</h2>
      </div>
      <BaseButton variant="primary" size="sm" @click="uiStore.openAddressModal()">Yeni Adres Ekle</BaseButton>
    </header>
    <div v-if="isLoading" class="space-y-3" role="status">
      <BaseSkeleton v-for="row in 2" :key="row" width="100%" height="150px" rounded="sm" />
      <p class="text-sm text-[#555555]">Adres defteriniz yükleniyor...</p>
    </div>
    <div v-else-if="loadError" role="alert" class="rounded border border-red-200 bg-white p-4 text-sm text-[#D92027]">
      {{ loadError }} <button type="button" class="font-bold underline" @click="loadAddresses">Tekrar dene</button>
    </div>
    <EmptyState
      v-else-if="addresses.length === 0"
      icon="map-pin"
      title="Kayıtlı adresiniz yok"
      description="Siparişlerinizi daha hızlı tamamlamak için bir teslimat adresi ekleyin."
      action-label="Adres Ekle"
      @action="uiStore.openAddressModal()"
    />
    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div v-for="address in addresses" :key="address.id" class="space-y-2">
        <AddressCard
          :address="address"
          @edit="uiStore.openAddressModal($event)"
          @delete="handleDelete"
        />
        <button
          v-if="!address.isDefault"
          type="button"
          class="px-1 text-xs font-bold text-[#555555] underline hover:text-[#111111]"
          @click="handleSetDefault(address.id)"
        >
          Varsayılan yap
        </button>
      </div>
    </div>
  </div>
</template>
