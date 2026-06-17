<template>
  <div>
    <div class="page-header">
      <h1>Personalization Rules</h1>
      <button class="btn btn-primary" @click="openCreate">+ New Rule</button>
    </div>
    <div class="card">
      <table>
        <thead><tr><th>Name</th><th>Conditions</th><th>Variants</th><th>Logic</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          <tr v-for="r in rules" :key="r.id">
            <td>{{ r.name }}</td>
            <td>{{ r.conditions?.length || 0 }} condition(s)</td>
            <td>{{ r.variants?.length || 0 }} variant(s)</td>
            <td><span class="tag tag-blue">{{ r.conditionLogic }}</span></td>
            <td>{{ r.priority }}</td>
            <td><span :class="['tag', r.isActive ? 'tag-green' : 'tag-red']">{{ r.isActive ? 'Active' : 'Inactive' }}</span></td>
            <td style="display:flex;gap:8px">
              <button class="btn btn-secondary" style="padding:6px 12px;font-size:12px" @click="openEdit(r)">Edit</button>
              <button class="btn btn-danger" style="padding:6px 12px;font-size:12px" @click="remove(r.id)">Delete</button>
            </td>
          </tr>
          <tr v-if="!rules.length"><td colspan="7" style="text-align:center;color:#a0aec0">No rules yet. Create your first rule.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="modal-overlay" v-if="showModal" @click.self="showModal = false">
      <div class="modal">
        <h2>{{ editing ? 'Edit Rule' : 'New Rule' }}</h2>
        <div class="form-group">
          <label>Name</label>
          <input class="input" v-model="form.name" placeholder="Rule name" />
        </div>
        <div class="form-group">
          <label>Description</label>
          <input class="input" v-model="form.description" placeholder="Optional description" />
        </div>
        <div class="form-group">
          <label>Condition Logic</label>
          <select class="input" v-model="form.conditionLogic">
            <option value="AND">AND (all conditions must match)</option>
            <option value="OR">OR (any condition must match)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Priority (higher = evaluated first)</label>
          <input class="input" type="number" v-model.number="form.priority" />
        </div>
        <div class="form-group">
          <label><input type="checkbox" v-model="form.isActive" /> Active</label>
        </div>
        <div class="form-group">
          <label><input type="checkbox" v-model="form.controlGroup" /> Control Group (no personalization applied)</label>
        </div>

        <div style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <label style="font-size:13px;font-weight:600;color:#4a5568">Conditions</label>
            <button class="btn btn-secondary" style="padding:4px 12px;font-size:12px" @click="addCondition">+ Add</button>
          </div>
          <div v-for="(c, i) in form.conditions" :key="i" style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:8px;margin-bottom:8px;align-items:center">
            <input class="input" v-model="c.attribute" placeholder="attribute (e.g. age, gender)" />
            <select class="input" v-model="c.operator">
              <option value="eq">equals</option>
              <option value="gt">greater than</option>
              <option value="lt">less than</option>
              <option value="gte">>=</option>
              <option value="lte"><=</option>
              <option value="contains">contains</option>
              <option value="in">in list</option>
            </select>
            <input class="input" v-model="c.value" placeholder="value" />
            <button class="btn btn-danger" style="padding:6px 10px;font-size:12px" @click="form.conditions.splice(i, 1)">X</button>
          </div>
        </div>

        <div style="margin-bottom:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <label style="font-size:13px;font-weight:600;color:#4a5568">Variants</label>
            <button class="btn btn-secondary" style="padding:4px 12px;font-size:12px" @click="addVariant">+ Add</button>
          </div>
          <div v-for="(v, i) in form.variants" :key="i" style="border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin-bottom:8px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
              <div><label style="font-size:12px;color:#718096">Variant ID</label><input class="input" v-model="v.id" /></div>
              <div><label style="font-size:12px;color:#718096">Name</label><input class="input" v-model="v.name" /></div>
            </div>
            <div class="form-group"><label style="font-size:12px;color:#718096">Content Message</label><input class="input" v-model="v.content" placeholder="Personalized message" /></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <div><label style="font-size:12px;color:#718096">Offer</label><input class="input" v-model="v.offer" placeholder="e.g. 20% off" /></div>
              <div><label style="font-size:12px;color:#718096">Weight</label><input class="input" type="number" v-model.number="v.weight" /></div>
            </div>
            <button class="btn btn-danger" style="padding:4px 10px;font-size:12px;margin-top:8px" @click="form.variants.splice(i, 1)">Remove</button>
          </div>
        </div>

        <div v-if="formError" class="error-msg">{{ formError }}</div>
        <div style="display:flex;gap:12px;justify-content:flex-end">
          <button class="btn btn-secondary" @click="showModal = false">Cancel</button>
          <button class="btn btn-primary" @click="saveRule" :disabled="saving">{{ saving ? 'Saving...' : 'Save Rule' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { rulesApi } from '@/api/rules'

const rules = ref<any[]>([])
const showModal = ref(false)
const editing = ref<any>(null)
const saving = ref(false)
const formError = ref('')

const emptyForm = () => ({
  name: '', description: '', conditionLogic: 'AND', priority: 0,
  isActive: true, controlGroup: false,
  conditions: [{ attribute: '', operator: 'eq', value: '' }],
  variants: [{ id: 'v1', name: 'Variant A', content: '', offer: '', weight: 1 }],
})

const form = ref(emptyForm())

onMounted(load)

async function load() {
  rules.value = await rulesApi.getAll() as any[]
}

function openCreate() {
  editing.value = null
  form.value = emptyForm()
  formError.value = ''
  showModal.value = true
}

function openEdit(r: any) {
  editing.value = r
  form.value = JSON.parse(JSON.stringify(r))
  formError.value = ''
  showModal.value = true
}

function addCondition() {
  form.value.conditions.push({ attribute: '', operator: 'eq', value: '' })
}

function addVariant() {
  const n = form.value.variants.length + 1
  form.value.variants.push({ id: `v${n}`, name: `Variant ${String.fromCharCode(64 + n)}`, content: '', offer: '', weight: 1 })
}

async function saveRule() {
  formError.value = ''
  saving.value = true
  try {
    const payload = { ...form.value }
    if (editing.value) {
      await rulesApi.update(editing.value.id, payload)
    } else {
      await rulesApi.create(payload)
    }
    showModal.value = false
    await load()
  } catch (e: any) {
    formError.value = e?.message || 'Failed to save rule'
  } finally {
    saving.value = false
  }
}

async function remove(id: number) {
  if (!confirm('Delete this rule?')) return
  await rulesApi.remove(id)
  await load()
}
</script>

<style scoped>
.error-msg { background: #fed7d7; color: #9b2c2c; padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 12px; }
</style>
