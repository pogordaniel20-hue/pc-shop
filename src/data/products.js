// Catalogul. Fiecare produs are un model 3D (vezi three/parts/index.jsx, după id),
// stocul din depozit, cel mult o opțiune care schimbă prețul și etichetele de
// compatibilitate (fits): socket pentru procesor, placă și cooler, tipul memoriei.
import photos from './photos.json'
import credits from './credits.json'

export const CATEGORIES = [
  { id: 'all', label: 'Toate', one: 'Componentă' },
  { id: 'gpu', label: 'Plăci video', one: 'Placă video' },
  { id: 'cpu', label: 'Procesoare', one: 'Procesor' },
  { id: 'board', label: 'Plăci de bază', one: 'Placă de bază' },
  { id: 'ram', label: 'Memorie', one: 'Memorie RAM' },
  { id: 'storage', label: 'Stocare', one: 'SSD' },
  { id: 'cooling', label: 'Răcire', one: 'Cooler' },
  { id: 'power', label: 'Surse', one: 'Sursă' },
  { id: 'case', label: 'Carcase', one: 'Carcasă' },
]
export const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.one ?? ''

const single = (label, v) => ({ label, values: [{ v, d: 0 }] })

const catalog = [
  /* ---------- plăci video ---------- */
  {
    id: 'rtx-5090-gamerock', cat: 'gpu', brand: 'Palit', stock: 3,
    name: 'GeForce RTX 5090 GameRock', price: 49990,
    line: 'Cea mai rapidă placă GeForce de acum, pentru jocuri la 4K cu path tracing și randare pe GPU.',
    option: single('Memorie', '32 GB GDDR7'),
    specs: [['Memorie', '32 GB GDDR7, 512 biți'], ['Nuclee CUDA', '21 760'], ['Consum', '575 W'], ['Alimentare', '1 × 12V-2×6, 16 pini']],
  },
  {
    id: 'rtx-4080s-strix', cat: 'gpu', brand: 'ASUS', stock: 6,
    name: 'ROG Strix GeForce RTX 4080 SUPER OC', price: 24990,
    line: 'Răcire uriașă pe 3,5 sloturi și ventilatoare Axial-tech: rămâne liniștită și la 4K.',
    option: single('Memorie', '16 GB GDDR6X'),
    specs: [['Memorie', '16 GB GDDR6X, 256 biți'], ['Nuclee CUDA', '10 240'], ['Consum', '320 W'], ['Lungime', '357,6 mm']],
  },
  {
    id: 'rtx-4070tis-gamingx', cat: 'gpu', brand: 'MSI', stock: 9,
    name: 'GeForce RTX 4070 Ti SUPER Gaming X Trio', price: 17490,
    line: 'Trei ventilatoare TORX 5.0 și 16 GB de memorie: 1440p la frecvențe mari, fără compromis.',
    option: single('Memorie', '16 GB GDDR6X'),
    specs: [['Memorie', '16 GB GDDR6X, 256 biți'], ['Nuclee CUDA', '8 448'], ['Consum', '285 W'], ['Lungime', '337 mm']],
  },
  {
    id: 'rx-7900xtx-nitro', cat: 'gpu', brand: 'Sapphire', stock: 4,
    name: 'NITRO+ Radeon RX 7900 XTX Vapor-X', price: 19990,
    line: 'Cel mai puternic Radeon, cu 24 GB de memorie și cameră de vapori pentru 4K nativ.',
    option: single('Memorie', '24 GB GDDR6'),
    specs: [['Memorie', '24 GB GDDR6, 384 biți'], ['Procesoare stream', '6 144'], ['Alimentare', '3 × 8 pini'], ['Lungime', '320 mm']],
  },
  {
    id: 'rtx-4070-aero', cat: 'gpu', brand: 'Gigabyte', stock: 14,
    name: 'GeForce RTX 4070 AERO OC', price: 12490,
    line: 'Placă albă pentru 1440p, cu DLSS 3 și consum mic: îi ajunge o sursă de 650 W.',
    option: single('Memorie', '12 GB GDDR6X'),
    specs: [['Memorie', '12 GB GDDR6X, 192 biți'], ['Nuclee CUDA', '5 888'], ['Boost', '2 565 MHz'], ['Consum', '200 W']],
  },

  /* ---------- procesoare ---------- */
  {
    id: 'ryzen-9-9950x', cat: 'cpu', brand: 'AMD', stock: 11, fits: ['AM5'],
    name: 'Ryzen 9 9950X', price: 10990,
    line: 'Șaisprezece nuclee Zen 5 pentru randare, compilare și montaj video. Vine fără cooler.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '16 / 32'], ['Frecvență', 'până la 5,7 GHz'], ['Cache L3', '64 MB'], ['Socket', 'AM5'], ['TDP', '170 W']],
  },
  {
    id: 'ryzen-7-7800x3d', cat: 'cpu', brand: 'AMD', stock: 18, fits: ['AM5'],
    name: 'Ryzen 7 7800X3D', price: 7490,
    line: 'Procesorul de jocuri: 96 MB de cache 3D V-Cache țin cadrele sus în aproape orice titlu.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '8 / 16'], ['Frecvență', 'până la 5,0 GHz'], ['Cache L3', '96 MB'], ['Socket', 'AM5'], ['TDP', '120 W']],
  },
  {
    id: 'core-i9-14900kf', cat: 'cpu', brand: 'Intel', stock: 7, fits: ['LGA1700'],
    name: 'Core i9-14900KF', price: 9490,
    line: 'Douăzeci și patru de nuclee și până la 6 GHz, deblocat. Nu are grafică integrată, deci cere placă video.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee', '24 (8 P + 16 E)'], ['Fire', '32'], ['Frecvență', 'până la 6,0 GHz'], ['Socket', 'LGA 1700']],
  },
  {
    id: 'core-i5-14600k', cat: 'cpu', brand: 'Intel', stock: 21, fits: ['LGA1700'],
    name: 'Core i5-14600K', price: 4590,
    line: 'Paisprezece nuclee deblocate și grafică integrată: alegerea echilibrată pentru jocuri și lucru.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee', '14 (6 P + 8 E)'], ['Fire', '20'], ['Frecvență', 'până la 5,3 GHz'], ['Grafică', 'Intel UHD 770'], ['Socket', 'LGA 1700']],
  },
  {
    id: 'threadripper-7970x', cat: 'cpu', brand: 'AMD', stock: 2, fits: ['sTR5'],
    name: 'Ryzen Threadripper 7970X', price: 44990,
    line: 'Treizeci și două de nuclee pentru stații de lucru: randare, simulări, mașini virtuale.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '32 / 64'], ['Frecvență', 'până la 5,3 GHz'], ['Cache L3', '128 MB'], ['Socket', 'sTR5'], ['TDP', '350 W']],
  },

  /* ---------- plăci de bază ---------- */
  {
    id: 'rog-strix-z690-a', cat: 'board', brand: 'ASUS', stock: 5, fits: ['LGA1700', 'DDR5'],
    name: 'ROG Strix Z690-A Gaming WiFi', price: 4990,
    line: 'Placă ATX albă pentru Intel Core 12, 13 și 14. Pentru seria 14 actualizăm BIOS-ul înainte de livrare.',
    option: single('Format', 'ATX'),
    specs: [['Socket', 'LGA 1700'], ['Chipset', 'Intel Z690'], ['Memorie', '4 × DDR5, max 128 GB'], ['Rețea', 'Wi-Fi 6, 2,5 GbE']],
  },
  {
    id: 'mag-b650-tomahawk', cat: 'board', brand: 'MSI', stock: 12, fits: ['AM5', 'DDR5'],
    name: 'MAG B650 TOMAHAWK WIFI', price: 3790,
    line: 'Placă AM5 solidă, cu radiatoare mari pe VRM: duce și un Ryzen 9 fără să se încingă.',
    option: single('Format', 'ATX'),
    specs: [['Socket', 'AM5'], ['Chipset', 'AMD B650'], ['Memorie', '4 × DDR5'], ['Rețea', 'Wi-Fi 6E, 2,5 GbE']],
  },
  {
    id: 'x670e-aorus-master', cat: 'board', brand: 'Gigabyte', stock: 4, fits: ['AM5', 'DDR5'],
    name: 'X670E AORUS MASTER', price: 8990,
    line: 'Placă de top pentru Ryzen: PCIe 5.0 pe placa video și pe SSD, rețea de 10 GbE.',
    option: single('Format', 'E-ATX'),
    specs: [['Socket', 'AM5'], ['Chipset', 'AMD X670E'], ['Memorie', '4 × DDR5'], ['Rețea', 'Wi-Fi 6E, 10 GbE']],
  },

  /* ---------- memorie ---------- */
  {
    id: 'vengeance-rgb', cat: 'ram', brand: 'Corsair', stock: 24, fits: ['DDR5'],
    name: 'Vengeance RGB DDR5-6000, alb', price: 2490,
    line: 'Kit de două module albe, cu profil XMP 3.0 gata setat și bară de lumină pe fiecare modul.',
    option: { label: 'Kit', values: [{ v: '2 × 16 GB', d: 0 }, { v: '2 × 32 GB', d: 2290 }] },
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '6 000 MT/s'], ['Latență', 'CL36'], ['Profil', 'Intel XMP 3.0']],
  },
  {
    id: 'trident-z5-rgb', cat: 'ram', brand: 'G.Skill', stock: 15, fits: ['DDR5'],
    name: 'Trident Z5 RGB DDR5-6400', price: 2890,
    line: 'Radiator negru cu argintiu periat și bară de lumină înaltă. Latență mică, pentru overclock.',
    option: { label: 'Kit', values: [{ v: '2 × 16 GB', d: 0 }, { v: '2 × 32 GB', d: 2390 }] },
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '6 400 MT/s'], ['Latență', 'CL32'], ['Profil', 'Intel XMP 3.0']],
  },
  {
    id: 'fury-beast-ddr5', cat: 'ram', brand: 'Kingston', stock: 30, fits: ['DDR5'],
    name: 'FURY Beast DDR5-6000, negru', price: 1790,
    line: 'Module joase, fără lumini, care încap sub orice cooler. Profil EXPO pentru Ryzen.',
    option: { label: 'Kit', values: [{ v: '2 × 16 GB', d: 0 }, { v: '2 × 32 GB', d: 1590 }] },
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '6 000 MT/s'], ['Latență', 'CL36'], ['Profil', 'AMD EXPO']],
  },

  /* ---------- stocare ---------- */
  {
    id: 'samsung-980-pro', cat: 'storage', brand: 'Samsung', stock: 20,
    name: '980 PRO NVMe', price: 1690,
    line: 'SSD M.2 PCIe 4.0 cu citire de până la 7 000 MB/s; jocurile se încarcă în câteva secunde.',
    option: { label: 'Capacitate', values: [{ v: '1 TB', d: 0 }, { v: '2 TB', d: 1300 }] },
    specs: [['Citire', '7 000 MB/s'], ['Scriere', '5 000 MB/s la 1 TB, 5 100 MB/s la 2 TB'], ['Interfață', 'PCIe 4.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },
  {
    id: 'wd-black-sn850x', cat: 'storage', brand: 'WD', stock: 16,
    name: 'WD_BLACK SN850X', price: 1790,
    line: 'SSD PCIe 4.0 de 7 300 MB/s, gândit pentru jocuri. Merge și în PlayStation 5.',
    option: { label: 'Capacitate', values: [{ v: '1 TB', d: 0 }, { v: '2 TB', d: 1400 }] },
    specs: [['Citire', '7 300 MB/s'], ['Scriere', '6 300 MB/s la 1 TB, 6 600 MB/s la 2 TB'], ['Interfață', 'PCIe 4.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },
  {
    id: 'crucial-t700', cat: 'storage', brand: 'Crucial', stock: 6,
    name: 'T700 PCIe 5.0', price: 3290,
    line: 'Primul SSD PCIe 5.0 de peste 12 GB/s. Cere un slot Gen5 și un radiator pe placă.',
    option: { label: 'Capacitate', values: [{ v: '1 TB', d: 0 }, { v: '2 TB', d: 1900 }] },
    specs: [['Citire', '11 700 MB/s la 1 TB, 12 400 MB/s la 2 TB'], ['Scriere', '9 500 MB/s la 1 TB, 11 800 MB/s la 2 TB'], ['Interfață', 'PCIe 5.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },

  /* ---------- răcire ---------- */
  {
    id: 'noctua-nh-u14s', cat: 'cooling', brand: 'Noctua', stock: 3, fits: ['sTR5'],
    name: 'NH-U14S TR5-SP6', price: 2190,
    line: 'Cooler cu aer făcut pentru Threadripper: baza acoperă tot capacul procesorului.',
    option: single('Socket', 'sTR5 / SP6'),
    specs: [['Ventilator', 'NF-A15 HS-PWM, 140 mm'], ['Înălțime', '165 mm'], ['Socket', 'sTR5, SP6'], ['Garanție', '6 ani']],
  },
  {
    id: 'arctic-lf3-360', cat: 'cooling', brand: 'ARCTIC', stock: 10, fits: ['AM5', 'LGA1700'],
    name: 'Liquid Freezer III 360', price: 2290,
    line: 'Răcire cu lichid pe radiator de 360 mm, cu ventilator mic pe pompă pentru VRM.',
    option: single('Culoare', 'Negru'),
    specs: [['Radiator', '398 × 120 × 38 mm'], ['Ventilatoare', '3 × P12 PWM PST'], ['Socket', 'AM5, LGA 1700'], ['Garanție', '6 ani']],
  },
  {
    id: 'deepcool-ak620', cat: 'cooling', brand: 'DeepCool', stock: 22, fits: ['AM5', 'LGA1700'],
    name: 'AK620', price: 1290,
    line: 'Două turnuri, șase heatpipe-uri și două ventilatoare de 120 mm: răcește cât un AIO, fără pompă.',
    option: single('Culoare', 'Negru'),
    specs: [['Ventilatoare', '2 × FK120, 120 mm'], ['Heatpipe-uri', '6 × 6 mm'], ['Înălțime', '160 mm'], ['Socket', 'AM5, LGA 1700']],
  },

  /* ---------- surse ---------- */
  {
    id: 'straight-power-12', cat: 'power', brand: 'be quiet!', stock: 8,
    name: 'Straight Power 12, 1200 W', price: 4290,
    line: 'Destulă putere și pentru RTX 5090, cu conector 12VHPWR nativ și ventilator de 135 mm.',
    option: single('Putere', '1 200 W'),
    specs: [['Eficiență', '80 PLUS Platinum'], ['Standard', 'ATX 3.0, 12VHPWR'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
  {
    id: 'corsair-rm1000x', cat: 'power', brand: 'Corsair', stock: 13,
    name: 'RM1000x, 1000 W', price: 3290,
    line: 'Sursa de încredere pentru plăci de top: ventilatorul stă oprit până la sarcină medie.',
    option: single('Putere', '1 000 W'),
    specs: [['Eficiență', '80 PLUS Gold'], ['Standard', 'ATX 3.1, 12V-2×6'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
  {
    id: 'seasonic-focus-gx850', cat: 'power', brand: 'Seasonic', stock: 17,
    name: 'FOCUS GX-850, 850 W', price: 2290,
    line: '850 W curați pentru un sistem de jocuri obișnuit, de la producătorul care face surse și pentru alții.',
    option: single('Putere', '850 W'),
    specs: [['Eficiență', '80 PLUS Gold'], ['Standard', 'ATX 3.0, 12VHPWR'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },

  /* ---------- carcase ---------- */
  {
    id: 'lian-li-o11', cat: 'case', brand: 'Lian Li', stock: 5,
    name: 'O11 Dynamic EVO XL', price: 4490,
    line: 'Carcasă full tower cu sticlă în față și pe lateral; încape orice placă video de azi.',
    option: single('Culoare', 'Negru'),
    specs: [['Format', 'Full tower, E-ATX'], ['Placă video', 'max 460 mm'], ['Panouri', 'sticlă securizată'], ['Material', 'aluminiu și oțel']],
  },
  {
    id: 'fractal-north', cat: 'case', brand: 'Fractal Design', stock: 9,
    name: 'North, nuc', price: 2890,
    line: 'Față din lamele de nuc masiv și panou de sticlă: arată ca o piesă de mobilier, nu ca un PC.',
    option: single('Culoare', 'Negru cărbune, nuc'),
    specs: [['Format', 'Mid tower, ATX'], ['Placă video', 'max 355 mm'], ['Față', 'lemn de nuc, plasă'], ['Ventilatoare incluse', '2 × 140 mm']],
  },
  {
    id: 'nzxt-h9-flow', cat: 'case', brand: 'NZXT', stock: 7,
    name: 'H9 Flow, alb', price: 3290,
    line: 'Carcasă cu două camere și sticlă panoramică: cablurile și sursa stau ascunse în spate.',
    option: single('Culoare', 'Alb'),
    specs: [['Format', 'Mid tower, ATX'], ['Placă video', 'max 435 mm'], ['Panouri', 'sticlă față și lateral'], ['Ventilatoare', 'până la 10']],
  },
]

const CODE = { gpu: 'GPU', cpu: 'CPU', board: 'MB', ram: 'RAM', storage: 'SSD', cooling: 'COOL', power: 'PSU', case: 'CASE' }
const seen = {}

export const products = catalog.map((p, i) => {
  seen[p.cat] = (seen[p.cat] ?? 0) + 1
  return {
    ...p,
    order: i,
    code: `${CODE[p.cat]} ${String(seen[p.cat]).padStart(2, '0')}`,
    fits: p.fits ?? [],
    photo: photos[p.id] ? `/img/products/${p.id}.webp` : null,
    aspect: photos[p.id] ?? 1,
    credit: credits.find((c) => c.id === p.id),
  }
})

export const BRANDS = [...new Set(products.map((p) => p.brand))].sort((a, b) => a.localeCompare(b))

export const bySlug = (slug) => products.find((p) => p.id === slug)

// textul în care se caută: marcă, nume, categorie, cod și specificații
export const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const haystack = new Map(
  products.map((p) => [p.id, norm([p.brand, p.name, catLabel(p.cat), CATEGORIES.find((c) => c.id === p.cat)?.label, p.code, ...p.specs.flat(), ...p.fits].join(' '))]),
)

export function matches(p, query) {
  const q = norm(query.trim())
  if (!q) return true
  const h = haystack.get(p.id)
  return q.split(/\s+/).every((w) => h.includes(w))
}

// lista vizibilă pe perete: categorie, marcă, căutare, favorite și ordonare
export function visibleProducts({ filter = 'all', brand = 'all', query = '', sort = 'featured', onlyFav = false, favorites = [] }) {
  const list = products.filter(
    (p) => (filter === 'all' || p.cat === filter) && (brand === 'all' || p.brand === brand) && (!onlyFav || favorites.includes(p.id)) && matches(p, query),
  )
  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
  else if (sort === 'stock') list.sort((a, b) => b.stock - a.stock)
  return list
}

// piese care merg împreună: procesor ↔ placă ↔ cooler după socket, placă ↔ memorie după DDR
const PAIRS = [
  ['cpu', 'board'],
  ['cpu', 'cooling'],
  ['board', 'ram'],
  ['board', 'cooling'],
]
export function compatibleWith(p) {
  if (!p.fits.length) return []
  return products.filter(
    (q) => q.id !== p.id && PAIRS.some(([a, b]) => (p.cat === a && q.cat === b) || (p.cat === b && q.cat === a)) && q.fits.some((t) => p.fits.includes(t)),
  )
}

export const stockLabel = (n) => (n <= 0 ? 'La comandă, 5–7 zile' : n <= 3 ? `Ultimele ${n} bucăți` : `${n} în stoc`)

// pachete de piese compatibile între ele, cu reducere
export const builds = [
  {
    id: 'platforma-intel-alba', code: 'PACHET 01', name: 'Platformă Intel albă',
    line: 'Procesor, placă de bază, memorie și placă video, toate albe și compatibile. Coolerul îl alegi separat.',
    parts: ['core-i9-14900kf', 'rog-strix-z690-a', 'vengeance-rgb', 'rtx-4070-aero'],
  },
  {
    id: 'jocuri-amd', code: 'PACHET 02', name: 'Jocuri pe AMD',
    line: '7800X3D, placa B650 care îl ține rece, memorie EXPO și Radeon-ul de top: un PC de jocuri la 4K.',
    parts: ['ryzen-7-7800x3d', 'mag-b650-tomahawk', 'fury-beast-ddr5', 'rx-7900xtx-nitro'],
  },
  {
    id: 'grafica-4k', code: 'PACHET 03', name: 'Grafică pentru 4K',
    line: 'Placa video, sursa care o alimentează direct prin 12VHPWR, un SSD rapid și carcasa în care încape.',
    parts: ['rtx-5090-gamerock', 'straight-power-12', 'samsung-980-pro', 'lian-li-o11'],
  },
  {
    id: 'statie-threadripper', code: 'PACHET 04', name: 'Stație Threadripper',
    line: 'Procesorul, coolerul făcut pentru el, sursa și carcasa. Placa sTR5 și memoria RDIMM le alegem împreună.',
    parts: ['threadripper-7970x', 'noctua-nh-u14s', 'straight-power-12', 'lian-li-o11'],
  },
]

export const buildBySlug = (slug) => builds.find((b) => b.id === slug)

export const BUILD_DISCOUNT = 0.05

export const buildPrice = (b) => {
  const sum = b.parts.reduce((s, id) => s + bySlug(id).price, 0)
  return { sum, total: Math.round(sum * (1 - BUILD_DISCOUNT)) }
}

export const optionPrice = (p, opt = 0) => p.price + (p.option.values[opt]?.d ?? 0)

export const lei = (n) => new Intl.NumberFormat('ro-MD').format(n) + ' lei'
