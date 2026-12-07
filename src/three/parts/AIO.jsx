// ARCTIC Liquid Freezer III 360: radiator de 398 × 120 × 38 mm cu trei ventilatoare P12,
// rezervoare la capete, două furtunuri îmbrăcate în plasă și pompa cu ventilatorul mic de
// 40 mm pentru VRM. Radiatorul stă vertical, ventilatoarele privesc spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, label } from './kit'
import { Box } from './bits'
import { Fan, Rotor, fanHub } from './Fan'

const L = 398
const H = 120
const T = 38

export default function AIO() {
  const core = useMemo(() => {
    // aripioarele radiatorului văzute din spate: linii fine dese
    const map = label({
      key: 'lf3-core',
      w: 2048,
      h: 640,
      bg: '#121315',
      draw: (g, w, h) => {
        g.strokeStyle = '#2a2c30'
        g.lineWidth = 2
        for (let x = 0; x < w; x += 6) {
          g.beginPath()
          g.moveTo(x, 0)
          g.lineTo(x, h)
          g.stroke()
        }
        g.fillStyle = '#0a0a0b'
        for (let y = h * 0.08; y < h; y += h * 0.105) g.fillRect(0, y, w, 6)
      },
    })
    return new THREE.MeshStandardMaterial({ map, metalness: 0.6, roughness: 0.5 })
  }, [])
  const tankMat = M.metal('#1a1b1e', 0.4)
  const pumpLabel = label({
    key: 'lf3-pump',
    w: 512,
    h: 512,
    bg: '#16171a',
    draw: (g, w, h) => {
      g.strokeStyle = 'rgba(255,255,255,0.08)'
      g.lineWidth = 6
      g.strokeRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84)
    },
    lines: [{ text: 'ARCTIC', x: 0.5, y: 0.86, size: 0.09, weight: 800, color: '#cfd3d8', align: 'center', track: 16 }],
  })
  const pumpTop = M.map('lf3-pump', pumpLabel, { metalness: 0.3, roughness: 0.45 })
  const sideLabel = label({
    key: 'lf3-side',
    w: 1024,
    h: 128,
    bg: '#17181b',
    lines: [{ text: 'LIQUID FREEZER III  360', x: 0.5, y: 0.52, size: 0.42, weight: 700, color: '#8f949b', align: 'center', track: 10 }],
  })
  const sideMat = M.map('lf3-side', sideLabel, { roughness: 0.5 })
  const hub = fanHub('arctic', 'ARCTIC', '#141416', '#cfd3d8')
  const tubeGeo = useMemo(
    () =>
      [-14, 14].map((dz) => {
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(L / 2 + 4, -20, dz),
          new THREE.Vector3(L / 2 + 40, -40, dz + 10),
          new THREE.Vector3(L / 2 - 30, -150, 40 + dz),
          new THREE.Vector3(70, -150, 40 + dz * 0.5),
        ])
        return new THREE.TubeGeometry(c, 48, 5.5, 12, false)
      }),
    [],
  )
  const sleeve = M.plastic('#0f0f10', 0.8)

  return (
    <group position-y={45}>
      {/* miezul radiatorului și rezervoarele de la capete */}
      <Box size={[L - 40, H, T]} r={0} mat={core} />
      {[1, -1].map((s) => (
        <Box key={s} size={[20, H + 2, T + 2]} r={2} mat={tankMat} position-x={s * (L / 2 - 10)} />
      ))}
      <mesh material={sideMat} position={[0, H / 2 + 0.05, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[L - 60, T - 6]} />
      </mesh>
      {/* trei ventilatoare P12 */}
      {[-120, 0, 120].map((x, i) => (
        <group key={x} position={[x, 0, T / 2 + 12.5]}>
          <Fan size={120} depth={25} blades={7} frameMat={M.black()} bladeMat={M.plastic('#141416', 0.45)} hubMat={M.black()} hubLabel={hub} speed={7 + i * 0.4} />
        </group>
      ))}
      {/* furtunurile spre pompă */}
      {tubeGeo.map((g, i) => (
        <mesh key={i} geometry={g} material={sleeve} />
      ))}
      {/* pompa cu ventilatorul VRM */}
      <group position={[40, -150, 40]}>
        <Box size={[78, 78, 46]} r={8} mat={M.satinBlack()} />
        <mesh material={pumpTop} position-z={23.1}>
          <planeGeometry args={[70, 70]} />
        </mesh>
        <group position={[0, 6, 24]}>
          <Rotor d={34} blades={7} bladeMat={M.plastic('#202125', 0.4)} hubMat={M.black()} speed={14} depth={6} />
        </group>
        <Box size={[60, 8, 52]} r={2} mat={M.steel()} position-y={-43} />
      </group>
    </group>
  )
}

export const AIO_SIZE = [398, 240, 90]
