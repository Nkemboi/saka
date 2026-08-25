import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import { categoryById } from '../data/categories'

// Leaflet map with marker clustering. Country zoom shows tidy count bubbles;
// zooming in resolves them into category-coloured dots.
export default function MapView({
  listings,
  onSelect,
  activeId = null,
  fit = true,
  cluster = true,
  center = [0.2, 37.9],
  zoom = 6,
  className = '',
}) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)
  const markersRef = useRef(new Map())
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  useEffect(() => {
    if (!elRef.current) return
    const map = L.map(elRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
      minZoom: 5,
      maxZoom: 17,
      worldCopyJump: false,
    })
    map.setView(center, zoom)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (layerRef.current) map.removeLayer(layerRef.current)
    markersRef.current.clear()

    const group = cluster
      ? L.markerClusterGroup({
          showCoverageOnHover: false,
          maxClusterRadius: 54,
          spiderfyOnMaxZoom: true,
          iconCreateFunction: (c) => {
            const count = c.getChildCount()
            const size = count < 10 ? 38 : count < 25 ? 46 : 56
            return L.divIcon({
              html: `<div class="sk-cluster${count >= 25 ? ' is-many' : ''}" style="font-size:${count < 10 ? 12 : 14}px">${count}</div>`,
              className: 'sk-cluster-wrap',
              iconSize: [size, size],
            })
          },
        })
      : L.layerGroup()

    for (const l of listings) {
      const cat = categoryById(l.category)
      const icon = L.divIcon({
        className: 'sk-marker',
        html: `<span class="sk-dot" style="--c:${cat?.color || '#14704C'}"></span>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      })
      const m = L.marker([l.lat, l.lng], { icon, title: l.name, keyboard: false })
      m.on('click', () => onSelectRef.current?.(l))
      markersRef.current.set(l.id, m)
      group.addLayer(m)
    }
    layerRef.current = group
    map.addLayer(group)

    if (fit && listings.length) {
      const bounds = L.latLngBounds(listings.map((l) => [l.lat, l.lng]))
      map.fitBounds(bounds.pad(0.22), { maxZoom: cluster ? 13 : 15 })
    }
  }, [listings, cluster, fit])

  useEffect(() => {
    for (const [id, m] of markersRef.current) {
      const el = m.getElement?.()
      if (el) el.classList.toggle('is-active', id === activeId)
    }
  }, [activeId])

  return <div ref={elRef} className={className} role="application" aria-label="Map of business locations" />
}
