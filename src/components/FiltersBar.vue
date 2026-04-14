<template>
  <div class="flex flex-col sm:flex-row items-center gap-3 w-full">
    <div class="flex-1 w-full">
      <input
        v-model="localSearch"
        @input="updateSearch"
        placeholder="Search by name, address..."
        class="w-full p-2 rounded-lg border border-gray-200 focus:outline-none"
      />
    </div>
    <div class="flex flex-wrap gap-2">
      <button :class="['px-3 py-1 rounded-full text-sm font-semibold', selectedType==='all' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-800']" @click="selectType('all')">All</button>
      <button :class="['px-3 py-1 rounded-full text-sm font-semibold', selectedType==='free' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800']" @click="selectType('free')">Free</button>
      <button :class="['px-3 py-1 rounded-full text-sm font-semibold', selectedType==='paid' ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-800']" @click="selectType('paid')">Paid</button>
      <button :class="['px-3 py-1 rounded-full text-sm font-semibold', selectedCategory==='open' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800']" @click="selectCategory('open')">Open</button>
      <button :class="['px-3 py-1 rounded-full text-sm font-semibold', selectedCategory==='indoor' ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-800']" @click="selectCategory('indoor')">Indoor</button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
const props = defineProps({ modelValue: Object })
const emit = defineEmits(['update:modelValue','search'])
const localSearch = ref(props.modelValue?.search || '')
const selectedType = ref(props.modelValue?.paid || 'all')
const selectedCategory = ref(props.modelValue?.category || null)

watch([selectedType, selectedCategory], () => {
  emit('update:modelValue', {
    paid: selectedType.value === 'all' ? null : selectedType.value,
    category: selectedCategory.value || null,
    approvedOnly: props.modelValue?.approvedOnly !== false
  })
}, { immediate:true })

function selectType(t) { selectedType.value = t }
function selectCategory(c) { selectedCategory.value = (selectedCategory.value === c ? null : c) }
function updateSearch() { emit('search', localSearch.value) }
function btnClass(active) { return [
  'px-3 py-2 rounded-full text-sm font-semibold',
  active ? 'bg-cyan-500 text-white' : 'bg-white border border-gray-200 text-gray-700'
] }
</script>
