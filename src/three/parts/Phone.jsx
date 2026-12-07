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
