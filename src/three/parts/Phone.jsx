// Telefoane și tablete: ramă metalică cu teșire, sticlă neagră pe față și ecranul aprins,
// spate lucios sau mat în culoarea modelului, insula camerelor cu lentile pe trei straturi,
// butoane laterale, port USB-C și grila difuzorului. X = lățime, Y = înălțime, ecranul pe +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, extrude, label, planarUV, roundRect } from './kit'
import { Box, Boxes, Cyls } from './bits'
import { glassBlack, gloss, phoneScreen } from './screens'

// cams: tri = pătrat iPhone, duo = pastilă verticală, ultra = Galaxy Ultra, col / col2 = inele separate,
// visor = vizorul Pixel, leica = disc central Xiaomi, hassel = cerc OnePlus, sq = pătrat închis, single = o lentilă
const THEMES = {
  iphone: { w: 71.5, h: 149.6, d: 8.25, r: 11, bezel: 1.6, frame: '#a39a8e', back: '#cbbfae', matte: true, cams: 'tri', island: true, mark: '', wall: ['#3b2a20', '#0d0d12', '#d08a52'] },
  iphonemax: { w: 77.6, h: 163, d: 8.25, r: 12, bezel: 1.6, frame: '#3c3b3a', back: '#45443f', matte: true, cams: 'tri', island: true, mark: '', wall: ['#1d2333', '#07080c', '#6c7fae'] },
  iphone16: { w: 71.6, h: 147.6, d: 7.8, r: 11, bezel: 1.9, frame: '#6274d6', back: '#7d8ee8', matte: true, cams: 'duo', island: true, mark: '', wall: ['#24306e', '#0a0c1c', '#6d7df0'] },
  galaxy: { w: 77.6, h: 162.8, d: 8.2, r: 5, bezel: 1.5, frame: '#5b5d63', back: '#3d4047', cams: 'ultra', spen: true, mark: 'SAMSUNG', wall: ['#1a2a3a', '#06080b', '#3c8fd0'] },
  galaxys: { w: 70.5, h: 146.9, d: 7.2, r: 9, bezel: 1.6, frame: '#a9c4e0', back: '#bcd3ea', cams: 'col', mark: 'SAMSUNG', wall: ['#2a3e5e', '#0a0f18', '#8ab8ff'] },
  galaxya: { w: 77.5, h: 162.2, d: 7.4, r: 9, bezel: 2.6, frame: '#2a2b30', back: '#3a3b44', cams: 'col', mark: 'SAMSUNG', wall: ['#3a1e4a', '#0b0710', '#b66bff'] },
  pixel: { w: 72, h: 152.8, d: 8.5, r: 10, bezel: 1.8, frame: '#cfcac0', back: '#e9e5dc', matte: true, cams: 'visor', mark: 'G', wall: ['#4a3a20', '#100c06', '#e0b060'] },
  xiaomi: { w: 75.3, h: 161.3, d: 9.5, r: 9, bezel: 1.6, frame: '#1c1c1f', back: '#1a1a1d', matte: true, cams: 'leica', lower: '#c9c7c1', mark: 'XIAOMI', wall: ['#2b1d12', '#080605', '#ff8a3d'] },
  redmi: { w: 74.4, h: 162.4, d: 8.2, r: 8, bezel: 2.2, frame: '#2c3e57', back: '#33506f', cams: 'sq', mark: 'REDMI', wall: ['#16334f', '#05090f', '#46a3e8'] },
  oneplus: { w: 76.5, h: 162.9, d: 8.9, r: 9, bezel: 1.6, frame: '#26282c', back: '#1d2a3a', matte: true, cams: 'hassel', mark: 'ONEPLUS', wall: ['#3a0f14', '#0b0405', '#e0413a'] },
  ipad: { w: 215.5, h: 281.6, d: 5.1, r: 15, bezel: 9, frame: '#a6aaaf', back: '#b9bdc2', matte: true, cams: 'single', mark: '', wall: ['#2a1d40', '#07060d', '#8b6dff'], tablet: true },
  ipadair: { w: 178.5, h: 247.6, d: 6.1, r: 14, bezel: 9.5, frame: '#b7aed6', back: '#c6bfe0', matte: true, cams: 'single', mark: '', wall: ['#3a2d5a', '#0b0912', '#c7a6ff'], tablet: true },
  tab: { w: 208.6, h: 326.4, d: 5.4, r: 12, bezel: 8, frame: '#4a4c52', back: '#55585f', matte: true, cams: 'col2', mark: 'SAMSUNG', wall: ['#163a3a', '#050c0c', '#3ec7b4'], tablet: true },
  pad: { w: 181.9, h: 268.7, d: 6.2, r: 13, bezel: 8.5, frame: '#5a6a5a', back: '#6c7d6c', matte: true, cams: 'sq', mark: 'XIAOMI', wall: ['#1f3a22', '#060b06', '#7fd07a'], tablet: true },
}

// insula și lentilele, în coordonatele lumii (x pozitiv = stânga, privit din spate).
// lentile [x, y, r]; bliț și senzori [x, y, r, peInsulă]
function cameraLayout(t) {
  const { w, h } = t
  const T = t.tablet
  const L = []
  const F = []
  const D = []
  let island = null
  let badge = null
  switch (t.cams) {
    case 'tri': {
      // iPhone: pătrat de sticlă, trei lentile în triunghi, bliț și LiDAR în dreapta
      const s = w * 0.5
      const cx = w / 2 - s / 2 - 3.5
      const cy = h / 2 - s / 2 - 3.5
      island = { kind: 'box', size: [s, s], r: s * 0.26, at: [cx, cy] }
      const k = s * 0.22
      L.push([cx + k, cy + k, s * 0.17], [cx + k, cy - k, s * 0.17], [cx - k, cy, s * 0.17])
      F.push([cx - k, cy + k, 1.9, 1])
      D.push([cx - k, cy - k, 1.6, 1])
      break
    }
    case 'duo': {
      // iPhone 16: pastilă verticală, bliț în afara ei
      const pw = T ? 16 : w * 0.22
      const ph = pw * 2.05
      const cx = w / 2 - pw / 2 - (T ? 9 : 6)
      const cy = h / 2 - ph / 2 - (T ? 9 : 6)
      island = { kind: 'box', size: [pw, ph], r: pw / 2, at: [cx, cy] }
      L.push([cx, cy + ph * 0.25, pw * 0.33], [cx, cy - ph * 0.25, pw * 0.33])
      F.push([cx - pw / 2 - 4.5, cy + ph * 0.25, 1.8, 0])
      D.push([cx - pw / 2 - 4.5, cy - ph * 0.02, 0.7, 0])
      break
    }
    case 'ultra': {
      // Galaxy S25 Ultra: trei inele mari în coloană, periscopul, blițul și laserul alături
      const x1 = w / 2 - 12.5
      const x2 = w / 2 - 26
      for (let i = 0; i < 3; i++) L.push([x1, h / 2 - 13 - i * 13.6, 5.3])
      L.push([x2, h / 2 - 13, 4.2])
      F.push([x2, h / 2 - 24.5, 1.9, 0])
      D.push([x2, h / 2 - 30.5, 1.3, 0])
      break
    }
    case 'col': {
      // Galaxy S / A: trei inele separate, bliț lângă primul
      const r = w * 0.068
      for (let i = 0; i < 3; i++) L.push([w / 2 - 13, h / 2 - 14 - i * r * 2.85, r])
      F.push([w / 2 - 13 - r * 2.5, h / 2 - 14, 1.6, 0])
      break
    }
    case 'col2': {
      // Galaxy Tab: două inele, bliț lateral
      L.push([w / 2 - 12, h / 2 - 12, 4.6], [w / 2 - 12, h / 2 - 26, 4.6])
      F.push([w / 2 - 22, h / 2 - 12, 1.8, 0])
      break
    }
    case 'visor': {
      // Pixel 9: vizorul plutitor, cu pastila neagră a lentilelor în stânga
      const vw = w - 14
      const vh = 19
      const cy = h / 2 - 26
      const iw = vw * 0.56
      const ix = vw / 2 - iw / 2 - 3
      island = { kind: 'visor', size: [vw, vh], r: vh / 2, at: [0, cy], inner: { size: [iw, vh - 6], at: [ix, cy] } }
      L.push([ix + iw * 0.3, cy, 4.4], [ix, cy, 4.4], [ix - iw * 0.3, cy, 3.3])
      F.push([ix - iw / 2 - 6, cy, 1.8, 1])
      D.push([ix - iw / 2 - 11, cy, 0.8, 1])
      break
    }
    case 'leica': {
      // Xiaomi Ultra: disc mare central cu ramă argintie, patru lentile și punctul roșu
      const R = w * 0.33
      const cy = h / 2 - R - 9
      island = { kind: 'disc', R, at: [0, cy], bezel: '#c9c8c4', face: '#121214' }
      const k = R * 0.43
      L.push([k, cy + k, R * 0.28], [-k, cy + k, R * 0.28], [k, cy - k, R * 0.28], [-k, cy - k, R * 0.3])
      F.push([0, cy, 1.5, 1])
      badge = { kind: 'leica', at: [0, cy - R * 0.84] }
      break
    }
    case 'hassel': {
      // OnePlus: cerc decalat spre stânga, trei lentile și logo H, bliț în afara cercului
      const R = w * 0.25
      const cx = w / 2 - R - 7
      const cy = h / 2 - R - 8
      island = { kind: 'disc', R, at: [cx, cy], bezel: t.frame, face: t.back }
      const k = R * 0.42
      L.push([cx + k, cy + k, R * 0.3], [cx - k, cy + k, R * 0.3], [cx + k, cy - k, R * 0.3])
      badge = { kind: 'H', at: [cx - k, cy - k], r: R * 0.27 }
      F.push([cx - R - 6, cy + k, 1.8, 0])
      break
    }
    case 'sq': {
      // Redmi / Xiaomi Pad: pătrat închis la culoare în colțul stâng-sus
      const s = T ? 40 : w * 0.44
      const cx = w / 2 - s / 2 - (T ? 10 : 5)
      const cy = h / 2 - s / 2 - (T ? 10 : 5)
      island = { kind: 'box', size: [s, s], r: s * 0.3, at: [cx, cy], dark: true }
      if (T) L.push([cx + s * 0.18, cy + s * 0.18, s * 0.2])
      else L.push([cx + s * 0.22, cy + s * 0.22, s * 0.19], [cx + s * 0.22, cy - s * 0.22, s * 0.14], [cx - s * 0.22, cy + s * 0.22, s * 0.14])
      F.push([cx - s * 0.22, cy - s * 0.22, T ? 2.2 : 1.8, 1])
      break
    }
    default:
      L.push([w / 2 - 12, h / 2 - 12, T ? 4.2 : 4.5])
      D.push([w / 2 - 12, h / 2 - 21, 0.7, 0])
  }
  return { island, lenses: L, flash: F, dots: D, badge }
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
    const L = cameraLayout(t)
    const is = L.island
    const sb = -d / 2
    // suprafața pe care stau lentilele: spatele sau fața insulei
    const zt = !is ? sb : is.kind === 'disc' ? sb - 1.8 : is.kind === 'visor' ? sb - 2.5 : sb - 2
    const zb = zt + 0.3
    // privit din spate, +x al lumii e stânga privitorului: coordonatele trec direct
    const at = (x, y, z, r, len) => [x, y, z, r, len]
    const ext = (sw, sh, rr, depth, bev) => extrude(roundRect(sw - bev * 2, sh - bev * 2, Math.max(rr - bev, 0.2)), depth, bev, 3)
    return {
      island: is,
      zt,
      islandGeo: is && is.kind !== 'disc' ? ext(is.size[0], is.size[1], is.r, 3, 0.6) : null,
      innerGeo: is?.inner ? ext(is.inner.size[0], is.inner.size[1], is.inner.size[1] / 2, 0.8, 0.3) : null,
      disc: is?.kind === 'disc' ? [at(is.at[0], is.at[1], sb - 0.9, is.R, 1.8)] : [],
      bezel: is?.kind === 'disc' ? [at(is.at[0], is.at[1], sb - 0.8, is.R + 1.3, 1.6)] : [],
      house: L.lenses.map(([x, y, r]) => at(x, y, zb - 0.7, r + 1.3, 1.4)),
      black: L.lenses.map(([x, y, r]) => at(x, y, zb - 0.8, r + 0.5, 1.6)),
      glass: L.lenses.map(([x, y, r]) => at(x, y, zb - 0.85, r, 1.7)),
      eye: L.lenses.map(([x, y, r]) => at(x, y, zb - 0.9, r * 0.45, 1.8)),
      hi: L.lenses.map(([x, y, r]) => at(x - r * 0.3, y + r * 0.3, zb - 0.92, r * 0.1, 1.84)),
      flash: L.flash.map(([x, y, r, on]) => at(x, y, (on ? zt : sb) - 0.15, r, 0.4)),
      dots: L.dots.map(([x, y, r, on]) => at(x, y, (on ? zt : sb) - 0.15, r, 0.4)),
      red: L.badge?.kind === 'leica' ? [at(L.badge.at[0], L.badge.at[1], zt - 0.15, 1.7, 0.4)] : [],
      badge: L.badge,
    }
  }, [t, d])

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
          lines: [{ text: t.mark, x: 0.5, y: 0.52, size: t.mark.length === 1 ? 0.7 : 0.42, weight: t.mark.length === 1 ? 700 : 600, align: 'center', track: t.mark.length === 1 ? 0 : 10, color: lum(t.lower ?? t.back) > 0.55 ? 'rgba(0,0,0,0.42)' : 'rgba(255,255,255,0.55)', font: FONT }],
        }),
        { transparent: true, roughness: 0.35 },
      )
    : null

  const is = cam.island
  const houseDark = ['visor', 'leica', 'sq'].includes(t.cams)
  const lowerGeo = useMemo(() => (t.lower ? new THREE.ShapeGeometry(roundRect(w - 1, h * 0.62, r - 0.5), 24) : null), [t.lower, w, h, r])
  const hMat =
    cam.badge?.kind === 'H'
      ? M.map(
          'phone-hassel',
          label({ key: 'phone-hassel', w: 128, h: 128, bg: '#0d0d0f', lines: [{ text: 'H', x: 0.5, y: 0.54, size: 0.5, weight: 700, align: 'center', color: '#e9e3d6', font: FONT }] }),
          { roughness: 0.3 },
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

      {/* partea de jos în altă culoare (Xiaomi Ultra) */}
      {lowerGeo && <mesh geometry={lowerGeo} material={M.plastic(t.lower, 0.7)} position={[0, -h / 2 + h * 0.31, -d / 2 - 0.035]} rotation-y={Math.PI} />}

      {/* insula camerelor */}
      {is?.kind === 'disc' && (
        <>
          <Cyls mat={M.metal(is.bezel, 0.22)} items={cam.bezel} />
          <Cyls mat={gloss(is.face, 0.3, 0.05)} items={cam.disc} />
        </>
      )}
      {cam.islandGeo && (
        <mesh geometry={cam.islandGeo} material={is.kind === 'visor' ? M.metal(t.frame, 0.3) : is.dark ? gloss('#141417', 0.35, 0.1) : islandMat} position={[is.at[0], is.at[1], -d / 2 - 0.5]} />
      )}
      {cam.innerGeo && <mesh geometry={cam.innerGeo} material={gloss('#0b0b0d', 0.08, 0.1)} position={[is.inner.at[0], is.inner.at[1], -d / 2 - 2.1]} />}
      <Cyls mat={M.metal(houseDark ? '#1d1d20' : t.frame, 0.25)} items={cam.house} />
      <Cyls mat={M.plastic('#08080a', 0.35)} items={cam.black} />
      <Cyls mat={M.plastic('#040406', 0.04)} items={cam.glass} />
      <Cyls mat={M.metal('#1b2a44', 0.1)} items={cam.eye} />
      <Cyls mat={M.plastic('#cfd9ee', 0.1)} items={cam.hi} />
      {cam.flash.length > 0 && <Cyls mat={M.plastic('#f3e6c8', 0.3)} items={cam.flash} />}
      {cam.dots.length > 0 && <Cyls mat={M.plastic('#0a0a0c', 0.2)} items={cam.dots} />}
      {cam.red.length > 0 && <Cyls mat={M.plastic('#d0101a', 0.3)} items={cam.red} />}
      {hMat && (
        <mesh material={hMat} position={[cam.badge.at[0], cam.badge.at[1], cam.zt - 0.06]} rotation-y={Math.PI}>
          <circleGeometry args={[cam.badge.r, 32]} />
        </mesh>
      )}
      {/* creionul S Pen, pe muchia de jos */}
      {t.spen && <Box size={[9, 1.2, d * 0.5]} r={0.4} mat={M.metal(t.frame, 0.35)} position={[-w / 2 + 14, -h / 2 - 0.4, 0]} />}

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
export function appleLogo(key, color) {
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
