// Counties + towns covered by the prototype seed data, with town-level
// coordinates used to place map pins (a little jitter is added per listing).
export const COUNTIES = [
  {
    name: 'Nairobi',
    center: [-1.2864, 36.8172],
    towns: [
      { name: 'CBD', lat: -1.2864, lng: 36.8172 },
      { name: 'Westlands', lat: -1.2658, lng: 36.8091 },
      { name: 'Kilimani', lat: -1.2921, lng: 36.7836 },
      { name: 'Kileleshwa', lat: -1.2837, lng: 36.784 },
      { name: 'Lavington', lat: -1.288, lng: 36.776 },
      { name: 'Karen', lat: -1.3193, lng: 36.707 },
      { name: 'Eastleigh', lat: -1.2754, lng: 36.8463 },
      { name: 'Embakasi', lat: -1.3183, lng: 36.8696 },
    ],
  },
  {
    name: 'Mombasa',
    center: [-4.0435, 39.6682],
    towns: [
      { name: 'Nyali', lat: -4.0225, lng: 39.689 },
      { name: 'Old Town', lat: -4.062, lng: 39.667 },
      { name: 'Bamburi', lat: -3.987, lng: 39.686 },
      { name: 'Likoni', lat: -4.083, lng: 39.666 },
    ],
  },
  {
    name: 'Kisumu',
    center: [-0.0917, 34.768],
    towns: [
      { name: 'Kisumu City', lat: -0.0917, lng: 34.768 },
      { name: 'Milimani', lat: -0.103, lng: 34.774 },
      { name: 'Kondele', lat: -0.079, lng: 34.761 },
    ],
  },
  {
    name: 'Nakuru',
    center: [-0.3031, 36.08],
    towns: [
      { name: 'Nakuru City', lat: -0.3031, lng: 36.08 },
      { name: 'Naivasha', lat: -0.716, lng: 36.436 },
      { name: 'Njoro', lat: -0.337, lng: 35.938 },
    ],
  },
  {
    name: 'Uasin Gishu',
    center: [0.5143, 35.2698],
    towns: [
      { name: 'Eldoret', lat: 0.5143, lng: 35.2698 },
      { name: 'Ziwa', lat: 0.678, lng: 35.321 },
    ],
  },
  {
    name: 'Kiambu',
    center: [-1.1714, 36.8356],
    towns: [
      { name: 'Thika', lat: -1.0332, lng: 37.0693 },
      { name: 'Ruiru', lat: -1.1463, lng: 36.961 },
      { name: 'Limuru', lat: -1.113, lng: 36.643 },
      { name: 'Kikuyu', lat: -1.246, lng: 36.663 },
    ],
  },
  {
    name: 'Machakos',
    center: [-1.5177, 37.2634],
    towns: [
      { name: 'Machakos Town', lat: -1.5177, lng: 37.2634 },
      { name: 'Athi River', lat: -1.4656, lng: 36.9785 },
      { name: 'Syokimau', lat: -1.397, lng: 36.908 },
    ],
  },
  {
    name: 'Kilifi',
    center: [-3.6305, 39.8499],
    towns: [
      { name: 'Malindi', lat: -3.217, lng: 40.117 },
      { name: 'Watamu', lat: -3.36, lng: 40.013 },
      { name: 'Kilifi Town', lat: -3.6305, lng: 39.8499 },
    ],
  },
  {
    name: 'Kajiado',
    center: [-1.397, 36.753],
    towns: [
      { name: 'Ngong', lat: -1.364, lng: 36.651 },
      { name: 'Ongata Rongai', lat: -1.397, lng: 36.753 },
      { name: 'Kitengela', lat: -1.473, lng: 36.952 },
    ],
  },
  {
    name: 'Nyeri',
    center: [-0.4201, 36.9476],
    towns: [
      { name: 'Nyeri Town', lat: -0.4201, lng: 36.9476 },
      { name: 'Nanyuki', lat: 0.006, lng: 37.073 },
    ],
  },
]

const countyMap = new Map(COUNTIES.map((c) => [c.name, c]))
export const countyByName = (name) => countyMap.get(name)

export const townsForCounty = (name) => {
  const c = countyByName(name)
  return c ? c.towns.map((t) => t.name) : []
}

export const townCoords = (countyName, townName) => {
  const c = countyByName(countyName)
  if (!c) return null
  const t = c.towns.find((t) => t.name === townName)
  return t ? [t.lat, t.lng] : c.center
}

// All town names present in the dataset (fallback for the Town dropdown
// when no county is selected).
export const ALL_TOWNS = [...new Set(COUNTIES.flatMap((c) => c.towns.map((t) => t.name)))].sort()
