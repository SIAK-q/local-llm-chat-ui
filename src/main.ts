import { createApp, VueElement } from 'vue'
import App from './App.vue'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import echarts from 'echarts'
const app = createApp(App)
// 引入Echarts


app.use(ElementPlus)
app.mount('#app')