<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6 relative ring-1 ring-black/5">
      <button class="absolute top-3 right-3 text-gray-500 hover:bg-gray-100 rounded-full p-2" @click="$emit('close')">✕</button>
      <div class="w-12 h-1 bg-gray-100 rounded-full absolute -top-3 left-1/2 -translate-x-1/2"></div>
      <slot />
    </div>
  </div>
</template>

<script setup>
</script>
