// Trusa comună pentru modelele de componente: materiale PBR, texturi desenate pe canvas
// (PCB cu trasee, metal periat, gravuri laser, etichete) și geometrii refolosite
// (palete de ventilator, profile rotunjite). Unitatea de lucru: 1 = 1 mm; scena scalează la final.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/* ---------- utilitare ---------- */

export function rng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cache = new Map()
// un singur obiect per cheie: materialele și texturile se împart între toate instanțele
export function once(key, make) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key)
}

function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

function tex(c, { srgb = true, repeat } = {}) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeat)
  }
  return t
}

export const FONT = '"Geist", "Inter", system-ui, sans-serif'
export const MONO = '"Geist Mono", ui-monospace, monospace'

/* ---------- texturi ---------- */

// metal periat: dungi fine pe o direcție, folosite ca hartă de rugozitate
export function brushed(key = 'brushed', repeat = [1, 1]) {
  return once(`tex:${key}:${repeat}`, () => {
    const [c, g] = canvas(512, 512)
    g.fillStyle = '#808080'
    g.fillRect(0, 0, 512, 512)
    const r = rng(7)
    for (let i = 0; i < 2600; i++) {
      const y = r() * 512
      const v = Math.round(100 + r() * 70)
      g.strokeStyle = `rgba(${v},${v},${v},${0.25 + r() * 0.35})`
      g.lineWidth = 0.5 + r() * 1.2
      g.beginPath()
      const x = r() * 512
      g.moveTo(x - 200, y)
      g.lineTo(x + 200 + r() * 300, y)
      g.stroke()
    }
    return tex(c, { srgb: false, repeat })
  })
}

// PCB: mască de lipire, trasee la 45°, vias, pad-uri SMD și serigrafie
export function pcb({ key, w = 1024, h = 1024, base = '#0f1a14', trace = '#1d3526', silk = '#cfd3cf', seed = 3, density = 1, labels = [] }) {
  return once(`pcb:${key}`, () => {
    const [c, g] = canvas(w, h)
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    const r = rng(seed)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]
    for (let i = 0; i < 420 * density; i++) {
      let x = r() * w
      let y = r() * h
      g.strokeStyle = trace
      g.lineWidth = 1.5 + r() * 3.5
      g.beginPath()
      g.moveTo(x, y)
      let d = Math.floor(r() * 8)
      const n = 3 + Math.floor(r() * 5)
      for (let s = 0; s < n; s++) {
        const len = 20 + r() * 120
        x += dirs[d][0] * len
        y += dirs[d][1] * len
        g.lineTo(x, y)
        if (r() < 0.6) d = (d + (r() < 0.5 ? 1 : 7)) % 8
      }
      g.stroke()
    }
    for (let i = 0; i < 700 * density; i++) {
      const x = r() * w
      const y = r() * h
      g.fillStyle = '#9b8a5a'
      g.beginPath()
      g.arc(x, y, 2.6, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#0a0f0c'
      g.beginPath()
      g.arc(x, y, 1.1, 0, Math.PI * 2)
      g.fill()
    }
    for (let i = 0; i < 160 * density; i++) {
      const x = r() * w
      const y = r() * h
      const pw = 6 + r() * 10
      const ph = 3 + r() * 6
      g.fillStyle = '#b9b6ad'
      g.fillRect(x, y, pw, ph)
      g.fillRect(x + pw + 6, y, pw, ph)
      g.strokeStyle = silk
      g.globalAlpha = 0.55
      g.lineWidth = 1
      g.strokeRect(x - 3, y - 3, pw * 2 + 12, ph + 6)
      g.globalAlpha = 1
    }
    g.fillStyle = silk
    for (const l of labels) {
      g.font = `${l.weight ?? 500} ${l.size ?? 18}px ${l.mono ? MONO : FONT}`
      g.globalAlpha = l.alpha ?? 0.8
      g.fillText(l.text, l.x * w, l.y * h)
    }
    g.globalAlpha = 1
    return tex(c)
  })
}

// suprafață cu text: etichete, gravuri pe IHS, serigrafii pe radiatoare
// lines: [{ text, x, y, size, weight, color, align, font, track }]; x, y și size în fracții
export function label({ key, w = 1024, h = 512, bg = null, lines = [], draw }) {
  return once(`label:${key}`, () => {
    const [c, g] = canvas(w, h)
    if (bg) {
      g.fillStyle = bg
      g.fillRect(0, 0, w, h)
    }
    draw?.(g, w, h)
    for (const l of lines) {
      g.fillStyle = l.color ?? '#fff'
      g.textAlign = l.align ?? 'left'
      g.textBaseline = 'middle'
      g.font = `${l.weight ?? 600} ${Math.round((l.size ?? 0.1) * h)}px ${l.font ?? FONT}`
      if (l.track) g.letterSpacing = `${l.track}px`
      g.fillText(l.text, l.x * w, l.y * h)
      g.letterSpacing = '0px'
    }
    return tex(c)
  })
}

// matrice de puncte tip DataMatrix, pentru gravura de pe procesoare
export function dataMatrix(g, x, y, size, cells = 16, seed = 5, color = '#3a3a3a') {
  const r = rng(seed)
  const s = size / cells
  g.fillStyle = color
  for (let i = 0; i < cells; i++)
    for (let j = 0; j < cells; j++) {
      const edge = i === 0 || j === cells - 1 || (i === cells - 1 && j % 2 === 0) || (j === 0 && i % 2 === 0)
      if (edge || r() < 0.48) g.fillRect(x + i * s, y + j * s, s * 0.92, s * 0.92)
    }
}

// grilă de pad-uri aurii (spatele procesoarelor LGA)
export function padGrid({ key, cols, rows, bg = '#1f4d3a', pad = '#d6ad55', w = 1024, h = 1024 }) {
  return once(`pads:${key}`, () => {
    const [c, g] = canvas(w, h)
    g.fillStyle = bg
    g.fillRect(0, 0, w, h)
    const mx = w * 0.05
    const my = h * 0.05
    const sx = (w - mx * 2) / cols
    const sy = (h - my * 2) / rows
    g.fillStyle = pad
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const cx = mx + (i + 0.5) * sx
        const cy = my + (j + 0.5) * sy
        // zona centrală fără pad-uri, cu componente pasive
        if (Math.abs(cx - w / 2) < w * 0.12 && Math.abs(cy - h / 2) < h * 0.16) continue
        g.beginPath()
        g.arc(cx, cy, Math.min(sx, sy) * 0.33, 0, Math.PI * 2)
        g.fill()
      }
    g.fillStyle = '#8c6b3a'
    const r = rng(11)
    for (let i = 0; i < 40; i++) g.fillRect(w / 2 - w * 0.1 + r() * w * 0.2, h / 2 - h * 0.14 + r() * h * 0.28, 10, 5)
    return tex(c)
  })
}

// bară de lumină RGB: gradient care se derulează (offset.x) pentru animație
export function rgbStrip(key = 'rgb', stops = ['#ff3b6b', '#ff8a00', '#ffd400', '#3ddc84', '#00c2ff', '#7a5cff', '#ff3b6b']) {
  return once(`rgb:${key}`, () => {
    const [c, g] = canvas(512, 8)
    const grd = g.createLinearGradient(0, 0, 512, 0)
    stops.forEach((s, i) => grd.addColorStop(i / (stops.length - 1), s))
    g.fillStyle = grd
    g.fillRect(0, 0, 512, 8)
    const t = tex(c)
    t.wrapS = THREE.RepeatWrapping
    return t
  })
}

/* ---------- materiale ---------- */

export const M = {
  aluminium: () => once('m:alu', () => new THREE.MeshStandardMaterial({ color: '#c8cbd0', metalness: 1, roughness: 0.32, roughnessMap: brushed('b1', [2, 2]) })),
  darkAlu: () => once('m:dalu', () => new THREE.MeshStandardMaterial({ color: '#2b2d31', metalness: 0.9, roughness: 0.38, roughnessMap: brushed('b2', [2, 2]) })),
  nickel: () => once('m:ni', () => new THREE.MeshStandardMaterial({ color: '#dcdde0', metalness: 1, roughness: 0.16 })),
  steel: () => once('m:steel', () => new THREE.MeshStandardMaterial({ color: '#9da2a8', metalness: 1, roughness: 0.3 })),
  copper: () => once('m:cu', () => new THREE.MeshStandardMaterial({ color: '#c87443', metalness: 1, roughness: 0.26 })),
  gold: () => once('m:au', () => new THREE.MeshStandardMaterial({ color: '#e0b25a', metalness: 1, roughness: 0.22 })),
  black: () => once('m:blk', () => new THREE.MeshStandardMaterial({ color: '#151518', metalness: 0.15, roughness: 0.55 })),
  satinBlack: () => once('m:sblk', () => new THREE.MeshStandardMaterial({ color: '#1b1c20', metalness: 0.55, roughness: 0.34 })),
  white: () => once('m:wht', () => new THREE.MeshStandardMaterial({ color: '#eceef0', metalness: 0.05, roughness: 0.38 })),
  silverWhite: () => once('m:swht', () => new THREE.MeshStandardMaterial({ color: '#dfe2e6', metalness: 0.6, roughness: 0.3, roughnessMap: brushed('b3', [1, 1]) })),
  rubber: () => once('m:rub', () => new THREE.MeshStandardMaterial({ color: '#0d0d0e', metalness: 0, roughness: 0.85 })),
  plastic: (hex, rough = 0.5) => once(`m:pl:${hex}:${rough}`, () => new THREE.MeshStandardMaterial({ color: hex, metalness: 0, roughness: rough })),
  metal: (hex, rough = 0.3) => once(`m:mt:${hex}:${rough}`, () => new THREE.MeshStandardMaterial({ color: hex, metalness: 1, roughness: rough })),
  glass: () =>
    once('m:glass', () =>
      new THREE.MeshPhysicalMaterial({ color: '#c9d2da', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.14, envMapIntensity: 2, clearcoat: 1, depthWrite: false }),
    ),
  map: (key, map, opts = {}) => once(`m:map:${key}`, () => new THREE.MeshStandardMaterial({ map, metalness: 0.1, roughness: 0.5, ...opts })),
  glow: (key, opts) => once(`m:glow:${key}`, () => new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveIntensity: 2.2, toneMapped: false, ...opts })),
}

/* ---------- geometrii ---------- */

// dreptunghi rotunjit ca Shape (pentru extrudări cu teșire)
export function roundRect(w, h, r, shape = new THREE.Shape(), cx = 0, cy = 0) {
  const x = cx - w / 2
  const y = cy - h / 2
  r = Math.min(r, w / 2, h / 2)
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.quadraticCurveTo(x + w, y, x + w, y + r)
  shape.lineTo(x + w, y + h - r)
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  shape.lineTo(x + r, y + h)
  shape.quadraticCurveTo(x, y + h, x, y + h - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  return shape
}

export function circlePath(x, y, r) {
  const p = new THREE.Path()
  p.absarc(x, y, r, 0, Math.PI * 2, true)
  return p
}

// extrudare centrată pe z (fețele la ±depth/2), cu teșire fină
export function extrude(shape, depth, bevel = 0.6, segments = 3) {
  const core = Math.max(0.01, depth - bevel * 2)
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: core,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: segments,
    curveSegments: 32,
  })
  g.translate(0, 0, -core / 2)
  // ExtrudeGeometry dă fiecărui triunghi normala lui: colțurile rotunjite și teșiturile ies în fațete.
  // Normalele „cu muchii”: netede peste curburi (sub 40°), tăioase doar pe muchiile adevărate
  return toCreasedNormals(g, 0.7)
}

// UV-uri planare pe XY, potrivite pe un dreptunghi w × h (texturi pe fețe extrudate)
export function planarUV(geo, w, h, cx = 0, cy = 0) {
  const p = geo.attributes.position
  const uv = new Float32Array(p.count * 2)
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = (p.getX(i) - cx) / w + 0.5
    uv[i * 2 + 1] = (p.getY(i) - cy) / h + 0.5
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return geo
}

// o paletă de ventilator: profil curbat în planul XY, extrudat subțire,
// apoi înclinată (pitch) în jurul axei ei radiale
export function bladeGeometry(r0, r1, { sweep = 0.55, rootW = 0.5, tipW = 0.9, pitch = 0.42, thick = 0.9 } = {}) {
  const s = new THREE.Shape()
  const pt = (r, a) => new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)
  const steps = 14
  const lead = []
  const trail = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const r = r0 + (r1 - r0) * t
    const center = sweep * t * t
    const half = (rootW + (tipW - rootW) * Math.sin(t * Math.PI * 0.5)) / 2
    lead.push(pt(r, center + half))
    trail.push(pt(r, center - half))
  }
  s.moveTo(trail[0].x, trail[0].y)
  trail.forEach((p) => s.lineTo(p.x, p.y))
  const tipMid = pt(r1 + (r1 - r0) * 0.05, sweep)
  s.quadraticCurveTo(tipMid.x, tipMid.y, lead[steps].x, lead[steps].y)
  for (let i = steps; i >= 0; i--) s.lineTo(lead[i].x, lead[i].y)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 2, curveSegments: 8 })
  g.translate(0, 0, -thick / 2)
  const mid = sweep * 0.5
  const axis = new THREE.Vector3(Math.cos(mid), Math.sin(mid), 0)
  g.applyMatrix4(new THREE.Matrix4().makeRotationAxis(axis, pitch))
  g.computeVertexNormals()
  return g
}

// plăci repetate pe o axă (aripioare, pini, contacte): un singur InstancedMesh
export function stack(geometry, material, count, step, axis = 'x', offset = [0, 0, 0]) {
  const mesh = new THREE.InstancedMesh(geometry, material, count)
  const m = new THREE.Matrix4()
  for (let i = 0; i < count; i++) {
    const o = (i - (count - 1) / 2) * step
    m.makeTranslation(offset[0] + (axis === 'x' ? o : 0), offset[1] + (axis === 'y' ? o : 0), offset[2] + (axis === 'z' ? o : 0))
    mesh.setMatrixAt(i, m)
  }
  mesh.instanceMatrix.needsUpdate = true
  return mesh
}
