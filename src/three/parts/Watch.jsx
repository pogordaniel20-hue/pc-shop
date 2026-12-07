// Ceasuri inteligente: carcasă dreptunghiulară (Apple Watch) sau rotundă (Galaxy, Pixel),
// ecran aprins cu cadran, coroană și buton lateral, curele curbate în sus și în jos.
// Y = sus, ecranul spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, extrude, planarUV, roundRect } from './kit'
import { Box } from './bits'
import { glassBlack, watchScreen } from './screens'

const WATCHES = {
  series: { shape: 'rect', w: 42, h: 46, d: 9.7, r: 11, case: '#2a2b30', band: '#1e2026', accent: '#ff3b6b' },
  seriessilver: { shape: 'rect', w: 42, h: 46, d: 9.7, r: 11, case: '#d6d8dc', band: '#c9c3b5', accent: '#38c172' },
  ultra: { shape: 'rect', w: 44, h: 49, d: 14.4, r: 10, case: '#b9b4ab', band: '#ff8a3d', accent: '#ff8a3d', action: true },
  galaxy: { shape: 'round', w: 44, d: 9.7, case: '#2b2d33', band: '#25272c', accent: '#3d8bff' },
  pixel: { shape: 'round', w: 41, d: 12.3, case: '#c9c6bf', band: '#d9d4c8', accent: '#e0b060', dome: true },
}

export default function Watch({ theme = 'series' }) {
  const t = WATCHES[theme] ?? WATCHES.series
  const round = t.shape === 'round'
  const w = t.w
  const h = round ? t.w : t.h
  const d = t.d
  const geo = useMemo(() => {
    if (round)
      return {
        body: new THREE.CylinderGeometry(w / 2, w / 2 - 1, d, 64).rotateX(Math.PI / 2),
        glass: new THREE.CircleGeometry(w / 2 - 0.6, 64),
        screen: planarUV(new THREE.CircleGeometry(w / 2 - 3, 64), w - 6, w - 6),
      }
    return {
      body: extrude(roundRect(w, h, t.r), d, 1.4, 4),
      glass: new THREE.ShapeGeometry(roundRect(w - 0.8, h - 0.8, t.r - 0.4), 24),
      screen: planarUV(new THREE.ShapeGeometry(roundRect(w - 5, h - 5, t.r - 2.5), 24), w - 5, h - 5),
    }
  }, [round, w, h, d, t.r])
  const caseMat = M.metal(t.case, theme === 'ultra' ? 0.45 : 0.25)
  const bandMat = M.plastic(t.band, 0.8)
  const bw = round ? 22 : w * 0.55
  return (
    <group>
      <mesh geometry={geo.body} material={caseMat} />
      <mesh geometry={geo.glass} material={glassBlack()} position-z={d / 2 + 0.05} />
      <mesh geometry={geo.screen} material={watchScreen(theme, t.accent, round)} position-z={d / 2 + 0.1} />
      <mesh material={caseMat} position={[w / 2 + 1.4, round ? 0 : h * 0.18, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[3.2, 3.2, 3.4, 24]} />
      </mesh>
      {!round && <Box size={[1.6, 10, 3.4]} r={0.6} mat={caseMat} position={[w / 2 + 0.8, -h * 0.14, 0]} />}
      {t.action && <Box size={[1.6, 11, 3.4]} r={0.6} mat={M.plastic(t.accent, 0.4)} position={[-w / 2 - 0.8, h * 0.15, 0]} />}
      {/* curelele, curbate spre spate */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, s * (h / 2 - 2), -d * 0.15]}>
          <Box size={[bw, 34, 3.4]} r={1.6} mat={bandMat} position={[0, s * 16, -4]} rotation-x={s * 0.45} />
          <Box size={[bw, 28, 3.4]} r={1.6} mat={bandMat} position={[0, s * 36, -21]} rotation-x={s * 1.15} />
        </group>
      ))}
    </group>
  )
}
