// Căști: modelele over-ear după designul real (Sony XM5 cu bandă subțire și cupe ovale,
// Bose și HyperX cu furcă în jurul cupei, Arctis cu bandă elastică „ski goggle”, AirPods Max
// cu cadru din oțel, plasă și cupe din aluminiu) și căștile in-ear cu carcasa lor.
// Y = sus, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, extrude, label, roundRect } from './kit'
import { Box } from './bits'
import { gloss } from './screens'

// cup: [semi-lățime pe z, semi-înălțime pe y, rază colț (0 = oval)]
const HEAD = {
  xm5: { style: 'slim', shell: '#1d1e21', pad: '#18191b', metal: '#2c2d31', mark: 'SONY', matte: true, cup: [29, 41, 0] },
  xm5silver: { style: 'slim', shell: '#d8d4cc', pad: '#cbc6bd', metal: '#b9b4ab', mark: 'SONY', matte: true, cup: [29, 41, 0] },
  bose: { style: 'yoke', shell: '#e9e4da', pad: '#d9d3c7', metal: '#bfb8aa', mark: 'BOSE', matte: true, cup: [31, 42, 0] },
  cloud: { style: 'yoke', shell: '#141416', pad: '#0e0e10', metal: '#c0242a', mark: 'HyperX', accent: '#c0242a', cup: [37, 39, 0], mic: true },
  arctis: { style: 'ski', shell: '#17181b', pad: '#2b2c30', metal: '#8a8f96', mark: 'steelseries', accent: '#ff8a3d', cup: [32, 41, 0] },
  max: { style: 'max', shell: '#c4c7cc', pad: '#a9adb3', metal: '#d8dbdf', mark: '', metalCups: true, cup: [34, 41, 15] },
}

const cupShape = ([a, b, r], k = 1) => (r ? roundRect(a * 2 * k, b * 2 * k, r * k) : new THREE.Shape().absellipse(0, 0, a * k, b * k, 0, Math.PI * 2))

export function Headphones({ theme = 'xm5' }) {
  const t = HEAD[theme] ?? HEAD.xm5
  const R = 86 // raza benzii; cupele stau la ±R
  const [ca, cb] = t.cup
  const CY = -50 // centrul cupelor
  const geo = useMemo(() => {
    const yokeR = ca + 5
    return {
      band: new THREE.TorusGeometry(t.style === 'max' ? R + 4 : R, t.style === 'slim' ? 3.4 : 4.4, 14, 80, Math.PI),
      cushion: new THREE.TorusGeometry(R - 6, 5, 14, 48, Math.PI * 0.6),
      strap: new THREE.TorusGeometry(R - 10, 3.5, 10, 60, Math.PI * 0.8),
      cup: extrude(cupShape(t.cup, 0.9), 24, 4.5, 4).rotateY(Math.PI / 2),
      pad: extrude(cupShape(t.cup, 0.88), 15, 6, 5).rotateY(Math.PI / 2),
      fabric: new THREE.ShapeGeometry(cupShape(t.cup, 0.5), 32).rotateY(Math.PI / 2),
      face: new THREE.ShapeGeometry(cupShape(t.cup, 0.66), 32).rotateY(Math.PI / 2),
      // furca: semicerc peste cupă, în planul YZ
      yoke: new THREE.TorusGeometry(yokeR, 2.6, 10, 40, Math.PI).rotateY(Math.PI / 2).scale(1, (cb + 4) / yokeR, 1),
      rod: new THREE.CylinderGeometry(1.8, 1.8, 1, 14),
    }
  }, [t.cup, t.style, ca, cb])

  const shell = t.metalCups ? M.metal(t.shell, 0.32) : t.matte ? M.plastic(t.shell, 0.62) : gloss(t.shell, 0.4, 0.05)
  const padMat = M.plastic(t.pad, 0.92)
  const metal = M.metal(t.metal, 0.28)
  const ink = t.accent ?? (lum(t.shell) > 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.7)')
  const markMat = t.mark
    ? M.map(`hp-mark:${theme}`, label({ key: `hp-mark:${theme}`, w: 512, h: 128, lines: [{ text: t.mark, x: 0.5, y: 0.55, size: 0.42, weight: 600, align: 'center', track: 6, color: ink, font: FONT }] }), { transparent: true })
    : null
  const outer = 12 // jumătate din grosimea cupei
  const rodX = t.style === 'max' ? R + 4 : R
  const rodZ = t.style === 'slim' ? -ca * 0.35 : 0

  return (
    <group position-y={-8}>
      {/* banda */}
      <mesh geometry={geo.band} material={t.style === 'max' || t.style === 'ski' ? metal : shell} />
      {t.style === 'slim' && <mesh geometry={geo.cushion} material={padMat} rotation-z={Math.PI * 0.2} scale={[1, 1, 1.9]} />}
      {t.style === 'yoke' && <mesh geometry={geo.cushion} material={padMat} rotation-z={Math.PI * 0.2} scale={[1, 1, 2.6]} />}
      {t.style === 'ski' && <mesh geometry={geo.strap} material={M.plastic('#2a2b2f', 0.95)} rotation-z={Math.PI * 0.1} scale={[1, 1, 4.2]} />}
      {t.style === 'max' && <mesh geometry={geo.strap} material={M.plastic(t.pad, 0.95)} rotation-z={Math.PI * 0.1} scale={[1, 1, 5]} />}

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
              {[-1, 1].map((z) => (
                <mesh key={z} geometry={geo.rod} material={metal} position={[s * R, CY, z * (ca + 5)]} rotation-x={Math.PI / 2} scale={[2, 5, 2]} />
              ))}
            </>
          )}

          <group position={[s * R, CY, 0]}>
            <mesh geometry={geo.cup} material={shell} />
            {/* fața exterioară: panoul tactil la Sony, inel colorat la gaming */}
            {t.style !== 'max' && <mesh geometry={geo.face} material={t.matte ? M.plastic(t.shell, 0.45) : gloss(t.shell, 0.25, 0.1)} position-x={s * (outer + 0.05)} rotation-y={s > 0 ? 0 : Math.PI} />}
            {t.accent && (
              <mesh material={M.glow(`hp-acc:${theme}`, { emissive: t.accent, emissiveIntensity: 1.2 })} position-x={s * (outer + 0.1)} rotation-y={(s * Math.PI) / 2} scale={[1, cb / ca, 1]}>
                <ringGeometry args={[ca * 0.7, ca * 0.76, 48]} />
              </mesh>
            )}
            <mesh geometry={geo.pad} material={padMat} position-x={-s * (outer + 6)} />
            <mesh geometry={geo.fabric} material={M.plastic('#0b0b0c', 0.95)} position-x={-s * (outer + 13.6)} rotation-y={s > 0 ? Math.PI : 0} />
            {markMat && (
              <mesh material={markMat} position-x={s * (outer + 0.15)} rotation-y={(s * Math.PI) / 2}>
                <planeGeometry args={[ca * 1.1, ca * 0.28]} />
              </mesh>
            )}
            {/* microfoanele de pe muchie (Sony) */}
            {t.style === 'slim' && <Box size={[6, 1.4, 3]} r={0.6} mat={M.plastic('#0a0a0b', 0.6)} position={[s * 3, cb * 0.9 - 2, ca * 0.6]} />}
          </group>
        </group>
      ))}

      {/* AirPods Max: Digital Crown și butonul de anulare a zgomotului pe cupa dreaptă */}
      {t.style === 'max' && (
        <>
          <mesh material={metal} position={[R + 2, CY + cb - 2, ca * 0.55]}>
            <cylinderGeometry args={[4, 4, 7, 24]} />
          </mesh>
          <Box size={[3, 3, 12]} r={1.2} mat={metal} position={[R + 2, CY + cb - 3, -ca * 0.3]} />
        </>
      )}
      {/* HyperX: microfonul detașabil */}
      {t.mic && (
        <group position={[-R - 2, CY - cb * 0.6, ca * 0.6]} rotation={[0.35, -0.25, 0]}>
          <mesh material={M.plastic('#111113', 0.85)} position-z={50} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[1.6, 1.6, 100, 12]} />
          </mesh>
          <mesh material={M.plastic('#2a2a2c', 0.95)} position-z={100}>
            <sphereGeometry args={[5, 16, 12]} />
          </mesh>
        </group>
      )}
    </group>
  )
}

// căști in-ear: dimensiunile carcasei reale, forma căștii și detaliile ei
const BUDS = {
  airpods: { color: '#f4f4f2', w: 60.6, h: 45.2, d: 21.7, r: 10, bud: 'pro', lid: 0.66, loop: true },
  airpods4: { color: '#f4f4f2', w: 50.1, h: 46.2, d: 21.2, r: 11, bud: 'stem', lid: 0.62 },
  galaxy: { color: '#d9dadf', w: 58.9, h: 48.7, d: 24.4, r: 12, bud: 'blade', lid: 0.58, clear: true },
  sony: { color: '#1d1e21', w: 64.6, h: 26.5, d: 40, r: 12, bud: 'bean', lid: 0.55, matte: true },
  pixel: { color: '#e9e5dc', w: 63.2, h: 47.4, d: 25, r: 22, bud: 'pebble', lid: 0.6, egg: true },
}

export function Earbuds({ theme = 'airpods' }) {
  const t = BUDS[theme] ?? BUDS.airpods
  const body = t.matte ? M.plastic(t.color, 0.5) : gloss(t.color, 0.16, 0.02)
  const dark = lum(t.color) < 0.5
  const tip = M.plastic(dark ? '#2a2b2e' : '#e9e9e6', 0.85)
  const grille = M.plastic('#141416', 0.7)
  const geo = useMemo(() => ({ ball: new THREE.SphereGeometry(1, 32, 24) }), [])
  const lidY = t.h * t.lid
  return (
    <group>
      {/* carcasa: corpul, linia capacului, LED-ul, portul și bucla pentru șnur */}
      {t.egg ? (
        <mesh geometry={geo.ball} material={body} scale={[t.w / 2, t.h / 2, t.d / 2]} position-y={t.h / 2} />
      ) : (
        <Box size={[t.w, t.h, t.d]} r={t.r} mat={body} position-y={t.h / 2} />
      )}
      {t.clear && <Box size={[t.w + 0.3, t.h - lidY, t.d + 0.3]} r={t.r * 0.8} mat={M.glass()} position-y={lidY + (t.h - lidY) / 2} />}
      <mesh material={M.plastic(dark ? '#0b0b0c' : '#a9a9a7', 0.6)} position-y={lidY}>
        <boxGeometry args={[t.egg ? t.w * 0.96 : t.w + 0.15, 0.35, t.egg ? t.d * 0.94 : t.d + 0.15]} />
      </mesh>
      <mesh material={M.glow('bud-led', { emissive: '#38c172', emissiveIntensity: 1.4 })} position={[0, t.h * 0.42, t.d / 2 + 0.05]}>
        <circleGeometry args={[1.1, 16]} />
      </mesh>
      <Box size={[9, 1, 3.4]} r={0.4} mat={M.plastic('#202022', 0.6)} position={[0, 0.2, 0]} />
      {t.loop && <Box size={[1.6, 6, 3.4]} r={0.6} mat={M.metal('#b9bcc0', 0.3)} position={[t.w / 2 + 0.4, t.h * 0.42, 0]} />}

      {/* căștile, în fața carcasei */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (t.w / 2 + 9), 16, t.d / 2 + 10]} rotation={[0, s * 0.45, 0]}>
          {t.bud === 'pro' || t.bud === 'stem' ? (
            <>
              {/* capul înclinat, grila neagră, tija cu senzorul de apăsare */}
              <mesh geometry={geo.ball} material={body} scale={[9.5, 10.5, 8.5]} position-y={11} rotation-z={-s * 0.3} />
              <mesh material={body} position-y={t.bud === 'pro' ? -2 : -5} rotation-z={s * 0.08}>
                <cylinderGeometry args={[3.1, 2.7, t.bud === 'pro' ? 20 : 27, 20]} />
              </mesh>
              {t.bud === 'pro' && <mesh geometry={geo.ball} material={tip} scale={[6.5, 6, 5.5]} position={[-s * 7, 12, 3]} />}
              <mesh geometry={geo.ball} material={grille} scale={[2.6, 1.6, 1]} position={[-s * 2, 17, 6.6]} />
              <mesh material={M.metal('#b9bcc0', 0.3)} position-y={t.bud === 'pro' ? -12 : -18.5}>
                <cylinderGeometry args={[2.75, 2.75, 1.2, 20]} />
              </mesh>
            </>
          ) : t.bud === 'blade' ? (
            <>
              {/* Galaxy Buds3: tijă tip lamă, cu dunga luminoasă */}
              <mesh geometry={geo.ball} material={body} scale={[9.5, 9.5, 8]} position-y={11} />
              <Box size={[6.4, 24, 5]} r={2} mat={body} position-y={-3} />
              <Box size={[1.2, 18, 0.4]} r={0.2} mat={M.glow('buds-blade', { emissive: '#ffffff', emissiveIntensity: 1.3 })} position={[0, -3, 2.6]} />
              <mesh geometry={geo.ball} material={tip} scale={[6, 5.5, 5.5]} position={[-s * 7, 11, 2]} />
            </>
          ) : (
            <>
              {/* Sony / Pixel: corp rotund fără tijă, fața tactilă și vârful din silicon */}
              <mesh geometry={geo.ball} material={body} scale={t.bud === 'bean' ? [10.5, 10.5, 9] : [11, 11, 9.5]} position-y={6} />
              <mesh material={t.bud === 'bean' ? M.plastic('#2a2b2f', 0.3) : M.plastic('#d8d3c8', 0.25)} position={[0, 6, 8.3]}>
                <circleGeometry args={[t.bud === 'bean' ? 6 : 7.5, 32]} />
              </mesh>
              {t.bud === 'bean' && <mesh geometry={geo.ball} material={M.metal('#b89a68', 0.3)} scale={[1.3, 1.3, 0.4]} position={[3.4, 9.4, 8.2]} />}
              <mesh geometry={geo.ball} material={tip} scale={[6, 6, 6]} position={[-s * 7, 5, -3]} />
            </>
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
