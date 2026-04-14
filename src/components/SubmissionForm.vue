<template>
  <div class="submission-form">
    <h3 class="text-xl font-bold mb-3">Submit Parking Spot</h3>
    <form @submit.prevent="submit" class="space-y-3">
      <div>
        <label class="block text-sm font-medium">Name</label>
        <input v-model="form.name" required class="mt-1 block w-full rounded-md border border-gray-200 shadow-sm p-2" />
      </div>
      <div class="flex gap-3">
        <div class="flex-1">
          <label class="block text-sm font-medium">Type</label>
          <select v-model="form.type" class="mt-1 block w-full rounded-md border border-gray-200 p-2">
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
        </div>
        <div class="flex-1">
          <label class="block text-sm font-medium">Category</label>
          <select v-model="form.category" class="mt-1 block w-full rounded-md border border-gray-200 p-2">
            <option value="open">Open</option>
            <option value="indoor">Indoor</option>
            <option value="mall">Mall</option>
          </select>
        </div>
      </div>
      <div>
        <label class="block text-sm font-medium">Address</label>
        <input v-model="form.address" class="mt-1 block w-full rounded-md border border-gray-200 p-2" />
      </div>
      <div>
        <label class="block text-sm font-medium">Description</label>
        <textarea v-model="form.description" class="mt-1 block w-full rounded-md border border-gray-200 p-2"></textarea>
      </div>
      <div>
        <label class="block text-sm font-medium">Photo (optional)</label>
        <input type="file" @change="onFile" accept="image/*" class="mt-1" />
        <div v-if="form.image" class="mt-2">
          <img :src="form.image" class="w-36 h-24 object-cover rounded-md shadow-sm" />
        </div>
      </div>
      <div class="flex justify-end gap-3 mt-4">
        <button type="button" @click="$emit('close')" class="px-4 py-2 rounded-md border text-sm">Cancel</button>
        <button type="submit" class="px-4 py-2 rounded-md bg-cyan-600 text-white font-semibold shadow-md">Submit</button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
const props = defineProps({ coords: Object })
const emit = defineEmits(['close','submitted'])

const form = ref({ name:'', type:'free', category:'open', address:'', description:'', lat: null, lng: null, image: null })

watch(() => props.coords, (c) => { if (c) { form.value.lat = c.lat; form.value.lng = c.lng } }, { immediate:true })

function onFile(e) {
  const f = e.target.files[0]
  if (!f) return
  const reader = new FileReader()
  reader.onload = (ev) => { form.value.image = ev.target.result }
  reader.readAsDataURL(f)
}

async function submit() {
  if (!form.value.lat || !form.value.lng) { alert('Pick a location on the map first (click map).'); return }
  await fetch('/api/parkings', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ ...form.value, status: 'pending' }) })
  alert('Submitted for moderation.')
  emit('submitted')
}
</script>
