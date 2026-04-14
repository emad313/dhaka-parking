<template>
  <div id="app" class="app-root">
    <section class="hero">
      <div class="inner">
        <div class="flex items-center justify-center gap-4">
          <div class="w-14 h-14 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg">P</div>
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">Dhaka Parking Finder</h1>
        </div>
        <p class="text-white/85 mt-3 text-lg sm:text-base max-w-2xl mx-auto">Find free and paid parking spots across Dhaka. Community-driven, map-based discovery.</p>
        <div class="mt-4"><button class="btn-cta px-6 py-3 text-lg">Explore Map</button></div>
      </div>
    </section>

    <nav class="sticky top-0 z-40 bg-white/80 backdrop-blur-sm shadow">
      <div class="max-w-7xl mx-auto flex items-center gap-4 px-6 py-2">
        <div class="flex items-center gap-3 font-semibold text-slate-800">
          <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white font-bold">P</div>
          <router-link to="/" class="text-lg font-bold">Dhaka Parking Finder</router-link>
        </div>

        <div class="flex-1 px-4">
          <FiltersBar v-model="filters" @search="val => search.value = val" />
        </div>

        <div class="flex items-center gap-3">
          <router-link to="/admin" class="px-3 py-2 rounded-md border text-sm">Admin</router-link>
          <button class="px-4 py-2 bg-cyan-600 text-white rounded-full shadow-md" @click="openModal">+ Submit Parking</button>
        </div>
      </div>
    </nav>

    <main>
      <router-view />
    </main>
    <Modal v-if="showModal" @close="closeModal">
      <SubmissionForm @submitted="() => { refreshKey.value++; closeModal() }" />
    </Modal>
  </div>
 </template>

<script setup>
import { ref, provide } from 'vue'
import FiltersBar from './components/FiltersBar.vue'
import Modal from './components/Modal.vue'
import SubmissionForm from './components/SubmissionForm.vue'

const filters = ref({ paid: null, category: null, approvedOnly: true })
const search = ref('')
const refreshKey = ref(0)
const showModal = ref(false)

provide('filters', filters)
provide('search', search)
provide('refreshKey', refreshKey)

function openModal() { showModal.value = true }
function closeModal() { showModal.value = false }
</script>

<style>
/* small layout adjustments are in main.css */
</style>
