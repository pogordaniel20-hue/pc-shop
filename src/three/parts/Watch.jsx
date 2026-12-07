// Ceasuri inteligente: carcasă dreptunghiulară (Apple Watch) sau rotundă (Galaxy, Pixel),
// cu sticlă, cadran aprins, coroană, butoane, grila difuzorului și senzorii pe spate.
// Cureaua e o singură bandă închisă în buclă, ca pe încheietură, cu cataramă.
// Y = sus, ecranul spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, extrude, planarUV, roundRect } from './kit'
import { Box, Boxes } from './bits'
import { glassBlack, gloss, watchScreen } from './screens'

const WATCHES = {
  series: { shape: 'rect', w: 39.8, h: 46, d: 9.7, r: 10.5, case: '#2a2b30', band: '#1e2026', accent: '#ff3b6b', bw: 24 },
  seriessilver: { shape: 'rect', w: 36.4, h: 42, d: 9.7, r: 9.5, case: '#d6d8dc', band: '#c9c3b5', accent: '#38c172', bw: 22 },
  ultra: { shape: 'rect', w: 44, h: 49, d: 14.4, r: 9, case: '#b9b4ab', band: '#ff7a1a', accent: '#ff8a3d', bw: 25, ultra: true, woven: true },
  galaxy: { shape: 'round', w: 44.4, d: 9.7, case: '#3a4a3c', band: '#2f3d31', accent: '#3d8bff', bw: 22, buttons: 2 },
  pixel: { shape: 'round', w: 41, d: 12.3, case: '#c9b48c', band: '#d9d0bd', accent: '#e0b060', bw: 21, dome: true },
}

// banda: un arc de cerc în planul YZ, cu secțiune dreptunghiulară; fiecare față are
// vârfurile ei, ca muchiile să rămână drepte
function ribbon(R, zc, a0, a1, width, thick, n = 72) {
  const pos = []
  const idx = []
  const at = (a, rad, x) => [x, rad * Math.sin(a), zc + rad * Math.cos(a)]
  const faces = [
    [(a) => at(a, R + thick / 2, -width / 2), (a) => at(a, R + thick / 2, width / 2)],
    [(a) => at(a, R - thick / 2, width / 2), (a) => at(a, R - thick / 2, -width / 2)],
    [(a) => at(a, R - thick / 2, width / 2), (a) => at(a, R + thick / 2, width / 2)],
    [(a) => at(a, R + thick / 2, -width / 2), (a) => at(a, R - thick / 2, -width / 2)],
  ]
  for (const [pa, pb] of faces) {
    const base = pos.length / 3
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n
      pos.push(...pa(a), ...pb(a))
    }
    for (let i = 0; i < n; i++) {
      const k = base + i * 2
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export default function Watch({ theme = 'series' }) {
  const t = WATCHES[theme] ?? WATCHES.series
  const round = t.shape === 'round'
  const w = t.w
  const h = round ? t.w : t.h
  const d = t.d

  const geo = useMemo(() => {
    // bucla curelei trece prin cele două urechi ale carcasei (sus și jos)
    const R = 31
    const zl = -d * 0.2
    const zc = zl - Math.sqrt(R * R - (h / 2 - 1) ** 2)
    const aTop = Math.atan2(h / 2 - 1, zl - zc)
    const band = ribbon(R, zc, aTop, Math.PI * 2 - aTop, t.bw, t.woven ? 4 : 3)
    const body = round ? new THREE.CylinderGeometry(w / 2, w / 2 - 1.2, d, 72).rotateX(Math.PI / 2) : extrude(roundRect(w, h, t.r), d, 2.2, 6)
    const glass = round ? new THREE.CircleGeometry(w / 2 - 0.8, 72) : new THREE.ShapeGeometry(roundRect(w - 1.2, h - 1.2, t.r - 0.6), 32)
    const sw = round ? w - 7 : w - 5
    const sh = round ? w - 7 : h - 5
    const screen = planarUV(round ? new THREE.CircleGeometry(sw / 2, 72) : new THREE.ShapeGeometry(roundRect(sw, sh, t.r - 2.5), 32), sw, sh)
    const buckle = R + 2.2
    return { band, body, glass, screen, R, zc, buckle }
  }, [round, w, h, d, t.r, t.bw, t.woven])

  // grila difuzorului, pe latura stângă
  const grill = useMemo(() => (round ? [] : Array.from({ length: 2 }, (_, i) => [-w / 2 - 2, -h * 0.05 + i * 6, 0, 0.6, 4, 1.4])), [round, w, h])

  const caseMat = M.metal(t.case, t.ultra ? 0.42 : 0.2)
  const bandMat = M.plastic(t.band, t.woven ? 0.95 : 0.72)
  const backMat = gloss('#0d0d10', 0.15, 0.2)
  const ba = Math.PI * 1.1
  return (
    <group>
      <mesh geometry={geo.body} material={caseMat} />
      {t.ultra && <Box size={[w + 0.6, h + 0.6, 2]} r={t.r} mat={caseMat} position-z={d / 2 - 0.4} />}
      {round && (
        <mesh material={M.metal(t.case, 0.18)} position-z={d / 2 - 0.2}>
          <torusGeometry args={[w / 2 - 1, 1.1, 16, 72]} />
        </mesh>
      )}
      <mesh geometry={geo.glass} material={glassBlack()} position-z={d / 2 + (t.ultra ? 0.7 : 0.05) + (t.dome ? 1.5 : 0)} />
      <mesh geometry={geo.screen} material={watchScreen(theme, t.accent, round)} position-z={d / 2 + (t.ultra ? 0.75 : 0.1) + (t.dome ? 1.55 : 0)} />
      {t.dome && (
        <mesh material={M.glass()} position-z={d / 2 - 1} scale={[1, 1, 0.18]}>
          <sphereGeometry args={[w / 2 - 0.8, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      )}

      {/* coroana cu striații și butonul lateral */}
      <group position={[w / 2 + 1.6, round ? 4 : h * 0.18, 0]} rotation-z={Math.PI / 2}>
        <mesh material={caseMat}>
          <cylinderGeometry args={[3.4, 3.4, 3.6, 36]} />
        </mesh>
        <mesh material={M.metal(t.ultra ? '#ff8a3d' : '#9a9da3', 0.3)} position-y={1.9}>
          <cylinderGeometry args={[2.4, 2.4, 0.3, 24]} />
        </mesh>
      </group>
      {t.ultra && <Box size={[3, 16, 6]} r={1.4} mat={caseMat} position={[w / 2 + 1, h * 0.18, 0]} />}
      {!round && <Box size={[1.6, 10, 3.6]} r={0.7} mat={caseMat} position={[w / 2 + 0.6, -h * 0.14, 0]} />}
      {t.buttons === 2 && <Box size={[2, 5, 3.6]} r={1} mat={caseMat} position={[w / 2 + 0.6, -9, 0]} />}
      {t.ultra && <Box size={[1.8, 12, 3.8]} r={0.8} mat={M.plastic('#ff7a1a', 0.4)} position={[-w / 2 - 0.9, h * 0.15, 0]} />}
      {grill.length > 0 && <Boxes mat={M.plastic('#050505', 0.8)} items={grill} />}

      {/* senzorii de pe spate */}
      <mesh material={backMat} position-z={-d / 2 - 0.7} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[w * 0.34, w * 0.37, 1.4, 48]} />
      </mesh>
      <mesh material={M.metal('#3a3b40', 0.3)} position-z={-d / 2 - 1.42}>
        <ringGeometry args={[w * 0.12, w * 0.14, 32]} />
      </mesh>

      {/* cureaua în buclă și catarama */}
      <mesh geometry={geo.band} material={bandMat} />
      <group position={[0, geo.buckle * Math.sin(ba), geo.zc + geo.buckle * Math.cos(ba)]} rotation-x={Math.PI / 2 - ba}>
        <Box size={[t.bw + 3, 2, 6]} r={0.8} mat={M.metal(t.ultra ? '#b9b4ab' : t.case, 0.25)} />
      </group>
    </group>
  )
}
