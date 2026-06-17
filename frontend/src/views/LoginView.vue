<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-logo">PersonaEngine</div>
      <div class="login-sub">Personalized Marketing Platform</div>
      <div class="tabs">
        <button :class="['tab', { active: mode === 'login' }]" @click="mode = 'login'">Sign In</button>
        <button :class="['tab', { active: mode === 'register' }]" @click="mode = 'register'">Register</button>
      </div>
      <form @submit.prevent="submit">
        <div class="form-group" v-if="mode === 'register'">
          <label>Full Name</label>
          <input class="input" v-model="name" placeholder="John Doe" required />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input class="input" v-model="email" type="email" placeholder="you@example.com" required />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input class="input" v-model="password" type="password" placeholder="••••••••" required />
        </div>
        <div v-if="error" class="error-msg">{{ error }}</div>
        <button class="btn btn-primary submit-btn" type="submit" :disabled="loading">
          {{ loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account') }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()
const mode = ref<'login' | 'register'>('login')
const email = ref('')
const password = ref('')
const name = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    if (mode.value === 'login') {
      await auth.login(email.value, password.value)
    } else {
      await auth.register(email.value, password.value, name.value)
    }
    router.push('/dashboard')
  } catch (e: any) {
    error.value = e?.message || 'Something went wrong'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); }
.login-box { background: #fff; border-radius: 20px; padding: 48px; width: 400px; }
.login-logo { font-size: 24px; font-weight: 800; color: #6c63ff; text-align: center; }
.login-sub { text-align: center; color: #718096; font-size: 14px; margin-top: 4px; margin-bottom: 32px; }
.tabs { display: flex; border-bottom: 2px solid #e2e8f0; margin-bottom: 24px; }
.tab { flex: 1; padding: 12px; background: none; border: none; cursor: pointer; font-size: 14px; font-weight: 600; color: #a0aec0; }
.tab.active { color: #6c63ff; border-bottom: 2px solid #6c63ff; margin-bottom: -2px; }
.error-msg { background: #fed7d7; color: #9b2c2c; padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 12px; }
.submit-btn { width: 100%; margin-top: 8px; padding: 14px; font-size: 15px; }
</style>
