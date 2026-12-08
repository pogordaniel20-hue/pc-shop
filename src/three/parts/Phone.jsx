// Telefoane și tablete: ramă metalică cu teșire, sticlă neagră pe față și ecranul aprins,
// spate lucios sau mat în culoarea modelului, insula camerelor cu lentile pe trei straturi,
// butoane laterale, port USB-C și grila difuzorului. X = lățime, Y = înălțime, ecranul pe +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, extrude, label, planarUV, roundRect } from './kit'
import { Box, Boxes, Cyls } from './bits'
import { glassBlack, gloss, phoneScreen } from './screens'

// cams: tri = pătrat cu trei lentile, duo = pastilă verticală, col = trei lentile în coloană,
// bar = bandă pe toată lățimea, ring = insulă rotundă, single = o lentilă
const THEMES = {
  iphone: { w: 71.5, h: 149.6, d: 8.25, r: 11, bezel: 1.6, frame: '#a39a8e', back: '#cbbfae', matte: true, cams: 'tri', island: true, mark: '', wall: ['#3b2a20', '#0d0d12', '#d08a52'] },
  iphonemax: { w: 77.6, h: 163, d: 8.25, r: 12, bezel: 1.6, frame: '#3c3b3a', back: '#45443f', matte: true, cams: 'tri', island: true, mark: '', wall: ['#1d2333', '#07080c', '#6c7fae'] },
  iphone16: { w: 71.6, h: 147.6, d: 7.8, r: 11, bezel: 1.9, frame: '#6274d6', back: '#7d8ee8', matte: true, cams: 'duo', island: true, mark: '', wall: ['#24306e', '#0a0c1c', '#6d7df0'] },
  galaxy: { w: 77.6, h: 162.8, d: 8.2, r: 5, bezel: 1.5, frame: '#5b5d63', back: '#3d4047', cams: 'col', mark: 'SAMSUNG', wall: ['#1a2a3a', '#06080b', '#3c8fd0'] },
  galaxys: { w: 70.5, h: 146.9, d: 7.2, r: 9, bezel: 1.6, frame: '#a9c4e0', back: '#bcd3ea', cams: 'col', mark: 'SAMSUNG', wall: ['#2a3e5e', '#0a0f18', '#8ab8ff'] },
  galaxya: { w: 77.5, h: 162.2, d: 7.4, r: 9, bezel: 2.6, frame: '#2a2b30', back: '#3a3b44', cams: 'col', mark: 'SAMSUNG', wall: ['#3a1e4a', '#0b0710', '#b66bff'] },
  pixel: { w: 72, h: 152.8, d: 8.5, r: 10, bezel: 1.8, frame: '#cfcac0', back: '#e9e5dc', matte: true, cams: 'bar', mark: 'G', wall: ['#4a3a20', '#100c06', '#e0b060'] },
  xiaomi: { w: 75.3, h: 161.3, d: 9.5, r: 9, bezel: 1.6, frame: '#1c1c1f', back: '#1a1a1d', matte: true, cams: 'ring', mark: 'XIAOMI', wall: ['#2b1d12', '#080605', '#ff8a3d'] },
  redmi: { w: 74.4, h: 162.4, d: 8.2, r: 8, bezel: 2.2, frame: '#2c3e57', back: '#33506f', cams: 'col', mark: 'REDMI', wall: ['#16334f', '#05090f', '#46a3e8'] },
  oneplus: { w: 76.5, h: 162.9, d: 8.9, r: 9, bezel: 1.6, frame: '#26282c', back: '#1d2a3a', matte: true, cams: 'ring', mark: 'ONEPLUS', wall: ['#3a0f14', '#0b0405', '#e0413a'] },
  ipad: { w: 215.5, h: 281.6, d: 5.1, r: 15, bezel: 9, frame: '#a6aaaf', back: '#b9bdc2', matte: true, cams: 'single', mark: '', wall: ['#2a1d40', '#07060d', '#8b6dff'], tablet: true },
  ipadair: { w: 178.5, h: 247.6, d: 6.1, r: 14, bezel: 9.5, frame: '#b7aed6', back: '#c6bfe0', matte: true, cams: 'single', mark: '', wall: ['#3a2d5a', '#0b0912', '#c7a6ff'], tablet: true },
  tab: { w: 208.6, h: 326.4, d: 5.4, r: 12, bezel: 8, frame: '#4a4c52', back: '#55585f', matte: true, cams: 'duo', mark: 'SAMSUNG', wall: ['#163a3a', '#050c0c', '#3ec7b4'], tablet: true },
  pad: { w: 181.9, h: 268.7, d: 6.2, r: 13, bezel: 8.5, frame: '#5a6a5a', back: '#6c7d6c', matte: true, cams: 'ring', mark: 'XIAOMI', wall: ['#1f3a22', '#060b06', '#7fd07a'], tablet: true },
}

// insula și lentilele, în coordonatele spatelui (x pozitiv = stânga, privit din spate)
function cameraLayout(t) {
  const { w, h } = t
  const L = []
  let island = null
  if (t.cams === 'tri') {
    const s = w * 0.5
    const cx = w / 2 - s / 2 - 3.5
    const cy = h / 2 - s / 2 - 3.5
    island = { size: [s, s], r: s * 0.24, at: [cx, cy] }
    L.push([cx + s * 0.22, cy + s * 0.22, s * 0.19], [cx + s * 0.22, cy - s * 0.22, s * 0.19], [cx - s * 0.22, cy, s * 0.19])
  } else if (t.cams === 'duo') {
    const pw = t.tablet ? 16 : w * 0.24
    const ph = pw * 2
    const cx = w / 2 - pw / 2 - (t.tablet ? 9 : 5)
    const cy = h / 2 - ph / 2 - (t.tablet ? 9 : 5)
    island = { size: [pw, ph], r: pw / 2, at: [cx, cy] }
    L.push([cx, cy + ph * 0.24, pw * 0.36], [cx, cy - ph * 0.24, pw * 0.36])
  } else if (t.cams === 'col') {
    const r = w * 0.075
    for (let i = 0; i < 3; i++) L.push([w / 2 - 13, h / 2 - 14 - i * r * 2.75, r])
  } else if (t.cams === 'bar') {
    island = { size: [w + 1.2, 16], r: 7.5, at: [0, h / 2 - 30], bar: true }
    L.push([w * 0.28, h / 2 - 30, 5.2], [w * 0.1, h / 2 - 30, 5.2], [-w * 0.1, h / 2 - 30, 3.8])
  } else if (t.cams === 'ring') {
    const R = t.tablet ? 22 : w * 0.3
    const cx = t.tablet ? w / 2 - 30 : 0
    const cy = h / 2 - (t.tablet ? 30 : w * 0.38)
    island = { size: [R * 2, R * 2], r: R, at: [cx, cy], round: true }
    const k = R * 0.45
    L.push([cx - k, cy + k, R * 0.3], [cx + k, cy + k, R * 0.3], [cx - k, cy - k, R * 0.3], [cx + k, cy - k, R * 0.24])
  } else {
    L.push([w / 2 - 12, h / 2 - 12, 4.5])
  }
  return { island, lenses: L }
}

export default function Phone({ theme = 'iphone', frame, back, wall }) {
  const t = useMemo(() => {
    const base = THEMES[theme] ?? THEMES.iphone
    return { ...base, frame: frame ?? base.frame, back: back ?? base.back, wall: wall ?? base.wall }
  }, [theme, frame, back, wall])
  const { w, h, d, r, bezel } = t
  const key = `${theme}:${t.back}`

  const geo = useMemo(() => {
    const sw = w - bezel * 2
    const sh = h - bezel * 2
    return {
      body: extrude(roundRect(w, h, r), d, 0.9, 4),
      glass: new THREE.ShapeGeometry(roundRect(w - 0.6, h - 0.6, r - 0.3), 24),
      screen: planarUV(new THREE.ShapeGeometry(roundRect(sw, sh, Math.max(r - bezel, 1.5)), 24), sw, sh),
      back: new THREE.ShapeGeometry(roundRect(w - 1, h - 1, r - 0.5), 24),
    }
  }, [w, h, d, r, bezel])

  const cam = useMemo(() => {
    const { island, lenses } = cameraLayout(t)
    const z0 = -d / 2 - (island ? 1.5 : 0)
    // lentilele se văd din spate: oglindim x
    return {
      island,
      z0,
      disc: island?.round ? [[-island.at[0], island.at[1], -d / 2 - 0.75, island.r, 1.5]] : [],
      rings: lenses.map(([x, y, rr]) => [-x, y, z0 - 0.8, rr + 1.1, 1.6]),
      glass: lenses.map(([x, y, rr]) => [-x, y, z0 - 0.9, rr, 1.8]),
      eye: lenses.map(([x, y, rr]) => [-x, y, z0 - 0.95, rr * 0.42, 1.9]),
      flash: island && !island.bar ? [[-(island.at[0] - island.size[0] * 0.24), island.at[1] + island.size[1] * 0.3, z0 - 0.4, 1.8, 0.8]] : [[-(w / 2 - 24), h / 2 - 12, -d / 2 - 0.3, 1.8, 0.6]],
    }
  }, [t, w, h, d])

  // grila difuzorului și portul, pe muchia de jos
  const grill = useMemo(() => {
    if (t.tablet) return []
    const out = []
    for (let i = 0; i < 6; i++) out.push([-w * 0.28 + i * 2.6, -h / 2 - 0.35, 0, 1.3, 1, 1.3])
    for (let i = 0; i < 6; i++) out.push([w * 0.28 - i * 2.6, -h / 2 - 0.35, 0, 1.3, 1, 1.3])
    return out
  }, [t, w, h])

  const frameMat = t.matte ? M.metal(t.frame, 0.42) : M.metal(t.frame, 0.22)
  const backMat = gloss(t.back, t.matte ? 0.55 : 0.12, 0.05)
  const islandMat = gloss(t.back, t.matte ? 0.18 : 0.4, 0.05)
  const screenMat = phoneScreen(theme + (wall ? wall.join() : ''), t.tablet ? 900 : 540, Math.round((t.tablet ? 900 : 540) * ((h - bezel * 2) / (w - bezel * 2))), t.wall)

  const markMat = t.mark
    ? M.map(
        `phone-mark:${t.mark}:${t.back}`,
        label({
          key: `phone-mark:${t.mark}:${t.back}`,
          w: 512,
          h: 128,
          lines: [{ text: t.mark, x: 0.5, y: 0.52, size: t.mark.length === 1 ? 0.7 : 0.42, weight: t.mark.length === 1 ? 700 : 600, align: 'center', track: t.mark.length === 1 ? 0 : 10, color: lum(t.back) > 0.55 ? 'rgba(0,0,0,0.42)' : 'rgba(255,255,255,0.55)', font: FONT }],
        }),
        { transparent: true, roughness: 0.35 },
      )
    : null

  const side = w / 2 + 0.7
  return (
    <group>
      <mesh geometry={geo.body} material={frameMat} />
      <mesh geometry={geo.glass} material={glassBlack()} position-z={d / 2 + 0.02} />
      <mesh geometry={geo.screen} material={screenMat} position-z={d / 2 + 0.05} />
      {t.island && !t.tablet ? (
        <Box size={[w * 0.26, 7, 0.2]} r={3.4} mat={M.plastic('#000', 0.2)} position={[0, h / 2 - bezel - 6.5, d / 2 + 0.08]} />
      ) : (
        <mesh material={M.plastic('#000', 0.2)} position={[t.tablet ? 0 : 0, h / 2 - bezel - (t.tablet ? -bezel / 2 : 5), d / 2 + 0.08]}>
          <circleGeometry args={[t.tablet ? 1.4 : 1.9, 20]} />
        </mesh>
      )}

      <mesh geometry={geo.back} material={backMat} position-z={-d / 2 - 0.02} rotation-y={Math.PI} />
      {markMat && (
        <mesh material={markMat} position={[0, t.mark.length === 1 ? -h * 0.3 : -h * 0.36, -d / 2 - 0.05]} rotation-y={Math.PI}>
          <planeGeometry args={t.mark.length === 1 ? [10, 2.5 * 4] : [w * 0.42, w * 0.105]} />
        </mesh>
      )}

      {/* insula camerelor */}
      {cam.island && (cam.island.round ? (
        <Cyls mat={islandMat} items={cam.disc} />
      ) : (
        <Box size={[cam.island.size[0], cam.island.size[1], 3]} r={cam.island.r} mat={cam.island.bar ? M.metal(t.frame, 0.3) : islandMat} position={[-cam.island.at[0], cam.island.at[1], -d / 2 - 0.5]} />
      ))}
      <Cyls mat={M.metal(cam.island?.bar ? '#1a1a1c' : t.frame, 0.25)} items={cam.rings} />
      <Cyls mat={M.plastic('#060608', 0.05)} items={cam.glass} />
      <Cyls mat={M.metal('#1c2433', 0.12)} items={cam.eye} />
      <Cyls mat={M.plastic('#f3e6c8', 0.3)} items={cam.flash} />

      {/* butoanele: volum în stânga, pornire în dreapta */}
      <Box size={[1.3, t.tablet ? 22 : 9, d * 0.36]} r={0.5} mat={frameMat} position={[-side, h / 2 - (t.tablet ? 40 : 36), 0]} />
      <Box size={[1.3, t.tablet ? 22 : 9, d * 0.36]} r={0.5} mat={frameMat} position={[-side, h / 2 - (t.tablet ? 66 : 48), 0]} />
      <Box size={[1.3, t.tablet ? 14 : 16, d * 0.36]} r={0.5} mat={frameMat} position={t.tablet ? [w / 2 - 20, h / 2 + 0.7, 0] : [side, h / 2 - 44, 0]} rotation-z={t.tablet ? Math.PI / 2 : 0} />

      <Box size={[t.tablet ? 10 : 8.8, 1.2, 3.2]} r={0.5} mat={M.plastic('#050505', 0.6)} position={[0, -h / 2 - 0.35, 0]} />
      {grill.length > 0 && <Boxes mat={M.plastic('#050505', 0.7)} items={grill} />}
    </group>
  )
}

// luminozitatea aproximativă a unei culori hex, pentru textul de pe spate
function lum(hex) {
  const n = parseInt(hex.slice(1), 16)
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255
}

/* ---------- iPhone 17 Pro / Pro Max: corp unibody din aluminiu, platou de camere pe toată lățimea ---------- */

// culorile reale: corpul anodizat și panoul de sticlă mată de pe spate (puțin mai deschis)
const PRO_COLORS = {
  deepblue: { body: '#2b3550', glass: '#3a4562', logo: '#222b42', ring: '#232c44' },
  orange: { body: '#d0612a', glass: '#dd7a45', logo: '#b9521f', ring: '#b8541f' },
  silver: { body: '#d7d8d6', glass: '#e6e6e3', logo: '#c4c5c2', ring: '#bdbebc' },
}
const PRO_SIZES = {
  max: { w: 78, h: 163.4, d: 8.75, r: 13.5 },
  pro: { w: 71.9, h: 150, d: 8.75, r: 12.5 },
}

// dreptunghi cu raze diferite sus și jos (platoul: sus urmează colțurile corpului)
function plateauShape(w, h, rTop, rBot) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + rBot, y)
  s.lineTo(x + w - rBot, y)
  s.quadraticCurveTo(x + w, y, x + w, y + rBot)
  s.lineTo(x + w, y + h - rTop)
  s.quadraticCurveTo(x + w, y + h, x + w - rTop, y + h)
  s.lineTo(x + rTop, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - rTop)
  s.lineTo(x, y + rBot)
  s.quadraticCurveTo(x, y, x + rBot, y)
  return s
}

// fundalul din poza oficială: panglici negre lucioase cu reflexe albe, portocalii și albastre
function ribbonWallpaper(key, w, h) {
  const tex = label({
    key: `scr:ribbons:${key}`,
    w,
    h,
    draw: (g) => {
      g.fillStyle = '#000'
      g.fillRect(0, 0, w, h)
      const lw = w * 0.085
      const paths = [
        (p) => p.roundRect(w * 0.06, h * 0.035, w * 0.88, h * 0.93, w * 0.16),
        (p) => p.roundRect(w * 0.2, h * 0.09, w * 0.68, h * 0.27, w * 0.1),
        (p) => {
          p.moveTo(w * 0.94, h * 0.41)
          p.lineTo(w * 0.42, h * 0.41)
          p.quadraticCurveTo(w * 0.3, h * 0.41, w * 0.3, h * 0.47)
          p.quadraticCurveTo(w * 0.3, h * 0.53, w * 0.42, h * 0.53)
          p.lineTo(w * 0.72, h * 0.53)
          p.quadraticCurveTo(w * 0.82, h * 0.53, w * 0.82, h * 0.6)
          p.lineTo(w * 0.82, h * 0.66)
        },
        (p) => p.roundRect(w * 0.12, h * 0.7, w * 0.62, h * 0.2, w * 0.1),
      ]
      const tube = (draw) => {
        // tub lucios: contur deschis lat, apoi miez negru, apoi o linie fină de reflex
        for (const [width, color, blur] of [
          [lw, '#7d869a', w * 0.035],
          [lw * 0.8, '#05060a', 0],
          [lw * 0.05, 'rgba(255,255,255,0.5)', w * 0.006],
        ]) {
          g.save()
          g.beginPath()
          draw(g)
          g.lineWidth = width
          g.lineCap = 'round'
          g.lineJoin = 'round'
          g.strokeStyle = color
          g.shadowColor = color
          g.shadowBlur = blur
          g.stroke()
          g.restore()
        }
      }
      paths.forEach(tube)
      // reflexele colorate peste panglici
      g.save()
      g.globalCompositeOperation = 'source-atop'
      const warm = g.createLinearGradient(0, h * 0.52, 0, h * 0.82)
      warm.addColorStop(0, 'rgba(255,138,61,0)')
      warm.addColorStop(0.5, 'rgba(255,120,40,0.6)')
      warm.addColorStop(1, 'rgba(255,138,61,0)')
      g.fillStyle = warm
      g.fillRect(0, 0, w, h)
      const cool = g.createLinearGradient(0, h * 0.02, 0, h * 0.4)
      cool.addColorStop(0, 'rgba(90,120,200,0)')
      cool.addColorStop(0.5, 'rgba(110,140,220,0.45)')
      cool.addColorStop(1, 'rgba(90,120,200,0)')
      g.fillStyle = cool
      g.fillRect(0, 0, w, h)
      g.restore()
    },
  })
  return M.glow(`scr:ribbons:${key}`, { emissiveMap: tex, emissiveIntensity: 0.8 })
}

// sigla de pe panoul de sticlă: un măr desenat din curbe, mai lucios decât sticla mată
function appleLogo(key, color) {
  const tex = label({
    key: `apple-logo:${key}`,
    w: 256,
    h: 300,
    draw: (g, w, h) => {
      g.fillStyle = color
      g.beginPath()
      g.moveTo(w * 0.5, h * 0.33)
      g.bezierCurveTo(w * 0.34, h * 0.24, w * 0.08, h * 0.28, w * 0.08, h * 0.55)
      g.bezierCurveTo(w * 0.08, h * 0.8, w * 0.25, h * 0.98, w * 0.36, h * 0.97)
      g.bezierCurveTo(w * 0.44, h * 0.96, w * 0.46, h * 0.92, w * 0.5, h * 0.92)
      g.bezierCurveTo(w * 0.55, h * 0.92, w * 0.57, h * 0.96, w * 0.65, h * 0.97)
      g.bezierCurveTo(w * 0.76, h * 0.98, w * 0.88, h * 0.82, w * 0.93, h * 0.7)
      g.bezierCurveTo(w * 0.76, h * 0.62, w * 0.74, h * 0.42, w * 0.88, h * 0.34)
      g.bezierCurveTo(w * 0.8, h * 0.25, w * 0.64, h * 0.24, w * 0.5, h * 0.33)
      g.fill()
      g.beginPath()
      g.moveTo(w * 0.5, h * 0.26)
      g.bezierCurveTo(w * 0.49, h * 0.13, w * 0.58, h * 0.04, w * 0.7, h * 0.02)
      g.bezierCurveTo(w * 0.71, h * 0.15, w * 0.62, h * 0.24, w * 0.5, h * 0.26)
      g.fill()
    },
  })
  return M.map(`apple-logo:${key}`, tex, { transparent: true, roughness: 0.12, metalness: 0.3 })
}

export function IPhonePro({ size = 'max', color = 'deepblue' }) {
  const S = PRO_SIZES[size] ?? PRO_SIZES.max
  const C = PRO_COLORS[color] ?? PRO_COLORS.deepblue
  const { w, h, d, r } = S
  const k = w / 78 // camerele și panoul se scalează cu lățimea
  const bezel = 1.45
  const plH = 47 * k // înălțimea platoului
  const plT = 1.7 // cât iese platoul din spate

  const geo = useMemo(() => {
    const sw = w - bezel * 2
    const sh = h - bezel * 2
    const pw = w - 8.4
    const ph = h - plH - 9
    return {
      body: extrude(roundRect(w, h, r), d, 1.6, 6),
      glass: new THREE.ShapeGeometry(roundRect(w - 0.8, h - 0.8, r - 0.4), 32),
      screen: planarUV(new THREE.ShapeGeometry(roundRect(sw, sh, r - bezel), 32), sw, sh),
      plateau: extrude(plateauShape(w - 0.6, plH, r - 0.3, 4.5), plT, 0.8, 5),
      panel: new THREE.ShapeGeometry(roundRect(pw, ph, 8), 24),
      ph,
      sw,
      sh,
    }
  }, [w, h, d, r, plH])

  // poziții măsurate pe poza oficială (mm de la colțul din stânga-sus, privit din spate)
  const lenses = useMemo(() => {
    const at = (x, y) => [w / 2 - x * k, h / 2 - y * k]
    return [at(16.4, 14.7), at(16.4, 36), at(36, 25.4)]
  }, [w, h, k])
  const back = -d / 2 - plT // fața platoului
  const housings = useMemo(() => lenses.map(([x, y]) => [x, y, back - 1.2, 8.4 * k, 2.4]), [lenses, back, k])
  const blackRing = useMemo(() => lenses.map(([x, y]) => [x, y, back - 1.3, 7 * k, 2.6]), [lenses, back, k])
  const lensGlass = useMemo(() => lenses.map(([x, y]) => [x, y, back - 1.35, 4.6 * k, 2.7]), [lenses, back, k])
  const lensEye = useMemo(() => lenses.map(([x, y]) => [x, y, back - 1.4, 2.2 * k, 2.8]), [lenses, back, k])
  const flash = useMemo(() => [[w / 2 - 64.5 * k, h / 2 - 14 * k, back - 0.2, 3.6 * k, 0.6]], [w, h, k, back])
  const lidar = useMemo(() => [[w / 2 - 64 * k, h / 2 - 36 * k, back - 0.2, 3.3 * k, 0.6]], [w, h, k, back])
  const mic = useMemo(() => [[w / 2 - 63 * k, h / 2 - 25.5 * k, back - 0.1, 0.55, 0.4]], [w, h, k, back])
  const grill = useMemo(() => {
    const out = []
    for (let i = 0; i < 7; i++) out.push([-w * 0.3 + i * 2.4, -h / 2 - 0.7, 0, 1.2, 1, 1.2], [w * 0.3 - i * 2.4, -h / 2 - 0.7, 0, 1.2, 1, 1.2])
    return out
  }, [w, h])

  const bodyMat = M.metal(C.body, 0.38)
  const plateauMat = M.metal(C.body, 0.32)
  const panelMat = gloss(C.glass, 0.62, 0.15)
  const screenMat = ribbonWallpaper(size, 700, Math.round((700 * geo.sh) / geo.sw))
  const logoMat = appleLogo(color, C.logo)
  const side = w / 2 + 1.4
  return (
    <group>
      <mesh geometry={geo.body} material={bodyMat} />
      {/* fața: sticlă neagră, ecranul cu panglici, Dynamic Island */}
      <mesh geometry={geo.glass} material={glassBlack()} position-z={d / 2 + 0.02} />
      <mesh geometry={geo.screen} material={screenMat} position-z={d / 2 + 0.05} />
      <Box size={[20 * k, 6.2 * k, 0.2]} r={3 * k} mat={M.plastic('#000', 0.15)} position={[0, h / 2 - bezel - 6.2 * k, d / 2 + 0.09]} />

      {/* spatele: platoul camerelor pe toată lățimea și panoul de sticlă mată cu sigla */}
      <mesh geometry={geo.plateau} material={plateauMat} position={[0, h / 2 - plH / 2 - 0.3, -d / 2 - plT / 2 + 0.2]} />
      <mesh geometry={geo.panel} material={panelMat} position={[0, -h / 2 + 4.5 + geo.ph / 2, -d / 2 - 0.03]} rotation-y={Math.PI} />
      <mesh material={logoMat} position={[0, -h / 2 + 4.5 + geo.ph * 0.52, -d / 2 - 0.06]} rotation-y={Math.PI}>
        <planeGeometry args={[17 * k, 20 * k]} />
      </mesh>

      {/* camerele: inel gros din aluminiu, inel negru, sticla lentilei și pupila albăstruie */}
      <Cyls mat={M.metal(C.ring, 0.26)} items={housings} />
      <Cyls mat={M.plastic('#07080b', 0.1)} items={blackRing} />
      <Cyls mat={gloss('#0b0f1a', 0.05, 0.4)} items={lensGlass} />
      <Cyls mat={M.metal('#2a3a66', 0.08)} items={lensEye} />
      <Cyls mat={M.plastic('#f2ead8', 0.25)} items={flash} />
      <Cyls mat={M.plastic('#0a0a0c', 0.2)} items={lidar} />
      <Cyls mat={M.plastic('#050505', 0.6)} items={mic} />

      {/* butoanele: Action și volum în stânga, pornire și Camera Control (safir) în dreapta */}
      <Box size={[1.4, 7, d * 0.38]} r={0.6} mat={bodyMat} position={[-side, h / 2 - 28 * k, 0]} />
      <Box size={[1.4, 10, d * 0.38]} r={0.6} mat={bodyMat} position={[-side, h / 2 - 42 * k, 0]} />
      <Box size={[1.4, 10, d * 0.38]} r={0.6} mat={bodyMat} position={[-side, h / 2 - 55 * k, 0]} />
      <Box size={[1.4, 17, d * 0.38]} r={0.6} mat={bodyMat} position={[side, h / 2 - 45 * k, 0]} />
      <Box size={[1.2, 9, d * 0.42]} r={0.6} mat={gloss('#1a1c22', 0.08, 0.3)} position={[side - 0.1, -h * 0.12, 0]} />

      <Box size={[9, 1.4, 3.3]} r={0.6} mat={M.plastic('#050505', 0.6)} position={[0, -h / 2 - 0.55, 0]} />
      <Boxes mat={M.plastic('#050505', 0.7)} items={grill} />
    </group>
  )
}
