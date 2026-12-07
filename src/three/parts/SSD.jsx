// SSD M.2 2280: PCB negru cu cheie M și semicerc pentru șurub, eticheta neagră Samsung,
// contacte aurii la capăt și componente pasive pe margini. X = lungime, Y = lățime, fața +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, extrude, label, rng } from './kit'
import { Box, Fingers } from './bits'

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
  const geo = useMemo(() => extrude(boardShape(), 0.8, 0.12, 2), [])
  const base = STICKERS[kind]
  const st = { ...base, lines: base.lines.map((l) => (/^d+TB$/.test(l.text) ? { ...l, text: cap } : l)) }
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
  const stickerMat = M.map(`ssd-label:${kind}`, sticker, { roughness: 0.62, metalness: 0.05 })
  const pass = useMemo(() => {
    const r = rng(19)
    return Array.from({ length: 18 }, () => [-L / 2 + 6 + r() * 6, (r() - 0.5) * (W - 4), r()])
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={M.plastic('#0b0b0c', 0.42)} />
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

export const SSD_SIZE = [80, 22, 3]
