<template>
  <div class="admin-panel">
    <h3 class="text-lg font-bold mb-4">Pending Submissions</h3>
    <div v-if="loading" class="text-sm text-gray-500">Loading...</div>
    <ul class="space-y-3">
      <li v-for="p in pending" :key="p.id" class="p-4 border rounded-md bg-white shadow-sm">
        <div class="flex justify-between items-start">
          <div>
            <div class="font-semibold">{{p.name}}</div>
            <div class="text-sm text-gray-600">{{p.type}} • {{p.category}}</div>
          </div>
          <div class="flex gap-2">
            <button class="px-3 py-1 rounded-md bg-green-100 text-green-700" @click="approve(p.id)">Approve</button>
            <button class="px-3 py-1 rounded-md bg-red-50 text-red-600" @click="remove(p.id)">Delete</button>
          </div>
        </div>
        <div class="mt-2 text-sm text-gray-700">{{p.address}}</div>
        <div class="mt-2 text-sm text-gray-600">{{p.description}}</div>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const emit = defineEmits(['approved'])
const pending = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  const res = await fetch('/api/parkings?status=pending')
  pending.value = await res.json()
  loading.value = false
}
async function approve(id) {
  await fetch(`/api/parkings/${id}/approve`, { method: 'POST' })
  await load()
  emit('approved')
}
async function remove(id) {
  await fetch(`/api/parkings/${id}`, { method: 'DELETE' })
  await load()
  emit('approved')
}
onMounted(load)
</script>
