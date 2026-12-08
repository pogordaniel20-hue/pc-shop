// Forme organice, fără cusături: superelipsoidul (de la elipsoid la „săpun” cu colțuri moi)
// și tubul cu rază variabilă și secțiune ovală, cu capete rotunjite (tije, benzi, perne).
// Grilele sunt închise, deci normalele ies netede peste tot.
import * as THREE from 'three'

const sp = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e)

// punct pe superelipsoid: eta = latitudinea (-π/2…π/2), om = longitudinea;
// e1 rotunjește silueta pe verticală, e2 secțiunea orizontală (1 = elipsă, <1 = mai pătrat)
export function superPoint(rx, ry, rz, e1, e2, eta, om, out = new THREE.Vector3()) {
  const ce = sp(Math.cos(eta), e1)
  return out.set(rx * ce * sp(Math.cos(om), e2), ry * sp(Math.sin(eta), e1), rz * ce * sp(Math.sin(om), e2))
}

// superelipsoid întreg sau o felie (from / to în latitudine), cu capac plat la tăietură;
// warp(v) poate deforma fiecare punct (ou, boabă, înclinare)
export function superEllipsoid(rx, ry, rz, { e1 = 1, e2 = 1, from = -Math.PI / 2, to = Math.PI / 2, capTop = false, capBottom = false, U = 64, V = 40, warp } = {}) {
  const pos = []
  const idx = []
  const v = new THREE.Vector3()
  for (let j = 0; j <= V; j++) {
    const eta = from + ((to - from) * j) / V
    for (let i = 0; i < U; i++) {
      superPoint(rx, ry, rz, e1, e2, eta, (i / U) * Math.PI * 2, v)
      warp?.(v)
      pos.push(v.x, v.y, v.z)
    }
  }
  for (let j = 0; j < V; j++)
    for (let i = 0; i < U; i++) {
      const a = j * U + i
      const b = j * U + ((i + 1) % U)
      const c = (j + 1) * U + i
      const d = (j + 1) * U + ((i + 1) % U)
      idx.push(a, c, b, b, c, d)
    }
  // capacele plate au vârfuri separate, ca să rămână plate la umbrire
  const cap = (row, up) => {
    const base = pos.length / 3
    let cx = 0
    let cy = 0
    let cz = 0
    for (let i = 0; i < U; i++) {
      const k = (row * U + i) * 3
      pos.push(pos[k], pos[k + 1], pos[k + 2])
      cx += pos[k] / U
      cy += pos[k + 1] / U
      cz += pos[k + 2] / U
    }
    pos.push(cx, cy, cz)
    const center = base + U
    for (let i = 0; i < U; i++) {
      const p = base + i
      const q = base + ((i + 1) % U)
      if (up) idx.push(center, q, p)
      else idx.push(center, p, q)
    }
  }
  if (capTop) cap(V, true)
  if (capBottom) cap(0, false)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// tub moale de-a lungul unei curbe prin puncte; radius(t) = [r1, r2] (secțiune ovală:
// r1 pe direcția T × up, r2 pe cea perpendiculară); capetele se închid rotund,
// iar closed face o buclă (perne, inele)
export function softTube(points, radius, { segments = 48, radial = 24, closed = false, up = [0, 0, 1] } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'centripetal')
  const L = curve.getLength()
  const upV = new THREE.Vector3(...up)
  const rings = closed ? segments : segments + 1
  const pos = []
  const idx = []
  const P = new THREE.Vector3()
  const T = new THREE.Vector3()
  const N = new THREE.Vector3()
  const B = new THREE.Vector3()
  for (let j = 0; j < rings; j++) {
    const t = j / segments
    curve.getPointAt(t, P)
    curve.getTangentAt(t, T)
    N.crossVectors(T, upV)
    if (N.lengthSq() < 1e-6) N.crossVectors(T, new THREE.Vector3(1, 0, 0))
    N.normalize()
    B.crossVectors(T, N).normalize()
    let [r1, r2] = radius(t)
    if (!closed) {
      // capetele: profil de sferă pe ultima porțiune, până la un punct
      const s = Math.min(t * L, (1 - t) * L)
      const rr = Math.max(r1, r2)
      if (s < rr) {
        const k = Math.sqrt(Math.max(0, 1 - Math.pow(1 - s / rr, 2)))
        r1 *= k
        r2 *= k
      }
    }
    for (let i = 0; i < radial; i++) {
      const a = (i / radial) * Math.PI * 2
      const c = Math.cos(a) * r1
      const s = Math.sin(a) * r2
      pos.push(P.x + N.x * c + B.x * s, P.y + N.y * c + B.y * s, P.z + N.z * c + B.z * s)
    }
  }
  for (let j = 0; j < segments; j++) {
    const j2 = closed ? (j + 1) % rings : j + 1
    for (let i = 0; i < radial; i++) {
      const a = j * radial + i
      const b = j * radial + ((i + 1) % radial)
      const c = j2 * radial + i
      const d = j2 * radial + ((i + 1) % radial)
      idx.push(a, b, c, b, d, c)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// puncte pe o elipsă (în planul YZ dacă plane = 'yz', altfel XY)
export function ellipse(a, b, n = 24, plane = 'yz') {
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2
    return plane === 'yz' ? [0, Math.sin(t) * b, Math.cos(t) * a] : [Math.cos(t) * a, Math.sin(t) * b, 0]
  })
}
