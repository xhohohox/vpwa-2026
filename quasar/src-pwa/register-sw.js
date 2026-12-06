// Registers the service worker that Workbox generates on build
// (quasar.config.js > pwa). It keeps the files of the app in the browser
// cache, so the app can be installed and it starts even when its web server
// is not reachable. Messages and channels still come from the backend.
// https://v2.quasar.dev/quasar-cli-vite/developing-pwa/introduction
import { register } from 'register-service-worker'

// After a new build its service worker takes over the open app and deletes the
// old files from the cache, so the old page reloads once to run the new build.
// On the first visit there is no old service worker and nothing reloads.
if (navigator.serviceWorker?.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () =>
    window.location.reload()
  )
}

register(import.meta.env.QUASAR_SERVICE_WORKER_FILE)
