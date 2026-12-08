// Periferice: mouse (corp modelat dintr-o sferă deformată: cocoașă pentru palmă, nas
// rotunjit, aripă pentru degetul mare, linia butoanelor pe textură, rotiță, butoane laterale),
// tastatură (taste teșite cu marginile rotunjite, fiecare cu inscripția ei, placă, carcasă,
// RGB între taste, buton rotativ) și monitor (ecran aprins, ramă, picior și bază).
// Y = sus, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three-stdlib'
import { FONT, M, label, planarUV, roundRect } from './kit'
import { Box, Boxes } from './bits'
import { appleLogo } from './Phone'
import { desktopScreen, glassBlack } from './screens'

/* ---------- mouse ---------- */

// W, H, L = lățime, înălțime, lungime; peak = unde e cocoașa (−1 spate, 1 față);
// taper = cât se îngustează spre față; thumb = aripa din stânga pentru degetul mare
const MICE = {
  mx: { W: 84, H: 51, L: 124.9, peak: -0.25, taper: 0.28, thumb: 0.32, color: '#3a3b40', grip: '#2a2b2f', wheel: 'metal', sideWheel: true },
  mxlight: { W: 84, H: 51, L: 124.9, peak: -0.25, taper: 0.28, thumb: 0.32, color: '#cfcdc8', grip: '#a9a7a2', wheel: 'metal', sideWheel: true },
  superlight: { W: 63.5, H: 40, L: 125, peak: -0.12, taper: 0.12, thumb: 0, color: '#f2f2f0', grip: '#e2e2e0', wheel: 'rubber' },
  superlightblack: { W: 63.5, H: 40, L: 125, peak: -0.12, taper: 0.12, thumb: 0, color: '#1e1f22', grip: '#2b2c30', wheel: 'rubber' },
  deathadder: { W: 68, H: 44, L: 128, peak: -0.2, taper: 0.16, thumb: 0.08, color: '#141416', grip: '#1f2023', wheel: 'rubber', glow: '#44d62c' },
  viper: { W: 63.9, H: 39.9, L: 127.1, peak: -0.1, taper: 0.1, thumb: 0, color: '#121214', grip: '#1d1e21', wheel: 'rubber', glow: '#44d62c' },
}

// un punct de pe suprafața mouse-ului: u = −1 (spate) … 1 (față), (nx, ny) pe cercul secțiunii
function surf(t, u, nx, ny) {
  const r = Math.sqrt(Math.max(0, 1 - u * u))
  const round = Math.pow(r, 0.45)
  let half = (t.W / 2) * (1 - (t.taper * (u + 1)) / 2) * round
  if (nx < 0 && t.thumb) half *= 1 + t.thumb * Math.exp(-(((u + 0.15) / 0.55) ** 2)) * Math.max(0, 0.9 - ny)
  const k = (u - t.peak) / (u > t.peak ? 1 - t.peak : 1 + t.peak)
  const top = t.H * Math.pow(Math.max(0, 1 - k * k), 0.5)
  const x = Math.sign(nx) * Math.pow(Math.abs(nx), 0.72) * half
  const y = ny >= 0 ? Math.pow(ny, 0.85) * top : ny * 2.5
  return [x, y + 3, (u * t.L) / 2]
}

function mouseGeometry(t) {
  // sfera cu polii pe z (spate/față) și cusătura UV dedesubt; u = 0,5 e creasta de sus
  const g = new THREE.SphereGeometry(1, 120, 72).rotateX(Math.PI / 2).rotateZ(Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const r = Math.sqrt(Math.max(1e-9, 1 - z * z))
    const [sx, sy, sz] = surf(t, z, x / r, y / r)
    p.setXYZ(i, sx, sy, sz)
  }
  g.computeVertexNormals()
  return g
}

// talpa: conturul mouse-ului la bază, extrudat 3 mm
function footprint(t) {
  const s = new THREE.Shape()
  const pts = []
  for (let i = 0; i <= 48; i++) pts.push(surf(t, -1 + (2 * i) / 48, 1, 0))
  for (let i = 48; i >= 0; i--) pts.push(surf(t, -1 + (2 * i) / 48, -1, 0))
  pts.forEach(([x, , z], i) => (i ? s.lineTo(x * 0.97, z * 0.97) : s.moveTo(x * 0.97, z * 0.97)))
  const g = new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.6, bevelSegments: 2, curveSegments: 4 })
  return g.rotateX(Math.PI / 2).translate(0, 3, 0)
}

// carcasa: culoarea, cauciucul lateral, linia dintre butoane, fanta rotiței
function shellTexture(theme, t) {
  return label({
    key: `mouse:${theme}`,
    w: 1024,
    h: 512,
    draw: (g, w, h) => {
      g.fillStyle = t.color
      g.fillRect(0, 0, w, h)
      const lg = g.createLinearGradient(0, 0, w, 0)
      lg.addColorStop(0, 'rgba(0,0,0,0.35)')
      lg.addColorStop(0.3, 'rgba(0,0,0,0)')
      lg.addColorStop(0.7, 'rgba(0,0,0,0)')
      lg.addColorStop(1, 'rgba(0,0,0,0.35)')
      g.fillStyle = lg
      g.fillRect(0, 0, w, h)
      // cauciucul de pe laturi, cu textură de puncte
      g.fillStyle = t.grip
      for (const x0 of [0.17, 0.7]) g.fillRect(x0 * w, h * 0.38, w * 0.13, h * 0.42)
      g.fillStyle = 'rgba(0,0,0,0.25)'
      for (const x0 of [0.17, 0.7])
        for (let y = h * 0.4; y < h * 0.78; y += 9) for (let x = x0 * w + 4; x < (x0 + 0.13) * w - 4; x += 9) g.fillRect(x, y, 3, 3)
      // linia dintre butoane și marginea lor din spate
      g.strokeStyle = 'rgba(0,0,0,0.75)'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(w * 0.5, 0)
      g.lineTo(w * 0.5, h * 0.4)
      g.moveTo(w * 0.33, h * 0.33)
      g.quadraticCurveTo(w * 0.5, h * 0.47, w * 0.67, h * 0.33)
      g.stroke()
      // fanta rotiței
      g.fillStyle = '#050505'
      g.beginPath()
      g.roundRect(w * 0.488, h * 0.05, w * 0.024, h * 0.17, 6)
      g.fill()
    },
  })
}

export function Mouse({ theme = 'mx' }) {
  const t = MICE[theme] ?? MICE.mx
  const geo = useMemo(() => ({ shell: mouseGeometry(t), base: footprint(t) }), [t])
  const mat = M.map(`mouse:${theme}`, shellTexture(theme, t), { roughness: 0.48, metalness: 0.05 })
  const wheelAt = surf(t, 0.7, 0, 1)
  const side = (u, ny) => surf(t, u, -1, ny)
  const b1 = side(0.05, 0.45)
  const b2 = side(-0.25, 0.45)
  const thumbWheel = side(-0.05, 0.15)
  const logo = surf(t, -0.65, 0, 1)
  return (
    <group rotation-x={0.3}>
      <mesh geometry={geo.base} material={M.plastic('#0b0b0c', 0.75)} />
      <mesh geometry={geo.shell} material={mat} />
      {/* rotița: metalică sau cauciucată */}
      <group position={[0, wheelAt[1] - 4.2, wheelAt[2]]} rotation-z={Math.PI / 2}>
        <mesh material={t.wheel === 'metal' ? M.metal('#9a9da3', 0.22) : M.rubber()}>
          <cylinderGeometry args={[8.5, 8.5, 7, 48]} />
        </mesh>
        {t.wheel === 'rubber' && (
          <mesh material={M.plastic('#2a2b2f', 0.4)}>
            <cylinderGeometry args={[7.6, 7.6, 7.6, 32]} />
          </mesh>
        )}
      </group>
      <Box size={[3, 4.5, 11]} r={1.4} mat={M.plastic(t.grip, 0.35)} position={[b1[0] - 0.6, b1[1], b1[2]]} rotation-z={0.35} />
      <Box size={[3, 4.5, 11]} r={1.4} mat={M.plastic(t.grip, 0.35)} position={[b2[0] - 0.6, b2[1], b2[2]]} rotation-z={0.35} />
      {t.sideWheel && (
        <mesh material={M.metal('#8d9096', 0.3)} position={[thumbWheel[0] + 1, thumbWheel[1] + 4, thumbWheel[2]]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[6.5, 6.5, 3, 32]} />
        </mesh>
      )}
      {t.glow && (
        <mesh material={M.glow(`mouse-logo:${t.glow}`, { emissive: t.glow, emissiveIntensity: 1.8 })} position={[0, logo[1] + 0.25, logo[2]]} rotation-x={-0.9}>
          <circleGeometry args={[4.5, 32]} />
        </mesh>
      )}
    </group>
  )
}

/* ---------- tastatură ---------- */

const BOARDS = {
  mxkeys: { case: '#2b2c30', plate: '#1d1e21', caps: '#3d3e43', ink: '#e8e8ea', capH: 2.6, layout: 'full', low: true },
  keychron: { case: '#2f3136', plate: '#17181b', caps: '#202124', ink: '#d9d9dc', accent: '#ff8a3d', accentInk: '#1a0d04', capH: 8.5, layout: '75', knob: true },
  blackwidow: { case: '#121214', plate: '#0b0b0c', caps: '#141416', ink: '#44d62c', capH: 8.5, layout: 'full', rgb: '#44d62c', wrist: true },
  k70: { case: '#1b1c1f', plate: '#2a2b2f', caps: '#121214', ink: '#ff4d4d', capH: 8.5, layout: 'full', rgb: '#ff3b3b' },
  apex: { case: '#151619', plate: '#202124', caps: '#111113', ink: '#ff8a3d', capH: 8.5, layout: 'tkl', rgb: '#ff8a3d', oled: true },
}

// rândurile principale: [inscripție, lățime în unități]; null = spațiu gol
const MAIN = [
  [['Esc', 1], [null, 1], ['F1'], ['F2'], ['F3'], ['F4'], [null, 0.5], ['F5'], ['F6'], ['F7'], ['F8'], [null, 0.5], ['F9'], ['F10'], ['F11'], ['F12']],
  [['~'], ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['0'], ['-'], ['='], ['Backspace', 2]],
  [['Tab', 1.5], ['Q'], ['W'], ['E'], ['R'], ['T'], ['Y'], ['U'], ['I'], ['O'], ['P'], ['['], [']'], ['\\', 1.5]],
  [['Caps', 1.75], ['A'], ['S'], ['D'], ['F'], ['G'], ['H'], ['J'], ['K'], ['L'], [';'], ["'"], ['Enter', 2.25]],
  [['Shift', 2.25], ['Z'], ['X'], ['C'], ['V'], ['B'], ['N'], ['M'], [','], ['.'], ['/'], ['Shift', 2.75]],
  [['Ctrl', 1.25], ['Win', 1.25], ['Alt', 1.25], ['', 6.25], ['Alt', 1.25], ['Fn', 1.25], ['Menu', 1.25], ['Ctrl', 1.25]],
]
// rândul F e despărțit de restul printr-un sfert de tastă
const rowZ = (r) => r + (r > 0 ? 0.25 : 0)

function layoutKeys(layout) {
  const keys = []
  const add = (label, x, z, w = 1, d = 1, accent = false) => keys.push({ label, x: x + w / 2, z: z + d / 2, w, d, accent })
  MAIN.forEach((row, r) => {
    let x = 0
    for (const [l, w = 1] of row) {
      if (l !== null) add(l, x, rowZ(r), w, 1, (r === 0 && l === 'Esc') || l === 'Enter')
      x += w
    }
  })
  let right = 15
  if (layout === '75') {
    ;['Del', 'PgUp', 'PgDn', 'Home', 'End', '→'].forEach((l, r) => add(l, 15.25, rowZ(r)))
    right = 16.25
  }
  if (layout === 'tkl' || layout === 'full') {
    const x0 = 15.5
    ;[['PrtSc', 'ScrLk', 'Pause'], ['Ins', 'Home', 'PgUp'], ['Del', 'End', 'PgDn']].forEach((row, r) => row.forEach((l, c) => add(l, x0 + c, rowZ(r))))
    add('↑', x0 + 1, rowZ(4))
    ;['←', '↓', '→'].forEach((l, c) => add(l, x0 + c, rowZ(5)))
    right = 18.5
  }
  if (layout === 'full') {
    const x0 = 19
    const pad = [
      [['Num'], ['/'], ['*'], ['-']],
      [['7'], ['8'], ['9'], ['+', 1, 2]],
      [['4'], ['5'], ['6']],
      [['1'], ['2'], ['3'], ['Enter', 1, 2]],
      [['0', 2], ['.']],
    ]
    pad.forEach((row, i) => {
      let x = x0
      row.forEach(([l, w = 1, d = 1]) => {
        add(l, x, rowZ(i + 1), w, d)
        x += w
      })
    })
    right = 23
  }
  return { keys, cols: right, rows: rowZ(5) + 1 }
}

// tasta: cutie cu muchii rotunjite, mai îngustă sus (profil teșit)
function keycapGeometry() {
  const g = new RoundedBoxGeometry(1, 1, 1, 2, 0.12)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const k = 1 - (p.getY(i) + 0.5) * 0.16
    p.setX(i, p.getX(i) * k)
    p.setZ(i, p.getZ(i) * k)
  }
  g.computeVertexNormals()
  return g
}

function capsMesh(geo, mat, keys, u, capH, gap) {
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, keys.length))
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  keys.forEach((k, i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(k.x * u, capH / 2, k.z * u), q, new THREE.Vector3(k.w * u - gap, capH, k.d * u - gap))))
  mesh.count = keys.length
  mesh.instanceMatrix.needsUpdate = true
  mesh.computeBoundingBox()
  mesh.computeBoundingSphere()
  return mesh
}

export function Keyboard({ theme = 'keychron' }) {
  const t = BOARDS[theme] ?? BOARDS.keychron
  const u = 19.05
  const gap = 1.6
  const lay = useMemo(() => layoutKeys(t.layout), [t.layout])
  const W = lay.cols * u + 18
  const D = lay.rows * u + 18
  const H = t.low ? 9 : 24
  const lift = t.low ? 0.4 : 2
  const parts = useMemo(() => {
    const geo = keycapGeometry()
    return {
      caps: capsMesh(geo, M.plastic(t.caps, t.low ? 0.5 : 0.68), lay.keys.filter((k) => !(k.accent && t.accent)), u, t.capH, gap),
      accent: t.accent ? capsMesh(geo, M.plastic(t.accent, 0.55), lay.keys.filter((k) => k.accent), u, t.capH, gap) : null,
    }
  }, [t, lay])

  // inscripțiile tuturor tastelor, pe o singură textură transparentă deasupra lor
  const legends = useMemo(() => {
    const ppm = 5
    const tex = label({
      key: `kb-legend:${theme}`,
      w: Math.round(lay.cols * u * ppm),
      h: Math.round(lay.rows * u * ppm),
      draw: (g) => {
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        for (const k of lay.keys) {
          if (!k.label) continue
          const one = k.label.length === 1
          g.fillStyle = k.accent && t.accent ? t.accentInk : t.ink
          g.font = `${one ? 600 : 500} ${Math.round(u * ppm * (one ? 0.3 : 0.17))}px ${FONT}`
          g.fillText(one ? k.label : k.label.toUpperCase(), k.x * u * ppm, k.z * u * ppm)
        }
      },
    })
    return M.map(`kb-legend:${theme}`, tex, {
      transparent: true,
      roughness: 0.6,
      emissive: new THREE.Color(t.rgb ? '#ffffff' : '#000000'),
      emissiveMap: t.rgb ? tex : null,
      emissiveIntensity: t.rgb ? 0.9 : 0,
    })
  }, [theme, t, lay])

  const ox = (-lay.cols * u) / 2
  const oz = (-lay.rows * u) / 2
  const capTop = H + lift + t.capH
  return (
    // tastatura stă înclinată spre privitor, ca pe un stand de expunere
    <group rotation-x={0.95}>
      <Box size={[W, H, D]} r={t.low ? 3 : 5} mat={M.metal(t.case, 0.42)} position-y={H / 2} />
      <mesh material={M.plastic(t.plate, 0.6)} position-y={H + 0.05} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[lay.cols * u + 4, lay.rows * u + 4]} />
      </mesh>
      {t.rgb && (
        <mesh material={M.glow(`kb:${theme}`, { emissive: t.rgb, emissiveIntensity: 1.3 })} position-y={H + 0.15} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[lay.cols * u, lay.rows * u]} />
        </mesh>
      )}
      <group position={[ox, H + lift, oz]}>
        <primitive object={parts.caps} />
        {parts.accent && <primitive object={parts.accent} />}
      </group>
      <mesh material={legends} position-y={capTop + 0.06} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[lay.cols * u, lay.rows * u]} />
      </mesh>
      {t.knob && (
        <mesh material={M.metal('#b9bcc0', 0.28)} position={[ox + 15.75 * u, H + 9, oz - u * 0.7]}>
          <cylinderGeometry args={[8.5, 8.5, 16, 40]} />
        </mesh>
      )}
      {t.oled && (
        <mesh material={M.glow('kb-oled', { emissive: '#ffffff', emissiveIntensity: 0.6 })} position={[ox + 17 * u, H + 0.2, oz - u * 0.75]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[30, 7]} />
        </mesh>
      )}
      {t.wrist && <Box size={[W, 14, 62]} r={6} mat={M.plastic('#1b1c1f', 0.9)} position={[0, 7, D / 2 + 36]} />}
      {/* cablul USB-C din spate */}
      <mesh material={M.rubber()} position={[ox + 3 * u, H / 2, -D / 2 - 15]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[2, 2, 30, 12]} />
      </mesh>
    </group>
  )
}

/* ---------- monitor ---------- */

// monitoare: rame subțiri pe trei laturi și bărbie, spatele cu carcasa electronicii, grile,
// porturi și accentele fiecărui model (inelul roșu LG, ochiul ROG, logo Apple), picioare reale
const SCREENS = {
  ultragear: { W: 614, H: 368, bezel: 3, chin: 12, shell: '#1c1d20', stand: 'v', mark: 'LG', accent: '#e0262f', wall: ['#3a0d0d', '#070303', '#ff3b3b'] },
  odyssey: { W: 615, H: 366, bezel: 3, chin: 8, shell: '#e5e6e8', stand: 'flat', mark: 'SAMSUNG', glowRing: '#6c7fff', wall: ['#151a3a', '#04050c', '#6c7fff'] },
  ultrasharp: { W: 611, H: 362, bezel: 3, chin: 9, shell: '#2a2b2f', stand: 'flat', mark: 'DELL', backColor: '#c9ccd1', wall: ['#0e2a4a', '#04080e', '#3d8bff'] },
  pg27: { W: 609, H: 366, bezel: 3, chin: 13, shell: '#111214', stand: 'v', mark: 'ROG', eye: true, accent: '#d040ff', wall: ['#2a0d33', '#070309', '#d040ff'] },
  studio: { W: 623, H: 362, bezel: 13, chin: 0, shell: '#c9ccd1', stand: 'apple', mark: '', apple: true, wall: ['#2f2a5c', '#0a0914', '#ff8a3d'] },
}

export function Monitor({ theme = 'ultragear' }) {
  const t = SCREENS[theme] ?? SCREENS.ultragear
  const { W, H, bezel, chin } = t
  const geo = useMemo(() => {
    const sw = W - bezel * 2
    const sh = H - bezel * 2 - chin
    return { bezel: new THREE.ShapeGeometry(roundRect(W - 2, H - 2, 6), 8), screen: planarUV(new THREE.ShapeGeometry(roundRect(sw, sh, 2), 4), sw, sh), sw, sh }
  }, [W, H, bezel, chin])
  const apple = t.stand === 'apple'
  const shell = apple ? M.aluminium() : M.metal(t.shell, 0.4)
  const backMat = apple ? M.aluminium() : M.plastic(t.backColor ?? t.shell, 0.55)
  const standMat = apple ? M.aluminium() : M.metal(t.backColor ?? '#2a2b2f', 0.4)
  const screenMat = desktopScreen(`mon:${theme}`, 1280, Math.round((1280 * geo.sh) / geo.sw), t.wall, { dock: false })
  const markMat = t.mark ? M.map(`mon-mark:${theme}`, label({ key: `mon-mark:${theme}`, w: 512, h: 96, lines: [{ text: t.mark, x: 0.5, y: 0.55, size: 0.6, weight: 600, align: 'center', track: 8, color: 'rgba(200,200,206,0.6)', font: FONT }] }), { transparent: true }) : null
  const logoMat = t.apple ? appleLogo('studio', '#e9ebee') : null
  // grile de aerisire pe spate și porturile de jos
  const vents = useMemo(() => {
    if (apple) {
      const out = []
      for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) out.push([-W * 0.3 + i * (W * 0.6 / 23), H / 2 - 18 - j * 6, -10.2, 4, 1.6, 0.4])
      return out
    }
    const out = []
    for (let i = 0; i < 14; i++) out.push([-W * 0.2 + i * (W * 0.4 / 13), H * 0.12, -27.2, 3, 30, 0.4])
    return out
  }, [W, H, apple])
  const ports = useMemo(() => [[-40, -H * 0.27, -22, 14, 5, 8], [-20, -H * 0.27, -22, 14, 5, 8], [0, -H * 0.27, -22, 9, 3.4, 8], [16, -H * 0.27, -22, 12, 4.5, 8], [36, -H * 0.27, -22, 6, 6, 8]], [H])
  const y0 = 140
  return (
    <group>
      <group position-y={y0 + H / 2}>
        <Box size={[W, H, apple ? 20 : 10]} r={apple ? 6 : 4} mat={shell} position-z={apple ? -10 : -5} />
        {/* carcasa electronicii, în trepte, cu grile și porturi (lipsește la Apple) */}
        {!apple && (
          <>
            <Box size={[W * 0.62, H * 0.7, 10]} r={4} mat={backMat} position={[0, -H * 0.04, -14]} />
            <Box size={[W * 0.36, H * 0.48, 10]} r={4} mat={backMat} position={[0, -H * 0.06, -22]} />
            <Box size={[110, 24, 10]} r={2} mat={M.plastic('#0c0c0e', 0.8)} position={[0, -H * 0.27, -18]} />
            <Boxes mat={M.plastic('#050506', 0.7)} items={ports} />
          </>
        )}
        <Boxes mat={M.plastic('#0a0a0b', 0.8)} items={vents} />
        {logoMat && (
          <mesh material={logoMat} position={[0, 20, -20.1]} rotation-y={Math.PI}>
            <planeGeometry args={[46, 54]} />
          </mesh>
        )}
        {/* ochiul ROG și inelul de lumină de pe spate */}
        {t.eye && (
          <mesh material={M.glow(`mon-eye:${theme}`, { emissive: t.accent, emissiveIntensity: 1.5 })} position={[0, H * 0.06, -27.3]} rotation-y={Math.PI}>
            <ringGeometry args={[34, 40, 6, 1]} />
          </mesh>
        )}
        {t.glowRing && (
          <mesh material={M.glow(`mon-ring:${theme}`, { emissive: t.glowRing, emissiveIntensity: 1.2 })} position={[0, H * 0.04, -27.3]} rotation-y={Math.PI}>
            <ringGeometry args={[52, 56, 64]} />
          </mesh>
        )}
        <mesh geometry={geo.bezel} material={glassBlack()} position-z={0.03} />
        <mesh geometry={geo.screen} material={screenMat} position={[0, chin / 2, 0.06]} />
        {markMat && chin > 0 && (
          <mesh material={markMat} position={[0, -H / 2 + bezel + chin / 2 - 1, 0.08]}>
            <planeGeometry args={[chin * 5.3, chin]} />
          </mesh>
        )}
        {/* senzorul de lumină / camera din rama de sus */}
        <mesh material={M.plastic('#000', 0.2)} position={[0, H / 2 - Math.max(bezel / 2, 1.5), 0.09]}>
          <circleGeometry args={[apple ? 2.4 : 0.9, 16]} />
        </mesh>
      </group>
      {/* piciorul și baza */}
      {apple ? (
        <>
          {/* Studio Display: placa înclinată din aluminiu, cu decupaj pentru cablu */}
          <Box size={[150, y0 + H * 0.35, 8]} r={3} mat={standMat} position={[0, (y0 + H * 0.35) / 2 - 4, -50]} rotation-x={0.22} />
          <Box size={[150, 6, 190]} r={3} mat={standMat} position={[0, 3, -55]} />
          <mesh material={M.plastic('#0a0a0b', 0.5)} position={[0, y0 * 0.45, -38]} rotation-x={0.22}>
            <circleGeometry args={[8, 24]} />
          </mesh>
        </>
      ) : (
        <>
          <Box size={[60, y0 + H * 0.35, 26]} r={4} mat={standMat} position={[0, (y0 + H * 0.35) / 2, -46]} />
          {/* decupajul de organizare a cablurilor */}
          <Box size={[30, 34, 27]} r={8} mat={M.plastic('#050506', 0.8)} position={[0, y0 * 0.55, -46]} />
          {t.accent && <Box size={[61, 4, 27]} r={1} mat={M.glow(`mon-acc:${theme}`, { emissive: t.accent, emissiveIntensity: 1 })} position={[0, 18, -46]} />}
          {t.stand === 'v' ? (
            [-1, 1].map((s) => <Box key={s} size={[26, 8, 180]} r={3} mat={standMat} position={[s * 58, 4, -6]} rotation-y={s * 0.55} />)
          ) : (
            <Box size={[250, 7, 190]} r={3} mat={standMat} position={[0, 3.5, -40]} />
          )}
        </>
      )}
    </group>
  )
}
