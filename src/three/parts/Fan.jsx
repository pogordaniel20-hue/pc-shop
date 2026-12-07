// Ventilator: palete curbate cu pas, butuc cu etichetă, ramă pătrată opțională
// (cu colțuri din cauciuc, ca la Noctua) și inel RGB opțional. Fața spre +z, unități în mm.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M, bladeGeometry, circlePath, extrude, once, roundRect } from './kit'
import { reducedMotion } from '../layout'

export function Rotor({ d, blades = 9, bladeMat, hubMat, hubLabel, speed = 9, depth = 14, sweep = 0.6, pitch = 0.45 }) {
  const ref = useRef()
  const r1 = d / 2 - 1.5
  const r0 = d * 0.19
  const geo = useMemo(
    () => bladeGeometry(r0, r1, { sweep, rootW: (Math.PI * 2) / blades * 0.55, tipW: (Math.PI * 2) / blades * 0.78, pitch, thick: Math.max(0.8, d * 0.008) }),
    [r0, r1, blades, sweep, pitch, d],
  )
  const labelMat = useMemo(() => (hubLabel ? new THREE.MeshStandardMaterial({ map: hubLabel, roughness: 0.4, metalness: 0.1 }) : null), [hubLabel])
  useFrame((_, dt) => {
    if (ref.current && !reducedMotion) ref.current.rotation.z -= dt * speed
  })
  return (
    <group ref={ref}>
      {Array.from({ length: blades }, (_, i) => (
        <mesh key={i} geometry={geo} material={bladeMat} rotation-z={(i / blades) * Math.PI * 2} />
      ))}
      <mesh material={hubMat} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[r0 * 1.04, r0 * 1.08, depth * 0.7, 40]} />
      </mesh>
      {labelMat && (
        <mesh material={labelMat} position-z={depth * 0.35 + 0.05}>
          <circleGeometry args={[r0 * 0.96, 40]} />
        </mesh>
      )}
    </group>
  )
}

// ramă pătrată de 120/140 mm cu deschidere rotundă și găuri de prindere
function useFrameGeometry(size, d, depth) {
  return useMemo(() => {
    const s = roundRect(size, size, size * 0.06)
    s.holes.push(circlePath(0, 0, d / 2 + 1))
    const o = size / 2 - size * 0.065
    for (const [x, y] of [[o, o], [-o, o], [o, -o], [-o, -o]]) s.holes.push(circlePath(x, y, 2.3))
    return extrude(s, depth, 1.2)
  }, [size, d, depth])
}

export function Fan({ size = 120, depth = 25, blades = 9, frameMat, bladeMat, hubMat, hubLabel, pads, ring, speed = 8 }) {
  const d = size * 0.93
  const frame = useFrameGeometry(size, d, depth)
  const strut = useMemo(() => new THREE.BoxGeometry(d / 2, 3, 2.5), [d])
  const padGeo = useMemo(() => new THREE.BoxGeometry(size * 0.2, size * 0.2, depth + 1.2), [size, depth])
  return (
    <group>
      <mesh geometry={frame} material={frameMat ?? M.black()} />
      {/* brațele motorului, în spate */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position-z={-depth / 2 + 1.5} rotation-z={(i / 4) * Math.PI * 2 + 0.6}>
          <mesh geometry={strut} material={frameMat ?? M.black()} position-x={d / 4} />
        </group>
      ))}
      <mesh material={frameMat ?? M.black()} position-z={-depth / 2 + 1.5} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[size * 0.2, size * 0.2, 3, 40]} />
      </mesh>
      {pads &&
        [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => (
          <mesh key={`${x}${y}`} geometry={padGeo} material={pads} position={[x * (size / 2 - size * 0.085), y * (size / 2 - size * 0.085), 0]} />
        ))}
      {ring && (
        <mesh material={ring} position-z={depth / 2 + 0.2}>
          <ringGeometry args={[d / 2 + 0.6, d / 2 + 3.2, 64]} />
        </mesh>
      )}
      <Rotor d={d} blades={blades} bladeMat={bladeMat ?? M.black()} hubMat={hubMat ?? M.black()} hubLabel={hubLabel} speed={speed} depth={depth * 0.6} />
    </group>
  )
}

export const fanHub = (key, text, bg = '#141416', fg = '#d9d9d9') =>
  once(`hub:${key}`, () => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = bg
    g.beginPath()
    g.arc(128, 128, 128, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = 'rgba(255,255,255,0.08)'
    g.lineWidth = 6
    g.beginPath()
    g.arc(128, 128, 112, 0, Math.PI * 2)
    g.stroke()
    g.fillStyle = fg
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '700 46px "Geist", "Inter", system-ui, sans-serif'
    g.fillText(text, 128, 132)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })
