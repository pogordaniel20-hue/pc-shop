// Studioul de lumini (comun scenei și miniaturilor) și miniaturile din coș, căutare și
// liste: fiecare model 3D fotografiat o dată, din trei sferturi, într-un canvas separat
// (o a doua rădăcină R3F), pe fundal transparent.
import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { PartModel, knownBounds, measure } from './parts'

// lumini moi care se reflectă în metal (fără nicio hartă descărcată)
export function Studio() {
  return (
    <Environment resolution={256} frames={1} background={false}>
      {/* lumină cheie îngustă sus, contur rece puternic din dreapta-spate, umplere slabă:
          contrast mai mare, deci volume și muchii mai pronunțate pe metal și sticlă */}
      <Lightformer form="rect" intensity={3.6} color="#ffffff" position={[0, 6, 3]} rotation-x={Math.PI / 2} scale={[9, 2.5, 1]} />
      <Lightformer form="rect" intensity={0.6} color="#ffffff" position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
      <Lightformer form="rect" intensity={2.4} color="#e3ebff" position={[6, 0.5, 1]} rotation-y={-Math.PI / 2} scale={[8, 0.8, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[-4, 2, -6]} rotation-y={Math.PI / 4} scale={[0.6, 8, 1]} />
      <Lightformer form="rect" intensity={0.25} color="#f2f2f2" position={[0, -3, 6]} scale={[10, 1, 1]} />
      <Lightformer form="ring" intensity={0.9} color="#ffffff" position={[0, 2, 8]} scale={2.5} />
    </Environment>
  )
}

const SIZE = 256

function Snap({ id, onDone }) {
  const inner = useRef()
  const frames = useRef(0)
  const [b, setB] = useState(() => knownBounds(id))
  useLayoutEffect(() => {
    if (!b && inner.current) setB(measure(id, inner.current))
  }, [b, id])
  useFrame(({ gl }) => {
    if (!b) return
    // al treilea cadru: texturile și mediul sunt deja urcate pe GPU
    if (++frames.current === 3) onDone(gl.domElement.toDataURL('image/webp', 0.9))
  })
  const s = b ? 2.3 / Math.max(b.size.x, b.size.y, b.size.z * 0.9) : 0.0001
  return (
    <group rotation={[0.18, -0.55, 0]} scale={s}>
      <group ref={inner} position={b ? [-b.center.x, -b.center.y, -b.center.z] : [0, 0, 0]}>
        <PartModel id={id} />
      </group>
    </group>
  )
}

// coada de miniaturi: Thumb cere doar ce apare pe ecran (coș, căutare, liste), nu tot catalogul
const queue = []
const asked = new Set()
let running = false
export function requestThumb(id, onThumb) {
  if (asked.has(id)) return
  asked.add(id)
  queue.push(id)
  if (!running) {
    running = true
    // după ce trece primul cadru al scenei mari, ca să nu concureze cu încărcarea
    const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 400))
    idle(() => drain(onThumb).finally(() => (running = false)))
  }
}
async function drain(onThumb) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const root = createRoot(canvas)
  await root.configure({
    gl: { preserveDrawingBuffer: true, antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping },
    size: { width: SIZE, height: SIZE, top: 0, left: 0 },
    dpr: 1,
    camera: { fov: 28, position: [0, 0, 6] },
  })
  while (queue.length) {
    const id = queue.shift()
    await new Promise((resolve) => {
      root.render(
        <>
          <Studio />
          <ambientLight intensity={0.35} />
          <directionalLight position={[2, 5, 6]} intensity={1.6} color="#ffffff" />
          <Snap
            key={id}
            id={id}
            onDone={(url) => {
              onThumb(id, url)
              resolve()
            }}
          />
        </>,
      )
    })
  }
  root.unmount()
}
