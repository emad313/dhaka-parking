<template>
  <div class="statsbar p-4 rounded-xl shadow-lg bg-white/95 backdrop-blur-md">
    <div class="flex gap-6 items-center">
      <div class="text-center px-3">
        <div class="text-xs text-gray-500 uppercase">Total</div>
        <div class="text-2xl font-extrabold">{{ stats.total }}</div>
      </div>
      <div class="text-center px-3">
        <div class="text-xs text-gray-500 uppercase">Free</div>
        <div class="text-2xl font-extrabold text-green-600">{{ stats.free }}</div>
      </div>
      <div class="text-center px-3">
        <div class="text-xs text-gray-500 uppercase">Paid</div>
        <div class="text-2xl font-extrabold text-amber-600">{{ stats.paid }}</div>
      </div>
      <div class="text-center px-3">
        <div class="text-xs text-gray-500 uppercase">Open</div>
        <div class="text-2xl font-extrabold text-sky-600">{{ stats.open }}</div>
      </div>
      <div class="text-center px-3">
        <div class="text-xs text-gray-500 uppercase">Indoor</div>
        <div class="text-2xl font-extrabold text-slate-600">{{ stats.indoor }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { getParkings } from '../api/db'

const props = defineProps({ refreshKey: Number })
const stats = ref({ total: 0, free: 0, paid: 0, open: 0, indoor: 0 })

async function loadStats() {
  const parks = await getParkings({ approvedOnly: true })
  stats.value.total = parks.length
  stats.value.free = parks.filter(p => p.type === 'free').length
  stats.value.paid = parks.filter(p => p.type === 'paid').length
  stats.value.open = parks.filter(p => p.category === 'open').length
  stats.value.indoor = parks.filter(p => p.category === 'indoor' || p.category === 'mall').length
}

onMounted(loadStats)
watch(() => props.refreshKey, () => { loadStats() })
</script>
