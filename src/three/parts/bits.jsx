// Piese mărunte refolosite de toate modelele: cutie rotunjită, InstancedMesh ca primitive,
// animația benzilor RGB și conectori cu contacte aurii.
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { M, once, stack } from './kit'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { reducedMotion } from '../layout'

export function Box({ size, r = 0.6, mat, ...props }) {
  const rr = Math.min(r, ...size.map((s) => s / 2 - 0.01))
  return rr > 0.05 ? (
    <RoundedBox args={size} radius={rr} smoothness={3} material={mat} {...props} />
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
const UNIT_CYL = new THREE.CylinderGeometry(1, 1, 1, 40).rotateX(Math.PI / 2)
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

// ---------- obiectivul unei camere, cu înălțimi și adâncituri reale ----------
// profil rotit în jurul axei (LatheGeometry): inelul metalic iese din suprafață cu o teșitură
// pe muchia de sus, apoi coboară într-o adâncitură unde stă sticla bombată a lentilei
const lensCache = new Map()
function lensGeos(R, rin, h, recess) {
  const key = [R, rin, h, recess].map((v) => v.toFixed(2)).join()
  if (lensCache.has(key)) return lensCache.get(key)
  const ch = Math.min(0.35, (R - rin) * 0.3) // teșitura
  const ring = [
    [R + 0.05, -0.02],
    [R, h - ch],
    [R - ch * 0.4, h - ch * 0.25],
    [R - ch, h],
    [rin + ch, h],
    [rin + ch * 0.25, h - ch * 0.4],
    [rin, h - ch],
    [rin, h - recess],
    [rin * 0.9, h - recess],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  // sticla: o calotă joasă, sub muchia inelului
  const dome = []
  const base = h - recess + 0.05
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2)
    dome.push(new THREE.Vector2(rin * 0.97 * Math.cos(a), base + Math.sin(a) * recess * 0.45))
  }
  dome.reverse()
  const toZ = (g) => g.rotateX(-Math.PI / 2) // axa strungului (y) devine -z: obiectivul iese spre spate
  const out = {
    ring: toCreasedNormals(toZ(new THREE.LatheGeometry(ring, 64)), 0.6),
    dome: toZ(new THREE.LatheGeometry(dome, 48)),
    floor: toZ(new THREE.CircleGeometry(rin * 0.97, 48).rotateX(-Math.PI / 2).translate(0, h - recess + 0.02, 0)),
    eye: toZ(new THREE.RingGeometry(rin * 0.22, rin * 0.5, 48).rotateX(-Math.PI / 2).translate(0, h - recess + 0.04, 0)),
  }
  lensCache.set(key, out)
  return out
}
const lensGlassMat = () =>
  once('m:lens-glass', () => new THREE.MeshPhysicalMaterial({ color: '#05070c', roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.55 }))
const lensFloorMat = () => once('m:lens-floor', () => new THREE.MeshStandardMaterial({ color: '#020203', roughness: 0.6 }))
const lensEyeMat = () => once('m:lens-eye', () => new THREE.MeshStandardMaterial({ color: '#203258', roughness: 0.15, metalness: 0.9 }))

// lens: [x, y, R (raza exterioară), rin (raza sticlei), h (cât iese), recess (cât e de adâncă)]
export function Lenses({ items, z, ringMat }) {
  return items.map(([x, y, R, rin, h, recess], i) => {
    const g = lensGeos(R, rin, h, recess)
    return (
      <group key={i} position={[x, y, z]}>
        <mesh geometry={g.ring} material={ringMat} />
        <mesh geometry={g.floor} material={lensFloorMat()} />
        <mesh geometry={g.eye} material={lensEyeMat()} />
        <mesh geometry={g.dome} material={lensGlassMat()} />
      </group>
    )
  })
}
