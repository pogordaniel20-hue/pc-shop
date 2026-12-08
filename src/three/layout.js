// Geometria showroom-ului: unde stă fiecare nișă și unde se duce camera.
import { builds } from '../data/products'

export const FOV = 32
export const CELL_W = 3.1
export const ROW_H = 2.55
// nișa unui produs: deschiderea din perete și adâncimea ei
export const NICHE_W = 2.72
export const NICHE_H = 2.2
export const NICHE_D = 1.6
// banda de jos a nișei, unde e tipărit numele și prețul
export const LABEL_H = 0.6

export const BUILD_ROOM_X = 90 // a doua cameră, vitrina de pachete
export const BUNDLE_W = 4.8
export const BUNDLE_H = 2.7
export const BUNDLE_GAP = 5.3
export const BUNDLE_ROW = BUNDLE_H + 0.5

export const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// câte coloane încap, după forma benzii libere dintre titlu și filtre
export function wallCols(aspect, n) {
  const max = aspect >= 1.7 ? 5 : aspect >= 1.15 ? 4 : aspect >= 0.8 ? 3 : 2
  const cols = Math.max(1, Math.min(max, n))
  // rânduri pline când se poate: 8 piese stau 4 + 4, nu 5 + 3
  if (cols > 2 && n % cols && n % (cols - 1) === 0) return cols - 1
  return cols
}

// grila pentru lista vizibilă (după filtre și căutare); slots: id -> poziție
export function wallLayout(aspect, list) {
  const n = list.length
  const cols = wallCols(aspect, n)
  const rows = Math.max(1, Math.ceil(n / cols))
  const slots = new Map()
  list.forEach((p, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    // ultimul rând, dacă e incomplet, stă centrat
    const inRow = Math.min(cols, n - row * cols)
    slots.set(p.id, { x: (col - (inRow - 1) / 2) * CELL_W, y: ((rows - 1) / 2 - row) * ROW_H, col, row, i })
  })
  return { cols, rows, slots, list, width: cols * CELL_W, height: rows * ROW_H }
}

// pachetele stau pe două rânduri câte două
export function bundlePos(i) {
  const cols = Math.min(2, builds.length)
  const rows = Math.ceil(builds.length / cols)
  const col = i % cols
  const row = Math.floor(i / cols)
  return [BUILD_ROOM_X + (col - (cols - 1) / 2) * BUNDLE_GAP, ((rows - 1) / 2 - row) * BUNDLE_ROW, 0]
}
export const bundleArea = () => {
  const cols = Math.min(2, builds.length)
  const rows = Math.ceil(builds.length / cols)
  return { w: (cols - 1) * BUNDLE_GAP + BUNDLE_W, h: (rows - 1) * BUNDLE_ROW + BUNDLE_H }
}

// rotirea cu mouse-ul a produsului deschis: unghi acumulat, viteză pentru inerție
export const drag = { x: 0, v: 0, down: false }
// în dezvoltare: rotirea se poate seta din consolă, pentru verificat modelele din toate unghiurile
if (import.meta.env.DEV) window.__drag = drag

// derularea peretelui: target vine din rotiță/deget/tastatură, scroll îl urmează lin
export const view = { scroll: 0, target: 0, max: 0, pxToWorld: 0.01 }
