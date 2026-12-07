// Surse ATX: carcasă neagră satinată, ventilator la vedere sub grilajul specific mărcii
// (bare la be quiet!, inele de sârmă la Corsair, fagure la Seasonic), panou modular cu
// mufe pe spate și etichete laterale. Fața cu ventilatorul privește spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, circlePath, extrude, label, roundRect } from './kit'
import { Box, Boxes, Cyls } from './bits'
import { Rotor, fanHub } from './Fan'

const THEMES = {
  sp12: {
    W: 150, D: 160, T: 86, fan: 126, grill: 'bars', accent: '#e8732a', hub: 'be quiet!',
    lines: [
      { text: 'be quiet!', x: 0.06, y: 0.4, size: 0.2, weight: 700, color: '#f2f2f2', track: 2 },
      { text: 'STRAIGHT POWER 12', x: 0.06, y: 0.58, size: 0.08, weight: 600, color: '#b9bcc2', track: 10 },
      { text: '1200W  ·  80 PLUS PLATINUM  ·  ATX 3.0', x: 0.94, y: 0.86, size: 0.05, weight: 500, color: '#7f838a', align: 'right', track: 4 },
    ],
  },
  rm1000x: {
    W: 150, D: 160, T: 86, fan: 128, grill: 'rings', accent: '#f2c94c', hub: 'CORSAIR',
    lines: [
      { text: 'CORSAIR', x: 0.06, y: 0.4, size: 0.18, weight: 800, color: '#f2f2f2', track: 14 },
      { text: 'RM1000x', x: 0.06, y: 0.6, size: 0.12, weight: 700, color: '#d9dbde', track: 4 },
      { text: '1000W  ·  80 PLUS GOLD  ·  ATX 3.1', x: 0.94, y: 0.86, size: 0.05, weight: 500, color: '#7f838a', align: 'right', track: 4 },
    ],
  },
  focus: {
    W: 150, D: 140, T: 86, fan: 112, grill: 'hex', accent: '#d8b25a', hub: 'SEASONIC',
    lines: [
      { text: 'SEASONIC', x: 0.06, y: 0.4, size: 0.18, weight: 800, color: '#f2f2f2', track: 12 },
      { text: 'FOCUS GX-850', x: 0.06, y: 0.6, size: 0.1, weight: 700, color: '#d8b25a', track: 6 },
      { text: '850W  ·  80 PLUS GOLD  ·  ATX 3.0', x: 0.94, y: 0.86, size: 0.05, weight: 500, color: '#7f838a', align: 'right', track: 4 },
    ],
  },
}

// grilaj tip fagure: placă cu găuri hexagonale în cercul ventilatorului
function hexPlate(w, d, r) {
  const s = roundRect(w - 4, d - 4, 3)
  const step = 7.2
  for (let row = -12; row <= 12; row++)
    for (let col = -12; col <= 12; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0)
      const y = row * step * 0.866
      if (Math.hypot(x, y) > r - 4) continue
      const p = new THREE.Path()
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6
        const px = x + Math.cos(a) * 3.1
        const py = y + Math.sin(a) * 3.1
        if (k === 0) p.moveTo(px, py)
        else p.lineTo(px, py)
      }
      p.closePath()
      s.holes.push(p)
    }
  return extrude(s, 1.2, 0.2, 1)
}

export default function PSU({ theme = 'sp12', name, rating }) {
  // aceeași carcasă pe toată gama; pe lateral scrie modelul și puterea lui
  const base = THEMES[theme]
  const t = { ...base, lines: base.lines.map((l, i) => (i === 1 && name ? { ...l, text: name } : i === 2 && rating ? { ...l, text: rating } : l)) }
  const sku = name ?? ''
  const { W, D, T } = t
  const shell = M.satinBlack()
  const side = label({
    key: `psu-side:${theme}${sku}`,
    w: 2048,
    h: Math.round((2048 * T) / D),
    bg: '#18191c',
    draw: (g, w, h) => {
      g.fillStyle = t.accent
      g.fillRect(w * 0.06, h * 0.7, w * 0.12, h * 0.025)
    },
    lines: t.lines,
  })
  const sideMat = M.map(`psu-side:${theme}${sku}`, side, { metalness: 0.55, roughness: 0.38 })

  const grill = useMemo(() => {
    if (t.grill === 'hex') return hexPlate(W, D, t.fan / 2 + 2)
    const s = roundRect(W - 4, D - 4, 3)
    s.holes.push(circlePath(0, 0, t.fan / 2 + 2))
    return extrude(s, 1.6, 0.4)
  }, [t, W, D])
  const R = t.fan / 2 + 2
  const hub = fanHub(`psu:${theme}`, t.hub, '#141416', '#cfd2d6')

  const back = label({
    key: 'psu-back',
    w: 1024,
    h: 587,
    bg: '#141416',
    draw: (g, w, h) => {
      const cell = (x, y, cw, ch) => {
        g.fillStyle = '#060607'
        g.fillRect(x, y, cw, ch)
        g.fillStyle = '#2b2c30'
        for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) g.fillRect(x + 8 + i * ((cw - 16) / 6), y + 8 + j * ((ch - 16) / 2), (cw - 16) / 6 - 6, (ch - 16) / 2 - 6)
      }
      for (let i = 0; i < 4; i++) cell(w * 0.08 + i * w * 0.2, h * 0.2, w * 0.17, h * 0.22)
      for (let i = 0; i < 4; i++) cell(w * 0.08 + i * w * 0.2, h * 0.52, w * 0.17, h * 0.22)
    },
  })
  const backMat = M.map('psu-back', back, { roughness: 0.6 })
  // grilajul în fagure al feței cu priza (desenat; priza și întrerupătorul stau în relief deasupra)
  const vent = label({
    key: 'psu-vent',
    w: 1024,
    h: 560,
    bg: '#17181b',
    draw: (g, w, h) => {
      g.fillStyle = '#050506'
      const r = 11
      for (let row = 0; row * r * 1.6 < h; row++)
        for (let col = 0; col * r * 1.85 < w; col++) {
          const x = col * r * 1.85 + (row % 2 ? r * 0.92 : 0) + 8
          const y = row * r * 1.6 + 10
          if (x > w * 0.12 && x < w * 0.46 && y > h * 0.22 && y < h * 0.78) continue
          if (x > w * 0.62 && x < w * 0.82 && y < h * 0.36) continue
          g.beginPath()
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + Math.PI / 6
            g.lineTo(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78)
          }
          g.fill()
        }
    },
  })
  const ventMat = M.map('psu-vent', vent, { metalness: 0.5, roughness: 0.4 })
  const switchMat = M.map(
    'psu-switch',
    label({ key: 'psu-switch', w: 256, h: 160, bg: '#1d1e22', lines: [{ text: 'I   O', x: 0.5, y: 0.5, size: 0.42, weight: 700, color: '#d8d9dc', align: 'center' }] }),
    { roughness: 0.45 },
  )
  // tabelul de pe eticheta de dedesubt: tensiunile și curenții
  const spec = label({
    key: `psu-spec:${theme}${sku}`,
    w: 1024,
    h: 690,
    bg: '#d9dadd',
    draw: (g, w, h) => {
      g.strokeStyle = '#2a2a2e'
      g.lineWidth = 3
      g.strokeRect(w * 0.05, h * 0.34, w * 0.9, h * 0.36)
      for (let i = 1; i < 6; i++) {
        g.beginPath()
        g.moveTo(w * 0.05 + (i * w * 0.9) / 6, h * 0.34)
        g.lineTo(w * 0.05 + (i * w * 0.9) / 6, h * 0.7)
        g.stroke()
      }
      g.beginPath()
      g.moveTo(w * 0.05, h * 0.52)
      g.lineTo(w * 0.95, h * 0.52)
      g.stroke()
      g.fillStyle = '#1b1b1e'
      g.font = `600 30px ${FONT}`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const watts = parseInt(t.lines[2].text, 10) || 850
      const cells = [['DC OUTPUT', '+3.3V', '+5V', '+12V', '-12V', '+5Vsb'], ['MAX', '22A', '22A', `${Math.floor(watts / 12)}A`, '0.3A', '3A']]
      cells.forEach((row, j) => row.forEach((c, i) => g.fillText(c, w * 0.05 + (i + 0.5) * ((w * 0.9) / 6), h * (0.43 + j * 0.18))))
      g.font = `400 22px ${FONT}`
      g.fillText('AC INPUT 100-240V~  15-7.5A  50/60Hz', w / 2, h * 0.78)
      for (let i = 0; i < 5; i++) {
        g.strokeRect(w * (0.1 + i * 0.17), h * 0.84, w * 0.11, h * 0.1)
      }
    },
    lines: [
      { text: t.lines[0].text, x: 0.05, y: 0.12, size: 0.09, weight: 800, color: '#111113' },
      { text: t.lines[1].text + '  ·  ' + t.lines[2].text.split('·')[0].trim(), x: 0.05, y: 0.24, size: 0.06, weight: 600, color: '#2b2b2f' },
    ],
  })
  const specMat = M.map(`psu-spec:${theme}${sku}`, spec, { roughness: 0.75 })
  const grillMetal = M.metal('#202125', 0.35)

  return (
    <group>
      <Box size={[W, D, T]} r={2.5} mat={shell} />
      {[1, -1].map((s) => (
        <mesh key={s} material={sideMat} position-x={s * (W / 2 + 0.05)} rotation-y={(s * Math.PI) / 2} rotation-z={s > 0 ? Math.PI / 2 : -Math.PI / 2}>
          <planeGeometry args={[D - 10, T - 8]} />
        </mesh>
      ))}
      <mesh material={backMat} position-y={D / 2 + 0.05} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W - 10, T - 8]} />
      </mesh>
      <mesh material={M.black()} position-z={T / 2 - 14}>
        <circleGeometry args={[R, 48]} />
      </mesh>
      <group position-z={T / 2 - 8}>
        <Rotor d={t.fan} blades={theme === 'rm1000x' ? 7 : 9} bladeMat={M.plastic('#17171a', 0.45)} hubMat={M.black()} hubLabel={hub} speed={5} depth={10} sweep={0.75} pitch={0.5} />
      </group>
      <mesh geometry={grill} material={shell} position-z={T / 2 + 0.6} />
      {t.grill === 'bars' &&
        Array.from({ length: Math.floor((R * 2) / 6) }, (_, i) => -R + 4 + i * 6).map((y) => (
          <Box key={y} size={[Math.sqrt(Math.max(0, R * R - y * y)) * 2, 1.4, 1.4]} r={0.6} mat={grillMetal} position={[0, y, T / 2 + 0.6]} />
        ))}
      {t.grill === 'rings' && (
        <group position-z={T / 2 + 0.8}>
          {[0.2, 0.36, 0.52, 0.68, 0.84, 0.98].map((k) => (
            <mesh key={k} material={grillMetal}>
              <torusGeometry args={[R * k, 0.75, 6, 64]} />
            </mesh>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} size={[R * 2, 1.4, 1.2]} r={0.5} mat={grillMetal} rotation-z={(i * Math.PI) / 4} />
          ))}
          {/* insigna cu velele Corsair în centru */}
          <mesh material={M.metal('#2a2b2f', 0.3)} position-z={1}>
            <circleGeometry args={[R * 0.18, 32]} />
          </mesh>
          <mesh material={M.plastic(t.accent, 0.4)} position-z={1.05}>
            <ringGeometry args={[R * 0.15, R * 0.17, 32]} />
          </mesh>
        </group>
      )}
      {/* fața cu priza: grilaj de aerisire în fagure, priza IEC cu trei pini și întrerupătorul */}
      <mesh material={ventMat} position-y={-D / 2 - 0.05} rotation-x={Math.PI / 2}>
        <planeGeometry args={[W - 10, T - 8]} />
      </mesh>
      <Boxes mat={M.plastic('#0c0c0d', 0.55)} items={IEC} position-y={-D / 2} />
      <Boxes mat={M.steel()} items={IEC_PINS} position-y={-D / 2} />
      <Box size={[16, 3, 11]} r={0.8} mat={M.plastic('#0c0c0d', 0.5)} position={[30, -D / 2 - 1.2, 22]} />
      <Box size={[12, 3, 8]} r={0.8} mat={M.plastic('#1d1e22', 0.4)} position={[30, -D / 2 - 2.6, 22]} rotation-x={0.18} />
      <mesh material={switchMat} position={[30, -D / 2 - 4.15, 22]} rotation-x={Math.PI / 2 + 0.18}>
        <planeGeometry args={[11, 7]} />
      </mesh>
      {/* fața modulară: carcasele mufelor, în relief peste pinii desenați */}
      <Boxes mat={M.plastic('#0a0a0b', 0.5)} items={SOCKETS} position-y={D / 2} />
      {/* șuruburile carcasei, pe fața cu ventilatorul */}
      <Cyls mat={M.metal('#3a3b40', 0.3)} items={SCREWS(W, D)} position-z={T / 2 + 2.3} />
      {/* eticheta cu specificații, dedesubt */}
      <mesh material={specMat} position-z={-T / 2 - 0.05} rotation-y={Math.PI}>
        <planeGeometry args={[110, 74]} />
      </mesh>
    </group>
  )
}

// priza IEC C14 (rama, fundul adâncit) și pinii ei, pe fața -y (x, y, z, w, h, d)
const IEC = [
  [-30, -2.2, 6, 30, 4.4, 3], [-30, -2.2, -14, 30, 4.4, 3], [-43.5, -2.2, -4, 3, 4.4, 23], [-16.5, -2.2, -4, 3, 4.4, 23],
  [-30, -0.6, -4, 24, 1.2, 17],
]
const IEC_PINS = [[-36, -2.6, -4, 1.6, 4, 4.4], [-24, -2.6, -4, 1.6, 4, 4.4], [-30, -2.6, -11, 1.6, 4, 4.4]]
// carcasele mufelor modulare: câte un cadru (4 bare) peste fiecare celulă desenată
const SOCKETS = (() => {
  const out = []
  const pw = 140
  const ph = 78
  for (let i = 0; i < 4; i++)
    for (const cy of [0.31, 0.63]) {
      const x = (0.08 + i * 0.2 + 0.085 - 0.5) * pw
      const z = -(0.5 - cy) * ph
      const w = 0.17 * pw + 2
      const h = 0.22 * ph + 2
      out.push([x, 1.5, z + h / 2, w, 3, 1.4], [x, 1.5, z - h / 2, w, 3, 1.4], [x - w / 2, 1.5, z, 1.4, 3, h], [x + w / 2, 1.5, z, 1.4, 3, h])
    }
  return out
})()
const screwMemo = new Map()
const SCREWS = (W, D) => {
  const k = `${W}x${D}`
  if (!screwMemo.has(k))
    screwMemo.set(k, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * (W / 2 - 7), b * (D / 2 - 7), 0, 2.6, 1.2]))
  return screwMemo.get(k)
}

export const PSU_SIZE = { sp12: [150, 160, 86], rm1000x: [150, 160, 86], focus: [150, 140, 86] }
