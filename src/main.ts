import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import './style.css'
import App from './App.vue'
import DashboardView from './views/DashboardView.vue'
import IntroView from './views/IntroView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', component: DashboardView },
    { path: '/intro', component: IntroView },
  ],
})

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#1d6f8f',
          secondary: '#b94e64',
          accent: '#f0b429',
          background: '#f7f8f5',
          surface: '#ffffff',
        },
      },
    },
  },
})

createApp(App).use(router).use(vuetify).mount('#app')
