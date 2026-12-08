// Alimentare mobilă: încărcătoare USB-C după modelele reale (cubul Apple cu soclul rotund al
// ștecherului EU, Samsung plat, Anker / Baseus / UGREEN GaN cu porturi C și A, ramă metalică
// și limbă de plastic) și baterii externe (porturi sus, LED-uri sau afișaj cu procent).
// Y = sus, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, label } from './kit'
import { Box, Boxes, Cyls } from './bits'
import { gloss } from './screens'

// porturi pe o față: listă [tip, a, b] în coordonatele feței; 'c' = USB-C, 'a' = USB-A.
// face 'z': fața din față (a = x, b = y); face 'y': fața de sus (a = x, b = z)
const PORT = { c: [8.4, 2.6], a: [12, 4.5] }
function portItems(list, face, at) {
  const frame = []
  const hole = []
  const tongue = []
  for (const [kind, a, b] of list) {
    const [pw, ph] = PORT[kind]
    const put = (arr, w, h, dep, off = 0, shift = 0) =>
      arr.push(face === 'z' ? [a, b + shift, at + off, w, h, dep] : [a, at + off, b + shift, w, dep, h])
    put(frame, pw + 0.9, ph + 0.9, 0.5, 0.05)
    put(hole, pw, ph, 0.6, 0.12)
    if (kind === 'a') put(tongue, pw - 1.4, 1.6, 0.7, 0.14, face === 'z' ? 0.9 : -0.9)
    else put(tongue, pw - 2.4, 0.6, 0.7, 0.14)
  }
  return { frame, hole, tongue }
}

function Ports({ list, face, at, tongueColor = '#3a3b40' }) {
  const p = useMemo(() => portItems(list, face, at), [list, face, at])
  return (
    <>
      <Boxes mat={M.nickel()} items={p.frame} />
      <Boxes mat={M.plastic('#050506', 0.7)} items={p.hole} />
      <Boxes mat={M.plastic(tongueColor, 0.5)} items={p.tongue} />
    </>
  )
}

// size: [lățime, înălțime, adâncime]; ports pe față ('z') sau sus ('y')
const CHARGERS = {
  apple20: { size: [45, 45, 25], color: '#f4f4f2', face: 'z', ports: [['c', 0, 0]], text: '', mark: '', socket: true, r: 9 },
  samsung45: { size: [48, 56, 22], color: '#1b1c1f', face: 'z', ports: [['c', 0, 8]], text: '45W', mark: 'SAMSUNG', r: 7 },
  anker65: { size: [36, 42, 35], color: '#e9e9ec', face: 'y', ports: [['c', 0, -9], ['c', 0, 0], ['a', 0, 9.5]], text: '65W', mark: 'anker', r: 6, top: true },
  baseus100: { size: [42, 62, 32], color: '#16171a', face: 'z', ports: [['c', 0, 18], ['c', 0, 9], ['a', 0, -1], ['a', 0, -11]], text: '100W', mark: 'Baseus', r: 6, tongue: '#3d8bff' },
  ugreen140: { size: [44, 74, 34], color: '#2a2b2f', face: 'z', ports: [['c', 0, 24], ['c', 0, 15], ['a', 0, 4]], text: '140W', mark: 'UGREEN', r: 7, tongue: '#e9e9ec' },
}

export function Charger({ theme = 'apple20' }) {
  const t = CHARGERS[theme] ?? CHARGERS.apple20
  const [w, h, d] = t.size
  const dark = lum(t.color) < 0.5
  const body = gloss(t.color, dark ? 0.5 : 0.3, 0.02)
  const back = -d / 2 - (t.socket ? 7 : 0)
  // pinii EU: Ø4,8 mm, 19 mm lungime, la 19 mm distanță
  const pins = useMemo(() => [-1, 1].map((s) => [s * 9.5, 0, back - 9.5, 2.4, 19]), [back])
  const tips = useMemo(() => [-1, 1].map((s) => [s * 9.5, 0, back - 19.2, 2.2, 0.6]), [back])
  const coil = useMemo(() => new THREE.TorusGeometry(30, 2.2, 10, 64), [])
  const face = M.map(
    `chg-face:${theme}`,
    label({
      key: `chg-face:${theme}`,
      w: 256,
      h: 256,
      lines: [
        ...(t.text ? [{ text: t.text, x: 0.5, y: 0.86, size: 0.1, weight: 600, align: 'center', color: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.45)', font: FONT }] : []),
        ...(t.mark ? [{ text: t.mark, x: 0.5, y: t.top ? 0.5 : 0.1, size: 0.11, weight: 600, align: 'center', track: 2, color: dark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.38)', font: FONT }] : []),
      ],
    }),
    { transparent: true },
  )
  const cableMat = M.plastic(dark ? '#1b1c1f' : '#f1f1ef', 0.55)
  return (
    <group>
      <group position-y={h / 2}>
        <Box size={[w, h, d]} r={t.r} mat={body} />
        {/* soclul rotund al ștecherului EU (Apple) */}
        {t.socket && (
          <mesh material={body} position-z={-d / 2 - 3.5} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[18, 18.5, 7, 48]} />
          </mesh>
        )}
        <Cyls mat={M.nickel()} items={pins} />
        <Cyls mat={M.nickel()} items={tips} />
        {(t.text || t.mark) && (
          <mesh material={face} position={t.top ? [0, 0, d / 2 + 0.05] : [0, 0, d / 2 + 0.05]}>
            <planeGeometry args={[w * 0.82, w * 0.82 * (h / w)]} />
          </mesh>
        )}
        <Ports list={t.ports} face={t.face} at={t.face === 'z' ? d / 2 : h / 2} tongueColor={t.tongue} />
      </group>
      {/* cablul USB-C strâns în colac, cu mufa */}
      <mesh geometry={coil} material={cableMat} position={[w / 2 + 40, 2.2, 0]} rotation-x={Math.PI / 2} />
      <mesh geometry={coil} material={cableMat} position={[w / 2 + 40, 6.6, 0]} rotation-x={Math.PI / 2} scale={0.88} />
      <Box size={[9, 6, 22]} r={2} mat={cableMat} position={[w / 2 + 40, 3, 34]} />
      <Box size={[8.2, 2.4, 6.6]} r={1} mat={M.nickel()} position={[w / 2 + 40, 3, 48]} />
    </group>
  )
}

const BANKS = {
  anker20: { size: [71, 158, 19], color: '#1b1c1f', mark: 'anker', cap: '20 000 mAh', ports: [['c', -15, 0], ['a', 0, 0], ['c', 15, 0]], leds: true },
  xiaomi10: { size: [71, 145, 14.5], color: '#d9dadc', mark: 'Mi', cap: '10 000 mAh', ports: [['a', -14, 0], ['c', 4, 0], ['a', 20, 0]], leds: true, metal: true },
  baseus20: { size: [69, 150, 26], color: '#2a2c33', mark: 'Baseus', cap: '20 000 mAh · 65W', ports: [['c', -18, -4], ['c', -6, -4], ['a', 9, -4], ['a', 22, -4]], screen: true, cable: true },
}

export function PowerBank({ theme = 'anker20' }) {
  const t = BANKS[theme] ?? BANKS.anker20
  const [w, h, d] = t.size
  const dark = lum(t.color) < 0.5
  const leds = useMemo(() => Array.from({ length: 4 }, (_, i) => [-6 + i * 4, -h / 2 + 16, d / 2 + 0.1, 0.9, 0.4]), [h, d])
  const face = M.map(
    `bank:${theme}`,
    label({
      key: `bank:${theme}`,
      w: 256,
      h: 512,
      lines: [
        { text: t.mark, x: 0.5, y: 0.45, size: 0.08, weight: 600, align: 'center', track: 2, color: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.45)', font: FONT },
        { text: t.cap, x: 0.5, y: 0.53, size: 0.03, weight: 500, align: 'center', color: dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.35)', font: FONT },
      ],
    }),
    { transparent: true },
  )
  // afișajul Baseus: procentul și puterea, pe fundal negru
  const screen = t.screen
    ? M.glow(`bank-scr:${theme}`, {
        emissiveMap: label({
          key: `bank-scr:${theme}`,
          w: 256,
          h: 128,
          bg: '#000',
          lines: [
            { text: '87%', x: 0.5, y: 0.45, size: 0.5, weight: 700, align: 'center', color: '#ffffff', font: FONT },
            { text: '45W ⇢', x: 0.5, y: 0.85, size: 0.2, weight: 600, align: 'center', color: '#ff8a3d', font: FONT },
          ],
        }),
        emissiveIntensity: 1.1,
      })
    : null
  return (
    <group position-y={h / 2}>
      <Box size={[w, h, d]} r={Math.min(d / 2 - 0.2, 8)} mat={t.metal ? M.metal(t.color, 0.3) : M.plastic(t.color, 0.5)} />
      {/* rama plastică a capetelor (Xiaomi are corp din aluminiu și capace din plastic) */}
      {t.metal && [-1, 1].map((s) => <Box key={s} size={[w + 0.2, 6, d + 0.2]} r={Math.min(d / 2 - 0.2, 6)} mat={M.plastic('#2a2b2f', 0.5)} position-y={s * (h / 2 - 3)} />)}
      <mesh material={face} position-z={d / 2 + 0.05}>
        <planeGeometry args={[w * 0.9, w * 1.8]} />
      </mesh>
      <Ports list={t.ports} face="y" at={h / 2} />
      {t.leds && <Cyls mat={M.glow('bank-led', { emissive: '#3d8bff', emissiveIntensity: 1.6 })} items={leds} />}
      {screen && (
        <>
          <Box size={[30, 15, 0.6]} r={0.29} mat={M.plastic('#000', 0.1)} position={[0, h * 0.28, d / 2]} />
          <mesh material={screen} position={[0, h * 0.28, d / 2 + 0.32]}>
            <planeGeometry args={[28, 14]} />
          </mesh>
        </>
      )}
      {/* cablul USB-C integrat, prins în lateral */}
      {t.cable && <Box size={[5, h * 0.7, 3.4]} r={1.6} mat={M.plastic('#15161a', 0.6)} position={[w / 2 + 1.2, -h * 0.05, 0]} />}
    </group>
  )
}

function lum(hex) {
  const n = parseInt(hex.slice(1), 16)
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255
}
