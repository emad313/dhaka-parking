<template>
  <div class="map-area relative map-full">
    <MapView @mapClick="onMapClick" :filters="filters" :search="search" :refreshKey="refreshKey"/>

    <div class="absolute top-4 left-4 z-50">
      <FiltersBar v-model="filters" @search="onSearch" />
    </div>

    <div class="absolute top-4 left-1/2 -translate-x-1/2 z-50">
      <StatsBar :refreshKey="refreshKey" />
    </div>

    <button class="fixed bottom-6 right-6 z-50 bg-cyan-400 text-teal-900 font-bold px-4 py-3 rounded-lg shadow-lg" @click="openModal">+ Submit Parking</button>

    <Modal v-if="showModal" @close="closeModal">
      <SubmissionForm :coords="modalCoords" @submitted="onSubmitted" @close="closeModal" />
    </Modal>
  </div>
</template>

<script setup>
import { inject, ref } from 'vue'
import MapView from '../components/MapView.vue'
import FiltersBar from '../components/FiltersBar.vue'
import StatsBar from '../components/StatsBar.vue'
import Modal from '../components/Modal.vue'
import SubmissionForm from '../components/SubmissionForm.vue'

const filters = inject('filters')
const search = inject('search')
const refreshKey = inject('refreshKey')

const showModal = ref(false)
const modalCoords = ref(null)

function onMapClick(coords) { modalCoords.value = coords; showModal.value = true }
function openModal() { showModal.value = true }
function closeModal() { showModal.value = false; modalCoords.value = null }
function onSubmitted() { refreshKey.value++; closeModal() }
function onSearch(val) { search.value = val }
</script>
