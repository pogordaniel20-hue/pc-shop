// Carcase. o11 = Lian Li O11 Dynamic EVO XL: aluminiu negru, sticlă față și lateral fără
// stâlp, ventilatoare RGB jos și pe lateral. north = Fractal North: față din lamele de nuc,
// cadru cărbune, sticlă pe lateral. h9 = NZXT H9 Flow: albă, două camere, sticlă
// panoramică, ventilatoare albe sus. X = adâncime, Y = înălțime, Z = lățime, sticla
// laterală spre +z, fața carcasei spre +x. mm.
import { M, label, rgbStrip } from './kit'
import { Box, rgbMat, useRgb } from './bits'
import { Fan } from './Fan'

const THEMES = {
  o11: { L: 522, H: 531, W: 304, frame: '#2b2d31', tray: '#1a1b1e', fan: '#e9ebee', fanFrame: '#151518', badge: 'LIAN LI', ink: '#c9ccd1', front: 'glass', rgb: true },
  north: { L: 447, H: 469, W: 215, frame: '#2a2a2c', tray: '#1c1c1e', fan: '#151517', fanFrame: '#121214', badge: 'FRACTAL', ink: '#b9a27e', front: 'wood', rgb: false },
  h9: { L: 466, H: 495, W: 290, frame: '#eceef0', tray: '#e2e5e8', fan: '#f3f4f6', fanFrame: '#e8eaed', badge: 'NZXT', ink: '#8b939c', front: 'glass', rgb: false, white: true },
}

function Interior({ t }) {
  // placa de bază, coolerul și placa video, ca siluete; ajută ochiul să citească mărimea
  const { L, H, W } = t
  const dark = t.white ? M.plastic('#d5d9de', 0.5) : M.plastic('#202226', 0.5)
  return (
    <group position={[-L * 0.12, H * 0.08, -W / 2 + 10]}>
      <Box size={[244 * 0.95, 305 * 0.95, 2]} r={0} mat={dark} />
      <Box size={[60, 120, Math.min(60, W * 0.3)]} r={3} mat={M.darkAlu()} position={[-60, 70, 20]} />
      <group position={[20, -80, Math.min(40, W * 0.2)]}>
        <Box size={[Math.min(310, L * 0.62), 120, 60]} r={6} mat={t.white ? M.plastic('#f1f2f4', 0.4) : M.satinBlack()} />
      </group>
    </group>
  )
}

export default function Case({ theme = 'o11' }) {
  const t = THEMES[theme]
  const { L, H, W } = t
  const frame = t.white ? M.plastic(t.frame, 0.35) : M.darkAlu()
  const tex = rgbStrip('case', ['#ff3bd4', '#7a5cff', '#00c2ff', '#3ddc84', '#ffd400', '#ff3bd4'])
  useRgb(tex, 0.1)
  const ring = t.rgb ? rgbMat('case', tex) : null
  const tray = M.plastic(t.tray, 0.6)
  const fanBlade = M.plastic(t.fan, 0.4)
  const fanFrame = M.plastic(t.fanFrame, 0.45)

  const badge = label({
    key: `case-badge:${theme}`,
    w: 512,
    h: 128,
    bg: t.white ? '#eceef0' : '#1e1f23',
    lines: [{ text: t.badge, x: 0.5, y: 0.5, size: 0.42, weight: 700, color: t.ink, align: 'center', track: 18 }],
  })

  const top = H / 2
  const bottom = -H / 2
  const glassH = H - 70
  const slats = Math.floor((W - 30) / 13)

  return (
    <group>
      {/* stâlpi și traverse */}
      {[
        [-L / 2, -W / 2],
        [L / 2, -W / 2],
        [-L / 2, W / 2],
        ...(t.front === 'wood' ? [[L / 2, W / 2]] : []),
      ].map(([x, z]) => (
        <Box key={`${x}${z}`} size={[14, H, 14]} r={2} mat={frame} position={[x + (x < 0 ? 7 : -7), 0, z + (z < 0 ? 7 : -7)]} />
      ))}
      <Box size={[L, 24, W]} r={4} mat={frame} position-y={top - 12} />
      <Box size={[L, 40, W]} r={4} mat={frame} position-y={bottom + 20} />
      {Array.from({ length: Math.floor((L - 60) / 19) }, (_, i) => (
        <Box key={i} size={[6, 1, W - 40]} r={0} mat={t.white ? M.plastic('#cfd4d9', 0.5) : M.black()} position={[-L / 2 + 40 + i * 19, top + 0.2, 0]} />
      ))}

      {/* sticla laterală */}
      <mesh material={M.glass()} position={[0, 0, W / 2 - 1]}>
        <planeGeometry args={[L - 4, glassH]} />
      </mesh>

      {/* fața: sticlă (O11, H9) sau lamele de nuc peste plasă (North) */}
      {t.front === 'glass' ? (
        <mesh material={M.glass()} position={[L / 2 - 1, 0, 0]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[W - 4, glassH]} />
        </mesh>
      ) : (
        <group position-x={L / 2}>
          <Box size={[2, glassH, W - 20]} r={0} mat={M.plastic('#0d0d0e', 0.9)} position-x={-4} />
          {Array.from({ length: slats }, (_, i) => (
            <Box key={i} size={[9, glassH - 10, 8]} r={1.5} mat={M.plastic(i % 3 ? '#6e4527' : '#7a4d2c', 0.55)} position={[2, 0, (i - (slats - 1) / 2) * 13]} />
          ))}
          {/* butonul de pornire din alamă, sus pe față */}
          <mesh material={M.metal('#b8925a', 0.3)} position={[0, top - 24, W / 2 - 30]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[5, 5, 6, 24]} />
          </mesh>
        </group>
      )}

      {/* tava plăcii de bază și peretele din spate */}
      <Box size={[L - 20, glassH, 4]} r={0} mat={tray} position-z={-W / 2 + 4} />
      <Box size={[4, glassH, W - 10]} r={0} mat={tray} position-x={-L / 2 + 4} />
      <Interior t={t} />

      {theme === 'o11' && (
        <>
          {[-150, -10, 130].map((x) => (
            <group key={x} position={[x, bottom + 48, 10]} rotation-x={-Math.PI / 2}>
              <Fan size={120} depth={25} ring={ring} speed={7} frameMat={fanFrame} bladeMat={fanBlade} />
            </group>
          ))}
          {[-140, 0, 140].map((y) => (
            <group key={y} position={[L / 2 - 40, y + 20, 0]} rotation-y={-Math.PI / 2}>
              <Fan size={120} depth={25} ring={ring} speed={7} frameMat={fanFrame} bladeMat={fanBlade} />
            </group>
          ))}
          <mesh material={ring} position={[0, bottom + 40.2, W / 2 - 8]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[L - 30, 3]} />
          </mesh>
        </>
      )}
      {theme === 'north' &&
        [70, -90].map((y) => (
          <group key={y} position={[L / 2 - 30, y, 0]} rotation-y={Math.PI / 2}>
            <Fan size={140} depth={25} speed={6} frameMat={fanFrame} bladeMat={fanBlade} />
          </group>
        ))}
      {theme === 'h9' && (
        <>
          {[-130, 0, 130].map((x) => (
            <group key={x} position={[x, top - 40, 0]} rotation-x={Math.PI / 2}>
              <Fan size={120} depth={25} speed={7} frameMat={fanFrame} bladeMat={fanBlade} />
            </group>
          ))}
          <group position={[-L / 2 + 30, 100, 0]} rotation-y={Math.PI / 2}>
            <Fan size={120} depth={25} speed={7} frameMat={fanFrame} bladeMat={fanBlade} />
          </group>
        </>
      )}

      <mesh material={M.map(`case-badge:${theme}`, badge, { metalness: 0.6, roughness: 0.3 })} position={[L / 2 - 70, bottom + 20, W / 2 + 0.3]}>
        <planeGeometry args={[80, 20]} />
      </mesh>
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <mesh key={`${sx}${sz}`} material={M.rubber()} position={[sx * (L / 2 - 40), bottom - 5, sz * (W / 2 - 30)]}>
          <cylinderGeometry args={[14, 16, 10, 24]} />
        </mesh>
      ))}
    </group>
  )
}

export const CASE_SIZE = { o11: [522, 541, 304], north: [447, 479, 215], h9: [466, 505, 290] }
