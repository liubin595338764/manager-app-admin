import PrimeVue from 'primevue/config'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import Aura from '@primeuix/themes/aura'
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import App from './App.vue'
import { router } from './router'
// 加载 UnoCSS 生成的原子化样式入口。
import 'virtual:uno.css'
import './styles/global.css'
import 'primeicons/primeicons.css'

// 注入全局能力：路由、状态、PrimeVue、Toast、确认弹窗服务。
createApp(App)
  .use(createPinia())
  .use(router)
  .use(PrimeVue, {
    theme: {
      preset: Aura
    }
  })
  .use(ToastService)
  .use(ConfirmationService)
  .mount('#app')
