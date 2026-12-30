/**
 * iPhone'da ana ekran uygulaması günlerce kapanmadan durabilir. Öne geldiğinde yeni sürüm aranır,
 * varsa sayfa yenilenir. Her hamle anında kaydedildiği için kaldığın yer korunur.
 */
export function keepUpdated(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  // İlk kurulumda da denetleyici değişir; o zaman yenilemeye gerek yok.
  let installed = navigator.serviceWorker.controller !== null
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (installed) location.reload()
    installed = true
  })
  navigator.serviceWorker
    .register('/sw.js', { updateViaCache: 'none' })
    .then((registration) => {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {})
      })
    })
    .catch(() => {})
}
