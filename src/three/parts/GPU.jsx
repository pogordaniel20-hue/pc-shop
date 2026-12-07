// Placă video: carcasă cu trei ventilatoare, radiator cu aripioare, heatpipe-uri nichelate,
// backplate, PCB cu contacte PCIe, bracket cu porturi, conector 16 pini și bandă RGB.
// X = lungime, Y = înălțime, Z = grosime (ventilatoarele privesc spre +z). Unități: mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, circlePath, extrude, label, planarUV, rgbStrip, roundRect, pcb } from './kit'
import { Box, Fingers, Stack, rgbMat, useRgb } from './bits'
import { Rotor, fanHub } from './Fan'

const V = {
  gamerock: {
    L: 332, H: 146, T: 70, fans: 3, fanD: 96, slots: 3.5, blades: 11, series: 'GEFORCE',
    face: '#141416', accent: '#c9a35a', blade: '#1a1a1c', title: 'GAMEROCK', model: 'RTX 5090', side: '#111113', back: '#1e1f23',
    shroudMetal: 0.5, hub: 'PALIT', hubBg: '#141416', hubFg: '#c9a35a', rgb: ['#ff4d6d', '#ffb347', '#ffe066', '#7cf29c', '#5ad1ff', '#a78bfa', '#ff4d6d'],
  },
  strix: {
    L: 357.6, H: 149.3, T: 70, fans: 3, fanD: 98, slots: 3.5, blades: 11, series: 'GEFORCE',
    face: '#2a2c30', accent: '#e8eaee', blade: '#141416', title: 'ROG STRIX', model: 'RTX 4080 SUPER', side: '#1c1d20', back: '#2b2d31',
    shroudMetal: 0.75, hub: 'ROG', hubBg: '#17181b', hubFg: '#e8eaee', rgb: ['#ff2d55', '#a020f0', '#00c2ff', '#ff2d55'],
    stripes: true,
  },
  gamingx: {
    L: 337, H: 140, T: 62, fans: 3, fanD: 92, slots: 3, blades: 9, series: 'GEFORCE',
    face: '#131416', accent: '#8d939b', blade: '#121214', title: 'GAMING X TRIO', model: 'RTX 4070 Ti SUPER', side: '#121315', back: '#24262a',
    shroudMetal: 0.45, hub: 'msi', hubBg: '#121214', hubFg: '#d8dbe0', rgb: ['#ff3b3b', '#ff9a3b', '#ff3b8a', '#ff3b3b'],
    logo: '#d1202f',
  },
  nitro: {
    L: 320, H: 134.85, T: 71.6, fans: 3, fanD: 90, slots: 3.5, blades: 9, series: 'RADEON',
    face: '#33363b', accent: '#4fa3ff', blade: '#101113', title: 'NITRO+', model: 'RX 7900 XTX', side: '#26282c', back: '#3a3d42',
    shroudMetal: 0.8, hub: 'NITRO+', hubBg: '#1a1b1e', hubFg: '#4fa3ff', rgb: ['#4fa3ff', '#7a5cff', '#00e0ff', '#4fa3ff'],
    stripes: true,
  },
  aero: {
    L: 300, H: 128, T: 56, fans: 3, fanD: 84, slots: 2.8, blades: 9, series: 'GEFORCE',
    face: '#eef0f2', accent: '#b9c2cc', blade: '#f4f5f6', title: 'AERO', model: 'RTX 4070', side: '#e6e8eb', back: '#d9dde2',
    shroudMetal: 0.1, hub: 'AERO', hubBg: '#e9ebee', hubFg: '#8c96a3', rgb: ['#9ad8ff', '#e0f0ff', '#b6a6ff', '#9ad8ff'],
    light: true,
  },
}

function useShroud(v, centers, key) {
  return useMemo(() => {
    const s = roundRect(v.L, v.H, 12)
    centers.forEach((x) => s.holes.push(circlePath(x, 0, v.fanD / 2 + 1.5)))
    const g = planarUV(extrude(s, 12, 1.6), v.L, v.H)
    const map = label({
      key: `gpu-face:${key}`,
      w: 2048,
      h: Math.round((2048 * v.H) / v.L),
      bg: v.face,
      draw: (g2, w, h) => {
        // fațete unghiulare și linii de accent, ca pe carcasele reale
        g2.fillStyle = 'rgba(255,255,255,0.035)'
        g2.beginPath()
        g2.moveTo(0, 0)
        g2.lineTo(w * 0.38, 0)
        g2.lineTo(w * 0.3, h)
        g2.lineTo(0, h)
        g2.fill()
        if (v.stripes) {
          // dungi de lumină în diagonală, ca pe carcasele ROG și NITRO+
          g2.fillStyle = v.accent
          g2.globalAlpha = 0.85
          for (const x of [0.33, 0.66]) {
            g2.beginPath()
            g2.moveTo(w * (x - 0.012), 0)
            g2.lineTo(w * (x + 0.004), 0)
            g2.lineTo(w * (x - 0.03), h)
            g2.lineTo(w * (x - 0.046), h)
            g2.fill()
          }
          g2.globalAlpha = 1
        }
        if (v.logo) {
          // dragonul MSI: scut roșu stilizat în colț
          g2.fillStyle = v.logo
          g2.beginPath()
          g2.moveTo(w * 0.955, h * 0.08)
          g2.lineTo(w * 0.985, h * 0.08)
          g2.lineTo(w * 0.985, h * 0.16)
          g2.lineTo(w * 0.97, h * 0.2)
          g2.lineTo(w * 0.955, h * 0.16)
          g2.fill()
        }
        g2.strokeStyle = v.accent
        g2.lineWidth = h * 0.012
        for (const [a, b, c2, d] of [
          [0.02, 0.06, 0.2, 0.06],
          [0.2, 0.06, 0.24, 0.12],
          [0.8, 0.94, 0.98, 0.94],
          [0.76, 0.88, 0.8, 0.94],
        ]) {
          g2.beginPath()
          g2.moveTo(a * w, b * h)
          g2.lineTo(c2 * w, d * h)
          g2.stroke()
        }
      },
    })
    const face = new THREE.MeshStandardMaterial({ map, metalness: v.shroudMetal, roughness: 0.42 })
    const side = M.plastic(v.side, 0.45)
    return { g, mats: [face, side] }
  }, [v, centers, key])
}

export default function GPU({ variant = 'gamerock', model }) {
  // aceeași răcire pe toată seria; se schimbă doar modelul scris pe muchie
  const v = useMemo(() => ({ ...V[variant], ...(model && { model }) }), [variant, model])
  const { L, H, T } = v
  const centers = useMemo(() => {
    const gap = (L - 24 - v.fans * v.fanD) / (v.fans + 1)
    return Array.from({ length: v.fans }, (_, i) => -L / 2 + 12 + gap * (i + 1) + v.fanD * (i + 0.5))
  }, [L, v])
  const shroud = useShroud(v, centers, variant)

  const finGeo = useMemo(() => new THREE.BoxGeometry(0.35, H - 16, T - 18), [H, T])
  const finZ = (-T / 2 + 4 + (T / 2 - 12)) / 2
  const finCount = Math.floor((L - 14) / 2.1)

  const rgbTex = rgbStrip(`gpu:${variant}`, v.rgb)
  useRgb(rgbTex)
  const rgb = rgbMat(`gpu:${variant}`, rgbTex)

  const blade = M.plastic(v.blade, 0.42)
  const hub = fanHub(variant, v.hub, v.hubBg, v.hubFg)

  const topLabel = label({
    key: `gpu-top:${variant}:${v.model}`,
    w: 1024,
    h: 256,
    bg: v.side,
    lines: [
      { text: v.series + ' ' + v.model, x: 0.04, y: 0.5, size: 0.24, weight: 700, color: v.light ? '#5d6670' : '#d8d8d8', track: 4 },
      { text: v.title, x: 0.96, y: 0.5, size: 0.28, weight: 800, color: v.logo ?? v.accent, align: 'right', track: 6 },
    ],
  })
  const topMat = M.map(`gpu-top:${variant}:${v.model}`, topLabel, { roughness: 0.45 })

  const backLabel = label({
    key: `gpu-back:${variant}`,
    w: 2048,
    h: Math.round((2048 * H) / L),
    bg: v.back,
    draw: (g, w, h) => {
      g.fillStyle = v.light ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'
      for (let i = 0; i < 14; i++) g.fillRect(w * 0.55 + i * w * 0.028, h * 0.15, w * 0.012, h * 0.7)
    },
    lines: [{ text: v.title, x: 0.08, y: 0.5, size: 0.14, weight: 700, color: v.accent, track: 14 }],
  })
  const backMat = M.map(`gpu-back:${variant}`, backLabel, { metalness: 0.7, roughness: 0.35 })

  const pcbTex = pcb({ key: 'gpu-pcb', base: '#101411', trace: '#1c241e', w: 512, h: 128, density: 0.4 })
  const pcbMat = M.map('gpu-pcb', pcbTex, { roughness: 0.6 })

  const bracketZ = -T / 2 + (v.slots * 20.3) / 2
  const pipeXs = [0, 1, 2, 3, 4].map((i) => -T / 2 + 14 + i * ((T - 28) / 4))

  return (
    <group>
      {/* carcasa frontală și ventilatoarele */}
      <mesh geometry={shroud.g} material={shroud.mats} position-z={T / 2 - 6} />
      {centers.map((x, i) => (
        <group key={x} position={[x, 0, T / 2 - 9]}>
          <Rotor d={v.fanD} blades={v.blades} bladeMat={blade} hubMat={M.plastic(v.face, 0.4)} hubLabel={hub} speed={7 + i * 0.6} depth={10} sweep={0.7} pitch={0.5} />
          {/* inel RGB în jurul fiecărui ventilator */}
          <mesh material={rgb} position-z={6.2}>
            <ringGeometry args={[v.fanD / 2 + 1.6, v.fanD / 2 + 2.6, 72]} />
          </mesh>
        </group>
      ))}

      {/* radiatorul: aripioare de aluminiu, vizibile prin ventilatoare și pe margini */}
      <Stack geo={finGeo} mat={M.aluminium()} count={finCount} step={2.1} axis="x" offset={[0, 0, finZ]} />

      {/* heatpipe-uri care ies pe muchia de sus și se întorc în radiator */}
      {pipeXs.map((z, i) => (
        <group key={z} position={[L * 0.12 + i * 9, H / 2 - 9, z]}>
          <mesh material={M.nickel()} rotation-x={0}>
            <torusGeometry args={[7, 3, 12, 24, Math.PI]} />
          </mesh>
        </group>
      ))}

      {/* capacul de sus cu inscripția și bara RGB */}
      <Box size={[L * 0.62, 3, T - 6]} r={1} mat={M.plastic(v.side, 0.45)} position={[-L / 2 + (L * 0.62) / 2 + 4, H / 2 - 1.5, 0]} />
      <mesh material={topMat} position={[-L / 2 + (L * 0.62) / 2 + 4, H / 2 + 0.05, 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[L * 0.58, (T - 14) * 0.62]} />
      </mesh>
      <mesh material={rgb} position={[-L / 2 + (L * 0.62) / 2 + 4, H / 2 + 0.06, T / 2 - 6]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[L * 0.58, 2.2]} />
      </mesh>

      {/* conector de alimentare 12V-2x6 */}
      <Box size={[22, 8, 10]} r={0.8} mat={M.black()} position={[L * 0.2, H / 2 + 2, -T / 2 + 14]} />

      {/* backplate */}
      <Box size={[L, H, 3]} r={1.4} mat={backMat} position-z={-T / 2 + 1.5} />
      {/* textura e pe fața din spate: un plan peste */}
      <mesh material={backMat} position-z={-T / 2 - 0.02} rotation-y={Math.PI}>
        <planeGeometry args={[L - 4, H - 4]} />
      </mesh>

      {/* PCB și degetele PCIe x16 */}
      <Box size={[L - 30, H - 20, 1.6]} r={0} mat={pcbMat} position={[-15, -4, -T / 2 + 5]} />
      <group position={[-L / 2 + 70, -H / 2 - 4, -T / 2 + 5]}>
        <Box size={[89, 9, 1.6]} r={0} mat={pcbMat} />
        <Fingers count={82} pitch={1} h={7} gap={{ at: 11, width: 2 }} />
      </group>

      {/* bracket metalic cu porturi */}
      <group position={[-L / 2 - 1, -H / 2 + 52, bracketZ]}>
        <Box size={[1, 120, v.slots * 20.3]} r={0} mat={M.steel()} />
        {[-24, -8, 8].map((y) => (
          <Box key={y} size={[3, 11, 4.5]} r={0.4} mat={M.black()} position={[-1.8, y, -T / 2 + 4 - bracketZ + 8]} />
        ))}
        <Box size={[3, 14, 5]} r={0.4} mat={M.black()} position={[-1.8, 24, -T / 2 + 4 - bracketZ + 8]} />
        {/* fante de aerisire */}
        {Array.from({ length: 6 }, (_, i) => (
          <Box key={i} size={[1.2, 70, 3]} r={0} mat={M.black()} position={[-0.2, -4, -T / 2 + 22 - bracketZ + i * 7]} />
        ))}
      </group>
    </group>
  )
}

export const GPU_SIZE = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, [v.L, v.H, v.T]]))
