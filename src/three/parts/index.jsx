// Legătura dintre catalog și modele: fiecare produs își are modelul și varianta (culorile,
// inscripțiile și forma mărcii). Mărimea se măsoară din model, o singură dată per produs.
import { useEffect, useState } from 'react'
import * as THREE from 'three'
import GPU from './GPU'
import CPU from './CPU'
import RAM from './RAM'
import SSD from './SSD'
import Board from './Board'
import Cooler from './Cooler'
import AIO from './AIO'
import PSU from './PSU'
import Case from './Case'
import Phone, { IPhonePro } from './Phone'
import Laptop from './Laptop'
import Watch from './Watch'
import { Earbuds, Headphones } from './Audio'
import { Keyboard, Monitor, Mouse } from './Peripherals'
import { Charger, PowerBank } from './Power'
import { bySlug } from '../../data/products'

const MODELS = {
  'rtx-5090-gamerock': [GPU, { variant: 'gamerock' }],
  'rtx-4080s-strix': [GPU, { variant: 'strix' }],
  'rtx-4070tis-gamingx': [GPU, { variant: 'gamingx' }],
  'rx-7900xtx-nitro': [GPU, { variant: 'nitro' }],
  'rtx-4070-aero': [GPU, { variant: 'aero' }],
  'ryzen-9-9950x': [CPU, { variant: 'am5' }],
  'ryzen-7-7800x3d': [CPU, { variant: 'am5', tag: '7800x3d', lines: ['AMD', 'RYZEN 7', '7800X3D'], small: ['100-000000910', 'Diffused in Taiwan', 'Made in China', '9HB1734S30126'] }],
  'core-i9-14900kf': [CPU, { variant: 'lga1700' }],
  'core-i5-14600k': [CPU, { variant: 'lga1700', tag: '14600k', lines: ['intel', 'CORE i5', '14600K'], small: ['SRN43 3.50GHZ', 'X339K204', 'Malaysia', '© 22'] }],
  'threadripper-7970x': [CPU, { variant: 'tr5' }],
  'rog-strix-z690-a': [Board, { theme: 'strix' }],
  'mag-b650-tomahawk': [Board, { theme: 'tomahawk' }],
  'x670e-aorus-master': [Board, { theme: 'aorus' }],
  'vengeance-rgb': [RAM, { kit: 'vengeance' }],
  'trident-z5-rgb': [RAM, { kit: 'trident' }],
  'fury-beast-ddr5': [RAM, { kit: 'fury' }],
  'samsung-980-pro': [SSD, { label: '980pro' }],
  'wd-black-sn850x': [SSD, { label: 'sn850x' }],
  'crucial-t700': [SSD, { label: 't700' }],
  'noctua-nh-u14s': [Cooler, { variant: 'u14s' }],
  'arctic-lf3-360': [AIO, {}],
  'deepcool-ak620': [Cooler, { variant: 'ak620' }],
  'straight-power-12': [PSU, { theme: 'sp12' }],
  'corsair-rm1000x': [PSU, { theme: 'rm1000x' }],
  'seasonic-focus-gx850': [PSU, { theme: 'focus' }],
  'lian-li-o11': [Case, { theme: 'o11' }],
  'fractal-north': [Case, { theme: 'north' }],
  'nzxt-h9-flow': [Case, { theme: 'h9' }],
}

// piesele din stocul extins își spun seria în catalog (look = [tip, parametri])
const KINDS = {
  gpu: GPU, cpu: CPU, ram: RAM, ssd: SSD, board: Board, cooler: Cooler, aio: AIO, psu: PSU, case: Case,
  phone: Phone, iphonepro: IPhonePro, laptop: Laptop, watch: Watch, headphones: Headphones, earbuds: Earbuds,
  mouse: Mouse, keyboard: Keyboard, monitor: Monitor, charger: Charger, powerbank: PowerBank,
}
const modelOf = (id) => {
  if (MODELS[id]) return MODELS[id]
  const look = bySlug(id)?.look
  return look && KINDS[look[0]] ? [KINDS[look[0]], look[1]] : null
}

export function PartModel({ id }) {
  const m = modelOf(id)
  if (!m) return null
  const [C, props] = m
  return <C {...props} />
}

// cutia modelului în coordonatele lui (mm), măsurată din geometrii; aceeași pentru
// toate instanțele unui produs, deci o ținem minte
const bounds = new Map()
const _m = new THREE.Matrix4()
const _b = new THREE.Box3()
export function measure(id, root) {
  if (bounds.has(id)) return bounds.get(id)
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  const box = new THREE.Box3()
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return
    if (o.isInstancedMesh) o.computeBoundingBox()
    else if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    _b.copy(o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox)
    _m.multiplyMatrices(inv, o.matrixWorld)
    box.union(_b.applyMatrix4(_m))
  })
  const b = { center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) }
  bounds.set(id, b)
  return b
}
export const knownBounds = (id) => bounds.get(id)

// scara care face modelul să încapă într-o cutie w × h și, rotit în jurul lui Y,
// să nu iasă dintr-un cerc de rază r
export function fitScale(size, w, h, r) {
  return Math.min(w / size.x, h / size.y, (r * 2) / Math.hypot(size.x, size.z))
}

// texturile cu text se desenează o singură dată: așteptăm fonturile înainte de primul model
export function useFontsReady() {
  const [ready, setReady] = useState(() => typeof document === 'undefined' || !document.fonts)
  useEffect(() => {
    if (ready) return
    let done = false
    const finish = () => {
      if (!done) {
        done = true
        setReady(true)
      }
    }
    Promise.all([document.fonts.load('700 40px "Geist"'), document.fonts.load('500 20px "Geist Mono"')]).then(finish, finish)
    const t = setTimeout(finish, 2500)
    return () => clearTimeout(t)
  }, [ready])
  return ready
}
