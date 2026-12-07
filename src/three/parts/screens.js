// Ecranele aprinse ale dispozitivelor (telefon, tabletă, laptop, monitor, ceas): imagini de
// fundal desenate pe canvas, cu ceas, bară de aplicații sau cadran. Toate se desenează o
// singură dată per cheie și se pun pe un material emisiv, ca ecranul să lumineze în nișă.
import * as THREE from 'three'
import { FONT, M, label, once } from './kit'

// pete mari de lumină peste un gradient: fundal abstract, ca la telefoanele noi
function paint(g, w, h, [a, b, c]) {
  const lg = g.createLinearGradient(0, 0, w * 0.4, h)
  lg.addColorStop(0, a)
  lg.addColorStop(1, b)
  g.fillStyle = lg
  g.fillRect(0, 0, w, h)
  const blobs = [
    [0.2, 0.32, 0.75, c],
    [0.9, 0.78, 0.6, a],
    [0.55, 1.02, 0.5, c],
  ]
  for (const [x, y, r, col] of blobs) {
    const rg = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * Math.max(w, h) * 0.55)
    rg.addColorStop(0, col)
    rg.addColorStop(1, 'rgba(0,0,0,0)')
    g.globalAlpha = 0.8
    g.fillStyle = rg
    g.fillRect(0, 0, w, h)
  }
  g.globalAlpha = 1
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0.45)')
  g.fillStyle = v
  g.fillRect(0, 0, w, h)
}

function text(g, s, x, y, px, weight = 600, color = 'rgba(255,255,255,0.94)', align = 'center') {
  g.fillStyle = color
  g.textAlign = align
  g.textBaseline = 'middle'
  g.font = `${weight} ${Math.round(px)}px ${FONT}`
  g.fillText(s, x, y)
}

// ecranul de blocare al unui telefon sau al unei tablete
export function phoneScreen(key, w, h, colors) {
  const tex = label({
    key: `scr:phone:${key}`,
    w,
    h,
    draw: (g) => {
      paint(g, w, h, colors)
      const u = Math.min(w, h)
      text(g, 'Duminică, 7 decembrie', w / 2, h * 0.1, u * 0.045, 500, 'rgba(255,255,255,0.8)')
      text(g, '9:41', w / 2, h * 0.18, u * 0.25, 600)
      // două notificări și bara de jos
      g.fillStyle = 'rgba(255,255,255,0.16)'
      for (const y of [0.66, 0.74]) {
        g.beginPath()
        g.roundRect(w * 0.05, h * y, w * 0.9, h * 0.065, u * 0.05)
        g.fill()
      }
      g.fillStyle = 'rgba(255,255,255,0.85)'
      g.beginPath()
      g.roundRect(w * 0.35, h * 0.975, w * 0.3, h * 0.006, h * 0.003)
      g.fill()
    },
  })
  return M.glow(`scr:phone:${key}`, { emissiveMap: tex, emissiveIntensity: 0.85 })
}

// spațiul de lucru al unui laptop sau monitor: fundal, bară de meniu și o bară de aplicații
export function desktopScreen(key, w, h, colors, { dock = true } = {}) {
  const tex = label({
    key: `scr:desk:${key}`,
    w,
    h,
    draw: (g) => {
      paint(g, w, h, colors)
      g.fillStyle = 'rgba(0,0,0,0.28)'
      g.fillRect(0, 0, w, h * 0.028)
      text(g, '9:41', w * 0.985, h * 0.014, h * 0.018, 500, 'rgba(255,255,255,0.85)', 'right')
      if (!dock) return
      const apps = ['#ff8a3d', '#3d8bff', '#38c172', '#f5f5f7', '#b06cff', '#ffcc33', '#ff4f6d', '#2bd4c4']
      const s = h * 0.06
      const gap = s * 0.25
      const total = apps.length * s + (apps.length - 1) * gap
      const x0 = (w - total) / 2
      g.fillStyle = 'rgba(255,255,255,0.18)'
      g.beginPath()
      g.roundRect(x0 - gap * 1.4, h * 0.9, total + gap * 2.8, s + gap * 2, s * 0.4)
      g.fill()
      apps.forEach((c, i) => {
        g.fillStyle = c
        g.beginPath()
        g.roundRect(x0 + i * (s + gap), h * 0.9 + gap, s, s, s * 0.24)
        g.fill()
      })
    },
  })
  return M.glow(`scr:desk:${key}`, { emissiveMap: tex, emissiveIntensity: 0.8 })
}

// cadranul unui ceas: fundal negru, ora mare și trei inele de activitate
export function watchScreen(key, accent = '#ff8a3d', round = false) {
  const tex = label({
    key: `scr:watch:${key}`,
    w: 512,
    h: round ? 512 : 590,
    draw: (g, w, h) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      text(g, 'DUM 7', w / 2, h * 0.2, w * 0.08, 600, accent)
      text(g, '10:09', w / 2, h * 0.45, w * 0.3, 600)
      const rings = [
        [accent, 0.78],
        ['#38c172', 0.55],
        ['#3d8bff', 0.9],
      ]
      rings.forEach(([c, k], i) => {
        const r = w * (0.11 - i * 0.025)
        g.lineCap = 'round'
        g.lineWidth = w * 0.02
        g.strokeStyle = 'rgba(255,255,255,0.12)'
        g.beginPath()
        g.arc(w / 2, h * 0.76, r, 0, Math.PI * 2)
        g.stroke()
        g.strokeStyle = c
        g.beginPath()
        g.arc(w / 2, h * 0.76, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k)
        g.stroke()
      })
    },
  })
  return M.glow(`scr:watch:${key}`, { emissiveMap: tex, emissiveIntensity: 0.9 })
}

// sticla închisă de pe fața ecranelor
export const glassBlack = () => M.plastic('#050507', 0.06)

// spate de sticlă sau plastic lucios, cu strat de lac (telefoane, carcase de căști)
export const gloss = (hex, rough = 0.25, metal = 0.1) =>
  once(`m:gloss:${hex}:${rough}:${metal}`, () => new THREE.MeshPhysicalMaterial({ color: hex, roughness: rough, metalness: metal, clearcoat: 1, clearcoatRoughness: 0.1 }))
