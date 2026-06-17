<template>
  <div>
    <div class="page-header">
      <h1>Content Delivery</h1>
    </div>
    <div class="card">
      <h2>Deliver Personalized Content</h2>
      <p style="color:#718096;font-size:14px;margin-bottom:16px">Select a user and evaluate the rule engine to deliver personalized content.</p>
      <div style="display:flex;gap:12px;align-items:flex-end;margin-bottom:20px">
        <div style="flex:1">
          <label style="font-size:13px;font-weight:600;color:#4a5568;display:block;margin-bottom:6px">User</label>
          <select class="input" v-model.number="selectedUserId">
            <option value="">Select a user...</option>
            <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }} ({{ u.email }})</option>
          </select>
        </div>
        <button class="btn btn-primary" @click="deliver" :disabled="!selectedUserId || delivering">
          {{ delivering ? 'Evaluating...' : 'Deliver Content' }}
        </button>
      </div>
      <div v-if="result" class="result-card">
        <div class="result-label">Delivered Content</div>
        <div class="result-content">{{ result.content }}</div>
        <div v-if="result.offer" class="result-offer">Offer: {{ result.offer }}</div>
        <div class="result-meta">
          <span :class="['tag', result.isControl ? 'tag-blue' : 'tag-purple']">{{ result.isControl ? 'Control Group' : 'Personalized Variant' }}</span>
          <span v-if="result.ruleId" class="tag tag-green" style="margin-left:8px">Rule ID: {{ result.ruleId }}</span>
          <span v-if="result.variantId" class="tag tag-purple" style="margin-left:8px">Variant: {{ result.variantId }}</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:16px">
          <button class="btn btn-secondary" @click="recordClick(result.deliveryId)">Record Click</button>
          <button class="btn btn-primary" @click="recordConversion(result.deliveryId)">Record Conversion</button>
        </div>
        <div v-if="actionMsg" style="margin-top:8px;color:#276749;font-size:13px">{{ actionMsg }}</div>
      </div>
    </div>

    <div class="card">
      <h2>Recent Deliveries</h2>
      <div style="display:flex;gap:12px;align-items:flex-end;margin-bottom:16px">
        <div style="flex:1">
          <select class="input" v-model.number="historyUserId">
            <option value="">Select a user...</option>
            <option v-for="u in users" :key="u.id" :value="u.id">{{ u.name }}</option>
          </select>
        </div>
        <button class="btn btn-secondary" @click="loadHistory">Load History</button>
      </div>
      <table>
        <thead><tr><th>Content</th><th>Offer</th><th>Type</th><th>Rule</th><th>Clicked</th><th>Converted</th><th>Date</th></tr></thead>
        <tbody>
          <tr v-for="d in history" :key="d.id">
            <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ d.content }}</td>
            <td>{{ d.offer || '-' }}</td>
            <td><span :class="['tag', d.isControl ? 'tag-blue' : 'tag-purple']">{{ d.isControl ? 'Control' : 'Variant' }}</span></td>
            <td>{{ d.ruleId || '-' }}</td>
            <td><span :class="['tag', d.clicked ? 'tag-green' : 'tag-red']">{{ d.clicked ? 'Yes' : 'No' }}</span></td>
            <td><span :class="['tag', d.converted ? 'tag-green' : 'tag-red']">{{ d.converted ? 'Yes' : 'No' }}</span></td>
            <td>{{ new Date(d.deliveredAt).toLocaleDateString() }}</td>
          </tr>
          <tr v-if="!history.length"><td colspan="7" style="text-align:center;color:#a0aec0">No deliveries yet</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { usersApi } from '@/api/users'
import { contentApi } from '@/api/content'

const users = ref<any[]>([])
const selectedUserId = ref<number | ''>('')
const historyUserId = ref<number | ''>('')
const delivering = ref(false)
const result = ref<any>(null)
const history = ref<any[]>([])
const actionMsg = ref('')

onMounted(async () => {
  users.value = await usersApi.getAll() as any[]
})

async function deliver() {
  if (!selectedUserId.value) return
  delivering.value = true
  result.value = null
  actionMsg.value = ''
  try {
    result.value = await contentApi.deliverForUser(selectedUserId.value as number)
  } finally {
    delivering.value = false
  }
}

async function recordClick(deliveryId: number) {
  await contentApi.recordClick(deliveryId)
  actionMsg.value = 'Click recorded'
}

async function recordConversion(deliveryId: number) {
  await contentApi.recordConversion(deliveryId)
  actionMsg.value = 'Conversion recorded'
}

async function loadHistory() {
  if (!historyUserId.value) return
  history.value = await contentApi.getDeliveries(historyUserId.value as number) as any[]
}
</script>

<style scoped>
.result-card { background: #f7fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; }
.result-label { font-size: 12px; font-weight: 600; color: #718096; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px; }
.result-content { font-size: 18px; font-weight: 600; color: #1a1a2e; margin-bottom: 8px; }
.result-offer { font-size: 14px; color: #6c63ff; font-weight: 600; margin-bottom: 12px; }
.result-meta { display: flex; align-items: center; }
</style>
