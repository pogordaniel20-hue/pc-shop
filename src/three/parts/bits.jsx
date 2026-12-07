// Piese mărunte refolosite de toate modelele: cutie rotunjită, InstancedMesh ca primitive,
// animația benzilor RGB și conectori cu contacte aurii.
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { M, stack } from './kit'
import { reducedMotion } from '../layout'

export function Box({ size, r = 0.6, mat, ...props }) {
  const rr = Math.min(r, ...size.map((s) => s / 2 - 0.01))
  return rr > 0.05 ? (
    <RoundedBox args={size} radius={rr} smoothness={2} material={mat} {...props} />
  ) : (
    <mesh material={mat} {...props}>
      <boxGeometry args={size} />
    </mesh>
  )
}

// count copii ale aceleiași geometrii, la pas constant pe o axă
export function Stack({ geo, mat, count, step, axis = 'x', offset = [0, 0, 0], ...props }) {
  const mesh = useMemo(() => stack(geo, mat, count, step, axis, offset), [geo, mat, count, step, axis, offset])
  return <primitive object={mesh} {...props} />
}

// multe piese mărunte cu același material, într-un singur draw call:
// items = [[x, y, z, w, h, d], …] pentru cutii; [[x, y, z, r, len], …] pentru cilindri culcați pe z
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1)
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 18).rotateX(Math.PI / 2)
function instanced(geo, mat, items, toScale) {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length)
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const p = new THREE.Vector3()
  const s = new THREE.Vector3()
  items.forEach((it, i) => {
    p.set(it[0], it[1], it[2])
    s.set(...toScale(it))
    mesh.setMatrixAt(i, m.compose(p, q, s))
  })
  mesh.computeBoundingBox()
  mesh.computeBoundingSphere()
  return mesh
}
export function Boxes({ mat, items, ...props }) {
  const mesh = useMemo(() => instanced(UNIT_BOX, mat, items, (it) => [it[3], it[4], it[5]]), [mat, items])
  return <primitive object={mesh} {...props} />
}
export function Cyls({ mat, items, ...props }) {
  const mesh = useMemo(() => instanced(UNIT_CYL, mat, items, (it) => [it[3], it[3], it[4]]), [mat, items])
  return <primitive object={mesh} {...props} />
}

// derulează textura RGB după ceasul scenei (idempotent: oricâte modele o folosesc)
export function useRgb(texture, speed = 0.12) {
  useFrame(({ clock }) => {
    if (texture && !reducedMotion) texture.offset.x = (clock.elapsedTime * speed) % 1
  })
}

export const rgbMat = (key, map) => M.glow(`rgb:${key}`, { emissiveMap: map, emissiveIntensity: 1.6 })

// rând de contacte aurii pe ambele fețe ale unei plăci (PCIe, DIMM, M.2)
export function Fingers({ count, pitch, w = 0.6, h = 6, thick = 1.6, gap }) {
  const geo = useMemo(() => new THREE.BoxGeometry(w, h, 0.08), [w, h])
  const groups = gap ? [[0, gap.at], [gap.at, count]] : [[0, count]]
  return (
    <group>
      {groups.map(([a, b], gi) => {
        const n = b - a
        const shift = (a + n / 2 - count / 2) * pitch + (gi === 1 ? gap.width : 0) - (gap ? gap.width / 2 : 0)
        return [1, -1].map((side) => (
          <Stack key={`${gi}${side}`} geo={geo} mat={M.gold()} count={n} step={pitch} offset={[shift, 0, side * (thick / 2 + 0.04)]} />
        ))
      })}
    </group>
  )
}
