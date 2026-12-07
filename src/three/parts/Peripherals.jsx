// Periferice: mouse (carcasă ovală cu linia dintre butoane desenată pe textură, rotiță,
// butoane laterale și siglă iluminată), tastatură (taste individuale într-un singur draw
// call, RGB sub taste, buton rotativ) și monitor (ecran aprins, ramă, picior și bază).
// Y = sus, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, label, planarUV, roundRect } from './kit'
import { Box, Boxes } from './bits'
import { desktopScreen, glassBlack } from './screens'

/* ---------- mouse ---------- */

const MICE = {
  mx: { size: [34, 44, 62], color: '#2a2b2f', accent: '#5a5d63', thumb: true, wheel: 'metal' },
  mxlight: { size: [34, 44, 62], color: '#d9d8d4', accent: '#a9a8a4', thumb: true, wheel: 'metal' },
  superlight: { size: [31, 38, 63], color: '#f1f1ef', accent: '#e0e0de', wheel: 'rubber' },
  superlightblack: { size: [31, 38, 63], color: '#1b1c1f', accent: '#2a2b2f', wheel: 'rubber' },
  deathadder: { size: [34, 42, 64], color: '#121214', accent: '#1d1e21', wheel: 'rubber', glow: '#38c172' },
  viper: { size: [29, 37, 63], color: '#111113', accent: '#1d1e21', wheel: 'rubber', glow: '#38c172' },
}

function shellTexture(key, color, accent, glow) {
  return label({
    key: `mouse:${key}`,
    w: 512,
    h: 256,
    draw: (g, w, h) => {
      g.fillStyle = color
      g.fillRect(0, 0, w, h)
      // linia dintre butoane: u = 0,25 (fața, x = 0), de sus până la jumătatea carcasei
      g.fillStyle = 'rgba(0,0,0,0.55)'
      g.fillRect(w * 0.25 - 1.5, 0, 3, h * 0.62)
      // îmbinarea butoanelor cu corpul, peste față
      g.fillRect(w * 0.12, h * 0.6, w * 0.26, 2.5)
      // fâșia laterală, mai închisă
      g.fillStyle = accent
      g.fillRect(0, h * 0.82, w, h * 0.18)
      if (glow) {
        g.fillStyle = glow
        g.beginPath()
        g.arc(w * 0.75, h * 0.45, h * 0.06, 0, Math.PI * 2)
        g.fill()
      }
    },
  })
}

export function Mouse({ theme = 'mx' }) {
  const t = MICE[theme] ?? MICE.mx
  const [hx, hy, hz] = t.size
  const geo = useMemo(
    () => ({
      shell: new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2),
      skirt: new THREE.CylinderGeometry(1, 1, 1, 48),
    }),
    [],
  )
  const mat = M.map(`mouse:${theme}`, shellTexture(theme, t.color, t.accent, t.glow), { roughness: 0.55, metalness: 0.05 })
  const zw = hz * 0.42
  const yw = hy * Math.sqrt(1 - (zw / hz) ** 2) - 4.5
  return (
    <group>
      <mesh geometry={geo.skirt} material={M.plastic('#0e0e10', 0.7)} scale={[hx - 0.5, 3, hz - 0.5]} position-y={1.5} />
      <mesh geometry={geo.shell} material={mat} scale={[hx, hy, hz]} position-y={3} />
      <mesh material={t.wheel === 'metal' ? M.metal('#8d9096', 0.25) : M.rubber()} position={[0, yw + 3, zw]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[9, 9, 7, 28]} />
      </mesh>
      {t.glow && (
        <mesh material={M.glow(`mouse-logo:${t.glow}`, { emissive: t.glow, emissiveIntensity: 1.6 })} position={[0, 3 + hy * 0.72, -hz * 0.69]} rotation-x={-0.95}>
          <circleGeometry args={[4, 24]} />
        </mesh>
      )}
      {t.thumb && (
        <>
          <Box size={[16, 10, 34]} r={4} mat={M.plastic(t.accent, 0.5)} position={[-hx + 4, 10, 2]} />
          <mesh material={M.metal('#8d9096', 0.3)} position={[-hx + 2, 19, 8]}>
            <cylinderGeometry args={[6, 6, 4, 24]} />
          </mesh>
        </>
      )}
      <Box size={[3, 4, 9]} r={1.2} mat={M.plastic(t.accent, 0.4)} position={[-hx + 1.2, 22, 14]} />
      <Box size={[3, 4, 9]} r={1.2} mat={M.plastic(t.accent, 0.4)} position={[-hx + 1.4, 22, 3]} />
    </group>
  )
}

/* ---------- tastatură ---------- */

const BOARDS = {
  mxkeys: { case: '#2a2b2f', caps: '#3a3b40', accent: '#3a3b40', capH: 3, layout: 'full', low: true },
  keychron: { case: '#3d4046', caps: '#1f2023', accent: '#ff8a3d', capH: 9, layout: '75', knob: true },
  blackwidow: { case: '#141416', caps: '#0f0f11', accent: '#0f0f11', capH: 9, layout: 'full', rgb: '#38c172', wrist: true },
  k70: { case: '#1b1c1f', caps: '#0f0f11', accent: '#0f0f11', capH: 9, layout: 'full', rgb: '#ff3b3b' },
  apex: { case: '#151619', caps: '#0f0f11', accent: '#0f0f11', capH: 9, layout: 'tkl', rgb: '#ff8a3d' },
}

const ROWS = [
  [1, 0.5, 1, 1, 1, 1, 0.25, 1, 1, 1, 1, 0.25, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
]

function keys(layout, u, capH) {
  const caps = []
  const accent = []
  const gap = u * 0.08
  const push = (x, z, w, a = false) => (a ? accent : caps).push([x + (w * u) / 2, capH / 2, z, w * u - gap, capH, u - gap])
  ROWS.forEach((row, r) => {
    const z = -2.5 * u + r * u + (r > 0 ? u * 0.25 : 0)
    let x = -7.5 * u
    row.forEach((w, i) => {
      // pe rândul F, valorile sub 1 sunt spații între grupuri
      if (r === 0 && w < 1) {
        x += w * u
        return
      }
      push(x, z, w, (r === 0 && i === 0) || (r === 3 && i === row.length - 1))
      x += w * u
    })
  })
  const right = 7.5 * u
  if (layout === '75') for (let r = 0; r < 6; r++) push(right + 0.25 * u, -2.5 * u + r * u + (r > 0 ? u * 0.25 : 0), 1)
  if (layout === 'tkl' || layout === 'full') {
    const x0 = right + 0.5 * u
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) push(x0 + c * u, -2.5 * u + r * u + (r > 0 ? u * 0.25 : 0), 1)
    push(x0 + u, -2.5 * u + 4 * u + u * 0.25, 1)
    for (let c = 0; c < 3; c++) push(x0 + c * u, -2.5 * u + 5 * u + u * 0.25, 1)
  }
  if (layout === 'full') {
    const x0 = right + 4 * u
    for (let r = 1; r < 6; r++)
      for (let c = 0; c < 4; c++) {
        if ((r === 2 || r === 4) && c === 3) continue
        const tall = (r === 1 || r === 3) && c === 3
        const wide = r === 5 && c === 0
        if (r === 5 && c === 1) continue
        const z = -2.5 * u + r * u + u * 0.25
        caps.push([x0 + c * u + (wide ? u : u / 2), capH / 2, z + (tall ? u / 2 : 0), (wide ? 2 : 1) * u - gap, capH, (tall ? 2 : 1) * u - gap])
      }
  }
  const cols = layout === 'full' ? 22.5 : layout === 'tkl' ? 18.5 : layout === '75' ? 16.5 : 15
  return { caps, accent, width: cols * u, offset: (cols - 15) * u * 0.5 }
}

export function Keyboard({ theme = 'keychron' }) {
  const t = BOARDS[theme] ?? BOARDS.keychron
  const u = 19.05
  const k = useMemo(() => keys(t.layout, u, t.capH), [t.layout, t.capH])
  const W = k.width + 16
  const D = 6.25 * u + 16
  const H = t.low ? 8 : 22
  return (
    <group rotation-x={0.08}>
      <group position-x={-k.offset}>
        <Box size={[W, H, D]} r={t.low ? 3 : 4} mat={t.low ? M.metal(t.case, 0.4) : M.metal(t.case, 0.45)} position={[k.offset, H / 2, 0]} />
        {t.rgb && (
          <mesh material={M.glow(`kb:${theme}`, { emissive: t.rgb, emissiveIntensity: 1.1 })} position={[k.offset, H + 0.1, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[W - 12, D - 12]} />
          </mesh>
        )}
        <group position-y={H + (t.low ? 0.2 : 1.5)}>
          <Boxes mat={M.plastic(t.caps, t.low ? 0.45 : 0.7)} items={k.caps} />
          <Boxes mat={M.plastic(t.accent, 0.6)} items={k.accent} />
        </group>
        {t.knob && (
          <mesh material={M.metal('#b9bcc0', 0.3)} position={[7.5 * u + 0.75 * u, H + 9, -2.5 * u]}>
            <cylinderGeometry args={[8, 8, 14, 32]} />
          </mesh>
        )}
        {t.wrist && <Box size={[W, 12, 60]} r={5} mat={M.plastic('#1b1c1f', 0.85)} position={[k.offset, 6, D / 2 + 34]} />}
      </group>
    </group>
  )
}

/* ---------- monitor ---------- */

const SCREENS = {
  ultragear: { W: 614, H: 368, bezel: 7, chin: 12, shell: '#1c1d20', stand: 'v', mark: 'LG', wall: ['#3a0d0d', '#070303', '#ff3b3b'] },
  odyssey: { W: 615, H: 366, bezel: 6, chin: 8, shell: '#e5e6e8', stand: 'flat', mark: 'SAMSUNG', wall: ['#151a3a', '#04050c', '#6c7fff'] },
  ultrasharp: { W: 611, H: 362, bezel: 6, chin: 9, shell: '#2a2b2f', stand: 'flat', mark: 'DELL', wall: ['#0e2a4a', '#04080e', '#3d8bff'] },
  pg27: { W: 609, H: 366, bezel: 7, chin: 13, shell: '#111214', stand: 'v', mark: 'ROG', wall: ['#2a0d33', '#070309', '#d040ff'] },
  studio: { W: 623, H: 362, bezel: 13, chin: 0, shell: '#c9ccd1', stand: 'apple', mark: '', wall: ['#2f2a5c', '#0a0914', '#ff8a3d'] },
}

export function Monitor({ theme = 'ultragear' }) {
  const t = SCREENS[theme] ?? SCREENS.ultragear
  const { W, H, bezel, chin } = t
  const geo = useMemo(() => {
    const sw = W - bezel * 2
    const sh = H - bezel * 2 - chin
    return { bezel: new THREE.ShapeGeometry(roundRect(W - 2, H - 2, 6), 8), screen: planarUV(new THREE.ShapeGeometry(roundRect(sw, sh, 2), 4), sw, sh), sw, sh }
  }, [W, H, bezel, chin])
  const shell = M.metal(t.shell, 0.4)
  const screenMat = desktopScreen(`mon:${theme}`, 1280, Math.round((1280 * geo.sh) / geo.sw), t.wall, { dock: false })
  const markMat = t.mark ? M.map(`mon-mark:${theme}`, label({ key: `mon-mark:${theme}`, w: 512, h: 96, lines: [{ text: t.mark, x: 0.5, y: 0.55, size: 0.6, weight: 600, align: 'center', track: 8, color: 'rgba(200,200,206,0.6)', font: FONT }] }), { transparent: true }) : null
  const y0 = 140
  return (
    <group>
      <group position-y={y0 + H / 2}>
        <Box size={[W, H, 14]} r={5} mat={shell} position-z={-7} />
        <Box size={[W * 0.5, H * 0.55, 22]} r={10} mat={shell} position={[0, -H * 0.05, -16]} />
        <mesh geometry={geo.bezel} material={glassBlack()} position-z={0.03} />
        <mesh geometry={geo.screen} material={screenMat} position={[0, chin / 2, 0.06]} />
        {markMat && chin > 0 && (
          <mesh material={markMat} position={[0, -H / 2 + bezel + chin / 2 - 1, 0.08]}>
            <planeGeometry args={[chin * 5.3, chin]} />
          </mesh>
        )}
      </group>
      {/* piciorul și baza */}
      <Box size={[t.stand === 'apple' ? 150 : 60, y0 + H * 0.35, t.stand === 'apple' ? 8 : 26]} r={4} mat={t.stand === 'apple' ? M.aluminium() : M.metal('#2a2b2f', 0.4)} position={[0, (y0 + H * 0.35) / 2, t.stand === 'apple' ? -45 : -40]} rotation-x={t.stand === 'apple' ? 0.2 : 0} />
      {t.stand === 'v' ? (
        [-1, 1].map((s) => <Box key={s} size={[24, 6, 170]} r={2} mat={M.metal('#2a2b2f', 0.4)} position={[s * 60, 3, -20]} rotation-y={s * 0.5} />)
      ) : (
        <Box size={[t.stand === 'apple' ? 150 : 250, 6, 200]} r={3} mat={t.stand === 'apple' ? M.aluminium() : M.metal('#2a2b2f', 0.4)} position={[0, 3, -50]} />
      )}
    </group>
  )
}
