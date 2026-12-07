// Plăci de bază ATX: PCB cu trasee, radiatoare VRM cu marca gravată, socket (LGA1700
// dreptunghiular sau AM5 pătrat), patru sloturi DIMM, sloturi PCIe armate, carcasa I/O,
// radiatoare M.2 și chipset. Fiecare temă are culorile și inscripțiile plăcii reale.
// X = lățime, Y = înălțime, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, label, pcb } from './kit'
import { Box } from './bits'

const W = 244
const H = 305

const THEMES = {
  strix: {
    base: '#e9eaec', trace: '#cfd2d6', silk: '#8d939a', back: '#25292b',
    heat: '#dfe2e6', heatInk: '#4b5058', heatText: 'ROG', heatMetal: 0.65,
    chip: ['STRIX', 'Z690'], chipBg: '#e4e6e9', chipInk: '#3a3f46',
    slot: '#f4f5f6', latch: '#d0d4d8', io: '#e2e4e7', glow: '#ff4dd2',
    title: 'ROG STRIX Z690-A GAMING WIFI', socket: 'lga', mem: 'DDR5_A1  A2  B1  B2',
  },
  tomahawk: {
    base: '#1c1e21', trace: '#25292d', silk: '#8a9097', back: '#141517',
    heat: '#45484e', heatInk: '#b9bec5', heatText: 'TOMAHAWK', heatMetal: 0.8,
    chip: ['MAG', 'B650'], chipBg: '#3d4046', chipInk: '#d5d9de',
    slot: '#2a2c30', latch: '#5a5e65', io: '#34373c', glow: null,
    title: 'MAG B650 TOMAHAWK WIFI', socket: 'am5', mem: 'DIMMA1  A2  B1  B2',
  },
  aorus: {
    base: '#131416', trace: '#1c1f22', silk: '#7d838a', back: '#0f1011',
    heat: '#1f2124', heatInk: '#ff8a1e', heatText: 'AORUS', heatMetal: 0.85,
    chip: ['AORUS', 'X670E'], chipBg: '#202226', chipInk: '#e9ecef',
    slot: '#1e2023', latch: '#8a8f96', io: '#24262a', glow: '#ff8a1e',
    title: 'X670E AORUS MASTER', socket: 'am5', mem: 'DDR5_A1  A2  B1  B2',
  },
}

export default function Board({ theme = 'strix', chip, title, socket }) {
  const t = { ...THEMES[theme], ...(chip && { chip }), ...(title && { title }), ...(socket && { socket }) }
  const sku = title ?? ''
  const pcbMat = useMemo(() => {
    const map = pcb({
      key: `board:${theme}${sku}`,
      w: 1600,
      h: 2000,
      base: t.base,
      trace: t.trace,
      silk: t.silk,
      density: 0.55,
      seed: 21 + theme.length,
      labels: [
        { text: t.title, x: 0.08, y: 0.94, size: 34, weight: 700, alpha: 0.7 },
        { text: 'CPU_FAN', x: 0.62, y: 0.06, size: 22, mono: true },
        { text: t.mem, x: 0.66, y: 0.5, size: 22, mono: true },
        { text: 'PCIEX16_1', x: 0.1, y: 0.56, size: 22, mono: true },
      ],
    })
    return new THREE.MeshStandardMaterial({ map, roughness: 0.5, metalness: 0.05 })
  }, [theme, sku]) // eslint-disable-line react-hooks/exhaustive-deps

  const heatLabel = label({
    key: `vrm:${theme}${sku}`,
    w: 512,
    h: 256,
    bg: t.heat,
    draw: (g, w, h) => {
      g.strokeStyle = 'rgba(0,0,0,0.14)'
      g.lineWidth = 3
      for (let i = 0; i < 12; i++) {
        g.beginPath()
        g.moveTo(i * 48 - 60, h)
        g.lineTo(i * 48 + 60, 0)
        g.stroke()
      }
    },
    lines: [{ text: t.heatText, x: 0.5, y: 0.5, size: t.heatText.length > 5 ? 0.2 : 0.3, weight: 800, color: t.heatInk, align: 'center', track: 10 }],
  })
  const vrmMat = M.map(`vrm:${theme}${sku}`, heatLabel, { metalness: t.heatMetal, roughness: 0.3 })
  const chipLabel = label({
    key: `chip:${theme}${sku}`,
    w: 512,
    h: 512,
    bg: t.chipBg,
    lines: [
      { text: t.chip[0], x: 0.5, y: 0.44, size: 0.12, weight: 800, color: t.chipInk, align: 'center', track: 14 },
      { text: t.chip[1], x: 0.5, y: 0.6, size: 0.08, weight: 600, color: t.chipInk, align: 'center', track: 8 },
    ],
  })
  const chipMat = M.map(`chip:${theme}${sku}`, chipLabel, { metalness: t.heatMetal * 0.85, roughness: 0.32 })
  const heatSide = M.metal(t.heat, 0.32)

  const slotMat = M.plastic(t.slot, 0.4)
  const latchMat = M.plastic(t.latch, 0.4)

  const sx = 12
  const sy = 72
  const am5 = t.socket === 'am5'

  return (
    <group>
      <Box size={[W, H, 1.6]} r={0} mat={M.plastic(t.back, 0.6)} />
      <mesh material={pcbMat} position-z={0.81}>
        <planeGeometry args={[W, H]} />
      </mesh>

      {/* socketul: cadru, placă de încărcare și pârghie; AM5 e pătrat, LGA1700 alungit */}
      <group position={[sx, sy, 0.8]}>
        <Box size={am5 ? [58, 58, 3] : [58, 64, 3]} r={1} mat={M.plastic('#202124', 0.5)} position-z={1.5} />
        <Box size={am5 ? [48, 48, 1] : [50, 46, 1]} r={0.5} mat={M.metal('#8e949a', 0.35)} position-z={3.4} />
        <Box size={am5 ? [40, 40, 1.2] : [36, 30, 1.2]} r={0.5} mat={M.plastic('#15161a', 0.5)} position-z={3.6} />
        <Box size={[2.2, am5 ? 60 : 66, 2.2]} r={1} mat={M.steel()} position={[31, 0, 3]} />
        <Box size={[8, 2.2, 2.2]} r={1} mat={M.steel()} position={[35, am5 ? 30 : 33, 3]} />
        <mesh material={M.gold()} position-z={4.25}>
          <planeGeometry args={am5 ? [37, 37] : [33, 27]} />
        </mesh>
      </group>

      {/* radiatoarele VRM, în L în jurul socketului */}
      <Box size={[24, 76, 22]} r={2} mat={vrmMat} position={[sx - 52, sy + 4, 12]} />
      <Box size={[70, 22, 20]} r={2} mat={vrmMat} position={[sx + 4, sy + 52, 11]} />
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} size={[1.4, 22, 6]} r={0} mat={heatSide} position={[sx - 26 + i * 6, sy + 52, 23.5]} />
      ))}

      {/* carcasa I/O, cu iluminare unde placa reală o are */}
      <Box size={[26, 110, 34]} r={3} mat={M.plastic(t.io, 0.35)} position={[-W / 2 + 15, H / 2 - 70, 17]} />
      {t.glow && (
        <mesh material={M.glow(`io:${theme}`, { emissive: t.glow, emissiveIntensity: 1.6 })} position={[-W / 2 + 28.2, H / 2 - 70, 26]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[10, 50]} />
        </mesh>
      )}

      {/* patru sloturi DIMM cu cleme */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[W / 2 - 44 + i * 9, sy - 6, 0.8]}>
          <Box size={[6, 134, 7]} r={0.6} mat={slotMat} position-z={3.5} />
          <Box size={[1.4, 128, 0.4]} r={0} mat={M.plastic('#0d0d0e', 0.6)} position-z={7.05} />
          {[1, -1].map((s) => (
            <Box key={s} size={[6.4, 6, 9]} r={1} mat={latchMat} position={[0, s * 69, 4.5]} />
          ))}
        </group>
      ))}

      <Box size={[10, 52, 12]} r={0.6} mat={slotMat} position={[W / 2 - 8, sy - 10, 6.8]} />

      {/* sloturi PCIe: primul armat cu oțel */}
      {[
        [-20, true],
        [-66, false],
        [-112, false],
      ].map(([y, armor]) => (
        <group key={y} position={[-14, y, 0.8]}>
          <Box size={[89, 7, 11]} r={0.8} mat={armor ? M.steel() : slotMat} position-z={5.5} />
          <Box size={[84, 1.6, 0.4]} r={0} mat={M.plastic('#0d0d0e', 0.6)} position-z={11.05} />
        </group>
      ))}

      {/* radiatoarele M.2 și chipsetul */}
      <Box size={[96, 26, 6]} r={1.6} mat={chipMat} position={[-12, -43, 3.8]} />
      <Box size={[96, 26, 6]} r={1.6} mat={chipMat} position={[-12, -89, 3.8]} />
      <Box size={[52, 52, 10]} r={3} mat={chipMat} position={[W / 2 - 46, -96, 5.8]} />
      <mesh material={chipMat} position={[W / 2 - 46, -96, 10.85]}>
        <planeGeometry args={[46, 46]} />
      </mesh>

      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} material={M.metal('#2a2b2e', 0.35)} position={[sx - 70 + (i % 2) * 7, sy - 28 + Math.floor(i / 2) * 9, 4]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[3, 3, 7, 20]} />
        </mesh>
      ))}

      {[
        [-W / 2 + 7, H / 2 - 10],
        [W / 2 - 50, H / 2 - 10],
        [-W / 2 + 7, -H / 2 + 20],
        [W / 2 - 7, -H / 2 + 20],
        [-W / 2 + 7, 0],
        [W / 2 - 50, 0],
      ].map(([x, y]) => (
        <mesh key={`${x}${y}`} material={M.nickel()} position={[x, y, 0.82]}>
          <ringGeometry args={[2, 3.6, 24]} />
        </mesh>
      ))}
    </group>
  )
}

export const BOARD_SIZE = [244, 305, 40]
