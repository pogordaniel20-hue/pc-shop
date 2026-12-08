// Catalogul. Fiecare produs are un model 3D (vezi three/parts/index.jsx, după id),
// stocul din depozit, cel mult o opțiune care schimbă prețul și etichetele de
// compatibilitate (fits): socket pentru procesor, placă și cooler, tipul memoriei.
import photos from './photos.json'
import credits from './credits.json'
import { devices } from './devices'

// ordinea contează: „Recomandate” ia câte un produs din fiecare categorie, în ordinea asta
export const CATEGORIES = [
  { id: 'all', label: 'Toate', one: 'Produs' },
  { id: 'phone', label: 'Telefoane', one: 'Telefon' },
  { id: 'laptop', label: 'Laptopuri', one: 'Laptop' },
  { id: 'gpu', label: 'Plăci video', one: 'Placă video' },
  { id: 'audio', label: 'Căști', one: 'Căști' },
  { id: 'watch', label: 'Ceasuri', one: 'Ceas smart' },
  { id: 'cpu', label: 'Procesoare', one: 'Procesor' },
  { id: 'monitor', label: 'Monitoare', one: 'Monitor' },
  { id: 'periph', label: 'Mouse și tastaturi', one: 'Periferic' },
  { id: 'tablet', label: 'Tablete', one: 'Tabletă' },
  { id: 'charge', label: 'Încărcare', one: 'Încărcare' },
  { id: 'board', label: 'Plăci de bază', one: 'Placă de bază' },
  { id: 'ram', label: 'Memorie', one: 'Memorie RAM' },
  { id: 'storage', label: 'Stocare', one: 'SSD' },
  { id: 'cooling', label: 'Răcire', one: 'Cooler' },
  { id: 'power', label: 'Surse', one: 'Sursă' },
  { id: 'case', label: 'Carcase', one: 'Carcasă' },
]
// pentru ce e produsul: componente de PC, de laptop sau de telefon
export const PLATFORMS = [
  { id: 'all', label: 'Toate' },
  { id: 'pc', label: 'Pentru PC' },
  { id: 'laptop', label: 'Pentru laptop' },
  { id: 'phone', label: 'Pentru telefon' },
]
export const forPlatform = (p, platform) => platform === 'all' || p.for.includes(platform)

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

  /* ---------- stoc extins: aceleași serii, alte modele (look = modelul 3D al seriei) ---------- */
  // plăci video: răcirea e a seriei, pe muchie scrie modelul
  {
    id: 'rtx-5080-gamerock', cat: 'gpu', brand: 'Palit', stock: 7, look: ['gpu', { variant: 'gamerock', model: 'RTX 5080' }],
    name: 'GeForce RTX 5080 GameRock', price: 24990,
    line: 'Blackwell cu 16 GB GDDR7 și DLSS 4: 4K la peste 100 de cadre în majoritatea jocurilor.',
    option: single('Memorie', '16 GB GDDR7'),
    specs: [['Memorie', '16 GB GDDR7, 256 biți'], ['Nuclee CUDA', '10 752'], ['Consum', '360 W'], ['Alimentare', '1 × 12V-2×6, 16 pini']],
  },
  {
    id: 'rtx-5070ti-gamerock', cat: 'gpu', brand: 'Palit', stock: 12, look: ['gpu', { variant: 'gamerock', model: 'RTX 5070 Ti' }],
    name: 'GeForce RTX 5070 Ti GameRock', price: 17490,
    line: 'Aceeași răcire mare ca la 5090, pe un cip care face 1440p fără efort.',
    option: single('Memorie', '16 GB GDDR7'),
    specs: [['Memorie', '16 GB GDDR7, 256 biți'], ['Nuclee CUDA', '8 960'], ['Consum', '300 W'], ['Lungime', '332 mm']],
  },
  {
    id: 'rtx-4090-strix', cat: 'gpu', brand: 'ASUS', stock: 2, look: ['gpu', { variant: 'strix', model: 'RTX 4090' }],
    name: 'ROG Strix GeForce RTX 4090 OC', price: 39990,
    line: 'Cea mai rapidă placă Ada, cu 24 GB pentru randare, AI local și 4K fără compromis.',
    option: single('Memorie', '24 GB GDDR6X'),
    specs: [['Memorie', '24 GB GDDR6X, 384 biți'], ['Nuclee CUDA', '16 384'], ['Consum', '450 W'], ['Lungime', '357,6 mm']],
  },
  {
    id: 'rtx-4070tis-strix', cat: 'gpu', brand: 'ASUS', stock: 8, look: ['gpu', { variant: 'strix', model: 'RTX 4070 Ti SUPER' }],
    name: 'ROG Strix GeForce RTX 4070 Ti SUPER OC', price: 18990,
    line: 'Răcirea Strix de 3,5 sloturi pe un 4070 Ti SUPER: aproape nu se aude sub sarcină.',
    option: single('Memorie', '16 GB GDDR6X'),
    specs: [['Memorie', '16 GB GDDR6X, 256 biți'], ['Nuclee CUDA', '8 448'], ['Consum', '285 W'], ['Lungime', '357,6 mm']],
  },
  {
    id: 'rtx-4080s-gamingx', cat: 'gpu', brand: 'MSI', stock: 6, look: ['gpu', { variant: 'gamingx', model: 'RTX 4080 SUPER' }],
    name: 'GeForce RTX 4080 SUPER Gaming X Trio', price: 22990,
    line: 'Ventilatoare TORX 5.0 și backplate metalic: 4K cu ray tracing, la un preț sub Strix.',
    option: single('Memorie', '16 GB GDDR6X'),
    specs: [['Memorie', '16 GB GDDR6X, 256 biți'], ['Nuclee CUDA', '10 240'], ['Consum', '320 W'], ['Lungime', '337 mm']],
  },
  {
    id: 'rtx-4060ti-gamingx', cat: 'gpu', brand: 'MSI', stock: 19, look: ['gpu', { variant: 'gamingx', model: 'RTX 4060 Ti' }],
    name: 'GeForce RTX 4060 Ti Gaming X Trio 8G', price: 8990,
    line: 'Placă pentru 1080p și 1440p cu DLSS 3, rece și silențioasă datorită celor trei ventilatoare.',
    option: single('Memorie', '8 GB GDDR6'),
    specs: [['Memorie', '8 GB GDDR6, 128 biți'], ['Nuclee CUDA', '4 352'], ['Consum', '165 W'], ['Alimentare', '1 × 8 pini']],
  },
  {
    id: 'rx-7900xt-nitro', cat: 'gpu', brand: 'Sapphire', stock: 9, look: ['gpu', { variant: 'nitro', model: 'RX 7900 XT' }],
    name: 'NITRO+ Radeon RX 7900 XT Vapor-X', price: 15990,
    line: '20 GB de memorie și cameră de vapori: 4K în jocuri rasterizate la un preț bun.',
    option: single('Memorie', '20 GB GDDR6'),
    specs: [['Memorie', '20 GB GDDR6, 320 biți'], ['Procesoare stream', '5 376'], ['Alimentare', '3 × 8 pini'], ['Lungime', '320 mm']],
  },
  {
    id: 'rx-7800xt-nitro', cat: 'gpu', brand: 'Sapphire', stock: 15, look: ['gpu', { variant: 'nitro', model: 'RX 7800 XT' }],
    name: 'NITRO+ Radeon RX 7800 XT', price: 10990,
    line: 'Placa de 1440p cu 16 GB: destulă memorie pentru texturile jocurilor din anii următori.',
    option: single('Memorie', '16 GB GDDR6'),
    specs: [['Memorie', '16 GB GDDR6, 256 biți'], ['Procesoare stream', '3 840'], ['Alimentare', '2 × 8 pini'], ['Lungime', '320 mm']],
  },
  {
    id: 'rtx-4070tis-aero', cat: 'gpu', brand: 'Gigabyte', stock: 10, look: ['gpu', { variant: 'aero', model: 'RTX 4070 Ti SUPER' }],
    name: 'GeForce RTX 4070 Ti SUPER AERO OC', price: 16990,
    line: 'Varianta albă și mai puternică a seriei AERO, pentru un build complet alb.',
    option: single('Memorie', '16 GB GDDR6X'),
    specs: [['Memorie', '16 GB GDDR6X, 256 biți'], ['Nuclee CUDA', '8 448'], ['Consum', '285 W'], ['Lungime', '300 mm']],
  },
  {
    id: 'rtx-4060ti-aero', cat: 'gpu', brand: 'Gigabyte', stock: 23, look: ['gpu', { variant: 'aero', model: 'RTX 4060 Ti' }],
    name: 'GeForce RTX 4060 Ti AERO OC 16G', price: 9990,
    line: 'Albă, scurtă și cu 16 GB: încape în carcase mici și ține jocurile noi la 1080p.',
    option: single('Memorie', '16 GB GDDR6'),
    specs: [['Memorie', '16 GB GDDR6, 128 biți'], ['Nuclee CUDA', '4 352'], ['Consum', '165 W'], ['Lungime', '300 mm']],
  },

  // procesoare: aceeași capsulă, altă gravură
  {
    id: 'ryzen-9-7950x3d', cat: 'cpu', brand: 'AMD', stock: 5, fits: ['AM5'],
    look: ['cpu', { variant: 'am5', tag: '7950x3d', lines: ['AMD', 'RYZEN 9', '7950X3D'], small: ['100-000000908', 'Diffused in Taiwan', 'Made in China', '9HC2214P30091'] }],
    name: 'Ryzen 9 7950X3D', price: 11490,
    line: 'Șaisprezece nuclee și 3D V-Cache: la fel de bun în jocuri ca la randare.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '16 / 32'], ['Frecvență', 'până la 5,7 GHz'], ['Cache L3', '128 MB'], ['Socket', 'AM5'], ['TDP', '120 W']],
  },
  {
    id: 'ryzen-7-9700x', cat: 'cpu', brand: 'AMD', stock: 16, fits: ['AM5'],
    look: ['cpu', { variant: 'am5', tag: '9700x', lines: ['AMD', 'RYZEN 7', '9700X'], small: ['100-000001404', 'Diffused in Taiwan', 'Made in Malaysia', '9MC1462X20017'] }],
    name: 'Ryzen 7 9700X', price: 6290,
    line: 'Opt nuclee Zen 5 la doar 65 W: rapid, rece și ușor de răcit cu un cooler simplu.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '8 / 16'], ['Frecvență', 'până la 5,5 GHz'], ['Cache L3', '32 MB'], ['Socket', 'AM5'], ['TDP', '65 W']],
  },
  {
    id: 'ryzen-5-9600x', cat: 'cpu', brand: 'AMD', stock: 25, fits: ['AM5'],
    look: ['cpu', { variant: 'am5', tag: '9600x', lines: ['AMD', 'RYZEN 5', '9600X'], small: ['100-000001405', 'Diffused in Taiwan', 'Made in Malaysia', '9MC1503X20052'] }],
    name: 'Ryzen 5 9600X', price: 4490,
    line: 'Șase nuclee Zen 5, punctul de intrare pe AM5 pentru un PC de jocuri.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '6 / 12'], ['Frecvență', 'până la 5,4 GHz'], ['Cache L3', '32 MB'], ['Socket', 'AM5'], ['TDP', '65 W']],
  },
  {
    id: 'ryzen-5-7600x', cat: 'cpu', brand: 'AMD', stock: 31, fits: ['AM5'],
    look: ['cpu', { variant: 'am5', tag: '7600x', lines: ['AMD', 'RYZEN 5', '7600X'], small: ['100-000000593', 'Diffused in Taiwan', 'Made in Malaysia', '9JB4011S20113'] }],
    name: 'Ryzen 5 7600X', price: 3490,
    line: 'Cel mai ieftin drum spre DDR5 și PCIe 5.0, cu destulă putere pentru jocuri la 1440p.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '6 / 12'], ['Frecvență', 'până la 5,3 GHz'], ['Cache L3', '32 MB'], ['Socket', 'AM5'], ['TDP', '105 W']],
  },
  {
    id: 'core-i9-14900k', cat: 'cpu', brand: 'Intel', stock: 6, fits: ['LGA1700'],
    look: ['cpu', { variant: 'lga1700', tag: '14900k', lines: ['intel', 'CORE i9', '14900K'], small: ['SRN48 3.20GHZ', 'X337L208', 'Malaysia', '© 22'] }],
    name: 'Core i9-14900K', price: 9890,
    line: 'Varianta cu grafică integrată a lui 14900KF: aceleași 24 de nuclee, plus Quick Sync pentru video.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee', '24 (8 P + 16 E)'], ['Fire', '32'], ['Frecvență', 'până la 6,0 GHz'], ['Grafică', 'Intel UHD 770'], ['Socket', 'LGA 1700']],
  },
  {
    id: 'core-i7-14700k', cat: 'cpu', brand: 'Intel', stock: 14, fits: ['LGA1700'],
    look: ['cpu', { variant: 'lga1700', tag: '14700k', lines: ['intel', 'CORE i7', '14700K'], small: ['SRN3X 3.40GHZ', 'X338K117', 'Malaysia', '© 22'] }],
    name: 'Core i7-14700K', price: 7190,
    line: 'Douăzeci de nuclee deblocate: aproape un i9 la preț de i7, pentru jocuri și streaming.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee', '20 (8 P + 12 E)'], ['Fire', '28'], ['Frecvență', 'până la 5,6 GHz'], ['Grafică', 'Intel UHD 770'], ['Socket', 'LGA 1700']],
  },
  {
    id: 'core-i5-14400f', cat: 'cpu', brand: 'Intel', stock: 38, fits: ['LGA1700'],
    look: ['cpu', { variant: 'lga1700', tag: '14400f', lines: ['intel', 'CORE i5', '14400F'], small: ['SRN3R 2.50GHZ', 'X340M052', 'Malaysia', '© 22'] }],
    name: 'Core i5-14400F', price: 2990,
    line: 'Zece nuclee la un preț mic: inima unui PC de jocuri accesibil, cu placă video separată.',
    option: single('Variantă', 'Box, cu cooler'),
    specs: [['Nuclee', '10 (6 P + 4 E)'], ['Fire', '16'], ['Frecvență', 'până la 4,7 GHz'], ['Socket', 'LGA 1700'], ['TDP', '65 W']],
  },
  {
    id: 'threadripper-7980x', cat: 'cpu', brand: 'AMD', stock: 1, fits: ['sTR5'],
    look: ['cpu', { variant: 'tr5', tag: '7980x', lines: ['AMD', 'RYZEN', 'THREADRIPPER', '7980X'], small: ['100-000000885', 'Diffused in Taiwan', 'Made in Malaysia', '9KA3188P50021'] }],
    name: 'Ryzen Threadripper 7980X', price: 84990,
    line: 'Șaizeci și patru de nuclee: cel mai mare procesor de desktop, pentru ferme de randare.',
    option: single('Variantă', 'Box, fără cooler'),
    specs: [['Nuclee / fire', '64 / 128'], ['Frecvență', 'până la 5,1 GHz'], ['Cache L3', '256 MB'], ['Socket', 'sTR5'], ['TDP', '350 W']],
  },

  // plăci de bază: același design de serie, alt chipset
  {
    id: 'rog-strix-z790-a', cat: 'board', brand: 'ASUS', stock: 9, fits: ['LGA1700', 'DDR5'],
    look: ['board', { theme: 'strix', chip: ['STRIX', 'Z790'], title: 'ROG STRIX Z790-A GAMING WIFI II' }],
    name: 'ROG Strix Z790-A Gaming WiFi II', price: 5890,
    line: 'Urmașa albă a Z690-A, gata pentru Core 14 din cutie, cu Wi-Fi 7.',
    option: single('Format', 'ATX'),
    specs: [['Socket', 'LGA 1700'], ['Chipset', 'Intel Z790'], ['Memorie', '4 × DDR5, max 192 GB'], ['Rețea', 'Wi-Fi 7, 2,5 GbE']],
  },
  {
    id: 'mag-x670e-tomahawk', cat: 'board', brand: 'MSI', stock: 7, fits: ['AM5', 'DDR5'],
    look: ['board', { theme: 'tomahawk', chip: ['MAG', 'X670E'], title: 'MAG X670E TOMAHAWK WIFI' }],
    name: 'MAG X670E TOMAHAWK WIFI', price: 5290,
    line: 'Tomahawk cu PCIe 5.0 pe placa video și pe SSD: pregătită pentru Ryzen 9000.',
    option: single('Format', 'ATX'),
    specs: [['Socket', 'AM5'], ['Chipset', 'AMD X670E'], ['Memorie', '4 × DDR5'], ['Rețea', 'Wi-Fi 6E, 2,5 GbE']],
  },
  {
    id: 'mag-z790-tomahawk', cat: 'board', brand: 'MSI', stock: 11, fits: ['LGA1700', 'DDR5'],
    look: ['board', { theme: 'tomahawk', chip: ['MAG', 'Z790'], title: 'MAG Z790 TOMAHAWK WIFI', socket: 'lga' }],
    name: 'MAG Z790 TOMAHAWK WIFI', price: 4790,
    line: 'Varianta Intel a Tomahawk-ului: VRM puternic pentru un i9, fără să coste cât o placă de top.',
    option: single('Format', 'ATX'),
    specs: [['Socket', 'LGA 1700'], ['Chipset', 'Intel Z790'], ['Memorie', '4 × DDR5'], ['Rețea', 'Wi-Fi 6E, 2,5 GbE']],
  },
  {
    id: 'x870e-aorus-master', cat: 'board', brand: 'Gigabyte', stock: 3, fits: ['AM5', 'DDR5'],
    look: ['board', { theme: 'aorus', chip: ['AORUS', 'X870E'], title: 'X870E AORUS MASTER' }],
    name: 'X870E AORUS MASTER', price: 9990,
    line: 'Noua generație AORUS pentru Ryzen 9000: USB4, Wi-Fi 7 și patru sloturi M.2.',
    option: single('Format', 'E-ATX'),
    specs: [['Socket', 'AM5'], ['Chipset', 'AMD X870E'], ['Memorie', '4 × DDR5'], ['Rețea', 'Wi-Fi 7, 5 GbE']],
  },
  {
    id: 'z790-aorus-master', cat: 'board', brand: 'Gigabyte', stock: 4, fits: ['LGA1700', 'DDR5'],
    look: ['board', { theme: 'aorus', chip: ['AORUS', 'Z790'], title: 'Z790 AORUS MASTER', socket: 'lga' }],
    name: 'Z790 AORUS MASTER', price: 9490,
    line: 'Placă de top pentru Intel, cu 10 GbE și radiatoare mari pe tot VRM-ul.',
    option: single('Format', 'E-ATX'),
    specs: [['Socket', 'LGA 1700'], ['Chipset', 'Intel Z790'], ['Memorie', '4 × DDR5'], ['Rețea', 'Wi-Fi 6E, 10 GbE']],
  },

  // memorie: modulele arată la fel la orice capacitate
  {
    id: 'vengeance-rgb-64', cat: 'ram', brand: 'Corsair', stock: 12, fits: ['DDR5'], look: ['ram', { kit: 'vengeance' }],
    name: 'Vengeance RGB DDR5-6400, alb, 64 GB', price: 4690,
    line: 'Kit mare pentru montaj video și mașini virtuale, cu aceleași module albe cu lumină.',
    option: single('Kit', '2 × 32 GB'),
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '6 400 MT/s'], ['Latență', 'CL32'], ['Profil', 'Intel XMP 3.0']],
  },
  {
    id: 'trident-z5-rgb-7200', cat: 'ram', brand: 'G.Skill', stock: 8, fits: ['DDR5'], look: ['ram', { kit: 'trident' }],
    name: 'Trident Z5 RGB DDR5-7200', price: 3690,
    line: 'Module selectate pentru frecvențe mari, pentru plăci Z790 și procesoare Intel deblocate.',
    option: { label: 'Kit', values: [{ v: '2 × 16 GB', d: 0 }, { v: '2 × 24 GB', d: 990 }] },
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '7 200 MT/s'], ['Latență', 'CL34'], ['Profil', 'Intel XMP 3.0']],
  },
  {
    id: 'trident-z5-rgb-96', cat: 'ram', brand: 'G.Skill', stock: 5, fits: ['DDR5'], look: ['ram', { kit: 'trident' }],
    name: 'Trident Z5 RGB DDR5-6400, 96 GB', price: 6490,
    line: 'Două module de 48 GB: multă memorie fără să ocupi toate cele patru sloturi.',
    option: single('Kit', '2 × 48 GB'),
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '6 400 MT/s'], ['Latență', 'CL32'], ['Profil', 'Intel XMP 3.0']],
  },
  {
    id: 'fury-beast-5600', cat: 'ram', brand: 'Kingston', stock: 44, fits: ['DDR5'], look: ['ram', { kit: 'fury' }],
    name: 'FURY Beast DDR5-5600, negru', price: 1390,
    line: 'Memoria simplă și ieftină pentru un PC nou, cu profil XMP și EXPO pe același modul.',
    option: { label: 'Kit', values: [{ v: '2 × 8 GB', d: 0 }, { v: '2 × 16 GB', d: 490 }] },
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '5 600 MT/s'], ['Latență', 'CL36'], ['Profil', 'XMP 3.0 și EXPO']],
  },
  {
    id: 'fury-beast-64', cat: 'ram', brand: 'Kingston', stock: 18, fits: ['DDR5'], look: ['ram', { kit: 'fury' }],
    name: 'FURY Beast DDR5-6000, 64 GB', price: 3390,
    line: 'Module joase de 32 GB, pentru stații de lucru pe Ryzen care nu vor RGB.',
    option: single('Kit', '2 × 32 GB'),
    specs: [['Tip', 'DDR5 UDIMM'], ['Frecvență', '6 000 MT/s'], ['Latență', 'CL36'], ['Profil', 'AMD EXPO']],
  },

  // stocare: capacitatea se vede pe etichetă
  {
    id: 'samsung-980-pro-2tb', cat: 'storage', brand: 'Samsung', stock: 11, look: ['ssd', { label: '980pro', cap: '2TB' }],
    name: '980 PRO NVMe, 2 TB', price: 2990,
    line: 'Doi terabytes la 7 000 MB/s: loc pentru o bibliotecă întreagă de jocuri.',
    option: single('Capacitate', '2 TB'),
    specs: [['Citire', '7 000 MB/s'], ['Scriere', '5 100 MB/s'], ['Interfață', 'PCIe 4.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },
  {
    id: 'samsung-980-pro-500', cat: 'storage', brand: 'Samsung', stock: 27, look: ['ssd', { label: '980pro', cap: '500GB' }],
    name: '980 PRO NVMe, 500 GB', price: 1090,
    line: 'Disc de sistem rapid: Windows pornește în câteva secunde.',
    option: single('Capacitate', '500 GB'),
    specs: [['Citire', '6 900 MB/s'], ['Scriere', '5 000 MB/s'], ['Interfață', 'PCIe 4.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },
  {
    id: 'wd-black-sn850x-2tb', cat: 'storage', brand: 'WD', stock: 14, look: ['ssd', { label: 'sn850x', cap: '2TB' }],
    name: 'WD_BLACK SN850X, 2 TB', price: 3190,
    line: 'Varianta de 2 TB a SSD-ului de jocuri, cu Game Mode 2.0 pentru încărcări rapide.',
    option: single('Capacitate', '2 TB'),
    specs: [['Citire', '7 300 MB/s'], ['Scriere', '6 600 MB/s'], ['Interfață', 'PCIe 4.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },
  {
    id: 'wd-black-sn850x-4tb', cat: 'storage', brand: 'WD', stock: 6, look: ['ssd', { label: 'sn850x', cap: '4TB' }],
    name: 'WD_BLACK SN850X, 4 TB', price: 5990,
    line: 'Patru terabytes într-un singur slot M.2: pentru video 4K și biblioteci mari.',
    option: single('Capacitate', '4 TB'),
    specs: [['Citire', '7 300 MB/s'], ['Scriere', '6 600 MB/s'], ['Interfață', 'PCIe 4.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },
  {
    id: 'crucial-t700-2tb', cat: 'storage', brand: 'Crucial', stock: 5, look: ['ssd', { label: 't700', cap: '2TB' }],
    name: 'T700 PCIe 5.0, 2 TB', price: 5190,
    line: 'Peste 12 GB/s la citire: cel mai rapid SSD pe care îl poți monta azi.',
    option: single('Capacitate', '2 TB'),
    specs: [['Citire', '12 400 MB/s'], ['Scriere', '11 800 MB/s'], ['Interfață', 'PCIe 5.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },
  {
    id: 'crucial-t700-4tb', cat: 'storage', brand: 'Crucial', stock: 2, look: ['ssd', { label: 't700', cap: '4TB' }],
    name: 'T700 PCIe 5.0, 4 TB', price: 9490,
    line: 'Viteză Gen5 și capacitate mare, pentru proiecte video care nu încap nicăieri altundeva.',
    option: single('Capacitate', '4 TB'),
    specs: [['Citire', '12 400 MB/s'], ['Scriere', '11 800 MB/s'], ['Interfață', 'PCIe 5.0 ×4, NVMe'], ['Format', 'M.2 2280']],
  },

  // surse: aceeași carcasă, altă putere pe etichetă
  {
    id: 'straight-power-12-1000', cat: 'power', brand: 'be quiet!', stock: 10,
    look: ['psu', { theme: 'sp12', rating: '1000W  ·  80 PLUS PLATINUM  ·  ATX 3.0' }],
    name: 'Straight Power 12, 1000 W', price: 3790,
    line: 'Platinum, silențioasă și cu 12VHPWR nativ: potrivită pentru un RTX 4080 sau 5080.',
    option: single('Putere', '1 000 W'),
    specs: [['Eficiență', '80 PLUS Platinum'], ['Standard', 'ATX 3.0, 12VHPWR'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
  {
    id: 'straight-power-12-850', cat: 'power', brand: 'be quiet!', stock: 15,
    look: ['psu', { theme: 'sp12', rating: '850W  ·  80 PLUS PLATINUM  ·  ATX 3.0' }],
    name: 'Straight Power 12, 850 W', price: 3190,
    line: '850 W Platinum pentru un PC de jocuri care trebuie să fie mai ales liniștit.',
    option: single('Putere', '850 W'),
    specs: [['Eficiență', '80 PLUS Platinum'], ['Standard', 'ATX 3.0, 12VHPWR'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
  {
    id: 'corsair-rm850x', cat: 'power', brand: 'Corsair', stock: 26,
    look: ['psu', { theme: 'rm1000x', name: 'RM850x', rating: '850W  ·  80 PLUS GOLD  ·  ATX 3.1' }],
    name: 'RM850x, 850 W', price: 2590,
    line: 'Cea mai vândută sursă din gamă: Gold, modulară, cu ventilatorul oprit la sarcină mică.',
    option: single('Putere', '850 W'),
    specs: [['Eficiență', '80 PLUS Gold'], ['Standard', 'ATX 3.1, 12V-2×6'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
  {
    id: 'corsair-rm750x', cat: 'power', brand: 'Corsair', stock: 20,
    look: ['psu', { theme: 'rm1000x', name: 'RM750x', rating: '750W  ·  80 PLUS GOLD  ·  ATX 3.1' }],
    name: 'RM750x, 750 W', price: 2190,
    line: 'Destul pentru un RTX 4070 și un Ryzen 7, cu aceeași calitate ca modelele mari.',
    option: single('Putere', '750 W'),
    specs: [['Eficiență', '80 PLUS Gold'], ['Standard', 'ATX 3.1, 12V-2×6'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
  {
    id: 'seasonic-focus-gx1000', cat: 'power', brand: 'Seasonic', stock: 9,
    look: ['psu', { theme: 'focus', name: 'FOCUS GX-1000', rating: '1000W  ·  80 PLUS GOLD  ·  ATX 3.0' }],
    name: 'FOCUS GX-1000, 1000 W', price: 2990,
    line: 'O mie de wați de la Seasonic, pentru plăci video mari și upgrade-uri viitoare.',
    option: single('Putere', '1 000 W'),
    specs: [['Eficiență', '80 PLUS Gold'], ['Standard', 'ATX 3.0, 12VHPWR'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
  {
    id: 'seasonic-focus-gx750', cat: 'power', brand: 'Seasonic', stock: 22,
    look: ['psu', { theme: 'focus', name: 'FOCUS GX-750', rating: '750W  ·  80 PLUS GOLD  ·  ATX 3.0' }],
    name: 'FOCUS GX-750, 750 W', price: 1890,
    line: 'Sursa sigură pentru un PC de mijloc, cu zece ani de garanție.',
    option: single('Putere', '750 W'),
    specs: [['Eficiență', '80 PLUS Gold'], ['Standard', 'ATX 3.0, 12VHPWR'], ['Cabluri', 'complet modulare'], ['Garanție', '10 ani']],
  },
]

const CODE = { phone: 'TEL', tablet: 'TAB', laptop: 'LAP', watch: 'WCH', audio: 'AUD', periph: 'PER', monitor: 'MON', charge: 'CHG', gpu: 'GPU', cpu: 'CPU', board: 'MB', ram: 'RAM', storage: 'SSD', cooling: 'COOL', power: 'PSU', case: 'CASE' }
const seen = {}

// anul lansării pe piață, pentru ordonarea „Cele mai noi”
const YEARS = {
  'noctua-nh-u14s': 2013,
  'seasonic-focus-gx850': 2019,
  'seasonic-focus-gx1000': 2019,
  'seasonic-focus-gx750': 2019,
  'samsung-980-pro': 2020,
  'samsung-980-pro-2tb': 2020,
  'samsung-980-pro-500': 2020,
  'rog-strix-z690-a': 2021,
  'deepcool-ak620': 2021,
  'corsair-rm1000x': 2021,
  'corsair-rm850x': 2021,
  'corsair-rm750x': 2021,
  'rx-7900xtx-nitro': 2022,
  'mag-b650-tomahawk': 2022,
  'x670e-aorus-master': 2022,
  'vengeance-rgb': 2022,
  'trident-z5-rgb': 2022,
  'fury-beast-ddr5': 2022,
  'wd-black-sn850x': 2022,
  'arctic-lf3-360': 2022,
  'straight-power-12': 2022,
  'fractal-north': 2022,
  'nzxt-h9-flow': 2022,
  'rtx-4090-strix': 2022,
  'rx-7900xt-nitro': 2022,
  'ryzen-5-7600x': 2022,
  'rog-strix-z790-a': 2022,
  'mag-x670e-tomahawk': 2022,
  'mag-z790-tomahawk': 2022,
  'z790-aorus-master': 2022,
  'vengeance-rgb-64': 2022,
  'trident-z5-rgb-96': 2022,
  'fury-beast-5600': 2022,
  'fury-beast-64': 2022,
  'wd-black-sn850x-2tb': 2022,
  'wd-black-sn850x-4tb': 2022,
  'straight-power-12-1000': 2022,
  'straight-power-12-850': 2022,
  'rtx-4070-aero': 2023,
  'ryzen-7-7800x3d': 2023,
  'core-i9-14900kf': 2023,
  'core-i5-14600k': 2023,
  'threadripper-7970x': 2023,
  'crucial-t700': 2023,
  'lian-li-o11': 2023,
  'rtx-4060ti-gamingx': 2023,
  'rx-7800xt-nitro': 2023,
  'rtx-4060ti-aero': 2023,
  'ryzen-9-7950x3d': 2023,
  'core-i9-14900k': 2023,
  'core-i7-14700k': 2023,
  'threadripper-7980x': 2023,
  'trident-z5-rgb-7200': 2023,
  'crucial-t700-2tb': 2023,
  'crucial-t700-4tb': 2023,
  'rtx-4080s-strix': 2024,
  'rtx-4070tis-gamingx': 2024,
  'ryzen-9-9950x': 2024,
  'rtx-4070tis-strix': 2024,
  'rtx-4080s-gamingx': 2024,
  'rtx-4070tis-aero': 2024,
  'ryzen-7-9700x': 2024,
  'ryzen-5-9600x': 2024,
  'core-i5-14400f': 2024,
  'x870e-aorus-master': 2024,
  'rtx-5090-gamerock': 2025,
  'rtx-5080-gamerock': 2025,
  'rtx-5070ti-gamerock': 2025,
}

export const products = [...catalog, ...devices].map((p, i) => {
  seen[p.cat] = (seen[p.cat] ?? 0) + 1
  return {
    ...p,
    order: i,
    // „Recomandate”: câte una din fiecare categorie pe rând, deci primele 8 sunt 8 tipuri diferite
    rank: (seen[p.cat] - 1) * 100 + CATEGORIES.findIndex((c) => c.id === p.cat),
    code: `${CODE[p.cat]} ${String(seen[p.cat]).padStart(2, '0')}`,
    fits: p.fits ?? [],
    year: p.year ?? YEARS[p.id] ?? 2024,
    // SSD-urile M.2 merg și în laptopuri; restul pieselor vechi sunt pentru PC
    for: p.for ?? (p.cat === 'storage' ? ['pc', 'laptop'] : ['pc']),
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
export function visibleProducts({ filter = 'all', brand = 'all', query = '', sort = 'featured', onlyFav = false, favorites = [], priceMin = null, priceMax = null, platform = 'all' }) {
  const list = products.filter(
    (p) =>
      (filter === 'all' || p.cat === filter) &&
      forPlatform(p, platform) &&
      (brand === 'all' || p.brand === brand) &&
      (!onlyFav || favorites.includes(p.id)) &&
      (priceMin == null || p.price >= priceMin) &&
      (priceMax == null || p.price <= priceMax) &&
      matches(p, query),
  )
  const byName = (a, b) => a.name.localeCompare(b.name, 'ro')
  if (sort === 'featured') list.sort((a, b) => a.rank - b.rank)
  else if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
  else if (sort === 'stock') list.sort((a, b) => b.stock - a.stock)
  else if (sort === 'year-desc') list.sort((a, b) => b.year - a.year || b.price - a.price)
  else if (sort === 'year-asc') list.sort((a, b) => a.year - b.year || a.price - b.price)
  else if (sort === 'name') list.sort(byName)
  else if (sort === 'brand') list.sort((a, b) => a.brand.localeCompare(b.brand) || byName(a, b))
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

// variantele unui produs: aceeași marcă și categorie, același model înainte de „, ”
// (culoarea sau capacitatea vin după virgulă)
const baseName = (p) => p.name.split(', ')[0]
export const variantLabel = (p) => p.name.split(', ').slice(1).join(', ') || 'Standard'
export function variantsOf(p) {
  const list = products.filter((q) => q.brand === p.brand && q.cat === p.cat && baseName(q) === baseName(p))
  return list.length > 1 ? list : []
}
// o nuanță aproximativă pentru bulina culorii, după cuvintele din nume
const SHADES = [
  [/deep blue|ocean|ultramarine|icyblue|blue/i, '#3a5fa8'],
  [/orange/i, '#e7742f'],
  [/pink/i, '#f0b8c6'],
  [/purple/i, '#a99bd6'],
  [/green|sage/i, '#9fb49a'],
  [/desert/i, '#c9ae8f'],
  [/silver|platinum|white|porcelain|pale/i, '#e3e3e1'],
  [/black|negru|graphite|midnight|obsidian|jet|gray|grey|moonstone/i, '#2c2d30'],
]
export const variantShade = (p) => SHADES.find(([re]) => re.test(variantLabel(p)))?.[1] ?? null
