import { ref, watch, onBeforeUnmount, type Ref } from 'vue'

export function debounceFn<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delay = 300
): (...args: Args) => void {
  let timer: ReturnType<typeof setTimeout> | null = null

  return (...args: Args) => {
    if (timer !== null) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      fn(...args)
      timer = null
    }, delay)
  }
}

export function useDebounce<T>(source: Ref<T>, delay = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | null = null

  watch(source, (newValue) => {
    if (timer !== null) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      debounced.value = newValue
      timer = null
    }, delay)
  })

  onBeforeUnmount(() => {
    if (timer !== null) {
      clearTimeout(timer)
    }
  })

  return debounced
}
