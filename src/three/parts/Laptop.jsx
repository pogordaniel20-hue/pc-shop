// Laptopuri deschise: baza cu tastatură (fiecare tastă e o piesă, într-un singur draw call),
// touchpad, porturi și picioare; capacul înclinat spre spate, cu ramă, ecran aprins, notch
// sau bărbie cu marcă și sigla pe spate. Opțional: iluminare RGB sub taste, TrackPoint roșu.
// X = lățime, Y = sus, Z = spre privitor. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { FONT, M, label, planarUV, roundRect } from './kit'
import { Box, Boxes } from './bits'
import { desktopScreen, glassBlack } from './screens'

const THEMES = {
  macbook: { W: 304, D: 215, T: 11.3, lidT: 4.2, shell: '#c9ccd1', keys: '#19191b', well: '#b3b6bb', notch: true, bezel: 5.5, pad: [0.42, 0.36], wall: ['#2f2a5c', '#0a0914', '#ff8a3d'] },
  macmidnight: { W: 304, D: 215, T: 11.3, lidT: 4.2, shell: '#2c3038', keys: '#101113', well: '#23262d', notch: true, bezel: 5.5, pad: [0.42, 0.36], wall: ['#16243d', '#05070c', '#4f8ef7'] },
  mbp: { W: 312.6, D: 221.2, T: 15.5, lidT: 5, shell: '#2e2f33', keys: '#0e0e10', well: '#26272b', notch: true, bezel: 5.5, pad: [0.4, 0.36], speakers: true, wall: ['#3d1d12', '#0a0605', '#ff6a2a'] },
  mbp16: { W: 355.7, D: 248.1, T: 16.8, lidT: 5, shell: '#c4c7cc', keys: '#141416', well: '#aeb1b6', notch: true, bezel: 5.5, pad: [0.4, 0.36], speakers: true, wall: ['#123a3a', '#040b0b', '#3ec7b4'] },
  xps: { W: 309.5, D: 209.7, T: 18, lidT: 5, shell: '#d0d3d7', deck: '#18181b', keys: '#0f0f11', well: '#18181b', bezel: 5, chin: 6, mark: 'DELL', pad: [0.36, 0.33], wall: ['#0e2a4a', '#04080e', '#3d8bff'] },
  zephyrus: { W: 354, D: 246, T: 17.4, lidT: 6, shell: '#8f9399', deck: '#3a3c41', keys: '#111214', well: '#2b2d31', bezel: 6, chin: 8, mark: 'ROG', rgb: '#ff8a3d', pad: [0.36, 0.3], speakers: true, wall: ['#3a0d0d', '#070303', '#ff3b3b'] },
  zenbook: { W: 312.4, D: 220.1, T: 14.9, lidT: 5, shell: '#1e3654', keys: '#0f1826', well: '#1a2e47', bezel: 6, chin: 9, mark: 'ASUS ZENBOOK', pad: [0.36, 0.33], wall: ['#173a5e', '#050b12', '#69b4ff'] },
  thinkpad: { W: 315.6, D: 222.5, T: 15.4, lidT: 5, shell: '#18191c', keys: '#0b0b0c', well: '#121315', bezel: 6.5, chin: 10, mark: 'ThinkPad', nub: true, pad: [0.3, 0.24], wall: ['#2a2a2a', '#080808', '#e0413a'] },
  legion: { W: 363.4, D: 261.5, T: 21.9, lidT: 7, shell: '#2b2d31', keys: '#111113', well: '#202226', bezel: 6.5, chin: 10, mark: 'LEGION', rgb: '#ffffff', numpad: true, pad: [0.3, 0.28], wall: ['#0d2a40', '#03080d', '#3ec7ff'] },
  spectre: { W: 313.5, D: 220.4, T: 17, lidT: 5, shell: '#23262d', keys: '#101114', well: '#1b1d22', bezel: 5.5, chin: 8, mark: 'hp', accent: '#c48a57', pad: [0.4, 0.32], wall: ['#3a2418', '#0b0705', '#d9975e'] },
  swift: { W: 312.9, D: 217.9, T: 14.9, lidT: 5, shell: '#b9c0c8', keys: '#1a1c20', well: '#a6adb5', bezel: 6, chin: 9, mark: 'acer', pad: [0.36, 0.32], wall: ['#17324a', '#05090e', '#78c0ff'] },
}

// tastatura: rânduri în unități de tastă; ultima tastă din rând umple până la 15 unități
const ROWS = [
  { depth: 0.62, keys: Array(15).fill(1) },
  { depth: 1, keys: [...Array(13).fill(1), 2] },
  { depth: 1, keys: [1.5, ...Array(12).fill(1), 1.5] },
  { depth: 1, keys: [1.75, ...Array(11).fill(1), 2.25] },
  { depth: 1, keys: [2.25, ...Array(10).fill(1), 2.75] },
  { depth: 1, keys: [1, 1, 1, 1.25, 'space', 1.25, 1, 1, 1] },
]

function keyboard(width, z0, y, { numpad = false }) {
  const cols = numpad ? 19 : 15
  const u = width / cols
  const gap = u * 0.1
  const items = []
  let z = z0
  for (const row of ROWS) {
    const fixed = row.keys.reduce((n, k) => n + (k === 'space' ? 0 : k), 0)
    const widths = row.keys.map((k) => (k === 'space' ? 15 - fixed : k))
    let x = -width / 2
    const dz = row.depth * u
    for (const k of widths) {
      items.push([x + (k * u) / 2, y, z + dz / 2, k * u - gap, 1, dz - gap])
      x += k * u
    }
    if (numpad) for (let i = 0; i < 4; i++) items.push([x + u * 0.5 + (i + 0.25) * u * 0.92, y, z + dz / 2, u * 0.92 - gap, 1, dz - gap])
    z += dz
  }
  return { items, depth: z - z0 }
}

export default function Laptop({ theme = 'macbook', shell, wall }) {
  const t = useMemo(() => {
    const b = THEMES[theme] ?? THEMES.macbook
    return { ...b, shell: shell ?? b.shell, wall: wall ?? b.wall }
  }, [theme, shell, wall])
  const { W, D, T, lidT, bezel } = t
  const chin = t.chin ?? 0
  const LH = D - 4 // înălțimea capacului

  const kb = useMemo(() => keyboard(W * 0.84, -D / 2 + 14, T + 0.55, { numpad: t.numpad }), [W, D, T, t.numpad])
  const geo = useMemo(() => {
    const sw = W - bezel * 2
    const sh = LH - bezel * 2 - chin
    return {
      bezel: new THREE.ShapeGeometry(roundRect(W - 1.2, LH - 1.2, 6), 12),
      screen: planarUV(new THREE.ShapeGeometry(roundRect(sw, sh, 3), 8), sw, sh),
      sw,
      sh,
    }
  }, [W, LH, bezel, chin])

  // porturi pe laturi și picioare de cauciuc
  const ports = useMemo(
    () => [
      [-W / 2 - 0.1, T * 0.45, -D * 0.25, 0.6, Math.min(3.2, T * 0.4), 9],
      [-W / 2 - 0.1, T * 0.45, -D * 0.25 + 14, 0.6, Math.min(3.2, T * 0.4), 9],
      [W / 2 + 0.1, T * 0.45, -D * 0.2, 0.6, Math.min(3.2, T * 0.4), 9],
      [W / 2 + 0.1, T * 0.45, -D * 0.2 + 14, 0.6, Math.min(5, T * 0.4), 12],
    ],
    [W, D, T],
  )
  const feet = useMemo(() => [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [sx * (W / 2 - 22), -0.4, sz * (D / 2 - 20), 18, 1, 6])), [W, D])
  const grilles = useMemo(() => {
    if (!t.speakers) return []
    const out = []
    const x0 = W * 0.42 + (W / 2 - W * 0.42) / 2
    for (const sx of [-1, 1]) for (let i = 0; i < 18; i++) for (let j = 0; j < 4; j++) out.push([sx * (x0 - 4 + j * 2.6), T + 0.05, -D / 2 + 16 + i * 4.8, 1.1, 0.1, 1.1])
    return out
  }, [t.speakers, W, D, T])

  const shellMat = M.metal(t.shell, 0.38)
  const deckMat = t.deck ? M.plastic(t.deck, 0.55) : shellMat
  const keyMat = M.plastic(t.keys, 0.62)
  const screenMat = desktopScreen(theme + (wall ? wall.join() : ''), 1280, Math.round((1280 * geo.sh) / geo.sw), t.wall)
  const padW = W * t.pad[0]
  const padD = D * t.pad[1]
  const markColor = lumHex(t.shell) > 0.5 ? 'rgba(20,20,24,0.6)' : 'rgba(255,255,255,0.72)'
  const backMark = t.mark
    ? M.map(`lap-mark:${theme}`, label({ key: `lap-mark:${theme}`, w: 1024, h: 256, lines: [{ text: t.mark, x: 0.5, y: 0.52, size: 0.46, weight: 600, align: 'center', track: t.mark.length > 6 ? 14 : 4, color: t.accent ?? markColor, font: FONT }] }), { transparent: true, metalness: 0.6, roughness: 0.2 })
    : null
  const chinMark = t.mark
    ? M.map(`lap-chin:${theme}`, label({ key: `lap-chin:${theme}`, w: 1024, h: 128, lines: [{ text: t.mark, x: 0.5, y: 0.55, size: 0.5, weight: 500, align: 'center', track: 6, color: 'rgba(200,200,206,0.55)', font: FONT }] }), { transparent: true })
    : null

  return (
    <group>
      {/* baza */}
      <Box size={[W, T, D]} r={Math.min(T / 2 - 0.2, 5)} mat={shellMat} position-y={T / 2} />
      {t.deck && <Box size={[W - 3, 0.4, D - 3]} r={0.2} mat={deckMat} position-y={T + 0.05} />}
      <mesh material={M.plastic(t.well, 0.7)} position={[0, T + 0.08, kb.items[0][2] - kb.items[0][5] / 2 + kb.depth / 2 - 1]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W * 0.84 * (t.numpad ? 1.08 : 1) + 6, kb.depth + 6]} />
      </mesh>
      {t.rgb && (
        <mesh material={M.glow(`kbrgb:${t.rgb}`, { emissive: t.rgb, emissiveIntensity: 1.2 })} position={[0, T + 0.1, kb.items[0][2] - kb.items[0][5] / 2 + kb.depth / 2 - 1]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[W * 0.84 * (t.numpad ? 1.08 : 1), kb.depth]} />
        </mesh>
      )}
      <Boxes mat={keyMat} items={kb.items} />
      {grilles.length > 0 && <Boxes mat={M.plastic('#050505', 0.8)} items={grilles} />}
      <Box size={[padW, 0.3, padD]} r={0.15} mat={M.plastic(lumHex(t.shell) > 0.5 ? '#bfc2c7' : '#2a2c31', 0.28)} position={[0, T + 0.1, D / 2 - padD / 2 - 9]} />
      {t.nub && (
        <mesh material={M.plastic('#d11f1f', 0.8)} position={[0, T + 1.2, kb.items[0][2] + kb.depth * 0.72]}>
          <cylinderGeometry args={[2.2, 2.2, 2, 16]} />
        </mesh>
      )}
      <Boxes mat={M.plastic('#060606', 0.6)} items={ports} />
      <Boxes mat={M.rubber()} items={feet} />

      {/* balamaua și capacul, înclinat cu ~108° față de bază */}
      <mesh material={M.metal(t.deck ?? '#1a1b1e', 0.4)} position={[0, T, -D / 2 + 3]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[T * 0.32, T * 0.32, W * 0.7, 20]} />
      </mesh>
      <group position={[0, T + 1, -D / 2 + 3]} rotation-x={-0.32}>
        <Box size={[W, LH, lidT]} r={Math.min(lidT / 2 - 0.1, 4)} mat={shellMat} position={[0, LH / 2, -lidT / 2]} />
        <mesh geometry={geo.bezel} material={glassBlack()} position={[0, LH / 2, 0.03]} />
        <mesh geometry={geo.screen} material={screenMat} position={[0, LH / 2 + chin / 2, 0.06]} />
        {t.notch && <Box size={[30, 7, 0.2]} r={2} mat={M.plastic('#000', 0.3)} position={[0, LH - bezel - 3.3, 0.1]} />}
        {chinMark && chin > 0 && (
          <mesh material={chinMark} position={[0, bezel + chin / 2 - 1, 0.08]}>
            <planeGeometry args={[chin * 7, chin * 0.875]} />
          </mesh>
        )}
        <mesh material={M.plastic('#000', 0.2)} position={[0, LH - bezel / 2, 0.08]}>
          <circleGeometry args={[1.2, 16]} />
        </mesh>
        {backMark && (
          <mesh material={backMark} position={[0, LH / 2, -lidT - 0.05]} rotation-y={Math.PI}>
            <planeGeometry args={[t.mark.length > 6 ? 90 : 60, t.mark.length > 6 ? 22.5 : 15]} />
          </mesh>
        )}
      </group>
    </group>
  )
}

function lumHex(hex) {
  const n = parseInt(hex.slice(1), 16)
  return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255
}
