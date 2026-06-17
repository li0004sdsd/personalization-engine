<template>
  <div>
    <div class="page-header">
      <h1>User Profile</h1>
      <router-link to="/users" class="btn btn-secondary">Back</router-link>
    </div>
    <div v-if="user" class="card">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
        <div>
          <div class="form-group">
            <label>Name</label>
            <div style="font-size:16px;font-weight:600">{{ user.name }}</div>
          </div>
          <div class="form-group">
            <label>Email</label>
            <div>{{ user.email }}</div>
          </div>
          <div class="form-group">
            <label>Age</label>
            <input class="input" v-model.number="form.age" type="number" placeholder="e.g. 28" />
          </div>
          <div class="form-group">
            <label>Gender</label>
            <select class="input" v-model="form.gender">
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group">
            <label>Segment</label>
            <input class="input" v-model="form.segment" placeholder="e.g. high-value" />
          </div>
        </div>
        <div>
          <div class="form-group">
            <label>Interests (comma-separated)</label>
            <input class="input" v-model="interestsStr" placeholder="sports, tech, fashion" />
          </div>
          <div class="form-group">
            <label>Browsing Categories (comma-separated)</label>
            <input class="input" v-model="browsingStr" placeholder="electronics, shoes" />
          </div>
          <div class="form-group">
            <label>Purchase History (JSON array)</label>
            <textarea class="input" v-model="purchaseStr" rows="5" placeholder='[{"productId":"p1","category":"electronics","amount":199,"date":"2024-01-15"}]'></textarea>
          </div>
        </div>
      </div>
      <div v-if="error" class="error-msg">{{ error }}</div>
      <div v-if="success" class="success-msg">Profile updated successfully</div>
      <button class="btn btn-primary" @click="save" :disabled="saving">{{ saving ? 'Saving...' : 'Save Profile' }}</button>
    </div>
    <div v-if="deliveries.length" class="card">
      <h2>Recent Content Deliveries</h2>
      <table>
        <thead><tr><th>Content</th><th>Offer</th><th>Control</th><th>Clicked</th><th>Converted</th><th>Date</th></tr></thead>
        <tbody>
          <tr v-for="d in deliveries" :key="d.id">
            <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ d.content }}</td>
            <td>{{ d.offer || '-' }}</td>
            <td><span :class="['tag', d.isControl ? 'tag-blue' : 'tag-purple']">{{ d.isControl ? 'Control' : 'Variant' }}</span></td>
            <td><span :class="['tag', d.clicked ? 'tag-green' : 'tag-red']">{{ d.clicked ? 'Yes' : 'No' }}</span></td>
            <td><span :class="['tag', d.converted ? 'tag-green' : 'tag-red']">{{ d.converted ? 'Yes' : 'No' }}</span></td>
            <td>{{ new Date(d.deliveredAt).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { usersApi } from '@/api/users'
import { contentApi } from '@/api/content'

const route = useRoute()
const userId = Number(route.params.id)
const user = ref<any>(null)
const deliveries = ref<any[]>([])
const error = ref('')
const success = ref(false)
const saving = ref(false)

const form = ref({ age: null as number | null, gender: '', segment: '' })
const interestsStr = ref('')
const browsingStr = ref('')
const purchaseStr = ref('')

onMounted(async () => {
  user.value = await usersApi.getOne(userId) as any
  form.value.age = user.value.age
  form.value.gender = user.value.gender || ''
  form.value.segment = user.value.segment || ''
  interestsStr.value = (user.value.interests || []).join(', ')
  browsingStr.value = (user.value.browsingCategories || []).join(', ')
  purchaseStr.value = user.value.purchaseHistory ? JSON.stringify(user.value.purchaseHistory, null, 2) : ''
  deliveries.value = await contentApi.getDeliveries(userId) as any[]
})

async function save() {
  error.value = ''
  success.value = false
  saving.value = true
  try {
    let purchaseHistory = []
    if (purchaseStr.value.trim()) {
      purchaseHistory = JSON.parse(purchaseStr.value)
    }
    await usersApi.updateProfile(userId, {
      age: form.value.age,
      gender: form.value.gender || null,
      segment: form.value.segment || null,
      interests: interestsStr.value.split(',').map(s => s.trim()).filter(Boolean),
      browsingCategories: browsingStr.value.split(',').map(s => s.trim()).filter(Boolean),
      purchaseHistory,
    })
    success.value = true
  } catch (e: any) {
    error.value = e?.message || 'Failed to save'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.error-msg { background: #fed7d7; color: #9b2c2c; padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 12px; }
.success-msg { background: #c6f6d5; color: #276749; padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 12px; }
textarea.input { resize: vertical; }
</style>
