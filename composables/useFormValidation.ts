import { reactive, computed } from 'vue'

export type ValidationRule = (value: string, allValues?: Record<string, string>) => string | null

export const validationRules = {
  required:
    (message = 'Bu alan zorunludur.'): ValidationRule =>
    (value: string) =>
      value.trim().length > 0 ? null : message,

  email:
    (message = 'Lütfen geçerli bir e-posta adresi girin.'): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(value.trim()) ? null : message
    },

  minLength:
    (length: number, message?: string): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      return value.trim().length >= length
        ? null
        : message ?? `En az ${length} karakter girmelisiniz.`
    },

  maxLength:
    (length: number, message?: string): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      return value.trim().length <= length
        ? null
        : message ?? `En fazla ${length} karakter girebilirsiniz.`
    },

  passwordMatch:
    (otherField: string, message = 'Şifreler birbiriyle eşleşmiyor.'): ValidationRule =>
    (value: string, allValues?: Record<string, string>) => {
      if (!value) return null
      return value === (allValues?.[otherField] ?? '') ? null : message
    },

  phoneTr:
    (message = 'Geçerli bir Türkiye telefon numarası girin (örn: 05XX XXX XX XX).'): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      const digits = value.replace(/\D/g, '')
      const isValid =
        (digits.length === 10 && digits.startsWith('5')) ||
        (digits.length === 11 && digits.startsWith('05')) ||
        (digits.length === 12 && digits.startsWith('905'))
      return isValid ? null : message
    },

  postalCode:
    (message = 'Posta kodu 5 haneli olmalıdır.'): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      return /^\d{5}$/.test(value.trim()) ? null : message
    },

  cardNumber:
    (message = 'Kart numarası 16 haneli olmalıdır.'): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      const digits = value.replace(/\s+/g, '')
      return /^\d{16}$/.test(digits) ? null : message
    },

  cardExpiry:
    (message = 'Son kullanma tarihi AA/YY formatında olmalıdır.'): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value.trim())
      if (!match) return message
      const month = Number.parseInt(match[1], 10)
      const year = 2000 + Number.parseInt(match[2], 10)
      const now = new Date()
      const expiry = new Date(year, month, 0, 23, 59, 59)
      return expiry >= now ? null : 'Kartın son kullanma tarihi geçmiş.'
    },

  cardCvv:
    (message = 'CVV kodu 3 veya 4 haneli olmalıdır.'): ValidationRule =>
    (value: string) => {
      if (!value.trim()) return null
      return /^\d{3,4}$/.test(value.trim()) ? null : message
    }
}

export function useFormValidation() {
  const errors = reactive<Record<string, string>>({})

  const hasErrors = computed(() =>
    Object.values(errors).some((msg) => Boolean(msg))
  )

  function clearFieldError(field: string): void {
    delete errors[field]
  }

  function resetErrors(): void {
    for (const key of Object.keys(errors)) {
      delete errors[key]
    }
  }

  function validateField(
    field: string,
    value: string,
    rules: ValidationRule[],
    allValues?: Record<string, string>
  ): boolean {
    for (const rule of rules) {
      const result = rule(value, allValues)
      if (result) {
        errors[field] = result
        return false
      }
    }
    delete errors[field]
    return true
  }

  function validateForm(
    values: Record<string, string>,
    schema: Record<string, ValidationRule[]>
  ): boolean {
    resetErrors()
    let allValid = true
    for (const [field, rules] of Object.entries(schema)) {
      const valid = validateField(field, values[field] ?? '', rules, values)
      if (!valid) {
        allValid = false
      }
    }
    return allValid
  }

  return {
    errors,
    hasErrors,
    rules: validationRules,
    validateField,
    validateForm,
    clearFieldError,
    resetErrors
  }
}
