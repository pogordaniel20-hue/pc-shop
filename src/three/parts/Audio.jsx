// Căști: forme organice construite ca suprafețe netede (superelipsoizi și tuburi cu rază
// variabilă), nu din primitive lipite. Over-ear: Sony XM5 cu bandă subțire și cupe ovale,
// Bose și HyperX cu furcă, Arctis cu bandă elastică, AirPods Max cu cadru din oțel și cupe
// din aluminiu. In-ear: AirPods, Galaxy Buds, Sony, Pixel, cu carcasa lor și capacul separat.
// Y = sus, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, label } from './kit'
import { Box } from './bits'
import { gloss } from './screens'
import { ellipse, softTube, superEllipsoid } from './organic'

// cup: [semi-lățime pe z, semi-înălțime pe y]; e: rotunjirea cupei (mică = mai dreptunghiulară)
const HEAD = {
  xm5: { style: 'slim', shell: '#1d1e21', pad: '#18191b', metal: '#2c2d31', mark: 'SONY', matte: true, cup: [29, 41], e: [0.95, 0.45] },
  xm5silver: { style: 'slim', shell: '#d8d4cc', pad: '#cbc6bd', metal: '#b9b4ab', mark: 'SONY', matte: true, cup: [29, 41], e: [0.95, 0.45] },
  bose: { style: 'yoke', shell: '#e9e4da', pad: '#d9d3c7', metal: '#bfb8aa', mark: 'BOSE', matte: true, cup: [31, 42], e: [0.9, 0.5] },
  cloud: { style: 'yoke', shell: '#141416', pad: '#0e0e10', metal: '#c0242a', mark: 'HyperX', accent: '#c0242a', cup: [37, 39], e: [0.95, 0.5], mic: true },
  arctis: { style: 'ski', shell: '#17181b', pad: '#2b2c30', metal: '#8a8f96', mark: 'steelseries', accent: '#ff8a3d', cup: [32, 41], e: [0.9, 0.5] },
  max: { style: 'max', shell: '#c4c7cc', pad: '#a9adb3', metal: '#d8dbdf', mark: '', metalCups: true, cup: [34, 41], e: [0.32, 0.4] },
}

const arc = (R, a0 = 0, a1 = Math.PI, n = 17) => Array.from({ length: n }, (_, i) => {
  const a = a0 + ((a1 - a0) * i) / (n - 1)
  return [Math.cos(a) * R, Math.sin(a) * R, 0]
})

export function Headphones({ theme = 'xm5' }) {
  const t = HEAD[theme] ?? HEAD.xm5
  const R = 86 // raza benzii; cupele stau la ±R
  const [ca, cb] = t.cup
  const CY = -50 // centrul cupelor
  const half = 12 // jumătate din grosimea cupei
  const geo = useMemo(() => {
    const yokeR = ca + 5
    const slim = t.style === 'slim'
    const thin = t.style === 'max' || t.style === 'ski'
    return {
      // banda: mai lată sus, unde stă pe cap, și mai îngustă spre brațe
      band: softTube(arc(thin ? R + 4 : R, 0.02, Math.PI - 0.02), (u) => (thin ? [2.4, 3.2] : [slim ? 3.2 : 4.2, (slim ? 6 : 7.5) + 6 * Math.sin(Math.PI * u)]), { segments: 64 }),
      // perna de sub bandă sau plasa (AirPods Max) și banda elastică (Arctis)
      under: softTube(arc(R - (thin ? 12 : 6), Math.PI * 0.18, Math.PI * 0.82), (u) => (thin ? [2.6, 16 + 4 * Math.sin(Math.PI * u)] : [4, 9 + 5 * Math.sin(Math.PI * u)]), { segments: 48 }),
      cup: superEllipsoid(half, cb, ca, { e1: t.e[0], e2: t.e[1], U: 72, V: 48 }),
      // perna de pe ureche: inel moale cu secțiune ovală
      pad: softTube(ellipse(ca * 0.74, cb * 0.76, 32), () => [ca * 0.22, 7.5], { closed: true, segments: 72, radial: 20, up: [1, 0, 0] }),
      fabric: new THREE.CircleGeometry(1, 40).rotateY(Math.PI / 2).scale(1, cb * 0.55, ca * 0.55),
      yoke: softTube(arc(yokeR, 0, Math.PI, 21).map(([x, y]) => [0, (y * (cb + 4)) / yokeR, x]), () => [2.6, 3.4], { segments: 48, radial: 14, up: [1, 0, 0] }),
      rod: new THREE.CylinderGeometry(1.8, 1.8, 1, 14),
    }
  }, [t.style, t.e, ca, cb])

  const shell = t.metalCups ? M.metal(t.shell, 0.32) : t.matte ? M.plastic(t.shell, 0.6) : gloss(t.shell, 0.4, 0.05)
  const padMat = M.plastic(t.pad, 0.92)
  const metal = M.metal(t.metal, 0.28)
  const ink = t.accent ?? (lum(t.shell) > 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.7)')
  const markMat = t.mark
    ? M.map(`hp-mark:${theme}`, label({ key: `hp-mark:${theme}`, w: 512, h: 128, lines: [{ text: t.mark, x: 0.5, y: 0.55, size: 0.42, weight: 600, align: 'center', track: 6, color: ink, font: FONT }] }), { transparent: true })
    : null
  const thin = t.style === 'max' || t.style === 'ski'
  const rodX = t.style === 'max' ? R + 4 : R
  const rodZ = t.style === 'slim' ? -ca * 0.35 : 0

  return (
    <group position-y={-8}>
      <mesh geometry={geo.band} material={thin ? metal : shell} />
      <mesh geometry={geo.under} material={t.style === 'ski' ? M.plastic('#2a2b2f', 0.95) : padMat} />

      {[-1, 1].map((s) => (
        <group key={s}>
          {/* brațul: tijă (Sony, AirPods Max) sau glisieră plată și furcă */}
          {t.style === 'slim' || t.style === 'max' ? (
            <>
              <mesh geometry={geo.rod} material={metal} position={[s * rodX, (CY + cb) / 2 + 1, rodZ]} scale={[1, -(CY + cb) + 2, 1]} />
              <Box size={[9, 7, 12]} r={3} mat={shell} position={[s * R, CY + cb - 1, rodZ]} />
            </>
          ) : (
            <>
              <Box size={[4, 16, 10]} r={1.5} mat={metal} position={[s * R, -6, 0]} />
              <mesh geometry={geo.yoke} material={t.accent ? metal : shell} position={[s * R, CY, 0]} />
            </>
          )}

          <group position={[s * R, CY, 0]}>
            <mesh geometry={geo.cup} material={shell} />
            {t.accent && (
              <mesh material={M.glow(`hp-acc:${theme}`, { emissive: t.accent, emissiveIntensity: 1.2 })} position-x={s * (half + 0.1)} rotation-y={(s * Math.PI) / 2} scale={[1, cb / ca, 1]}>
                <ringGeometry args={[ca * 0.62, ca * 0.68, 64]} />
              </mesh>
            )}
            <mesh geometry={geo.pad} material={padMat} position-x={-s * (half + 4)} />
            <mesh geometry={geo.fabric} material={M.plastic('#0b0b0c', 0.95)} position-x={-s * (half + 0.2)} rotation-y={s > 0 ? Math.PI : 0} />
            {markMat && (
              <mesh material={markMat} position-x={s * (half + 0.15)} rotation-y={(s * Math.PI) / 2}>
                <planeGeometry args={[ca * 1.05, ca * 0.27]} />
              </mesh>
            )}
            {/* microfoanele de pe muchie (Sony) */}
            {t.style === 'slim' && <Box size={[5, 1.2, 3]} r={0.5} mat={M.plastic('#0a0a0b', 0.6)} position={[s * 2, cb * 0.92 - 2.5, ca * 0.5]} />}
          </group>
        </group>
      ))}

      {/* AirPods Max: Digital Crown și butonul de anulare a zgomotului pe cupa dreaptă */}
      {t.style === 'max' && (
        <>
          <mesh material={metal} position={[R + 2, CY + cb - 1, ca * 0.55]}>
            <cylinderGeometry args={[4, 4, 7, 32]} />
          </mesh>
          <Box size={[3, 3, 12]} r={1.2} mat={metal} position={[R + 2, CY + cb - 1.5, -ca * 0.3]} />
        </>
      )}
      {/* HyperX: microfonul detașabil */}
      {t.mic && (
        <group position={[-R - 4, CY - cb * 0.5, ca * 0.4]}>
          <mesh geometry={micGeo} material={M.plastic('#111113', 0.8)} />
          <mesh material={M.plastic('#2a2a2c', 0.95)} position={[-6, -22, 92]}>
            <sphereGeometry args={[5, 20, 14]} />
          </mesh>
        </group>
      )}
    </group>
  )
}
const micGeo = softTube([[0, 0, 0], [-4, -8, 30], [-6, -16, 62], [-6, -22, 90]], () => [1.6, 1.6], { segments: 32, radial: 12 })

// căști in-ear: dimensiunile reale ale carcasei (semi-axe), cât de „pătrată” e (e1, e2),
// unde se desparte capacul (lid, fracțiune din înălțime) și forma căștii
const BUDS = {
  airpods: { color: '#f4f4f2', r: [30.3, 22.6, 10.85], e: [0.42, 0.55], lid: 0.66, bud: 'pro', loop: true },
  airpods4: { color: '#f4f4f2', r: [25, 23.1, 10.6], e: [0.5, 0.6], lid: 0.62, bud: 'stem' },
  galaxy: { color: '#d9dadf', r: [29.5, 24.4, 12.2], e: [0.42, 0.5], lid: 0.58, bud: 'blade', clear: true },
  sony: { color: '#1d1e21', r: [32.3, 13.2, 20], e: [0.55, 0.75], lid: 0.55, bud: 'bean', matte: true },
  pixel: { color: '#e9e5dc', r: [31.6, 23.7, 12.5], e: [0.9, 0.8], lid: 0.6, bud: 'pebble', flat: -1.2 },
}

const latAt = (frac, e1) => {
  // latitudinea la care superelipsoidul are înălțimea frac (0 = jos, 1 = sus)
  const y = frac * 2 - 1
  return Math.asin(Math.sign(y) * Math.pow(Math.abs(y), 1 / e1))
}

function budGeometry(kind) {
  if (kind === 'pro' || kind === 'stem') {
    const pro = kind === 'pro'
    const len = pro ? 22 : 28
    return {
      head: superEllipsoid(7.6, 9.4, 8.4, {
        U: 48,
        V: 32,
        e1: 0.92,
        e2: 0.9,
        // capul e ușor de ou: mai plin spre interior, unde intră în ureche
        warp: (v) => {
          const k = 1 + 0.16 * (v.y / 9.4)
          v.x *= k
          v.z *= k
        },
      }),
      // tija iese lin din cap: rază mare sus (racordare), ovală și puțin curbată
      stem: softTube([[0, 7, 0], [0.3, 0, 0.5], [0.8, -len * 0.5, 1], [1.2, -len, 1.4]], (u) => {
        const r = 3.1 - 0.5 * u + 3.6 * Math.pow(Math.max(0, 0.28 - u) / 0.28, 2)
        return [r, r * 0.82]
      }, { segments: 40, radial: 24 }),
      tip: pro ? superEllipsoid(6.2, 5.8, 5.2, { U: 32, V: 20, warp: (v) => (v.z += Math.max(0, v.z) * 0.25) }) : null,
      end: superEllipsoid(2.4, 0.9, 2, { U: 24, V: 12 }),
      endY: -len - 0.2,
    }
  }
  if (kind === 'blade') {
    return {
      head: superEllipsoid(9.2, 9.6, 8.2, { U: 48, V: 32, e1: 0.9, e2: 0.9 }),
      // Galaxy Buds3: tija lamă, triunghiulară spre față, cu dunga luminoasă pe muchie
      stem: softTube([[0, 4, 0], [0, -6, 0.4], [0, -20, 0.8]], (u) => {
        const r = 3.4 - 0.4 * u + 3 * Math.pow(Math.max(0, 0.25 - u) / 0.25, 2)
        return [r, r * 0.7]
      }, { segments: 36, radial: 20 }),
      light: softTube([[0, -3, 2.3], [0, -18, 2.7]], () => [0.45, 0.25], { segments: 12, radial: 10 }),
      tip: superEllipsoid(5.8, 5.4, 5, { U: 32, V: 20 }),
    }
  }
  // Sony (boabă) și Pixel (pietricică): corp rotund fără tijă, cu fața tactilă
  const bean = kind === 'bean'
  return {
    head: superEllipsoid(bean ? 10.6 : 11, bean ? 9.6 : 11, bean ? 9 : 9.6, {
      U: 56,
      V: 36,
      e1: bean ? 0.8 : 0.85,
      e2: bean ? 0.8 : 0.85,
      warp: (v) => {
        // boaba se umflă spre ureche și se subțiază spre exterior
        if (bean) v.x *= 1 + 0.1 * (v.z / 9)
      },
    }),
    tip: superEllipsoid(6, 6, 5.6, { U: 32, V: 20 }),
    fin: bean ? null : softTube([[-6, 8, -2], [-9, 11, -3], [-10, 14, -2]], () => [1.6, 2.4], { segments: 16, radial: 12 }),
  }
}

export function Earbuds({ theme = 'airpods' }) {
  const t = BUDS[theme] ?? BUDS.airpods
  const [rx, ry, rz] = t.r
  const body = t.matte ? M.plastic(t.color, 0.5) : gloss(t.color, 0.16, 0.02)
  const dark = lum(t.color) < 0.5
  const tip = M.plastic(dark ? '#2a2b2e' : '#e9e9e6', 0.85)
  const grille = M.plastic('#141416', 0.7)
  const geo = useMemo(() => {
    const [e1, e2] = t.e
    const cut = latAt(t.lid, e1)
    const from = t.flat ?? -Math.PI / 2
    return {
      // carcasa în două bucăți: corpul și capacul, cu o fantă subțire între ele
      lower: superEllipsoid(rx, ry, rz, { e1, e2, from, to: cut, capTop: true, capBottom: !!t.flat, U: 72, V: 36 }),
      upper: superEllipsoid(rx, ry, rz, { e1, e2, from: cut, to: Math.PI / 2, capBottom: true, U: 72, V: 24 }),
      seam: superEllipsoid(rx * 0.985, ry * 0.985, rz * 0.97, { e1, e2, from: cut - 0.06, to: cut + 0.06, U: 72, V: 4 }),
      bud: budGeometry(t.bud),
    }
  }, [t, rx, ry, rz])
  const bottom = t.flat ? -ry * Math.pow(Math.sin(-t.flat), t.e[0]) : -ry
  const b = geo.bud
  return (
    <group>
      <group position-y={-bottom}>
        <mesh geometry={geo.lower} material={body} />
        <mesh geometry={geo.upper} material={t.clear ? M.glass() : body} position-y={0.35} />
        <mesh geometry={geo.seam} material={M.plastic(dark ? '#050506' : '#8d8d8b', 0.6)} position-y={0.17} />
        {/* LED de stare, port USB-C dedesubt și bucla pentru șnur (AirPods Pro) */}
        <mesh material={M.glow('bud-led', { emissive: '#38c172', emissiveIntensity: 1.4 })} position={[0, -ry * 0.1, rz * 0.995]}>
          <circleGeometry args={[1.1, 16]} />
        </mesh>
        <Box size={[9, 1, 3.4]} r={0.4} mat={M.plastic('#202022', 0.6)} position={[0, bottom + 0.3, 0]} />
        {t.loop && <Box size={[1.6, 6, 3.4]} r={0.6} mat={M.metal('#b9bcc0', 0.3)} position={[rx * 0.99, -ry * 0.15, 0]} />}
      </group>

      {/* căștile, în fața carcasei, întoarse spre privitor */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (rx + 10), 16, rz + 10]} rotation={[0, s * 0.45, 0]} scale={[s, 1, 1]}>
          {b.stem ? (
            <group position-y={10}>
              <mesh geometry={b.head} material={body} rotation-z={0.25} />
              <mesh geometry={b.stem} material={body} position-y={-2} />
              {b.tip && <mesh geometry={b.tip} material={tip} position={[-7, 1.5, 3]} rotation={[0.2, -0.6, 0.3]} />}
              {b.light && <mesh geometry={b.light} material={M.glow('buds-blade', { emissive: '#ffffff', emissiveIntensity: 1.3 })} position-y={-2} />}
              {b.end && <mesh geometry={b.end} material={M.metal('#b9bcc0', 0.3)} position={[1.2, b.endY - 2, 1.4]} />}
              <mesh material={grille} position={[-2.5, 5.5, 8.1]} rotation={[-0.3, -0.2, 0]}>
                <circleGeometry args={[1.1, 20]} />
              </mesh>
            </group>
          ) : (
            <group position-y={4}>
              <mesh geometry={b.head} material={body} />
              <mesh material={t.bud === 'bean' ? M.plastic('#2a2b2f', 0.3) : M.plastic('#d8d3c8', 0.25)} position={[0, 0, (t.bud === 'bean' ? 9 : 9.6) * 0.96]}>
                <circleGeometry args={[t.bud === 'bean' ? 6 : 7.5, 40]} />
              </mesh>
              {t.bud === 'bean' && <mesh material={M.metal('#b89a68', 0.3)} position={[3.4, 3.4, 8.9]}><circleGeometry args={[1.3, 16]} /></mesh>}
              {b.fin && <mesh geometry={b.fin} material={body} />}
              <mesh geometry={b.tip} material={tip} position={[-7.5, -1, -3]} rotation={[0, -0.8, 0]} />
            </group>
          )}
        </group>
      ))}
    </group>
  )
}

function lum(hex) {
  const n = parseInt(hex.slice(1), 16)
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255
}
