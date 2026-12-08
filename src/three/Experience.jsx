// Scena unică, care rămâne montată între pagini: ruta decide doar unde zboară camera.
// Așa trecerea de la perete la produs e un singur zbor continuu, ca în showroom-ul din video.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, N8AO, Vignette } from '@react-three/postprocessing'
import { easing } from 'maath'
import * as THREE from 'three'
import { useLocation } from 'react-router-dom'
import { Wall } from './Wall'
import { Bundles } from './Bundles'

import { BUILD_ROOM_X, BUNDLE_H, BUNDLE_W, FOV, NICHE_H, NICHE_W, ROW_H, bundleArea, bundlePos, drag, reducedMotion, view, wallLayout } from './layout'
import { bySlug } from '../data/products'
import { Studio } from './thumbs'
import { useShop, useVisible } from '../store/useShop'
import { useFontsReady } from './parts'
import { parseRoute } from '../route'

// cât loc iau titlul (sus) și filtrele (jos), măsurat din pagină, în pixeli
const band = { top: 200, bottom: 140, left: 0, at: -1 }
function readBand(H, t) {
  if (t - band.at < 0.4) return band
  band.at = t
  const head = document.querySelector('.wall-head')
  const foot = document.querySelector('.wall-foot')
  if (head) band.top = head.getBoundingClientRect().bottom + 16
  band.bottom = foot ? H - foot.getBoundingClientRect().top + 16 : 24
  // bara cu mărci din stânga (doar pe ecran lat)
  const rail = document.querySelector(".brand-rail")
  const r = rail && rail.offsetParent ? rail.getBoundingClientRect() : null
  band.left = r && r.width ? r.right : 0
  return band
}

function CameraRig({ route, layout, aspect }) {
  const camera = useThree((s) => s.camera)
  const prev = useRef({ mode: route.mode, id: route.id, focus: null })
  const look = useRef(new THREE.Vector3(0, 0, 0))
  const pos = useMemo(() => new THREE.Vector3(), [])
  const tgt = useMemo(() => new THREE.Vector3(), [])
  const first = useRef(true)
  const off = useRef({ x: 0, y: 0 })

  useFrame((state, dt) => {
    const { width: W, height: H } = state.size
    // panoul din dreapta (ecran lat) sau de jos (ecran îngust) acoperă o parte din imagine:
    // mutăm centrul proiecției ca produsul să stea în zona rămasă liberă
    const wide = W > 900
    const pad = Math.min(44, Math.max(16, W * 0.032))
    const panelW = Math.min(380, W * 0.32) + pad
    const sheetH = H * 0.5
    // zona liberă: sub bara de sus, deasupra săgeților prev/next (și a foii de jos pe mobil)
    const freeTop = 48 + 40
    const freeBottom = wide ? H - 76 : H - sheetH - 64
    const freeW = wide ? W - panelW - pad : W
    const freeH = freeBottom - freeTop
    const tanV = Math.tan((FOV * Math.PI) / 360)
    // distanța la care un obiect de mărimea (w, h) umple zona liberă
    const fitFree = (w, h, fill = 0.8) => {
      const dH = h / fill / 2 / (tanV * (freeH / H))
      const dW = w / fill / 2 / (tanV * (freeW / H))
      return Math.max(dH, dW)
    }
    let ox = 0
    let oy = 0
    const detail = (route.mode === 'product' && route.index >= 0) || (route.mode === 'build' && route.index >= 0)
    if (detail) {
      ox = wide ? (panelW + pad) / 2 : 0
      oy = H / 2 - (freeTop + freeBottom) / 2
    }

    const slot = route.mode === 'product' ? layout.slots.get(route.id) : null
    if (slot) {
      // camera intră în nișă: deschiderea umple zona liberă, vecinii se văd pe margini
      const s = slot
      const d = fitFree(NICHE_W, NICHE_H, wide ? 0.86 : 0.94)
      tgt.set(s.x, s.y, 0)
      pos.set(s.x, s.y, d)
    } else if (route.mode === 'build' && route.index >= 0) {
      const [x, y] = bundlePos(route.index)
      const d = fitFree(BUNDLE_W, BUNDLE_H, wide ? 0.9 : 0.96)
      tgt.set(x, y, 0)
      pos.set(x, y, d)
    } else {
      // vederea de ansamblu: nișele încap între titlu și bara de filtre
      const rooms = route.mode === 'builds' || route.mode === 'build'
      const area = rooms ? bundleArea() : null
      const w = rooms ? area.w : layout.width
      const h = rooms ? area.h : layout.height
      const bundleCenterX = BUILD_ROOM_X
      const b = readBand(H, state.clock.elapsedTime)
      const fh = Math.max(120, H - b.top - b.bottom)
      const fw = W - pad * 2 - (rooms ? 0 : b.left)
      const dH = h / 2 / (tanV * (fh / H))
      const dW = w / 2 / (tanV * aspect * (fw / W))
      let y = 0
      let d = Math.max(dH, dW)
      if (rooms) {
        tgt.set(bundleCenterX, 0, 0)
        pos.set(bundleCenterX, 0, d)
        view.max = 0
      } else {
        // peretele e mai înalt decât banda: camera se apropie cât cere lățimea și derulează
        d = Math.max(dW, (ROW_H * 1.05) / 2 / (tanV * (fh / H)))
        const vh = 2 * d * tanV * (fh / H)
        view.max = Math.max(0, h - vh + 0.3)
        view.pxToWorld = vh / fh
        // la întoarcerea din produs sau când tastatura mută focusul: rândul lui intră în cadru
        const focusId = useShop.getState().focusId
        const want = (id) => {
          const sl = layout.slots.get(id)
          if (sl) view.target = Math.min(view.max, Math.max(0, h / 2 - sl.y - vh / 2))
        }
        if (prev.current.mode === 'product' && prev.current.id) want(prev.current.id)
        if (focusId && focusId !== prev.current.focus) want(focusId)
        prev.current.focus = focusId
        view.target = Math.min(view.max, Math.max(0, view.target))
        easing.damp(view, 'scroll', view.target, reducedMotion ? 0.001 : 0.18, dt)
        y = view.max > 0 ? h / 2 - vh / 2 - view.scroll + 0.15 : 0
        tgt.set(0, y, 0)
        pos.set(0, y, d)
      }
      // centrul benzii libere, nu al ecranului
      oy = -(b.top - b.bottom) / 2
      // peretele se mută la dreapta barei cu mărci
      if (!rooms) ox = -b.left / 2
    }
    prev.current.mode = route.mode
    prev.current.id = route.id
    // bara de derulare din interfață citește aceste variabile
    const root = document.documentElement.style
    root.setProperty('--wall-scroll', view.max > 0 ? (view.scroll / view.max).toFixed(4) : '0')
    root.setProperty('--wall-scrollable', view.max > 0 && route.mode === 'wall' ? '1' : '0')

    if (first.current) {
      // prima poziție e cea finală; intrarea e aprinderea rafturilor, nu camera
      camera.position.copy(pos)
      look.current.copy(tgt)
      first.current = false
    }
    const k = reducedMotion ? 0.001 : 0.5
    easing.damp3(camera.position, pos, k, dt)
    easing.damp3(look.current, tgt, k * 0.9, dt)
    camera.lookAt(look.current)

    const o = off.current
    easing.damp(o, 'x', ox, k, dt)
    easing.damp(o, 'y', oy, k, dt)
    if (Math.abs(o.x) > 0.5 || Math.abs(o.y) > 0.5) camera.setViewOffset(W, H, o.x, o.y, W, H)
    else if (camera.view) camera.clearViewOffset()
  })
  return null
}

// rotirea produsului deschis prin tragere (mouse sau deget), cu inerție la eliberare
function DragControls({ active, id }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    drag.x = 0
    drag.v = 0
    drag.down = false
    if (!active) return
    const el = gl.domElement
    let last = 0
    let lastT = 0
    const down = (e) => {
      if (e.button !== undefined && e.button !== 0) return
      drag.down = true
      drag.v = 0
      last = e.clientX
      lastT = performance.now()
      document.body.style.cursor = 'grabbing'
    }
    const move = (e) => {
      if (!drag.down) return
      const now = performance.now()
      const dx = (e.clientX - last) * 0.009
      drag.x += dx
      drag.v = dx / Math.max(0.008, (now - lastT) / 1000)
      last = e.clientX
      lastT = now
    }
    const up = () => {
      if (!drag.down) return
      drag.down = false
      if (performance.now() - lastT > 80) drag.v = 0
      document.body.style.cursor = ''
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      drag.down = false
    }
  }, [active, id, gl])
  useFrame((_, dt) => {
    if (drag.down || Math.abs(drag.v) < 0.01) return
    drag.x += drag.v * dt
    drag.v *= Math.exp(-dt * 2.6)
  })
  return null
}

// derularea peretelui: rotița, tragerea cu degetul și tastele de pagină
function WallScroll({ active }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    if (!active) return
    const skip = (e) => e.target.closest?.('.search-pop, .drawer, .pd-panel, .brand-rail, select')
    const onWheel = (e) => {
      if (skip(e)) return
      const px = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY
      view.target = Math.min(view.max, Math.max(0, view.target + px * view.pxToWorld))
    }
    let lastY = null
    const down = (e) => {
      if (e.pointerType === 'touch') lastY = e.clientY
    }
    const move = (e) => {
      if (lastY === null) return
      view.target = Math.min(view.max, Math.max(0, view.target + (lastY - e.clientY) * view.pxToWorld))
      lastY = e.clientY
    }
    const up = () => (lastY = null)
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return
      const page = 2 * ROW_H
      if (e.key === 'PageDown') view.target = Math.min(view.max, view.target + page)
      else if (e.key === 'PageUp') view.target = Math.max(0, view.target - page)
      else if (e.key === 'Home') view.target = 0
      else if (e.key === 'End') view.target = view.max
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    gl.domElement.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      gl.domElement.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', onKey)
    }
  }, [active, gl])
  return null
}

function Scene({ ao = true }) {
  const { pathname } = useLocation()
  const route = useMemo(() => parseRoute(pathname), [pathname])
  const size = useThree((s) => s.size)
  const aspect = size.width / size.height
  // coloanele după forma benzii libere dintre titlu și filtre, nu a ecranului întreg
  const railW = size.width > 1000 ? 240 : 0
  const freeAspect = (size.width - railW) / Math.max(200, size.height - 330)
  const visible = useVisible()
  // produsul deschis rămâne pe perete chiar dacă filtrele nu-l mai includ
  const list = useMemo(() => {
    const p = route.mode === 'product' ? bySlug(route.id) : null
    return p && !visible.includes(p) ? [...visible, p] : visible
  }, [visible, route.mode, route.id])
  const layout = useMemo(() => wallLayout(freeAspect, list), [freeAspect, list])
  const fonts = useFontsReady()
  // camera de pachete se montează doar când mergi acolo: pe perete randăm doar cele 8 nișe
  const rooms = route.mode === 'builds' || route.mode === 'build'
  // după primele cadre cu rafturi, ecranul de pornire se retrage
  useEffect(() => {
    if (!fonts) return
    const t = setTimeout(() => document.documentElement.classList.add('is-ready'), 700)
    return () => clearTimeout(t)
  }, [fonts])

  return (
    <>
      <color attach="background" args={['#000000']} />
      <Studio />
      <ambientLight intensity={0.08} />
      {/* spotul cald de sus și o lumină rece de contur, ca într-o vitrină */}
      <directionalLight position={[3, 7, 5]} intensity={2.6} color="#fff8ef" />
      <directionalLight position={[-5, 3, -3]} intensity={1.8} color="#cfe0ff" />
      <directionalLight position={[-3, -1, 6]} intensity={0.35} color="#ffe2c4" />

      {fonts && (
        <>
          <Wall layout={layout} selectedId={route.mode === 'product' ? route.id : null} interactive={route.mode === 'wall' || route.mode === 'product'} />
          {rooms && <Bundles mode={route.mode} selectedId={route.mode === 'build' ? route.id : null} />}
        </>
      )}
      <DragControls active={route.mode === 'product' && route.index >= 0} id={route.id} />
      <WallScroll active={route.mode === 'wall'} />

      <CameraRig route={route} layout={layout} aspect={aspect} />

      {/* netezirea marginilor (MSAA) se face aici: fără ea, contururile ies în trepte */}
      <EffectComposer multisampling={8} disableNormalPass>
        {/* umbrele de contact din adâncituri (ambient occlusion): rupturile, canelurile și obiectivele se citesc ca adâncime */}
        {ao && <N8AO halfRes quality="performance" aoRadius={0.12} distanceFalloff={0.5} intensity={2.6} color="#000000" />}
        <Bloom mipmapBlur intensity={0.55} luminanceThreshold={0.98} luminanceSmoothing={0.1} radius={0.6} />
        <Vignette offset={0.3} darkness={0.6} />
      </EffectComposer>
    </>
  )
}

export function Experience() {
  // rezoluția scade singură pe plăcile video slabe și urcă la loc când e loc
  const maxDpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))
  const [dpr, setDpr] = useState(maxDpr)
  // pe plăcile slabe renunțăm întâi la umbrele de contact (AO), apoi la rezoluție
  const [ao, setAo] = useState(true)
  return (
    <Canvas
      className="stage"
      dpr={dpr}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      style={{ touchAction: 'pan-y' }}
      camera={{ fov: FOV, near: 0.1, far: 120, position: [0, 0, 20] }}
      onPointerMissed={() => useShop.getState().setHovered(null)}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => (ao ? setAo(false) : setDpr(1.25))} onIncline={() => setDpr(maxDpr)} flipflops={3} onFallback={() => { setAo(false); setDpr(1.25) }} />
      <Scene ao={ao} />
    </Canvas>
  )
}

