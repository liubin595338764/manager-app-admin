import PrimeVue from 'primevue/config'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import Aura from '@primeuix/themes/aura'
import App from './App.vue'
import { router } from './router'
import './styles/global.css'
import 'primeicons/primeicons.css'

// 统一注入路由、状态管理与 PrimeVue 主题，作为前端应用启动入口。
createApp(App)
  .use(createPinia())
  .use(router)
  .use(PrimeVue, {
    theme: {
      preset: Aura
    }
  })
  .mount('#app')
