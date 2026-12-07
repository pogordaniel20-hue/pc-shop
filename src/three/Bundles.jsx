// A doua cameră: trei nișe late, fiecare cu piesele unui pachet pe platane, una lângă alta.
// Când treci cu mouse-ul peste o piesă din lista pachetului, piesa din nișă iese în față.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useNavigate } from 'react-router-dom'
import { easing } from 'maath'
import { builds, bySlug, buildPrice, lei } from '../data/products'
import { useShop } from '../store/useShop'
import { BUILD_ROOM_X, BUNDLE_H, BUNDLE_W, LABEL_H, NICHE_D, bundlePos } from './layout'
import { NicheBox, Plinth, Spinner, holeWallGeometry, useNicheMaterials } from './Niche'

const ROW_W = BUNDLE_W * 0.94
const BOX_H = (BUNDLE_H - LABEL_H) * 0.62
const DEPTH = -NICHE_D * 0.5
const FLOOR = -BUNDLE_H / 2 + LABEL_H + 0.02

function Part({ id, x, cellW, rim, selected, phase }) {
  const hovered = useShop((s) => s.hovered === id)
  const r = Math.min(cellW * 0.46, NICHE_D * 0.45)
  return (
    <group position-x={x}>
      <Plinth r={r * 0.92} rim={rim} position={[0, FLOOR, DEPTH]} />
      <group position={[0, FLOOR, DEPTH]}>
        <Spinner id={id} w={cellW * 0.9} h={BOX_H} r={r} active={selected && hovered} selected={false} phase={phase} />
      </group>
    </group>
  )
}

function BundleNiche({ b, i, mode, selectedId }) {
  const navigate = useNavigate()
  const [x, y] = bundlePos(i)
  const hovered = useShop((s) => s.hovered === b.id)
  const setHovered = useShop((s) => s.setHovered)
  const selected = selectedId === b.id
  const { total } = buildPrice(b)
  const label = useMemo(() => ({ title: b.name, sub: `${lei(total)} pentru ${b.parts.length} piese` }), [b, total])
  const mats = useNicheMaterials(BUNDLE_W, BUNDLE_H, label, LABEL_H)
  const st = useRef({ act: 0 })
  const parts = b.parts.map(bySlug)
  const cellW = ROW_W / parts.length

  useFrame((_, dt) => {
    easing.damp(st.current, 'act', hovered || selected ? 1 : 0, 0.2, dt)
    mats.setLevel(0.88 + st.current.act * 0.12, 0.7 + st.current.act * 0.7)
  })

  const clickable = mode === 'builds' || (mode === 'build' && !selected)
  return (
    <group position={[x, y, 0]}>
      <NicheBox w={BUNDLE_W} h={BUNDLE_H} d={NICHE_D} mats={mats} />
      {parts.map((p, k) => (
        <Part key={p.id} id={p.id} x={-ROW_W / 2 + cellW * (k + 0.5)} cellW={cellW} rim={mats.rim} selected={selected} phase={k * 1.3 + i} />
      ))}
      <mesh
        position-z={0.01}
        onPointerOver={(e) => {
          e.stopPropagation()
          if (!clickable) return
          setHovered(b.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          if (useShop.getState().hovered === b.id) setHovered(null)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (!clickable || e.delta > 6) return
          setHovered(null)
          document.body.style.cursor = ''
          navigate(`/pachet/${b.id}`)
        }}
      >
        <planeGeometry args={[BUNDLE_W, BUNDLE_H]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

export function Bundles({ mode, selectedId }) {
  const front = useMemo(
    () => holeWallGeometry(builds.map((_, i) => ({ x: bundlePos(i)[0] - BUILD_ROOM_X, y: bundlePos(i)[1], w: BUNDLE_W, h: BUNDLE_H }))),
    [],
  )
  return (
    <group>
      <mesh geometry={front} position-x={BUILD_ROOM_X}>
        <meshStandardMaterial color="#121110" roughness={0.9} metalness={0} />
      </mesh>
      {builds.map((b, i) => (
        <BundleNiche key={b.id} b={b} i={i} mode={mode} selectedId={selectedId} />
      ))}
    </group>
  )
}
