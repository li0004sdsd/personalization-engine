<template>
  <div id="app">
    <nav v-if="auth.isLoggedIn" class="sidebar">
      <div class="logo">PersonaEngine</div>
      <router-link to="/dashboard">Dashboard</router-link>
      <router-link to="/users">Users</router-link>
      <router-link to="/rules">Rules</router-link>
      <router-link to="/content">Content Delivery</router-link>
      <router-link to="/analytics">Analytics</router-link>
      <button class="logout-btn" @click="auth.logout(); $router.push('/login')">Logout</button>
    </nav>
    <main :class="{ 'with-sidebar': auth.isLoggedIn }">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f0f2f5; color: #1a1a2e; }
#app { display: flex; min-height: 100vh; }
.sidebar { width: 220px; background: #1a1a2e; color: #fff; display: flex; flex-direction: column; padding: 24px 0; position: fixed; top: 0; left: 0; height: 100vh; z-index: 100; }
.logo { font-size: 18px; font-weight: 700; padding: 0 24px 24px; color: #6c63ff; border-bottom: 1px solid #2a2a4e; }
.sidebar a { padding: 12px 24px; color: #a0aec0; text-decoration: none; font-size: 14px; transition: all 0.2s; }
.sidebar a:hover, .sidebar a.router-link-active { background: #2a2a4e; color: #fff; border-left: 3px solid #6c63ff; }
.logout-btn { margin-top: auto; background: none; border: none; color: #fc8181; padding: 12px 24px; text-align: left; cursor: pointer; font-size: 14px; }
.logout-btn:hover { background: #2a2a4e; }
main { flex: 1; padding: 32px; }
main.with-sidebar { margin-left: 220px; }
.card { background: #fff; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 24px; }
.btn { padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; font-size: 14px; font-weight: 600; transition: all 0.2s; }
.btn-primary { background: #6c63ff; color: #fff; }
.btn-primary:hover { background: #5a52e0; }
.btn-danger { background: #fc8181; color: #fff; }
.btn-danger:hover { background: #f56565; }
.btn-secondary { background: #e2e8f0; color: #4a5568; }
.btn-secondary:hover { background: #cbd5e0; }
h1 { font-size: 24px; font-weight: 700; margin-bottom: 24px; }
h2 { font-size: 18px; font-weight: 600; margin-bottom: 16px; }
.input { width: 100%; padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; outline: none; }
.input:focus { border-color: #6c63ff; box-shadow: 0 0 0 3px rgba(108,99,255,0.1); }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #f0f2f5; font-size: 14px; }
th { font-weight: 600; color: #718096; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
tr:hover td { background: #f7fafc; }
.tag { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
.tag-green { background: #c6f6d5; color: #276749; }
.tag-red { background: #fed7d7; color: #9b2c2c; }
.tag-blue { background: #bee3f8; color: #2c5282; }
.tag-purple { background: #e9d8fd; color: #553c9a; }
.stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { background: #fff; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.stat-label { font-size: 12px; color: #718096; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
.stat-value { font-size: 28px; font-weight: 700; color: #1a1a2e; margin-top: 4px; }
.stat-sub { font-size: 12px; color: #a0aec0; margin-top: 4px; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 999; }
.modal { background: #fff; border-radius: 16px; padding: 32px; width: 600px; max-height: 80vh; overflow-y: auto; }
.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 600; color: #4a5568; margin-bottom: 6px; }
select.input { appearance: none; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
</style>
