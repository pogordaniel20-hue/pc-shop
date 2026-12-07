// Procesoare: substrat verde cu pad-uri aurii dedesubt, capac metalic (IHS) gravat cu laser.
// am5 = Ryzen 9000 (IHS „caracatiță” cu condensatoare la vedere), lga1700 = Core 14th gen,
// tr5 = Threadripper 7000 în cadrul portocaliu de montaj. Fața de sus privește spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, dataMatrix, extrude, label, padGrid, pcb, planarUV, rng, roundRect, MONO } from './kit'
import { Box } from './bits'

// IHS AM5: corp pătrat cu crestături pe două laturi
function octoShape(w, h, notches = 4, depth = 4.2, nw = 3.6) {
  const s = new THREE.Shape()
  const x0 = -w / 2
  const y0 = -h / 2
  s.moveTo(x0, y0)
  const edge = (from, to, y, dir) => {
    const span = to - from
    for (let i = 0; i < notches; i++) {
      const c = from + (span * (i + 0.5)) / notches
      s.lineTo(c - (nw / 2) * Math.sign(span), y)
      s.lineTo(c - (nw / 2) * Math.sign(span), y + dir * depth)
      s.lineTo(c + (nw / 2) * Math.sign(span), y + dir * depth)
      s.lineTo(c + (nw / 2) * Math.sign(span), y)
    }
    s.lineTo(to, y)
  }
  edge(x0, -x0, y0, 1)
  s.lineTo(-x0, -y0)
  edge(-x0, x0, -y0, -1)
  s.lineTo(x0, y0)
  return s
}

// IHS LGA1700: dreptunghi cu „urechi” pe laturile scurte
function lgaShape(w, h) {
  const s = new THREE.Shape()
  const ew = 3.2
  const eh = h * 0.42
  s.moveTo(-w / 2 + ew, -h / 2)
  s.lineTo(w / 2 - ew, -h / 2)
  s.lineTo(w / 2 - ew, -eh / 2)
  s.lineTo(w / 2, -eh / 2 + 1)
  s.lineTo(w / 2, eh / 2 - 1)
  s.lineTo(w / 2 - ew, eh / 2)
  s.lineTo(w / 2 - ew, h / 2)
  s.lineTo(-w / 2 + ew, h / 2)
  s.lineTo(-w / 2 + ew, eh / 2)
  s.lineTo(-w / 2, eh / 2 - 1)
  s.lineTo(-w / 2, -eh / 2 + 1)
  s.lineTo(-w / 2 + ew, -eh / 2)
  s.closePath()
  return s
}

const V = {
  am5: {
    sub: [40, 40], ihs: [34, 34], ihsT: 4.4, shape: (w, h) => octoShape(w, h), pads: [48, 48],
    lines: ['AMD', 'RYZEN 9', '9950X'], small: ['100-000001277', 'Diffused in Taiwan', 'Made in Malaysia', '9MB2345X40073'],
    brand: '#e8e8e8', engrave: '#4a4c50', base: '#d6d8db', subColor: '#1f3d2c',
  },
  lga1700: {
    sub: [45, 37.5], ihs: [36, 29], ihsT: 3.6, shape: (w, h) => lgaShape(w + 6.4, h), pads: [56, 46],
    lines: ['intel', 'CORE i9', '14900KF'], small: ['SRN48 3.20GHZ', 'X344L123', 'Malaysia', '© 22'],
    brand: '#e8e8e8', engrave: '#55585c', base: '#cfd2d6', subColor: '#183a2b',
  },
  tr5: {
    sub: [72.4, 75.4], ihs: [60, 68], ihsT: 4.8, shape: (w, h) => roundRect(w, h, 2.5), pads: [70, 76],
    lines: ['AMD', 'RYZEN', 'THREADRIPPER', '7970X'], small: ['100-000000886', 'Diffused in Taiwan', 'Made in Malaysia', '9KA3210P50033'],
    brand: '#e8e8e8', engrave: '#4a4c50', base: '#d3d5d8', subColor: '#1d3a2a',
  },
}

function useIhs(v, key) {
  return useMemo(() => {
    const [w, h] = v.ihs
    const shape = v.shape(w, h)
    const g = planarUV(extrude(shape, v.ihsT, 0.9, 4), w + 7, h)
    const map = label({
      key: `ihs:${key}`,
      w: 1024,
      h: Math.round((1024 * h) / (w + 7)),
      bg: v.base,
      draw: (g2, W, H) => {
        // reflexie circulară fină, ca la nichelul șlefuit
        const grd = g2.createRadialGradient(W * 0.4, H * 0.35, 10, W * 0.5, H * 0.5, W * 0.7)
        grd.addColorStop(0, 'rgba(255,255,255,0.18)')
        grd.addColorStop(1, 'rgba(0,0,0,0.08)')
        g2.fillStyle = grd
        g2.fillRect(0, 0, W, H)
        const lh = H * (v.lines.length > 3 ? 0.075 : 0.095)
        g2.fillStyle = v.engrave
        g2.textAlign = 'left'
        g2.textBaseline = 'alphabetic'
        let y = H * 0.24
        v.lines.forEach((t, i) => {
          g2.font = `${i === 0 ? 800 : 600} ${Math.round(lh * (i === 0 ? 1.15 : 1))}px "Geist", "Inter", sans-serif`
          g2.fillText(t, W * 0.16, y)
          y += lh * 1.25
        })
        g2.font = `500 ${Math.round(lh * 0.42)}px ${MONO}`
        y += lh * 0.3
        v.small.forEach((t) => {
          g2.fillText(t, W * 0.16, y)
          y += lh * 0.58
        })
        dataMatrix(g2, W * 0.66, H * 0.62, W * 0.16, 16, key.length * 7, v.engrave)
      },
    })
    const mat = new THREE.MeshStandardMaterial({ map, metalness: 1, roughness: 0.24 })
    return { g, mat }
  }, [v, key])
}

export default function CPU({ variant = 'am5', lines, small, tag }) {
  // același capsulă, altă gravură: 9950X și 7800X3D sunt amândouă AM5
  const v = useMemo(() => ({ ...V[variant], ...(lines && { lines }), ...(small && { small }) }), [variant, lines, small])
  const [sw, sh] = v.sub
  const ihs = useIhs(v, tag ?? variant)

  const subMats = useMemo(() => {
    const top = M.map(`cpu-sub:${variant}`, pcb({ key: `cpu-sub:${variant}`, base: v.subColor, trace: '#28503a', w: 512, h: 512, density: 0.3, seed: variant.length }), { roughness: 0.5 })
    const bottom = M.map(`cpu-pads:${variant}`, padGrid({ key: variant, cols: v.pads[0], rows: v.pads[1], bg: v.subColor }), { metalness: 0.35, roughness: 0.35 })
    const edge = M.plastic('#2a3a30', 0.6)
    return [edge, edge, edge, edge, top, bottom]
  }, [variant, v])

  // condensatoare SMD în crestăturile IHS-ului (AM5) sau pe margini
  const caps = useMemo(() => {
    const r = rng(variant.length * 13)
    const out = []
    if (variant === 'am5') {
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++)
          for (let k = 0; k < 3; k++) {
            const x = -v.ihs[0] / 2 + (v.ihs[0] * (i + 0.5)) / 4 + (k - 1) * 1.05
            out.push([x, side * (v.ihs[1] / 2 - 1.8), r()])
          }
    } else {
      for (let i = 0; i < 26; i++) out.push([(r() - 0.5) * (sw - 6), (r() < 0.5 ? -1 : 1) * (sh / 2 - 2.2 - r() * 1.2), r()])
    }
    return out
  }, [variant, v, sw, sh])

  return (
    <group>
      <mesh material={subMats}>
        <boxGeometry args={[sw, sh, 1.3]} />
      </mesh>
      {/* chei de orientare tăiate în substrat (LGA1700) */}
      {variant === 'lga1700' &&
        [-1, 1].map((s) => <Box key={s} size={[2.2, 2, 1.32]} r={0} mat={M.black()} position={[s * (sw / 2 - 0.9), 6, 0]} />)}
      {caps.map(([x, y, t], i) => (
        <Box key={i} size={[0.9, 0.5, 0.5]} r={0} mat={t > 0.5 ? M.metal('#b8a88a', 0.4) : M.plastic('#6b5a43', 0.5)} position={[x, y, 0.9]} rotation-z={variant === 'am5' ? Math.PI / 2 : 0} />
      ))}
      <mesh geometry={ihs.g} material={[ihs.mat, M.nickel()]} position-z={0.65 + v.ihsT / 2} />
      {/* triunghiul auriu care marchează pinul 1 */}
      <mesh material={M.gold()} position={[-sw / 2 + 2.4, -sh / 2 + 2.4, 0.66]}>
        <circleGeometry args={[1.4, 3]} />
      </mesh>
      {variant === 'tr5' && <Carrier w={sw} h={sh} />}
    </group>
  )
}

// cadrul portocaliu în care vine Threadripper-ul și care glisează în socket
function Carrier({ w, h }) {
  const geo = useMemo(() => {
    const s = roundRect(w + 18, h + 34, 4)
    s.holes.push(roundRect(w - 2, h - 2, 1.5, new THREE.Path()))
    return extrude(s, 3.2, 0.5)
  }, [w, h])
  const orange = M.plastic('#e8731f', 0.48)
  return (
    <group position-z={-0.4}>
      <mesh geometry={geo} material={orange} />
      {/* mânerele de sus și de jos */}
      {[1, -1].map((s) => (
        <Box key={s} size={[w * 0.5, 7, 4.2]} r={1.6} mat={orange} position={[0, s * (h / 2 + 13), 0.4]} />
      ))}
      {/* cleme laterale */}
      {[1, -1].map((s) => (
        <Box key={s} size={[3, h * 0.3, 4]} r={0.6} mat={orange} position={[s * (w / 2 + 6.5), 0, 0.4]} />
      ))}
    </group>
  )
}

export const CPU_SIZE = { am5: [40, 40, 7], lga1700: [45, 37.5, 6], tr5: [90, 110, 8] }
