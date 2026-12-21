<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { useToast } from '~/composables/useToast'

const props = withDefaults(defineProps<{ initialMode?: 'login' | 'register' }>(), {
  initialMode: 'login'
})

const route = useRoute()
const toast = useToast()
const {
  login,
  register,
  isLoading,
  error: authError,
  translateAuthError
} = useAuth()
const loginValidation = useFormValidation()
const registerValidation = useFormValidation()

const loginForm = reactive({ email: '', password: '', remember: false })
const registerForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  passwordConfirm: '',
  campaignConsent: false,
  remember: false,
  acceptedTerms: false
})
const loginError = ref('')
const registerError = ref('')
const loginSuccess = ref('')
const registerSuccess = ref('')
const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)
const showConfirmPassword = ref(false)

function getRedirectPath(): string {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : '/account'
}

function showSocialLoginNotice() {
  toast.info('Sosyal giriş demo sürümünde kapalıdır, lütfen e-posta ile giriş yapın.')
}

async function submitLogin() {
  loginError.value = ''
  loginSuccess.value = ''
  if (!loginValidation.validateForm(
    { email: loginForm.email, password: loginForm.password },
    {
      email: [loginValidation.rules.required('E-posta adresi zorunludur.'), loginValidation.rules.email()],
      password: [
        loginValidation.rules.required('Şifre zorunludur.'),
        loginValidation.rules.minLength(6, 'Şifre en az 6 karakter olmalıdır.')
      ]
    }
  )) return

  if (await login(loginForm.email, loginForm.password)) {
    loginSuccess.value = 'Giriş başarılı. Hesabınıza yönlendiriliyorsunuz.'
    await navigateTo(getRedirectPath())
  } else {
    loginError.value = translateAuthError(authError.value || '')
  }
}

async function submitRegister() {
  registerError.value = ''
  registerSuccess.value = ''
  const values = {
    firstName: registerForm.firstName,
    lastName: registerForm.lastName,
    email: registerForm.email,
    phone: registerForm.phone,
    password: registerForm.password,
    passwordConfirm: registerForm.passwordConfirm,
    acceptedTerms: registerForm.acceptedTerms ? 'onaylandı' : ''
  }
  if (!registerValidation.validateForm(values, {
    firstName: [registerValidation.rules.required('Ad zorunludur.')],
    lastName: [registerValidation.rules.required('Soyad zorunludur.')],
    email: [registerValidation.rules.required('E-posta adresi zorunludur.'), registerValidation.rules.email()],
    phone: [registerValidation.rules.required('Telefon numarası zorunludur.'), registerValidation.rules.phoneTr()],
    password: [
      registerValidation.rules.required('Şifre zorunludur.'),
      registerValidation.rules.minLength(6, 'Şifre en az 6 karakter olmalıdır.')
    ],
    passwordConfirm: [
      registerValidation.rules.required('Şifre tekrarını girin.'),
      registerValidation.rules.passwordMatch('password')
    ],
    acceptedTerms: [registerValidation.rules.required('Üyelik ve KVKK koşullarını onaylamalısınız.')]
  })) return

  const fullName = `${registerForm.firstName.trim()} ${registerForm.lastName.trim()}`
  if (await register(fullName, registerForm.email, registerForm.password, registerForm.phone)) {
    registerSuccess.value = 'Üyeliğiniz oluşturuldu. Hesabınıza yönlendiriliyorsunuz.'
    await navigateTo(getRedirectPath())
  } else {
    registerError.value = translateAuthError(authError.value || '')
  }
}
</script>

<template>
  <section class="w-full bg-white px-6 py-8 shadow-sm sm:px-8 sm:py-10">
    <template v-if="props.initialMode === 'login'">
      <section class="border-b border-[#E5E5E5] pb-7 text-center">
        <h1 class="text-sm font-semibold uppercase tracking-wide text-[#111111]">Sosyal Hesaplar ile Bağlan</h1>
        <div class="mt-4 grid grid-cols-2 gap-3">
          <button type="button" class="inline-flex h-12 items-center justify-center gap-1 bg-[#111111] px-2 text-xs font-bold text-white transition-colors hover:bg-[#292929] sm:gap-2 sm:px-3 sm:text-sm" @click="showSocialLoginNotice">
            <span aria-hidden="true" class="text-base font-black sm:text-lg">G</span> Google
          </button>
          <button type="button" class="inline-flex h-12 items-center justify-center gap-1 bg-[#1877F2] px-2 text-xs font-bold text-white transition-colors hover:bg-[#1669D8] sm:gap-2 sm:px-3 sm:text-sm" @click="showSocialLoginNotice">
            <span aria-hidden="true" class="text-base font-black sm:text-lg">f</span> Facebook
          </button>
        </div>
        <div class="mt-5 flex items-center gap-3 text-xs font-semibold text-[#888888]">
          <span class="h-px flex-1 bg-[#E5E5E5]" />
          <span>VEYA</span>
          <span class="h-px flex-1 bg-[#E5E5E5]" />
        </div>
      </section>

      <section class="pt-6">
        <h2 class="text-center text-xl font-black uppercase">Giriş Yap</h2>
        <form class="mt-5 space-y-4" novalidate @submit.prevent="submitLogin">
          <p v-if="loginError" role="alert" class="border border-red-200 bg-red-50 p-3 text-sm text-[#D92027]">{{ loginError }}</p>
          <p v-if="loginSuccess" role="status" class="border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ loginSuccess }}</p>
          <FormField label="E-Posta Adresi" html-for="auth-login-email" required :error="loginValidation.errors.email">
            <BaseInput id="auth-login-email" v-model="loginForm.email" type="email" autocomplete="email" placeholder="E-Posta Adresi" @update:model-value="loginValidation.clearFieldError('email')" />
          </FormField>
          <FormField label="Şifre" html-for="auth-login-password" required :error="loginValidation.errors.password">
            <div class="relative">
              <BaseInput id="auth-login-password" v-model="loginForm.password" :type="showLoginPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Şifre" @update:model-value="loginValidation.clearFieldError('password')" />
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#555555] hover:text-[#111111]" :aria-label="showLoginPassword ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="showLoginPassword = !showLoginPassword">
                {{ showLoginPassword ? 'Gizle' : 'Göster' }}
              </button>
            </div>
          </FormField>
          <div class="flex items-center justify-between gap-2 text-xs">
            <BaseCheckbox id="login-remember" v-model="loginForm.remember" label="Beni Hatırla" />
            <NuxtLink to="/forgot-password" class="font-semibold uppercase hover:underline">Şifremi Unuttum</NuxtLink>
          </div>
          <button type="submit" :disabled="isLoading" class="h-14 w-full border border-[#111111] bg-[#111111] px-4 text-sm font-bold uppercase text-white transition-colors hover:bg-white hover:text-[#111111] disabled:cursor-not-allowed disabled:opacity-60">
            {{ isLoading ? 'GİRİŞ YAPILIYOR…' : 'GİRİŞ YAP' }}
          </button>
        </form>
      </section>

      <div class="my-7 border-t border-[#E5E5E5]" />
    </template>

    <section id="uye-ol" :class="props.initialMode === 'login' ? '' : 'scroll-mt-6'">
      <h2 class="text-center text-xl font-black uppercase">Üye Ol</h2>
      <form class="mt-5 space-y-4" novalidate @submit.prevent="submitRegister">
        <p v-if="registerError" role="alert" class="border border-red-200 bg-red-50 p-3 text-sm text-[#D92027]">{{ registerError }}</p>
        <p v-if="registerSuccess" role="status" class="border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ registerSuccess }}</p>
        <div class="grid grid-cols-2 gap-3">
          <FormField label="Adınız" html-for="auth-register-first-name" required :error="registerValidation.errors.firstName">
            <BaseInput id="auth-register-first-name" v-model="registerForm.firstName" autocomplete="given-name" placeholder="Adınız" @update:model-value="registerValidation.clearFieldError('firstName')" />
          </FormField>
          <FormField label="Soyadınız" html-for="auth-register-last-name" required :error="registerValidation.errors.lastName">
            <BaseInput id="auth-register-last-name" v-model="registerForm.lastName" autocomplete="family-name" placeholder="Soyadınız" @update:model-value="registerValidation.clearFieldError('lastName')" />
          </FormField>
        </div>
        <FormField label="E-Posta Adresi" html-for="auth-register-email" required :error="registerValidation.errors.email">
          <BaseInput id="auth-register-email" v-model="registerForm.email" type="email" autocomplete="email" placeholder="E-Posta Adresi" @update:model-value="registerValidation.clearFieldError('email')" />
        </FormField>
        <FormField label="Telefon Numarası" html-for="auth-register-phone" required :error="registerValidation.errors.phone">
          <BaseInput id="auth-register-phone" v-model="registerForm.phone" type="tel" autocomplete="tel" placeholder="05XX XXX XX XX" @update:model-value="registerValidation.clearFieldError('phone')" />
        </FormField>
        <FormField label="Şifre" html-for="auth-register-password" required :error="registerValidation.errors.password">
          <div class="relative">
            <BaseInput id="auth-register-password" v-model="registerForm.password" :type="showRegisterPassword ? 'text' : 'password'" autocomplete="new-password" placeholder="Şifre" @update:model-value="registerValidation.clearFieldError('password')" />
            <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#555555] hover:text-[#111111]" :aria-label="showRegisterPassword ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="showRegisterPassword = !showRegisterPassword">
              {{ showRegisterPassword ? 'Gizle' : 'Göster' }}
            </button>
          </div>
        </FormField>
        <FormField label="Şifre Tekrar" html-for="auth-register-confirm-password" required :error="registerValidation.errors.passwordConfirm">
          <div class="relative">
            <BaseInput id="auth-register-confirm-password" v-model="registerForm.passwordConfirm" :type="showConfirmPassword ? 'text' : 'password'" autocomplete="new-password" placeholder="Şifre Tekrar" @update:model-value="registerValidation.clearFieldError('passwordConfirm')" />
            <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#555555] hover:text-[#111111]" :aria-label="showConfirmPassword ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="showConfirmPassword = !showConfirmPassword">
              {{ showConfirmPassword ? 'Gizle' : 'Göster' }}
            </button>
          </div>
        </FormField>
        <div class="space-y-3">
          <BaseCheckbox id="register-campaign-consent" v-model="registerForm.campaignConsent" label="Kampanyalardan haberdar olmak için elektronik ileti almak istiyorum." />
          <BaseCheckbox id="register-remember" v-model="registerForm.remember" label="Beni Hatırla" />
          <div>
            <BaseCheckbox id="register-terms" v-model="registerForm.acceptedTerms">
              Üyelik sözleşmesini ve KVKK bilgilendirmesini okudum, kabul ediyorum.
            </BaseCheckbox>
            <p v-if="registerValidation.errors.acceptedTerms" class="mt-1 text-xs text-[#D92027]">{{ registerValidation.errors.acceptedTerms }}</p>
          </div>
        </div>
        <button type="submit" :disabled="isLoading" class="h-14 w-full border border-[#111111] bg-[#111111] px-4 text-sm font-bold uppercase text-white transition-colors hover:bg-white hover:text-[#111111] disabled:cursor-not-allowed disabled:opacity-60">
          {{ isLoading ? 'ÜYE OLUNUYOR…' : 'ÜYE OL' }}
        </button>
        <p class="text-xs leading-relaxed text-[#777777]">
          Kişisel verileriniz, aydınlatma metni kapsamında işlenir. Üye olarak üyelik sözleşmesini ve gizlilik koşullarını kabul etmiş olursunuz.
        </p>
      </form>
      <p v-if="props.initialMode === 'register'" class="mt-5 text-center text-sm text-[#555555]">
        Zaten hesabınız var?
        <NuxtLink :to="{ path: '/login', query: route.query.redirect ? { redirect: route.query.redirect } : {} }" class="font-bold text-[#D92027] hover:underline">Giriş Yap</NuxtLink>
      </p>
    </section>
  </section>
</template>
