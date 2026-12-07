// Kituri de memorie: două module DDR5 cu radiator în culorile mărcii, difuzor RGB animat
// (unde modelul real îl are), PCB vizibil jos și 288 de contacte aurii cu cheia decalată.
// vengeance = Corsair alb, trident = G.Skill negru cu argintiu, fury = Kingston negru, jos.
// X = lungime, Y = înălțime. mm.
import { useMemo } from 'react'
import * as THREE from 'three'
import { M, extrude, label, pcb, planarUV, rgbStrip } from './kit'
import { Box, Fingers, rgbMat, useRgb } from './bits'

const L = 133.35
const PCB_H = 31.25

// profilul radiatorului: top = înălțimea muchiei de sus, step = treapta din mijloc
function spreaderShape(top, step, chamfer) {
  const s = new THREE.Shape()
  const w = L / 2 - 0.5
  s.moveTo(-w, -12)
  s.lineTo(w, -12)
  s.lineTo(w, top - chamfer)
  s.lineTo(w - chamfer, top)
  s.lineTo(w * 0.42, top)
  s.lineTo(w * 0.38, top - step)
  s.lineTo(-w * 0.38, top - step)
  s.lineTo(-w * 0.42, top)
  s.lineTo(-w + chamfer, top)
  s.lineTo(-w, top - chamfer)
  s.closePath()
  return s
}

const KITS = {
  vengeance: {
    top: 15, step: 2, chamfer: 5, bar: 7, edge: '#eceef0', barBody: '#f3f4f6', metal: 0.25,
    face: (g, w, h) => {
      g.fillStyle = '#eef0f2'
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'rgba(0,0,0,0.045)'
      g.beginPath()
      g.moveTo(w * 0.58, 0)
      g.lineTo(w, 0)
      g.lineTo(w, h)
      g.lineTo(w * 0.66, h)
      g.fill()
      // velele Corsair
      g.fillStyle = '#1b1c1f'
      const x = w * 0.08
      const y = h * 0.58
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + h * 0.18, y - h * 0.28, x + h * 0.06, y - h * 0.4)
      g.quadraticCurveTo(x + h * 0.32, y - h * 0.18, x + h * 0.28, y)
      g.closePath()
      g.fill()
    },
    lines: [
      { text: 'CORSAIR', x: 0.15, y: 0.47, size: 0.15, weight: 800, color: '#1b1c1f', track: 10 },
      { text: 'VENGEANCE RGB', x: 0.15, y: 0.66, size: 0.09, weight: 600, color: '#6b7078', track: 8 },
      { text: 'DDR5', x: 0.9, y: 0.6, size: 0.16, weight: 700, color: '#1b1c1f', align: 'right', track: 4 },
    ],
  },
  trident: {
    top: 17, step: 0, chamfer: 9, bar: 9, edge: '#c9ccd1', barBody: '#e8eaed', metal: 0.7,
    face: (g, w, h) => {
      // jumătate neagră mată, jumătate aluminiu periat, despărțite în diagonală
      g.fillStyle = '#141518'
      g.fillRect(0, 0, w, h)
      const grd = g.createLinearGradient(0, 0, w, 0)
      grd.addColorStop(0, '#b9bdc3')
      grd.addColorStop(1, '#e4e6e9')
      g.fillStyle = grd
      g.beginPath()
      g.moveTo(w * 0.52, 0)
      g.lineTo(w, 0)
      g.lineTo(w, h)
      g.lineTo(w * 0.44, h)
      g.fill()
      g.strokeStyle = 'rgba(0,0,0,0.08)'
      for (let y = 0; y < h; y += 3) {
        g.beginPath()
        g.moveTo(w * 0.44, y)
        g.lineTo(w, y)
        g.stroke()
      }
    },
    lines: [
      { text: 'G.SKILL', x: 0.06, y: 0.42, size: 0.14, weight: 800, color: '#e9ebee', track: 8 },
      { text: 'TRIDENT Z5 RGB', x: 0.06, y: 0.62, size: 0.085, weight: 600, color: '#9a9fa7', track: 6 },
      { text: 'DDR5', x: 0.94, y: 0.55, size: 0.15, weight: 700, color: '#2a2c30', align: 'right', track: 4 },
    ],
  },
  fury: {
    top: 7, step: 0, chamfer: 2, bar: 0, edge: '#16171a', barBody: null, metal: 0.45,
    face: (g, w, h) => {
      g.fillStyle = '#17181b'
      g.fillRect(0, 0, w, h)
      // fațete în V, ca pe FURY Beast
      g.fillStyle = 'rgba(255,255,255,0.05)'
      g.beginPath()
      g.moveTo(w * 0.35, 0)
      g.lineTo(w * 0.5, h)
      g.lineTo(w * 0.65, 0)
      g.fill()
    },
    lines: [
      { text: 'KINGSTON', x: 0.06, y: 0.42, size: 0.1, weight: 700, color: '#9aa0a8', track: 8 },
      { text: 'FURY', x: 0.06, y: 0.64, size: 0.2, weight: 800, color: '#eceef0', track: 6 },
      { text: 'BEAST  DDR5', x: 0.94, y: 0.6, size: 0.1, weight: 600, color: '#c3c7cd', align: 'right', track: 6 },
    ],
  },
}

function Stick({ k, face, rgb, pcbMat }) {
  const faceH = k.top + 12
  const geo = useMemo(() => planarUV(extrude(spreaderShape(k.top, k.step, k.chamfer), 3.2, 0.8, 3), L, faceH, 0, (k.top - 12) / 2), [k, faceH])
  const edge = M.plastic(k.edge, 0.4)
  return (
    <group>
      <Box size={[L, PCB_H, 1.2]} r={0} mat={pcbMat} position-y={-PCB_H / 2 + 4} />
      <mesh geometry={geo} material={[face, edge]} position-z={2.3} />
      <mesh geometry={geo} material={[face, edge]} position-z={-2.3} rotation-y={Math.PI} />
      {k.bar > 0 && (
        <>
          <Box size={[L - 14, k.bar, 5.6]} r={1.2} mat={M.plastic(k.barBody, 0.3)} position-y={k.top + k.bar / 2 - 2.5} />
          <mesh material={rgb} position={[0, k.top + k.bar - 2.45, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[L - 18, 4.4]} />
          </mesh>
          {[1, -1].map((s) => (
            <mesh key={s} material={rgb} position={[0, k.top + k.bar / 2 - 2, s * 2.85]} rotation-y={s > 0 ? 0 : Math.PI}>
              <planeGeometry args={[L - 18, k.bar * 0.6]} />
            </mesh>
          ))}
        </>
      )}
      <group position-y={-PCB_H + 4 + 3.2}>
        <Fingers count={144} pitch={0.85} w={0.55} h={4.2} thick={1.2} gap={{ at: 64, width: 2.4 }} />
      </group>
    </group>
  )
}

export default function RAM({ kit = 'vengeance' }) {
  const k = KITS[kit]
  const face = useMemo(() => {
    const map = label({ key: `ram-face:${kit}`, w: 2048, h: Math.round((2048 * (k.top + 12)) / L), draw: k.face, lines: k.lines })
    return new THREE.MeshStandardMaterial({ map, metalness: k.metal, roughness: 0.32 })
  }, [kit, k])
  const pcbMat = M.map('ram-pcb', pcb({ key: 'ram-pcb', base: '#0e1a12', trace: '#1b2e22', w: 1024, h: 256, density: 0.5 }), { roughness: 0.55 })
  const tex = rgbStrip('ram')
  useRgb(tex, 0.18)
  const rgb = rgbMat('ram', tex)
  return (
    <group>
      <group position-z={-6}>
        <Stick k={k} face={face} rgb={rgb} pcbMat={pcbMat} />
      </group>
      <group position-z={6}>
        <Stick k={k} face={face} rgb={rgb} pcbMat={pcbMat} />
      </group>
    </group>
  )
}

export const RAM_SIZE = { vengeance: [133.35, 51, 18], trident: [133.35, 55, 18], fury: [133.35, 39, 18] }
