<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { Address, CartItem as CartEntry } from '~/types'
import { SHIPPING_OPTIONS, type ShippingOption } from '~/utils/constants'
import { formatPrice } from '~/utils/format'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { useFormValidation } from '~/composables/useFormValidation'
import { useToast } from '~/composables/useToast'
import { useUserData } from '~/composables/useUserData'

definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'] })
useSeoMeta({
  title: 'Teslimat ve Ödeme | Akor Müzik',
  description: 'Teslimat adresinizi ve demo ödeme bilgilerinizi girerek siparişinizi tamamlayın.'
})

const cartStore = useCartStore()
const uiStore = useUiStore()
const toast = useToast()
const { items, subtotal } = storeToRefs(cartStore)
const { fetchAddresses, saveAddress, deleteAddress, createOrder } = useUserData()
const { errors, rules, validateForm, clearFieldError } = useFormValidation()

const addresses = ref<Address[]>([])
const selectedAddressId = ref('')
const addressIdsBeforeModal = ref<string[]>([])
const addingAddress = ref(false)
const selectedShippingId = ref(SHIPPING_OPTIONS[0]?.id ?? '')
const isLoadingAddresses = ref(true)
const isSubmitting = ref(false)
const loadError = ref('')
const submitError = ref('')
const form = reactive({
  cardholder: '',
  cardNumber: '',
  cardExpiry: '',
  cardCvv: '',
  acceptedTerms: false
})

watch(
  () => uiStore.isAddressModalOpen,
  async (isOpen, wasOpen) => {
    if (!isOpen && wasOpen) {
      await loadAddresses()
      if (addingAddress.value) {
        const addedAddress = addresses.value.find(
          (address) => !addressIdsBeforeModal.value.includes(address.id)
        )
        if (addedAddress) selectedAddressId.value = addedAddress.id
        addingAddress.value = false
      }
    }
  }
)

const selectedAddress = computed(() =>
  addresses.value.find((address) => address.id === selectedAddressId.value) ?? null
)
const selectedShipping = computed<ShippingOption>(() =>
  SHIPPING_OPTIONS.find((option) => option.id === selectedShippingId.value)
  ?? SHIPPING_OPTIONS[0]
  ?? { id: 'standard', label: 'Standart Kargo', description: '', fee: 99, freeThreshold: 3500, estimatedDays: '2-4 iş günü' }
)
const shippingFee = computed(() => {
  const option = selectedShipping.value
  if (option.fee === 0 || (option.freeThreshold > 0 && subtotal.value >= option.freeThreshold)) {
    return 0
  }
  return option.fee
})
const discountTotal = computed(() =>
  items.value.reduce((sum, item) => {
    const original = item.originalPrice ?? item.price
    return sum + Math.max(0, original - item.price) * item.quantity
  }, 0)
)
const grossSubtotal = computed(() => subtotal.value + discountTotal.value)
const orderTotal = computed(() => subtotal.value + shippingFee.value)

onMounted(() => {
  void cartStore.initCart()
  void loadAddresses()
})

async function loadAddresses() {
  isLoadingAddresses.value = true
  loadError.value = ''
  try {
    addresses.value = await fetchAddresses()
    selectedAddressId.value =
      addresses.value.find((address) => address.isDefault)?.id
      ?? addresses.value[0]?.id
      ?? ''
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Adresler yüklenemedi.'
  } finally {
    isLoadingAddresses.value = false
  }
}

async function handleAddressDelete(addressId: string) {
  try {
    await deleteAddress(addressId)
    await loadAddresses()
    toast.success('Adres silindi')
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Adres silinemedi.'
  }
}

function openNewAddress() {
  addressIdsBeforeModal.value = addresses.value.map((address) => address.id)
  addingAddress.value = true
  uiStore.openAddressModal()
}

function openEditAddress(address: Address) {
  addingAddress.value = false
  uiStore.openAddressModal(address)
}

async function handleSubmit() {
  submitError.value = ''
  const values = {
    cardholder: form.cardholder,
    cardNumber: form.cardNumber,
    cardExpiry: form.cardExpiry,
    cardCvv: form.cardCvv,
    acceptedTerms: form.acceptedTerms ? 'onaylandı' : ''
  }
  const valid = validateForm(values, {
    cardholder: [rules.required('Kart üzerindeki ad soyad zorunludur.'), rules.minLength(3)],
    cardNumber: [rules.required('Kart numarası zorunludur.'), rules.cardNumber()],
    cardExpiry: [rules.required('Son kullanma tarihi zorunludur.'), rules.cardExpiry()],
    cardCvv: [rules.required('Güvenlik kodu zorunludur.'), rules.cardCvv()],
    acceptedTerms: [rules.required('Mesafeli satış sözleşmesini onaylamalısınız.')]
  })
  if (!valid) return
  if (!selectedAddress.value) {
    submitError.value = 'Sipariş için bir teslimat adresi seçin veya yeni adres ekleyin.'
    return
  }

  isSubmitting.value = true
  try {
    const orderItems = items.value.map((item: CartEntry) => ({
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      brandName: item.brandName,
      thumbnailUrl: item.thumbnailUrl,
      unitPrice: item.price,
      quantity: item.quantity,
      lineTotal: item.price * item.quantity
    }))
    const order = await createOrder({
      items: orderItems,
      shippingAddress: selectedAddress.value,
      paymentMethod: 'credit-card',
      subtotal: grossSubtotal.value,
      discountTotal: discountTotal.value,
      shippingFee: shippingFee.value,
      totalAmount: orderTotal.value
    })
    await cartStore.clearCart()
    toast.success('Siparişiniz alındı', order.orderNumber)
    await navigateTo({ path: '/order-success', query: { orderId: order.id } })
  } catch (error) {
    submitError.value = error instanceof Error ? error.message : 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Adım 2 / 3</p>
      <h1 class="mt-1 text-2xl font-black">Teslimat ve Ödeme</h1>
    </header>

    <div v-if="isLoadingAddresses" class="space-y-3" role="status">
      <BaseSkeleton width="100%" height="150px" rounded="sm" />
      <p class="text-sm text-[#555555]">Adresleriniz yükleniyor...</p>
    </div>
    <p v-else-if="loadError" role="alert" class="rounded border border-red-200 bg-red-50 p-3 text-sm text-[#D92027]">
      {{ loadError }}
      <button type="button" class="ml-2 font-bold underline" @click="loadAddresses">Tekrar dene</button>
    </p>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form class="lg:col-span-8 space-y-6" novalidate @submit.prevent="handleSubmit">
        <section class="space-y-3">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-lg font-extrabold">1. Teslimat adresi</h2>
            <BaseButton type="button" variant="outline" size="sm" @click="openNewAddress">
              Yeni Adres Ekle
            </BaseButton>
          </div>
          <EmptyState
            v-if="!isLoadingAddresses && !loadError && addresses.length === 0"
            icon="map-pin"
            title="Kayıtlı adresiniz yok"
            description="Siparişinizi teslim alacağınız adresi ekleyin."
            action-label="Adres Ekle"
            @action="openNewAddress"
          />
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AddressCard
              v-for="address in addresses"
              :key="address.id"
              :address="address"
              selectable
              :selected="selectedAddressId === address.id"
              @select="selectedAddressId = $event.id"
              @edit="openEditAddress"
              @delete="handleAddressDelete"
            />
          </div>
        </section>

        <section class="space-y-3">
          <h2 class="text-lg font-extrabold">2. Kargo yöntemi</h2>
          <label
            v-for="option in SHIPPING_OPTIONS"
            :key="option.id"
            class="flex cursor-pointer items-start gap-3 rounded border bg-white p-4"
            :class="selectedShippingId === option.id ? 'border-[#111111] ring-1 ring-[#111111]' : 'border-[#E5E5E5]'"
          >
            <input v-model="selectedShippingId" type="radio" name="shipping" :value="option.id" class="mt-1 accent-[#111111]">
            <span class="flex-1">
              <span class="flex flex-wrap justify-between gap-2 text-sm font-bold">
                {{ option.label }}
                <span>{{ option.fee === 0 || (option.freeThreshold > 0 && subtotal >= option.freeThreshold) ? 'Ücretsiz' : formatPrice(option.fee) }}</span>
              </span>
              <span class="mt-1 block text-xs text-[#555555]">{{ option.description }} · {{ option.estimatedDays }}</span>
            </span>
          </label>
        </section>

        <section class="space-y-4 rounded border border-[#E5E5E5] bg-white p-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Simülasyon</p>
            <h2 class="mt-1 text-lg font-extrabold">3. Kart ile ödeme</h2>
            <p class="mt-1 text-xs text-[#555555]">Gerçek ödeme alınmaz; kart bilgileri kaydedilmez.</p>
          </div>
          <p v-if="submitError" role="alert" class="rounded border border-red-200 bg-red-50 p-3 text-sm text-[#D92027]">
            {{ submitError }}
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField class="sm:col-span-2" label="Kart üzerindeki ad soyad" html-for="checkout-cardholder" required :error="errors.cardholder">
              <BaseInput id="checkout-cardholder" v-model="form.cardholder" autocomplete="cc-name" @update:model-value="clearFieldError('cardholder')" />
            </FormField>
            <FormField class="sm:col-span-2" label="Kart numarası" html-for="checkout-card-number" required :error="errors.cardNumber">
              <BaseInput id="checkout-card-number" v-model="form.cardNumber" autocomplete="cc-number" placeholder="0000 0000 0000 0000" :maxlength="19" @update:model-value="clearFieldError('cardNumber')" />
            </FormField>
            <FormField label="Son kullanma tarihi" html-for="checkout-card-expiry" required :error="errors.cardExpiry">
              <BaseInput id="checkout-card-expiry" v-model="form.cardExpiry" autocomplete="cc-exp" placeholder="AA/YY" :maxlength="5" @update:model-value="clearFieldError('cardExpiry')" />
            </FormField>
            <FormField label="CVV" html-for="checkout-card-cvv" required :error="errors.cardCvv">
              <BaseInput id="checkout-card-cvv" v-model="form.cardCvv" type="password" autocomplete="cc-csc" :maxlength="4" @update:model-value="clearFieldError('cardCvv')" />
            </FormField>
          </div>
          <div>
            <BaseCheckbox
              id="checkout-terms"
              v-model="form.acceptedTerms"
              label="Mesafeli satış sözleşmesini ve ön bilgilendirme formunu okudum, onaylıyorum."
              @update:model-value="clearFieldError('acceptedTerms')"
            />
            <p v-if="errors.acceptedTerms" class="mt-1 text-xs text-[#D92027]">{{ errors.acceptedTerms }}</p>
          </div>
          <BaseButton type="submit" variant="primary" size="lg" full-width :loading="isSubmitting">
            Siparişi Onayla · {{ formatPrice(orderTotal) }}
          </BaseButton>
        </section>
      </form>

      <aside class="lg:col-span-4 lg:sticky lg:top-6">
        <CheckoutSummary
          :items="items"
          :subtotal="grossSubtotal"
          :shipping-cost="shippingFee"
          :discount-total="discountTotal"
          :total="orderTotal"
        />
      </aside>
    </div>

  </div>
</template>
