import { useState, useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

/**
 * usePWA — хук для управління PWA функціоналом:
 * - install prompt (кнопка "Встановити додаток")
 * - автооновлення Service Worker
 * - офлайн-статус
 */
export function usePWA() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  // Авто-оновлення SW через vite-plugin-pwa
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker
  } = useRegisterSW({
    onRegistered(r) {
      console.log('[PWA] Service Worker зареєстровано:', r)
    },
    onRegisterError(error) {
      console.error('[PWA] Помилка реєстрації Service Worker:', error)
    }
  })

  // Перехоплення beforeinstallprompt для кастомної кнопки встановлення
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)

    // Перевіряємо чи вже встановлено
    const mediaQuery = window.matchMedia('(display-mode: standalone)')
    setIsInstalled(mediaQuery.matches)
    const displayHandler = (e) => setIsInstalled(e.matches)
    mediaQuery.addEventListener('change', displayHandler)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      mediaQuery.removeEventListener('change', displayHandler)
    }
  }, [])

  // Відстеження онлайн/офлайн
  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Показати системний діалог встановлення
  const promptInstall = async () => {
    if (!installPrompt) return false
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') {
      setInstallPrompt(null)
      setIsInstalled(true)
    }
    return outcome === 'accepted'
  }

  // Оновити додаток (застосувати нову версію SW)
  const applyUpdate = () => {
    updateServiceWorker(true)
    setNeedRefresh(false)
  }

  return {
    // Стан встановлення
    canInstall: !!installPrompt && !isInstalled,
    isInstalled,
    promptInstall,

    // Стан оновлення
    needRefresh,
    applyUpdate,

    // Стан мережі
    isOffline
  }
}
