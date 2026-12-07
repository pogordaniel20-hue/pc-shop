// Coolere cu aer. u14s = Noctua NH-U14S TR5-SP6: un turn nichelat, ventilator NF-A15 bej
// cu palete maro, bază mare pentru sTR5. ak620 = DeepCool AK620: două turnuri negre,
// două ventilatoare de 120 mm (unul între turnuri), heatpipe-uri în U.
// X = lățime, Y = înălțime, ventilatorul din față privește spre +z. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, extrude, label } from './kit'
import { Box, Stack } from './bits'
import { Fan, fanHub } from './Fan'

// o aripioară: plăcuță cu muchia din față ușor ondulată
function planarFin(W, D) {
  const s = new THREE.Shape()
  const w = W / 2
  const d = D / 2
  s.moveTo(-w, -d)
  s.lineTo(w, -d)
  s.lineTo(w, d)
  for (let i = 0; i <= 12; i++) s.lineTo(w - (i / 12) * W, d - (i % 2 ? 2.2 : 0))
  s.closePath()
  const g = extrude(s, 0.9, 0, 1)
  g.rotateX(-Math.PI / 2)
  return g
}

function Tower({ W, H, D, z = 0, finMat, capMat, capSide }) {
  const fin = useMemo(() => planarFin(W, D), [W, D])
  return (
    <group position-z={z}>
      <Stack geo={fin} mat={finMat} count={Math.floor((H - 10) / 4.6)} step={4.6} axis="y" offset={[0, 2, 0]} />
      <Box size={[W, 2.4, D]} r={0.8} mat={capSide} position-y={H / 2 - 2} />
      <mesh material={capMat} position-y={H / 2 - 0.75} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W - 6, D - 5]} />
      </mesh>
    </group>
  )
}

function Pipe({ pts, r = 3.1, mat }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 12, false), [pts, r])
  return <mesh geometry={geo} material={mat} />
}

function capTexture(key, bg, ink, text, ring) {
  return label({
    key,
    w: 1024,
    h: 360,
    bg,
    draw: (g, w, h) => {
      if (!ring) return
      g.strokeStyle = ink
      g.lineWidth = 8
      g.beginPath()
      g.arc(w / 2, h * 0.45, h * 0.2, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = ink
      g.beginPath()
      g.arc(w / 2, h * 0.45, h * 0.07, 0, Math.PI * 2)
      g.fill()
    },
    lines: [{ text, x: 0.5, y: ring ? 0.86 : 0.5, size: ring ? 0.12 : 0.2, weight: 700, color: ink, align: 'center', track: ring ? 6 : 22 }],
  })
}

function NoctuaU14S() {
  const W = 150
  const H = 165
  const D = 52
  const capMat = M.map('noctua-cap', capTexture('noctua-cap', '#cdd0d4', '#8f949a', 'noctua', true), { metalness: 0.9, roughness: 0.28 })
  const pipeX = [-50, -30, -10, 10, 30, 50]
  const beige = M.plastic('#d9c4a3', 0.55)
  const brown = M.plastic('#6a4633', 0.5)
  const hub = fanHub('noctua', 'noctua', '#d9c4a3', '#6a4633')
  const top = -H / 2 + 6
  return (
    <group>
      <Tower W={W} H={H} D={D} finMat={M.nickel()} capMat={capMat} capSide={M.nickel()} />
      {pipeX.map((x, i) => (
        <mesh key={x} material={M.nickel()} position={[x, H / 2 + 1, i % 2 ? 9 : -9]}>
          <cylinderGeometry args={[3.2, 3.2, 6, 20]} />
        </mesh>
      ))}
      {pipeX.map((x, i) => {
        const z = i % 2 ? 9 : -9
        return (
          <Pipe
            key={x}
            mat={M.nickel()}
            pts={[
              [x, top + 40, z],
              [x, top, z],
              [x * 0.55, top - 16, z * 0.6],
              [x * 0.32, -H / 2 - 20, z * 0.5],
            ]}
          />
        )
      })}
      <group position-y={-H / 2 - 22}>
        <Box size={[78, 12, 62]} r={1.5} mat={M.nickel()} />
        <Box size={[70, 3, 70]} r={1} mat={M.copper()} position-y={-7} />
        <Box size={[100, 4, 18]} r={1.5} mat={M.steel()} position-y={7} />
      </group>
      <group position={[0, 2, D / 2 + 13.5]}>
        <Fan size={140} depth={25} blades={7} frameMat={beige} bladeMat={brown} hubMat={beige} hubLabel={hub} pads={M.plastic('#5b3a2a', 0.8)} speed={6} />
      </group>
    </group>
  )
}

function DeepcoolAK620() {
  const W = 128
  const H = 140
  const D = 46
  const gap = 27
  const zA = D / 2 + gap / 2
  const capMat = M.map('ak620-cap', capTexture('ak620-cap', '#1c1d20', '#9ea3aa', 'DEEPCOOL', false), { metalness: 0.85, roughness: 0.32 })
  const finMat = M.metal('#1e1f22', 0.4)
  const pipeMat = M.metal('#2a2b2e', 0.25)
  const pipeX = [-37, -22, -7, 7, 22, 37]
  const base = -H / 2 - 18
  const hub = fanHub('ak620', 'DEEPCOOL', '#141416', '#8d939a')
  return (
    <group>
      <Tower W={W} H={H} D={D} z={-zA} finMat={finMat} capMat={capMat} capSide={M.metal('#16171a', 0.35)} />
      <Tower W={W} H={H} D={D} z={zA} finMat={finMat} capMat={capMat} capSide={M.metal('#16171a', 0.35)} />
      {/* heatpipe-urile în U: intră într-un turn, trec prin bază și urcă în celălalt */}
      {pipeX.map((x, i) => {
        const off = i % 2 ? 6 : -6
        return (
          <Pipe
            key={x}
            mat={pipeMat}
            pts={[
              [x, H / 2 - 4, -zA + off],
              [x, -H / 2 + 4, -zA + off],
              [x * 0.7, base + 6, -10],
              [x * 0.7, base + 6, 10],
              [x, -H / 2 + 4, zA + off],
              [x, H / 2 - 4, zA + off],
            ]}
          />
        )
      })}
      {pipeX.map((x, i) =>
        [-zA, zA].map((z) => (
          <mesh key={`${x}${z}`} material={pipeMat} position={[x, H / 2 + 1.5, z + (i % 2 ? 6 : -6)]}>
            <cylinderGeometry args={[3.2, 3.2, 3, 20]} />
          </mesh>
        )),
      )}
      <group position-y={base}>
        <Box size={[52, 10, 44]} r={1.5} mat={M.nickel()} />
        <Box size={[40, 3, 40]} r={1} mat={M.copper()} position-y={-6} />
        <Box size={[90, 3, 14]} r={1} mat={M.metal('#2a2b2e', 0.3)} position-y={6.5} />
      </group>
      {/* ventilatoarele FK120: unul între turnuri, unul în față */}
      <group position={[0, 0, 0]}>
        <Fan size={120} depth={25} blades={9} frameMat={M.black()} bladeMat={M.plastic('#18191c', 0.45)} hubMat={M.black()} hubLabel={hub} speed={7} />
      </group>
      <group position={[0, 0, zA + D / 2 + 13.5]}>
        <Fan size={120} depth={25} blades={9} frameMat={M.black()} bladeMat={M.plastic('#18191c', 0.45)} hubMat={M.black()} hubLabel={hub} speed={7} />
      </group>
    </group>
  )
}

export default function Cooler({ variant = 'u14s' }) {
  return variant === 'ak620' ? <DeepcoolAK620 /> : <NoctuaU14S />
}

export const COOLER_SIZE = { u14s: [150, 200, 92], ak620: [128, 160, 150] }
