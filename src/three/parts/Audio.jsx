// Căști: modelul over-ear (bandă arcuită cu pernă, glisiere metalice, cupe ovale cu pernițe
// și marca pe exterior) și căștile in-ear (carcasa de încărcare cu capac, LED și două căști
// în fața ei). Y = sus, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, label } from './kit'
import { Box } from './bits'
import { gloss } from './screens'

const HEAD = {
  xm5: { shell: '#1d1e21', pad: '#18191b', metal: '#3a3b3f', mark: 'SONY', matte: true },
  xm5silver: { shell: '#d8d4cc', pad: '#cbc6bd', metal: '#b8b3aa', mark: 'SONY', matte: true },
  bose: { shell: '#e9e4da', pad: '#d9d3c7', metal: '#c9c2b4', mark: 'BOSE', matte: true },
  cloud: { shell: '#141416', pad: '#0e0e10', metal: '#c0242a', mark: 'HyperX', accent: '#c0242a' },
  arctis: { shell: '#17181b', pad: '#2b2c30', metal: '#8a8f96', mark: 'steelseries', accent: '#ff8a3d' },
  max: { shell: '#c4c7cc', pad: '#a9adb3', metal: '#d8dbdf', mark: '', metalCups: true },
}

export function Headphones({ theme = 'xm5' }) {
  const t = HEAD[theme] ?? HEAD.xm5
  const R = 80
  const geo = useMemo(
    () => ({
      band: new THREE.TorusGeometry(R, 4.2, 14, 72, Math.PI),
      cushion: new THREE.TorusGeometry(R - 5, 5.5, 14, 48, Math.PI * 0.55),
      cup: new THREE.CylinderGeometry(33, 31, 24, 48).rotateZ(Math.PI / 2),
      pad: new THREE.TorusGeometry(25, 8.5, 18, 48).rotateY(Math.PI / 2),
      fabric: new THREE.CircleGeometry(24, 40).rotateY(Math.PI / 2),
    }),
    [],
  )
  const shell = t.metalCups ? M.metal(t.shell, 0.3) : t.matte ? M.plastic(t.shell, 0.62) : gloss(t.shell, 0.4, 0.05)
  const padMat = M.plastic(t.pad, 0.9)
  const metal = M.metal(t.metal, 0.3)
  const ink = t.accent ?? (lum(t.shell) > 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.7)')
  const markMat = t.mark
    ? M.map(`hp-mark:${theme}`, label({ key: `hp-mark:${theme}`, w: 512, h: 128, lines: [{ text: t.mark, x: 0.5, y: 0.55, size: 0.42, weight: 600, align: 'center', track: 6, color: ink, font: FONT }] }), { transparent: true })
    : null

  return (
    <group position-y={-10}>
      <mesh geometry={geo.band} material={t.metalCups ? metal : shell} position-y={8} />
      <mesh geometry={geo.cushion} material={padMat} position-y={8} rotation-z={Math.PI * 0.225} scale={[1, 1, 1.6]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * R, 0, 0]}>
          <Box size={[3, 30, 9]} r={1.2} mat={metal} position={[0, -6, 0]} />
          <Box size={[6, 10, 16]} r={2.5} mat={shell} position={[0, -24, 0]} />
          <group position={[s * 6, -62, 0]} scale={[1, 1.28, 1]}>
            <mesh geometry={geo.cup} material={shell} />
            {t.accent && (
              <mesh material={M.glow(`hp-acc:${theme}`, { emissive: t.accent, emissiveIntensity: 1.2 })} position-x={s * 12.2} rotation-y={(s * Math.PI) / 2}>
                <ringGeometry args={[27, 29, 48]} />
              </mesh>
            )}
            <mesh geometry={geo.pad} material={padMat} position-x={-s * 15} scale={[0.7, 1, 1]} />
            <mesh geometry={geo.fabric} material={M.plastic('#0b0b0c', 0.95)} position-x={-s * 14} rotation-y={s > 0 ? 0 : Math.PI} />
            {markMat && (
              <mesh material={markMat} position-x={s * 12.1} rotation-y={(s * Math.PI) / 2} scale={[1, 1 / 1.28, 1]}>
                <planeGeometry args={[34, 8.5]} />
              </mesh>
            )}
          </group>
        </group>
      ))}
    </group>
  )
}

const BUDS = {
  airpods: { color: '#f4f4f2', w: 60, h: 45, d: 21.5, r: 10, bud: 'stem' },
  airpods4: { color: '#f4f4f2', w: 50, h: 46, d: 21.2, r: 11, bud: 'stem' },
  galaxy: { color: '#d9dadf', w: 58, h: 48, d: 27, r: 13, bud: 'blade' },
  sony: { color: '#1d1e21', w: 64, h: 40, d: 26, r: 13, bud: 'round', matte: true },
  pixel: { color: '#e9e5dc', w: 63, h: 47, d: 25, r: 20, bud: 'round' },
}

export function Earbuds({ theme = 'airpods' }) {
  const t = BUDS[theme] ?? BUDS.airpods
  const body = t.matte ? M.plastic(t.color, 0.55) : gloss(t.color, 0.18, 0.02)
  const tip = M.plastic(lum(t.color) > 0.5 ? '#e6e6e4' : '#2a2b2e', 0.85)
  const geo = useMemo(() => ({ head: new THREE.SphereGeometry(1, 32, 24) }), [])
  return (
    <group>
      {/* carcasa: corpul, linia capacului, LED-ul și portul */}
      <Box size={[t.w, t.h, t.d]} r={t.r} mat={body} position-y={t.h / 2} />
      <Box size={[t.w + 0.2, 0.5, t.d + 0.2]} r={0.2} mat={M.plastic('#9a9a9a', 0.6)} position-y={t.h * 0.68} />
      <mesh material={M.glow('bud-led', { emissive: '#38c172', emissiveIntensity: 1.4 })} position={[0, t.h * 0.45, t.d / 2 + 0.05]}>
        <circleGeometry args={[1.2, 16]} />
      </mesh>
      <Box size={[9, 1, 3.4]} r={0.4} mat={M.plastic('#202022', 0.6)} position={[0, 0.3, 0]} />

      {/* căștile, în fața carcasei */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (t.w / 2 + 6), 14, t.d / 2 + 8]} rotation-y={s * 0.5}>
          {t.bud === 'stem' ? (
            <>
              <mesh geometry={geo.head} material={body} scale={[9, 10, 8.5]} position-y={10} />
              <mesh material={body} position-y={-6}>
                <cylinderGeometry args={[3, 2.8, 26, 20]} />
              </mesh>
              <mesh geometry={geo.head} material={tip} scale={[5.5, 5.5, 5]} position={[-s * 6, 12, 4]} />
              <mesh material={M.metal('#b9bcc0', 0.3)} position-y={-19}>
                <cylinderGeometry args={[2.85, 2.85, 1.2, 20]} />
              </mesh>
            </>
          ) : (
            <>
              <mesh geometry={geo.head} material={body} scale={t.bud === 'blade' ? [11, 9, 8] : [10.5, 10.5, 9]} position-y={4} />
              <mesh geometry={geo.head} material={tip} scale={[6, 6, 6]} position={[-s * 7, 4, 3]} />
              <mesh material={M.plastic(t.matte ? '#3a3b3f' : '#c9cacf', 0.3)} position={[s * 3, 4, -8.6]} rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[5, 5, 0.6, 24]} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  )
}

function lum(hex) {
  const n = parseInt(hex.slice(1), 16)
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255
}
