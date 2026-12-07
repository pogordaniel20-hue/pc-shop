// Alimentare mobilă: încărcătoare USB-C (cub cu pini EU pe spate, porturi și puterea pe
// față, cablu strâns lângă) și baterii externe (corp plat, porturi sus, LED-uri de nivel).
// Y = sus, fața spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, label } from './kit'
import { Box, Boxes, Cyls } from './bits'
import { gloss } from './screens'

const CHARGERS = {
  apple20: { size: [45, 45, 28], color: '#f4f4f2', ports: 1, text: '20W', mark: '' },
  samsung45: { size: [48, 56, 26], color: '#1b1c1f', ports: 1, text: '45W', mark: 'SAMSUNG' },
  anker65: { size: [36, 42, 35], color: '#e9e9ec', ports: 3, text: '65W', mark: 'anker' },
  baseus100: { size: [42, 62, 32], color: '#16171a', ports: 4, text: '100W', mark: 'Baseus' },
  ugreen140: { size: [44, 74, 34], color: '#2a2b2f', ports: 3, text: '140W', mark: 'UGREEN' },
}

export function Charger({ theme = 'apple20' }) {
  const t = CHARGERS[theme] ?? CHARGERS.apple20
  const [w, h, d] = t.size
  const dark = t.color < '#888888'
  const body = gloss(t.color, 0.35, 0.02)
  const ports = useMemo(() => Array.from({ length: t.ports }, (_, i) => [0, h * 0.28 - i * 9, d / 2 + 0.1, 9, 3.4, 1]), [t.ports, h, d])
  const pins = useMemo(() => [-1, 1].map((s) => [s * 9.5, -h * 0.05, -d / 2 - 9.5, 2.4, 19]), [h, d])
  const coil = useMemo(() => new THREE.TorusGeometry(30, 2.2, 10, 64), [])
  const face = M.map(
    `chg-face:${theme}`,
    label({
      key: `chg-face:${theme}`,
      w: 256,
      h: 256,
      lines: [
        { text: t.text, x: 0.5, y: 0.82, size: 0.12, weight: 600, align: 'center', color: dark ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.5)', font: FONT },
        ...(t.mark ? [{ text: t.mark, x: 0.5, y: 0.08, size: 0.1, weight: 600, align: 'center', track: 2, color: dark ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.38)', font: FONT }] : []),
      ],
    }),
    { transparent: true },
  )
  return (
    <group>
      <Box size={[w, h, d]} r={Math.min(w, d) * 0.18} mat={body} position-y={h / 2} />
      <mesh material={face} position={[0, h / 2, d / 2 + 0.05]}>
        <planeGeometry args={[w * 0.8, w * 0.8 * (h / w)]} />
      </mesh>
      <group position-y={h / 2}>
        <Boxes mat={M.plastic('#060606', 0.6)} items={ports} />
        <Cyls mat={M.nickel()} items={pins} />
      </group>
      <mesh geometry={coil} material={M.plastic(dark ? '#1b1c1f' : '#f1f1ef', 0.55)} position={[w / 2 + 40, 2.2, 0]} rotation-x={Math.PI / 2} />
      <mesh geometry={coil} material={M.plastic(dark ? '#1b1c1f' : '#f1f1ef', 0.55)} position={[w / 2 + 40, 6.6, 0]} rotation-x={Math.PI / 2} scale={0.88} />
    </group>
  )
}

const BANKS = {
  anker20: { size: [71, 158, 19], color: '#1b1c1f', mark: 'anker', cap: '20 000 mAh' },
  xiaomi10: { size: [71, 145, 14.5], color: '#d9dadc', mark: 'Mi', cap: '10 000 mAh' },
  baseus20: { size: [69, 150, 26], color: '#2a2c33', mark: 'Baseus', cap: '20 000 mAh · 65W', screen: true },
}

export function PowerBank({ theme = 'anker20' }) {
  const t = BANKS[theme] ?? BANKS.anker20
  const [w, h, d] = t.size
  const dark = t.color < '#888888'
  const ports = useMemo(() => [[-16, h / 2 + 0.1, 0, 9, 1, 3.4], [0, h / 2 + 0.1, 0, 12.5, 1, 5], [16, h / 2 + 0.1, 0, 9, 1, 3.4]], [h])
  const leds = useMemo(() => Array.from({ length: 4 }, (_, i) => [-6 + i * 4, -h / 2 + 18, d / 2 + 0.1, 0.9, 0.4]), [h, d])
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
  return (
    <group position-y={h / 2}>
      <Box size={[w, h, d]} r={Math.min(d / 2 - 0.2, 8)} mat={M.plastic(t.color, 0.5)} />
      <mesh material={face} position-z={d / 2 + 0.05}>
        <planeGeometry args={[w * 0.9, w * 1.8]} />
      </mesh>
      <Boxes mat={M.plastic('#060606', 0.6)} items={ports} />
      <Cyls mat={M.glow('bank-led', { emissive: '#3d8bff', emissiveIntensity: 1.6 })} items={leds} />
      {t.screen && (
        <mesh material={M.glow('bank-scr', { emissive: '#ff8a3d', emissiveIntensity: 0.9 })} position={[0, h * 0.25, d / 2 + 0.06]}>
          <planeGeometry args={[24, 10]} />
        </mesh>
      )}
    </group>
  )
}
