// Retire only the previous HMK root worker. No new root fetch handler.
self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()))
