<template>
  <div>
    <div class="page-header">
      <h1>Users</h1>
    </div>
    <div class="card">
      <table>
        <thead>
          <tr><th>ID</th><th>Name</th><th>Email</th><th>Age</th><th>Gender</th><th>Segment</th><th>Interests</th><th>Actions</th></tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>{{ u.id }}</td>
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.age || '-' }}</td>
            <td>{{ u.gender || '-' }}</td>
            <td><span v-if="u.segment" class="tag tag-purple">{{ u.segment }}</span><span v-else>-</span></td>
            <td><span v-for="i in (u.interests || []).slice(0,2)" :key="i" class="tag tag-blue" style="margin-right:4px">{{ i }}</span></td>
            <td><router-link :to="`/users/${u.id}`" class="btn btn-secondary" style="padding:6px 12px;font-size:12px">Edit Profile</router-link></td>
          </tr>
          <tr v-if="!users.length"><td colspan="8" style="text-align:center;color:#a0aec0">No users yet</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { usersApi } from '@/api/users'

const users = ref<any[]>([])

onMounted(async () => {
  users.value = await usersApi.getAll() as any[]
})
</script>
