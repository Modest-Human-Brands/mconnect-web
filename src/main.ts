import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { UNAUTHORIZED_EVENT } from './api/client'
import { clearAccess } from './config'
import router from './router'
import 'unfonts.css'
import './style.css'

// The API rejected the saved details: forget them and ask for them again.
window.addEventListener(UNAUTHORIZED_EVENT, () => {
  clearAccess()
  if (router.currentRoute.value.path !== '/setup') void router.push('/setup')
})

createApp(App).use(createPinia()).use(router).mount('#app')