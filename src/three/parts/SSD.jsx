// SSD M.2 2280: PCB negru cu cheie M și semicerc pentru șurub, eticheta neagră Samsung,
// contacte aurii la capăt și componente pasive pe margini. X = lungime, Y = lățime, fața +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, extrude, label, pcb, planarUV, rng } from './kit'
import { Box, Boxes, Fingers } from './bits'

const L = 80
const W = 22

function boardShape() {
  const s = new THREE.Shape()
  const x0 = -L / 2
  const x1 = L / 2
  const y = W / 2
  // capătul cu conectorul are cheia M decalată
  s.moveTo(x0 + 1, -y)
  s.lineTo(x1, -y)
  s.lineTo(x1, -2.1)
  s.absarc(x1, 0, 2.1, -Math.PI / 2, Math.PI / 2, true)
  s.lineTo(x1, y)
  s.lineTo(x0 + 1, y)
  s.lineTo(x0, y - 1)
  s.lineTo(x0, -y / 2 + 1.8)
  s.lineTo(x0 + 4, -y / 2 + 1.8)
  s.lineTo(x0 + 4, -y / 2 + 0.6)
  s.lineTo(x0, -y / 2 + 0.6)
  s.lineTo(x0, -y + 1)
  s.closePath()
  return s
}

// eticheta fiecărui SSD, cum arată pe produsul real
const STICKERS = {
  '980pro': {
    bg: '#121214', accent: null,
    lines: [
      { text: 'SAMSUNG', x: 0.06, y: 0.34, size: 0.2, weight: 800, color: '#f2f2f2', track: 18 },
      { text: '980 PRO', x: 0.06, y: 0.62, size: 0.17, weight: 600, color: '#e3e3e3', track: 4 },
      { text: 'NVMe™ M.2 SSD  ·  PCIe 4.0', x: 0.06, y: 0.82, size: 0.07, weight: 500, color: '#8d8d92', track: 2 },
      { text: '1TB', x: 0.94, y: 0.4, size: 0.18, weight: 700, color: '#f2f2f2', align: 'right' },
    ],
  },
  sn850x: {
    bg: '#0d0d0e', accent: '#3b3d42',
    lines: [
      { text: 'WD_BLACK', x: 0.06, y: 0.36, size: 0.24, weight: 800, color: '#ffffff', track: 4 },
      { text: 'SN850X  NVMe™ SSD', x: 0.06, y: 0.66, size: 0.1, weight: 600, color: '#b8bcc2', track: 6 },
      { text: 'PCIe Gen4', x: 0.06, y: 0.84, size: 0.07, weight: 500, color: '#7d8188', track: 4 },
      { text: '1TB', x: 0.94, y: 0.4, size: 0.18, weight: 700, color: '#ffffff', align: 'right' },
    ],
  },
  t700: {
    bg: '#16181c', accent: '#2f7de1',
    lines: [
      { text: 'Crucial', x: 0.06, y: 0.36, size: 0.22, weight: 700, color: '#ffffff', track: 2 },
      { text: 'T700', x: 0.06, y: 0.64, size: 0.17, weight: 800, color: '#58a6ff', track: 6 },
      { text: 'Gen5 NVMe™ M.2 SSD', x: 0.06, y: 0.84, size: 0.07, weight: 500, color: '#8b9099', track: 3 },
      { text: '1TB', x: 0.94, y: 0.4, size: 0.18, weight: 700, color: '#ffffff', align: 'right' },
    ],
  },
}

export default function SSD({ label: kind = '980pro', cap = '1TB' }) {
  const geo = useMemo(() => planarUV(extrude(boardShape(), 0.8, 0.12, 2), L, W), [])
  // PCB negru cu trasee și via-uri, vizibil la capete și pe spate
  const pcbMat = M.map('ssd-pcb', pcb({ key: 'ssd-pcb', w: 1024, h: 288, base: '#0b0b0d', trace: '#17171b', silk: '#5d5d63', density: 0.9, seed: 7 }), { roughness: 0.45 })
  // autocolantul alb de pe spate: model, serie, cod de bare
  const backLabel = label({
    key: `ssd-back:${kind}:${cap}`,
    w: 1024,
    h: 360,
    bg: '#e9eaec',
    draw: (g, w, h) => {
      const r = rng(kind.length * 31 + cap.length)
      g.fillStyle = '#111'
      let x = w * 0.06
      while (x < w * 0.62) {
        const bw = 2 + Math.floor(r() * 5)
        g.fillRect(x, h * 0.56, bw, h * 0.3)
        x += bw + 2 + Math.floor(r() * 4)
      }
      for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (r() > 0.5) g.fillRect(w * 0.74 + i * 16, h * 0.2 + j * 16, 15, 15)
    },
    lines: [
      { text: `${STICKERS[kind].lines[0].text}  ·  ${cap}`, x: 0.06, y: 0.16, size: 0.1, weight: 700, color: '#111' },
      { text: 'NVMe M.2 2280  ·  S/N ' + (kind.length * 7919 + cap.length * 104729).toString(36).toUpperCase().padStart(10, '0'), x: 0.06, y: 0.34, size: 0.075, weight: 500, color: '#333' },
      { text: 'Made in Korea  ·  CE  ·  FC  ·  RoHS', x: 0.06, y: 0.94, size: 0.065, weight: 500, color: '#555' },
    ],
  })
  const backMat = M.map(`ssd-back:${kind}:${cap}`, backLabel, { roughness: 0.7 })
  const base = STICKERS[kind]
  // de la 2 TB în sus cipurile NAND sunt pe ambele fețe
  const dual = cap !== '1TB' && cap !== '500GB'
  const st = { ...base, lines: base.lines.map((l) => (/^\d+(TB|GB)$/.test(l.text) ? { ...l, text: cap } : l)) }
  const sticker = label({
    key: `ssd-label:${kind}:${cap}`,
    w: 2048,
    h: Math.round((2048 * 20) / 62),
    bg: st.bg,
    draw: (g, w, h) => {
      if (st.accent) {
        g.fillStyle = st.accent
        g.fillRect(0, h * 0.94, w, h * 0.06)
      }
      g.strokeStyle = 'rgba(255,255,255,0.08)'
      g.lineWidth = 3
      g.strokeRect(w * 0.02, h * 0.06, w * 0.96, h * 0.88)
      g.fillStyle = '#2a2a2e'
      for (let i = 0; i < 26; i++) g.fillRect(w * 0.62 + i * 12, h * 0.64, 6 + (i % 3) * 3, h * 0.18)
    },
    lines: st.lines,
  })
  const stickerMat = M.map(`ssd-label:${kind}:${cap}`, sticker, { roughness: 0.62, metalness: 0.05 })
  const pass = useMemo(() => {
    const r = rng(19)
    return Array.from({ length: 18 }, () => [-L / 2 + 6 + r() * 6, (r() - 0.5) * (W - 4), r()])
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={pcbMat} position-z={-0.4} />
      {/* semicercul șurubului: inel de cupru aurit, pe ambele fețe */}
      {[0.535, -0.535].map((z) => (
        <mesh key={z} material={M.gold()} position={[L / 2, 0, z]} rotation-y={z < 0 ? Math.PI : 0}>
          <ringGeometry args={[2.1, 3.3, 24, 1, Math.PI / 2, Math.PI]} />
        </mesh>
      ))}
      {/* PMIC și condensatoare lângă conector, unde PCB-ul rămâne liber */}
      <Box size={[3.2, 3.2, 0.7]} r={0.2} mat={M.plastic('#1c1c1f', 0.4)} position={[-L / 2 + 10, 5, 0.75]} />
      <Boxes mat={M.metal('#9e9a90', 0.35)} items={CAPS} />
      {/* spatele: cipurile NAND (la 2 TB și peste) și autocolantul alb */}
      {dual && <Boxes mat={M.plastic('#161618', 0.35)} items={NAND_BACK} />}
      <mesh material={backMat} position={[14, 0, dual ? -1.38 : -0.56]} rotation-y={Math.PI}>
        <planeGeometry args={[34, 12]} />
      </mesh>
      {/* eticheta acoperă controlerul și cipurile de memorie */}
      <Box size={[62, 20, 0.9]} r={0.3} mat={M.plastic('#121214', 0.6)} position={[6, 0, 0.85]} />
      <mesh material={stickerMat} position={[6, 0, 1.31]}>
        <planeGeometry args={[61.6, 19.6]} />
      </mesh>
      {pass.map(([x, y, t], i) => (
        <Box key={i} size={[1, 0.5, 0.45]} r={0} mat={t > 0.5 ? M.metal('#b9ad94', 0.4) : M.plastic('#5c4b36', 0.5)} position={[x, y, 0.6]} />
      ))}
      {/* contactele cheii M, pe ambele fețe */}
      <group position={[-L / 2 + 2, 0, 0]} rotation-z={Math.PI / 2}>
        <Fingers count={67} pitch={0.3} w={0.2} h={3.6} thick={0.8} gap={{ at: 58, width: 1.2 }} />
      </group>
    </group>
  )
}

// condensatoare ceramice lângă PMIC și cipurile de pe spate (x, y, z, w, h, d)
const CAPS = [
  [-L / 2 + 14, 5, 0.65, 1, 0.5, 0.5], [-L / 2 + 14, 3.6, 0.65, 1, 0.5, 0.5], [-L / 2 + 14, 7.4, 0.65, 1, 0.5, 0.5],
  [-L / 2 + 7, -6, 0.65, 0.6, 1, 0.5], [-L / 2 + 8.2, -6, 0.65, 0.6, 1, 0.5], [-L / 2 + 9.4, -6, 0.65, 0.6, 1, 0.5],
]
const NAND_BACK = [
  [-6, 0, -0.85, 16, 13.5, 1], [24, 0, -0.85, 16, 13.5, 1],
]

export const SSD_SIZE = [80, 22, 3]
