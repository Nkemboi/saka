// ---------------------------------------------------------------------------
// Saka.ke seed dataset (prototype).
//
// Shaped like the future API response: when the Google Places import and the
// claim-your-listing flow land, this file is simply replaced by a fetch.
// Every listing carries the extensible monetisation flags `featured` and
// `verified` (nothing is paid for yet — they only drive badges/placement).
// ---------------------------------------------------------------------------

import { categoryById } from './categories'
import { townCoords } from './counties'
import { strHash, pick, unitRand } from '../lib/hash'
import imported from './imported.listings.json'

export const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

// Logo chip palettes (the monogram marks are rendered as SVG so they stay
// crisp at any size and can invert against light/dark surfaces).
export const CHIP_COLORS = [
  '#14704C', '#C4462B', '#B06A05', '#3B6BB0', '#7E5BD6', '#159A7A',
  '#C24E86', '#5A54D9', '#96622F', '#2F7FA3', '#0D4733', '#7E2818',
]

const mediaPool = (prefix) => [1, 2, 3, 4, 5].map((n) => `media/${prefix}-${n}.jpg`)

// hours array is Mon..Sun; "00:00-24:00" means open 24 hours.
const std = (cat, { sat, sun } = {}) => {
  const d = categoryById(cat).defaultHours
  const satH = sat === undefined ? d : sat
  const sunH = sun === undefined ? d : sun
  return [d, d, d, d, d, satH, sunH]
}

let n = 0
function L({ name, category, county, town, address, phone, whatsapp = true, description, hours, rating, reviews, featured = false, verified = false, price = 2, tags = [], jx, jy }) {
  n += 1
  const [baseLat, baseLng] = townCoords(county, town) || [-1.2864, 36.8172]
  const h = strHash(name)
  // deterministic pin jitter so siblings in a town don't overlap exactly
  const dx = jx !== undefined ? jx : (unitRand(name + 'x') - 0.5) * 0.011
  const dy = jy !== undefined ? jy : (unitRand(name + 'y') - 0.5) * 0.009
  const cat = categoryById(category)
  const pool = mediaPool(cat.media)
  const start = h % pool.length
  const count = 4 + (h >> 3) % 2 // 4 or 5 photos
  const gallery = Array.from({ length: count }, (_, i) => pool[(start + i) % pool.length])
  return {
    id: `k-${String(n).padStart(3, '0')}`,
    slug: slugify(name),
    source: 'seed',
    name,
    category,
    county,
    town,
    address,
    phone,
    whatsapp,
    description,
    hours: hours || std(category),
    rating,
    reviews,
    featured,
    verified,
    price,
    tags,
    gallery,
    logo: { initials: initialsOf(name), color: pick(CHIP_COLORS, name) },
    lat: +(baseLat + dy).toFixed(5),
    lng: +(baseLng + dx).toFixed(5),
  }
}

export function initialsOf(name) {
  const words = name
    .replace(/&/g, ' ')
    .split(/\s+/)
    .filter((w) => /[a-z0-9]/i.test(w[0]) && !['of', 'and', 'the', 'la', 'la', 'de'].includes(w.toLowerCase()))
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

const SEED = [
  // ─── Nairobi ────────────────────────────────────────────────────────────
  L({
    name: 'Savannah Flame Grill', category: 'restaurants', county: 'Nairobi', town: 'Westlands',
    address: 'Woodvale Grove, Westlands, Nairobi', phone: '0722 481 902',
    description: 'Wood-fired nyama choma and a Swahili-coast menu served in a leafy courtyard off Waiyaki Way. Live acoustic sets on Friday nights.',
    rating: 4.7, reviews: 412, featured: true, verified: true, price: 3,
    tags: ['nyama choma', 'grill', 'courtyard dining', 'live music'],
  }),
  L({
    name: 'Jiko & Stone Kitchen', category: 'restaurants', county: 'Nairobi', town: 'Kilimani',
    address: 'Argwings Kodhek Road, Kilimani, Nairobi', phone: '0733 210 448',
    description: 'A charcoal-kitchen bistro plating modern takes on Kenyan classics — think sous-vide mutura and stone-baked mandazi.',
    rating: 4.5, reviews: 268, verified: true, price: 2,
    tags: ['kenyan cuisine', 'bistro', 'brunch'],
  }),
  L({
    name: 'Karibu Coffee House', category: 'cafes', county: 'Nairobi', town: 'CBD',
    address: 'Kimathi Street, 2nd floor, Nairobi CBD', phone: '0711 902 337',
    description: 'Specialty espresso and Kenyan single-origin pour-overs two floors above Kimathi Street, with a rotating roster of county roasters.',
    rating: 4.8, reviews: 530, featured: true, verified: true, price: 2,
    tags: ['specialty coffee', 'single origin', 'workspace'],
  }),
  L({
    name: 'Jenga Hair Studio', category: 'salons', county: 'Nairobi', town: 'Kilimani',
    address: 'Lenana Road, Kilimani, Nairobi', phone: '0720 774 150',
    description: 'Braids, loc care and protective styles by a senior chair team; book a slot on WhatsApp and skip the queue.',
    rating: 4.9, reviews: 351, featured: true, verified: true, price: 2,
    tags: ['braids', 'locs', 'protective styles'],
  }),
  L({
    name: 'Fade Culture Barbershop', category: 'salons', county: 'Nairobi', town: 'Eastleigh',
    address: 'General Waruinge Street, Eastleigh, Nairobi', phone: '0111 220 913', whatsapp: false,
    description: 'Sharp fades, hot-towel shaves and a resident sneaker-cleaner. Walk-ins welcome, M-Pesa and cash accepted.',
    rating: 4.6, reviews: 190, price: 1,
    tags: ['barber', 'fades', 'walk-in'],
  }),
  L({
    name: 'Tatu Build Mart', category: 'hardware', county: 'Nairobi', town: 'Embakasi',
    address: 'Enterprise Road, Embakasi, Nairobi', phone: '0724 660 218',
    description: 'Cement, steel and timber with same-day site delivery across Nairobi. Trade accounts and quantity-surveyor support available.',
    rating: 4.4, reviews: 146, verified: true, price: 2,
    tags: ['cement', 'steel', 'site delivery'],
  }),
  L({
    name: 'AutoPesa Motors', category: 'auto', county: 'Nairobi', town: 'Embakasi',
    address: 'Mombasa Road, Embakasi, Nairobi', phone: '0728 335 671',
    description: 'Computerised diagnostics, genuine spares and a 6-month workmanship warranty. Free check-up with every full service.',
    rating: 4.5, reviews: 232, verified: true, price: 2,
    tags: ['diagnostics', 'genuine spares', 'warranty'],
  }),
  L({
    name: 'Soko Modern', category: 'retail', county: 'Nairobi', town: 'Westlands',
    address: 'Westlands Square, Mpaka Road, Nairobi', phone: '0732 445 090',
    description: 'A curated boutique stocking East African designers, small-batch leather goods and homeware from Nairobi makers.',
    rating: 4.6, reviews: 178, verified: true, price: 3,
    tags: ['fashion', 'east african designers', 'homeware'],
  }),
  L({
    name: 'Eastleigh Textile Bazaar', category: 'retail', county: 'Nairobi', town: 'Eastleigh',
    address: '11th Street, Eastleigh, Nairobi', phone: '0727 118 264', whatsapp: false,
    description: 'Wholesale and retail fabrics — kitenge, linen and silk — with in-house tailors who turn orders around in 48 hours.',
    rating: 4.3, reviews: 204, price: 1,
    tags: ['fabrics', 'kitenge', 'tailoring'],
  }),
  L({
    name: 'Harambee & Co. Advocates', category: 'professional', county: 'Nairobi', town: 'CBD',
    address: 'Moi Avenue, Barclays Plaza 5th floor, Nairobi', phone: '020 224 8810', whatsapp: false,
    description: 'Conveyancing, commercial contracts and company secretarial work for SMEs. First 30-minute consultation free.',
    rating: 4.7, reviews: 96, verified: true, price: 3,
    tags: ['advocates', 'conveyancing', 'sme legal'],
  }),
  L({
    name: 'Afya Plus Family Clinic', category: 'health', county: 'Nairobi', town: 'Kileleshwa',
    address: 'Githunguri Road, Kileleshwa, Nairobi', phone: '0709 550 100',
    description: 'Family practice with in-house pharmacy, lab and paediatric desk. Open seven days; SHA and major insurers accepted.',
    rating: 4.6, reviews: 287, featured: true, verified: true, price: 2,
    tags: ['clinic', 'pharmacy', 'paediatrics'],
  }),
  L({
    name: 'The Emerald Residency', category: 'hotels', county: 'Nairobi', town: 'CBD',
    address: 'Harry Thuku Road, Nairobi CBD', phone: '0722 340 340',
    description: 'A business hotel with 84 rooms, rooftop breakfast and express check-in, five minutes from KICC and the rail station.',
    rating: 4.4, reviews: 611, verified: true, price: 2,
    tags: ['business hotel', 'rooftop', 'city centre'],
  }),
  L({
    name: 'Elimu Code Institute', category: 'education', county: 'Nairobi', town: 'CBD',
    address: 'Loita Street, Natwest Centre 3rd floor, Nairobi', phone: '0738 902 244', whatsapp: false,
    description: 'Evening and weekend bootcamps in software development, data and UX, with a job-readiness track and mentor network.',
    rating: 4.5, reviews: 129, price: 2,
    tags: ['bootcamp', 'software', 'evening classes'],
  }),
  L({
    name: 'PesaTech Digital Lab', category: 'tech', county: 'Nairobi', town: 'Westlands',
    address: 'Delta Corner Towers, Waiyaki Way, Nairobi', phone: '0716 402 778',
    description: 'Product studio building payments, USSD and merchant tools for African SMEs. Ships with Saba Saba demo Fridays.',
    rating: 4.8, reviews: 88, featured: true, verified: true, price: 3,
    tags: ['software studio', 'payments', 'ussd'],
  }),
  L({
    name: 'Shamba Fresh Organics', category: 'agri', county: 'Nairobi', town: 'Karen',
    address: 'Karen Road, opposite Karen Hub, Nairobi', phone: '0725 617 309',
    description: 'Organic vegetable boxes harvested at dawn in Kajiado and delivered across Nairobi by 4pm. WhatsApp to customise your box.',
    rating: 4.7, reviews: 342, verified: true, price: 2,
    tags: ['organic', 'veg boxes', 'delivery'],
  }),

  // ─── Mombasa ────────────────────────────────────────────────────────────
  L({
    name: 'Bahari Beach Grill', category: 'restaurants', county: 'Mombasa', town: 'Nyali',
    address: 'Links Road, Nyali, Mombasa', phone: '0741 220 981',
    description: 'Charcoal-grilled reef fish and coconut rice with your toes in the sand — sunset dhow views included.',
    rating: 4.8, reviews: 456, featured: true, verified: true, price: 2,
    tags: ['seafood', 'beachfront', 'sunset'],
  }),
  L({
    name: 'Kahawa Za Lamu', category: 'cafes', county: 'Mombasa', town: 'Old Town',
    address: 'Ndia Kuu Road, Old Town, Mombasa', phone: '0736 887 415',
    description: 'Spiced coastal coffee and cardamom tea in a restored Swahili house, with kofia embroidery on the walls.',
    rating: 4.7, reviews: 233, verified: true, price: 1,
    tags: ['swahili coffee', 'heritage house', 'spices'],
  }),
  L({
    name: 'Zawadi Coastal Boutique', category: 'retail', county: 'Mombasa', town: 'Old Town',
    address: 'Bachawy Road, Old Town, Mombasa', phone: '0729 405 116', whatsapp: false,
    description: 'Kikoy, kanga and hand-carved coconut homeware sourced directly from coast artisan cooperatives.',
    rating: 4.5, reviews: 141, price: 2,
    tags: ['kikoy', 'craft', 'artisan'],
  }),
  L({
    name: 'Dhow Harbour Auto Care', category: 'auto', county: 'Mombasa', town: 'Likoni',
    address: 'Likoni Road, Mombasa', phone: '0733 902 447',
    description: 'Suspension, brakes and marine-grade rustproofing for coastal conditions. Courtesy tuk-tuk while you wait.',
    rating: 4.3, reviews: 118, verified: true, price: 2,
    tags: ['rustproofing', 'brakes', 'coastal'],
  }),
  L({
    name: 'Afya Bahari Medical Clinic', category: 'health', county: 'Mombasa', town: 'Nyali',
    address: 'Malindi Road, Nyali, Mombasa', phone: '0743 118 902',
    description: '24-hour clinic with dive-medicine certified physicians and a travel-vaccination desk for safari and coast trips.',
    rating: 4.6, reviews: 176, verified: true, price: 2,
    tags: ['24hr clinic', 'travel vaccines'],
  }),
  L({
    name: 'Casa del Mar Suites', category: 'hotels', county: 'Mombasa', town: 'Nyali',
    address: 'Nyali Beach Road, Mombasa', phone: '0722 003 554',
    description: 'Twelve sea-facing suites with private balconies, a tide-pool deck and Swahili breakfast served till noon.',
    rating: 4.7, reviews: 389, featured: true, verified: true, price: 3,
    tags: ['beach suites', 'breakfast', 'ocean view'],
  }),

  // ─── Kisumu ─────────────────────────────────────────────────────────────
  L({
    name: 'Nyanza Fish House', category: 'restaurants', county: 'Kisumu', town: 'Kisumu City',
    address: 'Oginga Odinga Street, Kisumu', phone: '0721 664 209',
    description: 'Lake-fresh tilapia — fried, whole or in coconut curry — with ugali milled daily from local maize.',
    rating: 4.6, reviews: 301, featured: true, verified: true, price: 1,
    tags: ['tilapia', 'lake view', 'ugali'],
  }),
  L({
    name: 'Dunga Point Coffee Bar', category: 'cafes', county: 'Kisumu', town: 'Milimani',
    address: 'Milimani Estate, Kisumu', phone: '0704 332 118',
    description: 'Lakeside espresso bar at the Dunga boardwalk; cold brew on tap and board games for slow afternoons.',
    rating: 4.5, reviews: 122, price: 1,
    tags: ['lakeside', 'cold brew', 'board games'],
  }),
  L({
    name: 'Winam Hardware Supplies', category: 'hardware', county: 'Kisumu', town: 'Kondele',
    address: 'Avenue Road, Kondele, Kisumu', phone: '0726 480 355',
    description: 'Family-run yard stocking roofing, plumbing and solar hardware, with boda delivery across Kisumu in under an hour.',
    rating: 4.4, reviews: 97, verified: true, price: 1,
    tags: ['solar', 'roofing', 'boda delivery'],
  }),
  L({
    name: 'Lakeview Tech Hub', category: 'tech', county: 'Kisumu', town: 'Kisumu City',
    address: 'Otieno Oyoo Street, Kisumu', phone: '0798 220 463',
    description: 'Co-working and software lab hosting the lake region developer meetups; fibre internet and 3D-printing bench on site.',
    rating: 4.6, reviews: 74, verified: true, price: 2,
    tags: ['co-working', 'fibre', 'dev meetups'],
  }),
  L({
    name: 'Asante Salon & Spa', category: 'salons', county: 'Kisumu', town: 'Milimani',
    address: 'Nyalende Road, Milimani, Kisumu', phone: '0735 771 090',
    description: 'Full-service salon and day spa with steaming, threading and bridal packages; lakeside scent therapy on Saturdays.',
    rating: 4.5, reviews: 133, price: 2,
    tags: ['spa', 'bridal', 'day spa'],
  }),

  // ─── Nakuru ─────────────────────────────────────────────────────────────
  L({
    name: 'Rift Valley Roasters', category: 'cafes', county: 'Nakuru', town: 'Nakuru City',
    address: 'Kenyatta Avenue, Nakuru', phone: '0720 918 334',
    description: 'Working roastery and café pouring estate lots from the rift; watch the Saturday cupping from the bar.',
    rating: 4.7, reviews: 168, verified: true, price: 2,
    tags: ['roastery', 'cupping', 'estate lots'],
  }),
  L({
    name: 'Nyati Steak & Grill', category: 'restaurants', county: 'Nakuru', town: 'Nakuru City',
    address: 'Geoffrey Street, Nakuru', phone: '0723 400 871',
    description: 'Ranch-to-grill steaks and slow-smoked ribs five minutes from the park gate — safari breakfasts from 6am.',
    rating: 4.5, reviews: 214, price: 2,
    tags: ['steak', 'safari breakfast', 'grill'],
  }),
  L({
    name: 'Nakuru AgriVet & Farm Supplies', category: 'agri', county: 'Nakuru', town: 'Nakuru City',
    address: 'Kiamunyori Road, Nakuru', phone: '0727 664 120',
    description: 'Certified agrovet with on-staff vet, seed bank and dairy equipment; free soil-testing clinic every first Tuesday.',
    rating: 4.6, reviews: 143, verified: true, price: 1,
    tags: ['agrovet', 'soil testing', 'dairy'],
  }),
  L({
    name: 'Summit Point Hotel', category: 'hotels', county: 'Nakuru', town: 'Nakuru City',
    address: 'Lakeside Road, Nakuru', phone: '0722 887 243',
    description: 'Hilltop rooms with lake views, conference hall for 300 and a terrace famous for its nyama choma Sundays.',
    rating: 4.3, reviews: 267, verified: true, price: 2,
    tags: ['conference', 'lake view', 'events'],
  }),
  L({
    name: 'Bonde Hardware', category: 'hardware', county: 'Nakuru', town: 'Naivasha',
    address: 'Kenyatta Avenue, Naivasha', phone: '0734 215 660', whatsapp: false,
    description: 'Greenhouse steel, irrigation kits and geothermal-rated piping for the flower-belt farms around Naivasha.',
    rating: 4.4, reviews: 88, price: 2,
    tags: ['greenhouse', 'irrigation', 'farm supply'],
  }),

  // ─── Uasin Gishu ────────────────────────────────────────────────────────
  L({
    name: 'Eldoret Motors & Spares', category: 'auto', county: 'Uasin Gishu', town: 'Eldoret',
    address: 'Nandi Road, Eldoret', phone: '0725 300 482',
    description: 'North Rift spares hub with alignment rig and a matatu-fleet service desk; runners cover the whole county.',
    rating: 4.4, reviews: 156, verified: true, price: 1,
    tags: ['spares', 'alignment', 'fleet service'],
  }),
  L({
    name: 'North Rift Bakery & Café', category: 'cafes', county: 'Uasin Gishu', town: 'Eldoret',
    address: 'Uganda Road, Eldoret', phone: '0712 448 903',
    description: 'Sourdough from highland wheat and runner-fuelled breakfasts — the pre-race crowd lines up from 5:30am.',
    rating: 4.6, reviews: 189, price: 1,
    tags: ['bakery', 'sourdough', 'early opening'],
  }),
  L({
    name: 'Chepkorio Grain Traders', category: 'agri', county: 'Uasin Gishu', town: 'Ziwa',
    address: 'Ziwa Market Road, Uasin Gishu', phone: '0728 114 077',
    description: 'Licensed grain aggregator with driers and a warehouse receipt system; fair-weight scales you can audit yourself.',
    rating: 4.5, reviews: 71, verified: true, price: 1,
    tags: ['grain', 'warehouse receipts', 'maize'],
  }),
  L({
    name: 'Highlands Family Clinic', category: 'health', county: 'Uasin Gishu', town: 'Eldoret',
    address: 'Nandi Road, Eldoret', phone: '0743 660 218', whatsapp: false,
    description: 'Sports-medicine desk serving the athletics community, plus maternal care and an in-house lab with 30-minute results.',
    rating: 4.5, reviews: 142, price: 2,
    tags: ['sports medicine', 'maternal care', 'lab'],
  }),

  // ─── Kiambu ─────────────────────────────────────────────────────────────
  L({
    name: 'Thika Steel & Timber Yard', category: 'hardware', county: 'Kiambu', town: 'Thika',
    address: 'Kenyatta Highway, Thika', phone: '0722 746 501',
    description: 'Mabati, structural steel and treated timber with crane-loading and county-wide lorry delivery before 5pm.',
    rating: 4.3, reviews: 119, verified: true, price: 2,
    tags: ['mabati', 'timber', 'steel'],
  }),
  L({
    name: 'Ruiru Greens Grocers', category: 'retail', county: 'Kiambu', town: 'Ruiru',
    address: 'Ruiru Town, Kiambu Road', phone: '0737 902 664',
    description: 'Neighbourhood grocer with farm-direct herbs, cold-chain dairy and a zero-waste refill corner.',
    rating: 4.5, reviews: 164, price: 1,
    tags: ['grocer', 'refill corner', 'farm direct'],
  }),
  L({
    name: 'Limuru Rose & Greens Farm', category: 'agri', county: 'Kiambu', town: 'Limuru',
    address: 'Bibirioni Road, Limuru', phone: '0726 208 113',
    description: 'Working flower and tea farm with Saturday tours, a farm shop and a pick-your-own greens patch for families.',
    rating: 4.7, reviews: 203, verified: true, price: 1,
    tags: ['farm tours', 'flowers', 'tea'],
  }),
  L({
    name: 'Bluebird Garden Bistro', category: 'restaurants', county: 'Kiambu', town: 'Ruiru',
    address: 'Eastern Bypass, Ruiru', phone: '0715 402 286',
    description: 'Garden bistro on the bypass with a kids playground, wood oven and a Sunday nyama platter that sells out by 2pm.',
    rating: 4.4, reviews: 241, price: 2,
    tags: ['garden dining', 'family', 'wood oven'],
  }),
  L({
    name: 'Kikuyu Coding Club', category: 'education', county: 'Kiambu', town: 'Kikuyu',
    address: 'Nairobi–Naivasha Rd, Kikuyu', phone: '0799 310 447',
    description: 'After-school robotics and coding club for ages 8–18; holiday bootcamps and a parent demo day each term.',
    rating: 4.6, reviews: 58, price: 2,
    tags: ['robotics', 'kids', 'bootcamp'],
  }),

  // ─── Machakos ───────────────────────────────────────────────────────────
  L({
    name: 'Athi River Auto Works', category: 'auto', county: 'Machakos', town: 'Athi River',
    address: 'Mombasa Road, Athi River', phone: '0723 555 918',
    description: 'Heavy-vehicle specialists on the Mombasa corridor: brake rooms, wheel lathe and a drivers rest lounge.',
    rating: 4.4, reviews: 102, verified: true, price: 2,
    tags: ['heavy vehicles', 'trucks', 'brakes'],
  }),
  L({
    name: 'Mwanya Coast Kitchen', category: 'restaurants', county: 'Machakos', town: 'Machakos Town',
    address: 'Mwatu Avenue, Machakos Town', phone: '0729 300 771',
    description: 'Coast-style kitchen in the hills: coconut mahamri breakfasts and Friday fish caravans from Mombasa.',
    rating: 4.3, reviews: 87, price: 1,
    tags: ['coastal food', 'mahamri', 'friday fish'],
  }),
  L({
    name: 'Syokimau Family Pharmacy & Clinic', category: 'health', county: 'Machakos', town: 'Syokimau',
    address: 'Katani Road, Syokimau', phone: '0748 220 916',
    description: 'Community clinic and pharmacy near the SGR terminal; evening hours for commuters and tele-consults on WhatsApp.',
    rating: 4.5, reviews: 133, verified: true, price: 1,
    tags: ['pharmacy', 'tele-consult', 'evening hours'],
  }),
  L({
    name: 'Mavoko Build Centre', category: 'hardware', county: 'Machakos', town: 'Athi River',
    address: 'Mavoko Lane, Athi River', phone: '0733 481 209', whatsapp: false,
    description: 'Blocks machine-made on site, ballast by the lorry and honest measure — bring your own scale and check.',
    rating: 4.2, reviews: 76, price: 1,
    tags: ['blocks', 'ballast', 'quarry'],
  }),

  // ─── Kilifi ─────────────────────────────────────────────────────────────
  L({
    name: 'Watamu Reef Lodge', category: 'hotels', county: 'Kilifi', town: 'Watamu',
    address: 'Casuarina Road, Watamu', phone: '0722 610 384',
    description: 'Eco-lodge above the marine park with snorkel desk, dhow trips and a kitchen that buys the day catch at the beach.',
    rating: 4.8, reviews: 322, featured: true, verified: true, price: 3,
    tags: ['eco lodge', 'marine park', 'snorkelling'],
  }),
  L({
    name: 'Malindi Marine Café', category: 'cafes', county: 'Kilifi', town: 'Malindi',
    address: 'Silversand Road, Malindi', phone: '0724 903 557',
    description: 'Ocean-view café pouring Digo-roasted coffee; coconut gelato and Italian-Kenyan plates nod to Malindi history.',
    rating: 4.6, reviews: 178, price: 2,
    tags: ['ocean view', 'gelato', 'italian-kenyan'],
  }),
  L({
    name: 'Bahari Beauty Spa', category: 'salons', county: 'Kilifi', town: 'Malindi',
    address: 'Lamu Road, Malindi', phone: '0731 220 484',
    description: 'Sea-mineral spa rituals, henna studio and hair bar; couples cabana bookings for sunset sessions.',
    rating: 4.5, reviews: 109, price: 2,
    tags: ['spa rituals', 'henna', 'couples'],
  }),
  L({
    name: 'Palmgrove Beach Boutique', category: 'retail', county: 'Kilifi', town: 'Watamu',
    address: 'Bofa Beach Road, Watamu', phone: '0727 815 332',
    description: 'Resortwear, sea-glass jewellery and woven bags from Kilifi artisans; monogramming while you wait.',
    rating: 4.4, reviews: 92, price: 2,
    tags: ['resortwear', 'sea glass', 'artisan'],
  }),
  L({
    name: 'Kilifi Mango Orchards', category: 'agri', county: 'Kilifi', town: 'Kilifi Town',
    address: 'Mnarani Road, Kilifi', phone: '0720 344 190',
    description: 'Sixty acres of mango and cashew with orchard walks in season and dried-fruit packs year round.',
    rating: 4.6, reviews: 84, verified: true, price: 1,
    tags: ['mango', 'cashew', 'orchard walks'],
  }),

  // ─── Kajiado ────────────────────────────────────────────────────────────
  L({
    name: 'Ngong Hills Coffee Stop', category: 'cafes', county: 'Kajiado', town: 'Ngong',
    address: 'Ngong Town, Kajiado', phone: '0713 660 902',
    description: 'Trailhead café for the Ngong Hills hike — cold brew flasks to go and a deck facing the four peaks.',
    rating: 4.6, reviews: 147, price: 1,
    tags: ['trailhead', 'hiking', 'cold brew'],
  }),
  L({
    name: 'Savannah Glassworks', category: 'retail', county: 'Kajiado', town: 'Kitengela',
    address: 'Kitengela, Namanga Road', phone: '0728 402 118',
    description: 'Studio gallery of recycled glass vessels and beads blown on site; weekend workshops for all ages.',
    rating: 4.7, reviews: 121, verified: true, price: 2,
    tags: ['recycled glass', 'workshops', 'gallery'],
  }),
  L({
    name: 'Rongai Agrovet & Vet Desk', category: 'agri', county: 'Kajiado', town: 'Ongata Rongai',
    address: 'Magadi Road, Ongata Rongai', phone: '0736 118 745',
    description: 'Agrovet with a resident vet, drip-irrigation kits and pasture seed suited to the Rongai basin.',
    rating: 4.4, reviews: 66, verified: true, price: 1,
    tags: ['agrovet', 'irrigation', 'pasture seed'],
  }),

  // ─── Nyeri ──────────────────────────────────────────────────────────────
  L({
    name: 'Mount Kenya Trails Lodge', category: 'hotels', county: 'Nyeri', town: 'Nanyuki',
    address: 'Nanyuki–Meru Road, Nanyuki', phone: '0722 909 415',
    description: 'Climbers lodge with gear room, altitude-friendly menu and 4am summit breakfasts for Mt Kenya ascents.',
    rating: 4.7, reviews: 198, verified: true, price: 2,
    tags: ['mount kenya', 'gear room', 'summit breakfasts'],
  }),
  L({
    name: 'Kiri Coffee Bar', category: 'cafes', county: 'Nyeri', town: 'Nyeri Town',
    address: 'Kenyatta Road, Nyeri Town', phone: '0714 302 668',
    description: 'Factory-gate café at a Nyeri washing station — AA lots at farm prices and a roasting window you can watch.',
    rating: 4.8, reviews: 156, price: 1,
    tags: ['aa coffee', 'washing station', 'farm gate'],
  }),
  L({
    name: 'Aberdare Legal & Consulting', category: 'professional', county: 'Nyeri', town: 'Nyeri Town',
    address: 'Kimathi Way, Nyeri Town', phone: '0738 220 581', whatsapp: false,
    description: 'Land, succession and cooperative law for the central highlands, with Saturday clinics in rural wards.',
    rating: 4.5, reviews: 54, price: 2,
    tags: ['land law', 'succession', 'cooperatives'],
  }),
]

export const LISTINGS = [...SEED, ...imported]

export const listingBySlug = (slug) => LISTINGS.find((l) => l.slug === slug)
export const listingById = (id) => LISTINGS.find((l) => l.id === id)
