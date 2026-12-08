// Piesele vitrinei: peretele cu goluri, nișa întunecată cu lumină caldă de sus,
// platanul pe care stă produsul și rotirea lui (singură pe raft, cu mouse-ul în detaliu).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { easing } from 'maath'
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { PartModel, fitScale, knownBounds, measure } from './parts'
import { drag, reducedMotion } from './layout'

const FRONT = new THREE.Color('#000000') // muchia dinspre cameră a pereților interiori
const ORANGE = new THREE.Color('#ff8a3d') // singurul accent cald din scenă
const BACK = new THREE.Color('#3a3a3c') // spre fundul luminat

// perete plan cu câte un gol dreptunghiular pentru fiecare nișă
export function holeWallGeometry(rects, pad = 40) {
  const s = new THREE.Shape()
  s.moveTo(-pad, -pad)
  s.lineTo(pad, -pad)
  s.lineTo(pad, pad)
  s.lineTo(-pad, pad)
  s.lineTo(-pad, -pad)
  for (const { x, y, w, h } of rects) {
    const p = new THREE.Path()
    p.moveTo(x - w / 2, y - h / 2)
    p.lineTo(x - w / 2, y + h / 2)
    p.lineTo(x + w / 2, y + h / 2)
    p.lineTo(x + w / 2, y - h / 2)
    p.lineTo(x - w / 2, y - h / 2)
    s.holes.push(p)
  }
  return new THREE.ShapeGeometry(s)
}

// cei patru pereți interiori ai nișei; podeaua primește mai multă lumină decât tavanul
function tunnelGeometry(w, h, d) {
  const x = w / 2
  const y = h / 2
  const faces = [
    [[-x, y], [x, y], 0.45], // sus
    [[x, -y], [-x, -y], 1.15], // jos
    [[-x, -y], [-x, y], 0.8], // stânga
    [[x, y], [x, -y], 0.8], // dreapta
  ]
  const pos = []
  const col = []
  const c = new THREE.Color()
  for (const [[ax, ay], [bx, by], k] of faces) {
    const quad = [[ax, ay, 0], [bx, by, 0], [bx, by, -d], [ax, ay, -d]]
    for (const i of [0, 1, 2, 0, 2, 3]) {
      pos.push(...quad[i])
      c.copy(quad[i][2] === 0 ? FRONT : BACK).multiplyScalar(k)
      col.push(c.r, c.g, c.b)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return g
}

// fundul nișei: grafit cald, cu conul de lumină al spotului;
// cu label, aceeași funcție desenează buza din față a raftului, cu numele și prețul
const shared = new Map()
function useBackTexture(w, h, label, hi = false) {
  const tex = useMemo(() => {
    // fundul e la fel în toate nișele: o singură textură
    if (!label && shared.has(`${w}x${h}`)) return shared.get(`${w}x${h}`)
    // eticheta e mică pe perete, dar umple ecranul în detaliu: atunci o desenăm la rezoluție mare
    const ppu = label ? (hi ? 1100 : 480) : 200
    const c = document.createElement('canvas')
    c.width = Math.round(w * ppu)
    c.height = Math.round(h * ppu)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    t.userData = { c, ppu }
    if (!label) shared.set(`${w}x${h}`, t)
    return t
  }, [w, h, hi]) // eslint-disable-line react-hooks/exhaustive-deps
  // etichetele nu sunt comune: textura veche se eliberează din memoria plăcii video
  useEffect(() => () => label && tex.dispose(), [tex]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const { c, ppu } = tex.userData
    const g = c.getContext('2d')
    const draw = () => {
      if (label) {
        // buza: neagră mată, cu un fir alb sus; textul aliniat la stânga, ca o etichetă de galerie
        g.fillStyle = '#050505'
        g.fillRect(0, 0, c.width, c.height)
        g.fillStyle = 'rgba(255,255,255,0.07)'
        g.fillRect(0, 0, c.width, Math.max(2, Math.round(0.004 * ppu)))
        const SANS = 'Geist, Inter, system-ui, sans-serif'
        const px = (k) => Math.round(k * ppu)
        const left = px(0.14)
        const right = c.width - px(0.14)
        const room = right - left
        g.textBaseline = 'alphabetic'
        // potrivește textul în lățime micșorând fontul, nu strivindu-l
        const fit = (text, weight, size, max) => {
          let s = size
          g.font = `${weight} ${px(s)}px ${SANS}`
          while (g.measureText(text).width > max && s > size * 0.6) {
            s *= 0.94
            g.font = `${weight} ${px(s)}px ${SANS}`
          }
        }
        if (label.brand) {
          // rândul 1: MARCA (alb) și tipul piesei (gri), rândul 2: modelul, rândul 3: preț și stoc
          g.textAlign = 'left'
          g.letterSpacing = "0px"
          g.font = `600 ${px(0.09)}px ${SANS}`
          g.fillStyle = '#a8a8ad'
          g.fillText(label.brand, left, c.height * 0.28)
          const bw = g.measureText(label.brand).width
          g.font = `500 ${px(0.085)}px ${SANS}`
          g.fillStyle = '#5f5f64'
          g.fillText(label.kind, left + bw + px(0.06), c.height * 0.28)
          g.letterSpacing = '0px'
          fit(label.title, 500, 0.15, room)
          g.fillStyle = '#cfcfd3'
          g.fillText(label.title, left, c.height * 0.6)
          g.font = `500 ${px(0.088)}px ${SANS}`
          g.fillStyle = '#9a9a9f'
          g.fillText(label.price, left, c.height * 0.87)
          g.textAlign = 'right'
          // stocul mic e singurul text portocaliu de pe raft
          g.fillStyle = label.low ? '#ff8a3d' : '#66666b'
          g.font = `400 ${px(0.08)}px ${SANS}`
          g.fillText(label.stock, right, c.height * 0.87)
        } else {
          g.textAlign = 'center'
          fit(label.title, 600, 0.16, room)
          g.fillStyle = '#cfcfd3'
          g.fillText(label.title, c.width / 2, c.height * 0.5)
          g.fillStyle = '#8e8e93'
          g.font = `500 ${px(0.095)}px ${SANS}`
          g.fillText(label.sub, c.width / 2, c.height * 0.82)
        }
      } else {
        g.fillStyle = '#0e0e0f'
        g.fillRect(0, 0, c.width, c.height)
        const grd = g.createRadialGradient(c.width / 2, c.height * 0.05, 10, c.width / 2, c.height * 0.3, c.width * 0.62)
        grd.addColorStop(0, '#4e4e52')
        grd.addColorStop(0.45, '#232325')
        grd.addColorStop(1, 'rgba(14,14,15,0)')
        g.fillStyle = grd
        g.fillRect(0, 0, c.width, c.height)
      }
      tex.needsUpdate = true
    }
    draw()
    document.fonts?.ready.then(draw)
  }, [tex, label?.title, label?.sub, label?.price, label?.stock, label?.low]) // eslint-disable-line react-hooks/exhaustive-deps

  return tex
}

// materialele nișei; luminozitatea (0–1) se setează din useFrame-ul părintelui
export function useNicheMaterials(w, h, label, labelH = 0.44, hi = false) {
  const map = useBackTexture(w, h)
  const lipMap = useBackTexture(w, labelH, label, hi)
  return useMemo(
    () => ({
      back: new THREE.MeshBasicMaterial({ map, toneMapped: false }),
      lip: new THREE.MeshBasicMaterial({ map: lipMap, toneMapped: false }),
      labelH,
      tunnel: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
      led: new THREE.MeshBasicMaterial({ color: '#f4f6fa', toneMapped: false }),
      rim: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
      setLevel(k, glow = 1) {
        this.back.color.setScalar(k)
        this.lip.color.setScalar(0.35 + k * 0.6)
        this.tunnel.color.setScalar(k)
        this.led.color.set('#f4f6fa').multiplyScalar(k * glow * 1.15)
        // inelul platanului: alb în repaus, portocaliu când piesa e sub mouse sau aleasă
        const hot = Math.min(1, Math.max(0, (glow - 0.7) / 0.7))
        this.rim.color.set('#ffffff').lerp(ORANGE, hot).multiplyScalar(k * (0.1 + hot * 0.85))
      },
    }),
    [map, lipMap, labelH],
  )
}

export function NicheBox({ w, h, d, mats }) {
  const tunnel = useMemo(() => tunnelGeometry(w, h, d), [w, h, d])
  return (
    <group>
      <mesh geometry={tunnel} material={mats.tunnel} />
      <mesh material={mats.back} position-z={-d}>
        <planeGeometry args={[w, h]} />
      </mesh>
      {/* buza raftului, în fața platanului, cu numele și prețul */}
      <mesh material={mats.lip} position={[0, -h / 2 + mats.labelH / 2, 0.004]}>
        <planeGeometry args={[w, mats.labelH]} />
      </mesh>
      {/* bara LED din tavanul nișei, aproape de deschidere */}
      <mesh material={mats.led} position={[0, h / 2 - 0.012, -0.1]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[w - 0.08, 0.03]} />
      </mesh>
    </group>
  )
}

// umbra moale de sub produs, pe fața platanului
const shadowTex = (() => {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64)
  grd.addColorStop(0, 'rgba(0,0,0,0.75)')
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
})()
// platanul, ca un suport de expoziție strunjit: talpă retrasă, flanc ușor înclinat, muchie
// de sus rotunjită care prinde lumina, un canal fin la 90% din rază și fața de sus din
// cauciuc mat. Profilul e unul singur, rotit (LatheGeometry), deci muchiile sunt curate.
const plinthMat = new THREE.MeshPhysicalMaterial({ color: '#2a2a2e', metalness: 1, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.25 })
const topMat = new THREE.MeshStandardMaterial({ color: '#0f0f11', metalness: 0, roughness: 0.92 })
const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })
const plinthGeos = new Map()
function plinthGeo(r) {
  const key = r.toFixed(3)
  if (plinthGeos.has(key)) return plinthGeos.get(key)
  const H = 0.075
  const P = []
  // talpa retrasă (umbră sub suport), flancul care se lărgește spre sus
  P.push([r * 0.9, -H], [r * 0.93, -H + 0.004], [r * 0.985, -H * 0.45])
  // muchia rotunjită de sus: un sfert de cerc de rază mică
  const e = 0.014
  for (let i = 0; i <= 6; i++) {
    const t = (i / 6) * (Math.PI / 2)
    P.push([r - e + Math.cos(t) * e, -e + Math.sin(t) * e])
  }
  // fața de sus până la canal, canalul (0,6 mm la scară) și buza interioară
  P.push([r * 0.915, 0], [r * 0.91, -0.006], [r * 0.895, -0.006], [r * 0.89, -0.001], [r * 0.885, -0.001])
  const body = new THREE.LatheGeometry(
    P.map(([x, y]) => new THREE.Vector2(x, y)),
    96,
  )
  const out = {
    body: toCreasedNormals(body, 0.5),
    top: new THREE.CircleGeometry(r * 0.886, 72).rotateX(-Math.PI / 2).translate(0, -0.001, 0),
    groove: new THREE.RingGeometry(r * 0.896, r * 0.909, 96).rotateX(-Math.PI / 2).translate(0, -0.0055, 0),
  }
  plinthGeos.set(key, out)
  return out
}

export function Plinth({ r, rim, ...props }) {
  const g = plinthGeo(r)
  return (
    <group {...props}>
      <mesh geometry={g.body} material={plinthMat} />
      <mesh geometry={g.top} material={topMat} />
      {/* lumina din canal: abia vizibilă în repaus, caldă când piesa e sub mouse sau aleasă */}
      <mesh geometry={g.groove} material={rim} />
      <mesh material={shadowMat} position-y={0.002} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[r * 0.7, 48]} />
      </mesh>
    </group>
  )
}

// produsul pe platan: se rotește încet pe raft, mai repede la hover; selectat, vine în față,
// crește și ascultă de tragerea cu mouse-ul (drag), cu inerție
const TAU = Math.PI * 2

// coada de montare: cel mult un model nou pe cadru, ca un filtru sau o sortare nouă
// să nu înghețe pagina construind zece modele deodată
const mountQueue = []
let pumping = false
function enqueueMount(job) {
  mountQueue.push(job)
  if (pumping) return
  pumping = true
  const step = () => {
    let job = mountQueue.shift()
    while (job && job.dead) job = mountQueue.shift()
    job?.run()
    if (mountQueue.length) requestAnimationFrame(step)
    else pumping = false
  }
  requestAnimationFrame(step)
}
const FRONT_ANGLE = -0.4

export function Spinner({ id, w, h, r, active, selected, phase = 0, room }) {
  const ref = useRef()
  const inner = useRef()
  const st = useRef({ spin: phase, act: 0, sel: 0 })
  const gl = useThree((x) => x.gl)
  const camera = useThree((x) => x.camera)
  const scene = useThree((x) => x.scene)
  // modelul se construiește la rândul lui în coadă, apoi shaderele se compilează în fundal
  // și abia după aceea apare: fără blocaje la filtrare, sortare sau „mai multe”
  const [go, setGo] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const job = { dead: false, run: () => setGo(true) }
    enqueueMount(job)
    return () => {
      job.dead = true
    }
  }, [])
  // mărimea reală se măsoară după primul render al modelului
  const [b, setB] = useState(() => knownBounds(id))
  useLayoutEffect(() => {
    if (go && !b && inner.current) setB(measure(id, inner.current))
  }, [go, b, id])
  useEffect(() => {
    if (!go || ready || !inner.current) return
    let alive = true
    const done = () => alive && setReady(true)
    const p = gl.compileAsync ? gl.compileAsync(inner.current, camera, scene) : null
    if (p) p.then(done, done)
    else done()
    return () => {
      alive = false
    }
  }, [go, ready, gl, camera, scene])
  const s = useMemo(() => (b ? fitScale(b.size, w, h, r) : 0), [b, w, h, r])
  // cât poate crește în detaliu fără să iasă din nișă (room = [lățime, înălțime] libere)
  const grow = useMemo(() => {
    if (!b || !room) return 0.32
    return Math.max(0, Math.min(0.32, room[0] / (s * b.size.x) - 1, room[1] / (s * b.size.y) - 1))
  }, [b, s, room])
  useFrame((state, dt) => {
    const k = st.current
    const g = ref.current
    if (!g || !b) return
    g.visible = ready
    const grab = selected && drag.down
    // la deschidere produsul se întoarce întâi cu fața, apoi continuă rotirea lentă
    if (selected && !k.was) {
      k.spin = ((k.spin % TAU) + TAU) % TAU
      if (k.spin > Math.PI) k.spin -= TAU
      k.align = true
    }
    k.was = selected
    if (k.align) {
      easing.damp(k, 'spin', FRONT_ANGLE, 0.35, dt)
      if (Math.abs(k.spin - FRONT_ANGLE) < 0.01 || grab) k.align = false
    } else if (!reducedMotion && !grab) k.spin += dt * (selected ? 0.3 : 0.28 + k.act * 0.9)
    easing.damp(k, 'act', active ? 1 : 0, 0.2, dt)
    easing.damp(k, 'sel', selected ? 1 : 0, 0.35, dt)
    g.rotation.y = k.spin + (selected ? drag.x : 0)
    easing.damp(g.rotation, 'x', selected && !reducedMotion ? -state.pointer.y * 0.18 : 0, 0.3, dt)
    const sc = s * (1 + k.act * 0.05 + k.sel * grow)
    g.scale.setScalar(sc)
    const bob = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.9 + phase * 3) * 0.015
    // originea grupului e pe platan: produsul plutește puțin deasupra lui
    const half = (sc * b.size.y) / 2
    g.position.set(0, half + 0.07 + bob + k.sel * 0.05, k.sel * 0.42 + k.act * 0.06)
  })
  return (
    <group ref={ref} scale={0.0001}>
      {/* modelul, mutat cu centrul în origine */}
      <group ref={inner} position={b ? [-b.center.x, -b.center.y, -b.center.z] : [0, 0, 0]}>
        {go && <PartModel id={id} />}
      </group>
    </group>
  )
}
