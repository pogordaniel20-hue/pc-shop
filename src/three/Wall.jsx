// Peretele vitrinei: fiecare componentă stă în nișa ei, pe un platan, și se rotește încet.
// Lista vine din filtre și căutare: nișele se mută lin pe noile locuri, cele noi se aprind.
// La hover produsul se întoarce mai repede și vine puțin în față; la selecție camera intră
// în nișă și produsul se poate roti cu mouse-ul.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useNavigate } from 'react-router-dom'
import { easing } from 'maath'
import * as THREE from 'three'
import { catLabel, lei } from '../data/products'
import { useShop } from '../store/useShop'
import { CELL_W, LABEL_H, NICHE_D, NICHE_H, NICHE_W, ROW_H, reducedMotion } from './layout'
import { NicheBox, Plinth, Spinner, useNicheMaterials } from './Niche'

const clamp01 = (v) => Math.min(1, Math.max(0, v))

// cutia în care încape produsul: deasupra benzii cu numele
const BOX_W = NICHE_W * 0.86
const BOX_H = (NICHE_H - LABEL_H) * 0.8
const DEPTH = -NICHE_D * 0.52
const RADIUS = NICHE_D * 0.47
const FLOOR = -NICHE_H / 2 + LABEL_H + 0.02
// loc liber în detaliu: produsul urcă puțin de pe platan și se înclină după mouse,
// deci păstrăm o margine sub tavanul nișei
const ROOM = [NICHE_W * 0.84, (NICHE_H - LABEL_H - 0.18) * 0.86]

// bucata de perete din jurul unei nișe: celula întreagă, cu golul nișei decupat
const tileGeo = (() => {
  const s = new THREE.Shape()
  const w = CELL_W / 2 + 0.002
  const h = ROW_H / 2 + 0.002
  s.moveTo(-w, -h)
  s.lineTo(w, -h)
  s.lineTo(w, h)
  s.lineTo(-w, h)
  s.closePath()
  const p = new THREE.Path()
  p.moveTo(-NICHE_W / 2, -NICHE_H / 2)
  p.lineTo(-NICHE_W / 2, NICHE_H / 2)
  p.lineTo(NICHE_W / 2, NICHE_H / 2)
  p.lineTo(NICHE_W / 2, -NICHE_H / 2)
  p.closePath()
  s.holes.push(p)
  return new THREE.ShapeGeometry(s)
})()
// peretele e negru complet: nu primește lumină, ca nișele să pară tăiate în întuneric
const wallMat = new THREE.MeshBasicMaterial({ color: '#000000' })

// butonul „în coș” care apare pe nișa de sub mouse; rămâne cât timp mouse-ul e pe el
function QuickAdd({ p, show }) {
  const [pin, setPin] = useState(false)
  const [linger, setLinger] = useState(false)
  // o pauză scurtă la ieșire, ca mouse-ul să poată trece de pe nișă pe buton
  useEffect(() => {
    if (show) return setLinger(true)
    const t = setTimeout(() => setLinger(false), 220)
    return () => clearTimeout(t)
  }, [show])
  if (!(show || pin || linger)) return null
  const add = (e) => {
    e.stopPropagation()
    useShop.getState().add(p.id)
  }
  return (
    <Html position={[NICHE_W / 2 - 0.3, NICHE_H / 2 - 0.38, 0.02]} center zIndexRange={[20, 0]}>
      <button
        type="button"
        className={`quick-add${show || pin ? ' is-on' : ''}`}
        aria-label={`Adaugă ${p.name} în coș`}
        onPointerEnter={() => setPin(true)}
        onPointerLeave={() => setPin(false)}
        onClick={add}
      >
        <span aria-hidden="true">+</span> În coș
      </button>
    </Html>
  )
}

function ProductNiche({ p, slot, selected, interactive }) {
  const navigate = useNavigate()
  const group = useRef()
  const hovered = useShop((s) => s.hovered === p.id)
  const focused = useShop((s) => s.focusId === p.id)
  const setHovered = useShop((s) => s.setHovered)
  const label = useMemo(
    () => ({ brand: p.brand.toUpperCase(), kind: catLabel(p.cat), title: p.name, price: lei(p.price), stock: p.stock > 3 ? `${p.stock} în stoc` : p.stock > 0 ? `ultimele ${p.stock}` : 'la comandă', low: p.stock <= 3 }),
    [p],
  )
  const mats = useNicheMaterials(NICHE_W, NICHE_H, label, LABEL_H, selected)
  const item = useRef()

  const active = hovered || focused
  const st = useRef({ born: null, act: 0 })

  useFrame((state, dt) => {
    const s = st.current
    const t = state.clock.elapsedTime
    const g = group.current
    if (s.born === null) {
      s.born = t
      // apare direct pe locul ei; după aceea alunecă spre locurile noi
      g.position.set(slot.x, slot.y, 0)
    } else easing.damp3(g.position, [slot.x, slot.y, 0], reducedMotion ? 0.001 : 0.35, dt)
    // intrarea: nișele se aprind pe rând, cu un stagger scurt
    const p0 = reducedMotion ? 1 : clamp01((t - s.born - 0.1 - slot.i * 0.04) / 0.6)
    const power = 1 - Math.pow(1 - p0, 3)
    easing.damp(s, 'act', active || selected ? 1 : 0, 0.18, dt)
    mats.setLevel(power * (0.85 + s.act * 0.15), 0.7 + s.act * 0.7)
    if (item.current) {
      item.current.scale.setScalar(Math.max(0.001, power))
      item.current.visible = power > 0.02
    }
  })

  const onOver = (e) => {
    e.stopPropagation()
    if (!interactive) return
    setHovered(p.id)
    document.body.style.cursor = selected ? 'grab' : 'pointer'
  }
  const onOut = () => {
    if (useShop.getState().hovered === p.id) setHovered(null)
    document.body.style.cursor = ''
  }
  const onClick = (e) => {
    e.stopPropagation()
    if (!interactive || e.delta > 6 || selected) return
    document.body.style.cursor = ''
    setHovered(null)
    navigate(`/produs/${p.id}`)
  }

  return (
    <group ref={group}>
      <mesh geometry={tileGeo} material={wallMat} />
      <NicheBox w={NICHE_W} h={NICHE_H} d={NICHE_D} mats={mats} />
      <Plinth r={RADIUS * 0.95} rim={mats.rim} position={[0, FLOOR, DEPTH]} />
      <group ref={item} position={[0, FLOOR, DEPTH]}>
        <Spinner id={p.id} w={BOX_W} h={BOX_H} r={RADIUS} active={active} selected={selected} phase={p.order * 0.9} room={ROOM} />
      </group>
      {/* zona de hover/click: toată deschiderea nișei */}
      <mesh position-z={0.01} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
        <planeGeometry args={[NICHE_W, NICHE_H]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {interactive && !selected && <QuickAdd p={p} show={hovered} />}
    </group>
  )
}

export function Wall({ layout, selectedId, interactive }) {
  return (
    <group>
      {/* peretele de dincolo de grilă, puțin în spate: aceeași culoare, fără goluri */}
      <mesh material={wallMat} position-z={-NICHE_D - 0.05}>
        <planeGeometry args={[400, 400]} />
      </mesh>
      {layout.list.map((p) => (
        <ProductNiche key={p.id} p={p} slot={layout.slots.get(p.id)} selected={selectedId === p.id} interactive={interactive} />
      ))}
    </group>
  )
}
