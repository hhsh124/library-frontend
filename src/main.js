import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from './router' // 👈 新增引入

const app = createApp(App)

app.use(ElementPlus)
app.use(router) // 👈 新增挂载
app.mount('#app')