import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/login', component: () => import('@/views/LoginView.vue'), meta: { public: true } },
    { path: '/dashboard', component: () => import('@/views/DashboardView.vue') },
    { path: '/users', component: () => import('@/views/UsersView.vue') },
    { path: '/users/:id', component: () => import('@/views/UserDetailView.vue') },
    { path: '/rules', component: () => import('@/views/RulesView.vue') },
    { path: '/content', component: () => import('@/views/ContentView.vue') },
    { path: '/analytics', component: () => import('@/views/AnalyticsView.vue') },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.isLoggedIn) return '/login'
})

export default router
