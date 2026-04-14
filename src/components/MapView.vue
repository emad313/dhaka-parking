<template>
  <div ref="mapEl" class="map"></div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import L from 'leaflet'
import { initDB, getParkings } from '../api/db'
import '../api/mockServer'

const emit = defineEmits(['mapClick'])
const props = defineProps({ filters: Object, search: String, refreshKey: Number })
const mapEl = ref(null)
let map, markersLayer

function createMarkerHtml(p) {
  const typeClass = p.type === 'paid' ? 'paid' : 'free'
  const cat = p.category || ''
  const initials = p.name ? p.name.split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase() : 'P'
  return `<div class="parking-marker ${typeClass} ${cat}"><div class="pin"><span class="pin-label">${initials}</span></div></div>`
}

async function loadMarkers() {
  await initDB()
  const parks = await getParkings({ approvedOnly: props.filters?.approvedOnly !== false, filters: props.filters, search: props.search })
  markersLayer.clearLayers()
  parks.forEach(p => {
    const html = createMarkerHtml(p)
    const icon = L.divIcon({ className: 'parking-div-icon', html, iconSize: [44,54], iconAnchor: [22,54] })
    const marker = L.marker([p.lat, p.lng], { icon })
    const thumb = (p.image || p.photo) ? `<img src="${p.image || p.photo}" class="popup-thumb" />` : ''
    const popupHtml = `<div class="popup-content"><div class="popup-header">${thumb}<div class="popup-info"><strong class="popup-title">${p.name}</strong><div class="meta">${p.type} • ${p.category}</div><div class="address">${p.address || ''}</div></div></div><p class="desc">${p.description || ''}</p><div class="comments" id="comments-${p.id}">Loading comments...</div><div class="add-comment"><input id="comment-input-${p.id}" placeholder="Add a comment" /><button id="comment-btn-${p.id}">Add</button></div></div>`
    marker.bindPopup(popupHtml, { maxWidth: 320, className: 'parking-popup' })
    marker.on('popupopen', async () => {
      const res = await fetch('/api/parkings/'+p.id+'/comments')
      const data = await res.json()
      const el = document.getElementById('comments-'+p.id)
      if (el) el.innerHTML = data.length ? data.map(c=>`<div class="comment-item">${c.comment}</div>`).join('') : '<em>No comments</em>'
      const input = document.getElementById('comment-input-'+p.id)
      const btn = document.getElementById('comment-btn-'+p.id)
      if (btn) {
        btn.onclick = async () => {
          const v = input.value && input.value.trim()
          if (!v) return
          await fetch(`/api/parkings/${p.id}/comments`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ comment: v }) })
          input.value = ''
          const r2 = await fetch('/api/parkings/'+p.id+'/comments')
          const d2 = await r2.json()
          if (el) el.innerHTML = d2.length ? d2.map(c=>`<div class="comment-item">${c.comment}</div>`).join('') : '<em>No comments</em>'
        }
      }
    })
    markersLayer.addLayer(marker)
  })
}

onMounted(async () => {
  await initDB()
  map = L.map(mapEl.value, { zoomControl: true }).setView([23.8103, 90.4125], 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map)
  markersLayer = L.layerGroup().addTo(map)
  map.on('click', e => emit('mapClick', { lat: e.latlng.lat, lng: e.latlng.lng }))
  L.control.scale({ imperial: false }).addTo(map)
  await loadMarkers()
})

watch(() => [props.filters, props.search, props.refreshKey], () => { loadMarkers() }, { deep:true })
</script>

<style scoped>
.map { width:100%; height:100%; border-radius:8px; overflow:hidden; }
</style>
