import type { ToastType } from '~/types'
import { useUiStore } from '~/stores/ui'

export function useToast() {
  const uiStore = useUiStore()

  function show(type: ToastType, title: string, message?: string, duration = 3500): string {
    const id = uiStore.addToast({ type, title, message, duration })
    if (import.meta.client && duration > 0) {
      setTimeout(() => {
        uiStore.removeToast(id)
      }, duration)
    }
    return id
  }

  function success(title: string, message?: string, duration?: number): string {
    return show('success', title, message, duration)
  }

  function error(title: string, message?: string, duration = 4500): string {
    return show('error', title, message, duration)
  }

  function info(title: string, message?: string, duration?: number): string {
    return show('info', title, message, duration)
  }

  function warning(title: string, message?: string, duration = 4000): string {
    return show('warning', title, message, duration)
  }

  function dismiss(id: string): void {
    uiStore.removeToast(id)
  }

  return {
    show,
    success,
    error,
    info,
    warning,
    dismiss
  }
}
