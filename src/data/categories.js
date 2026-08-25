// Category taxonomy for Saka.ke. `color` drives map markers, chips and
// category tiles; `icon` maps to a lucide glyph in components/CategoryIcon.jsx.
export const CATEGORIES = [
  {
    id: 'restaurants',
    name: 'Restaurants & Food',
    short: 'Restaurants',
    icon: 'utensils',
    color: '#D2543A',
    blurb: 'Choma joints, cafés-of-the-coast and fine dining',
    defaultHours: '10:00-22:30',
    media: 'rest',
  },
  {
    id: 'cafes',
    name: 'Cafés & Coffee',
    short: 'Cafés',
    icon: 'coffee',
    color: '#96622F',
    blurb: 'Single-origin Kenyan coffee, tea houses & bakeries',
    defaultHours: '07:00-19:00',
    media: 'cafe',
  },
  {
    id: 'salons',
    name: 'Salons & Spas',
    short: 'Salons',
    icon: 'scissors',
    color: '#C24E86',
    blurb: 'Hair, barbers, nails and day spas',
    defaultHours: '09:00-19:00',
    media: 'salon',
  },
  {
    id: 'hardware',
    name: 'Hardware & Construction',
    short: 'Hardware',
    icon: 'hammer',
    color: '#64748B',
    blurb: 'Cement, steel, timber and site supplies',
    defaultHours: '07:30-17:30',
    media: 'hardware',
  },
  {
    id: 'auto',
    name: 'Auto Repair & Spares',
    short: 'Auto Repair',
    icon: 'wrench',
    color: '#2F7FA3',
    blurb: 'Garages, diagnostics, spares & detailing',
    defaultHours: '08:00-17:30',
    media: 'auto',
  },
  {
    id: 'retail',
    name: 'Retail & Shopping',
    short: 'Retail',
    icon: 'bag',
    color: '#D08A1E',
    blurb: 'Boutiques, textiles, electronics & gifts',
    defaultHours: '09:00-19:00',
    media: 'retail',
  },
  {
    id: 'professional',
    name: 'Professional Services',
    short: 'Professional',
    icon: 'briefcase',
    color: '#3B6BB0',
    blurb: 'Advocates, accountants & consultants',
    defaultHours: '08:30-17:00',
    media: 'prof',
  },
  {
    id: 'health',
    name: 'Health & Wellness',
    short: 'Health',
    icon: 'pulse',
    color: '#159A7A',
    blurb: 'Clinics, pharmacies, gyms & wellness',
    defaultHours: '08:00-20:00',
    media: 'health',
  },
  {
    id: 'hotels',
    name: 'Hotels & Lodging',
    short: 'Hotels',
    icon: 'bed',
    color: '#7E5BD6',
    blurb: 'City stays, beach resorts & safari lodges',
    defaultHours: '00:00-24:00',
    media: 'hotel',
  },
  {
    id: 'education',
    name: 'Education & Training',
    short: 'Education',
    icon: 'cap',
    color: '#4C9A4C',
    blurb: 'Schools, colleges & skills academies',
    defaultHours: '08:00-17:00',
    media: 'edu',
  },
  {
    id: 'tech',
    name: 'Tech & Digital Services',
    short: 'Tech & Digital',
    icon: 'cpu',
    color: '#5A54D9',
    blurb: 'Software studios, ISPs & digital agencies',
    defaultHours: '08:00-18:00',
    media: 'tech',
  },
  {
    id: 'agri',
    name: 'Agriculture & Agribusiness',
    short: 'Agribusiness',
    icon: 'sprout',
    color: '#77932C',
    blurb: 'Farms, agrovet, produce & value-add',
    defaultHours: '07:00-17:00',
    media: 'agri',
  },
]

const byId = new Map(CATEGORIES.map((c) => [c.id, c]))
export const categoryById = (id) => byId.get(id)

// Stock pool for a category — used by the seed galleries and by the
// claim-flow photo picker ("add from Saka library").
export const mediaPoolFor = (id) => {
  const cat = byId.get(id)
  if (!cat) return []
  return [1, 2, 3, 4, 5].map((n) => `media/${cat.media}-${n}.jpg`)
}
