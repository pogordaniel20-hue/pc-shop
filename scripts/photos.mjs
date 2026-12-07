// Pregătește fotografiile produselor (Wikimedia Commons) pentru vitrină.
// Folosire: node scripts/photos.mjs <folder-cu-surse>   (fișiere <id>.src, PNG sau JPG)
//
// Toate pozele ies la fel: produsul pe alb curat (#fff), centrat, cu aceeași margine.
// În scenă poza se desenează cu blending „multiply” peste nișa luminată, deci albul dispare
// și rămâne doar produsul cu umbra lui, fără decupaj manual.
//  - sursele transparente primesc o umbră moale sub produs, apoi se pun pe alb;
//  - sursele pe fundal deschis sunt aduse la alb: fiecare canal se împarte la culoarea fundalului.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const SRC = process.argv[2]
const OUT = path.resolve('public/img/products')
const SIZE = 1000 // latura maximă a produsului
const PAD = 0.06

// tăieturi din sursă (fracții din lățime/înălțime), unde poza are obiecte străine la margine
const CROP = {
  'threadripper-7970x': { right: 0.09 },
}

fs.mkdirSync(OUT, { recursive: true })

async function prepare(id, file) {
  let img = sharp(file).rotate()
  const meta = await img.metadata()
  const cr = CROP[id]
  if (cr) {
    const cw = Math.round(meta.width * (1 - (cr.left ?? 0) - (cr.right ?? 0)))
    const ch = Math.round(meta.height * (1 - (cr.top ?? 0) - (cr.bottom ?? 0)))
    img = sharp(await img.extract({ left: Math.round(meta.width * (cr.left ?? 0)), top: Math.round(meta.height * (cr.top ?? 0)), width: cw, height: ch }).toBuffer())
  }
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info

  // transparentă = colțurile au alfa 0
  const corner = [0, w - 1, (h - 1) * w, h * w - 1].map((k) => data[k * 4 + 3])
  const transparent = meta.hasAlpha && corner.every((a) => a < 8)

  let flat
  if (transparent) {
    const trimmed = await sharp(data, { raw: info }).trim({ threshold: 1 }).png().toBuffer()
    const t = await sharp(trimmed).metadata()
    const pad = Math.round(Math.max(t.width, t.height) * 0.08)
    // umbra: silueta produsului, turtită, estompată, așezată sub el
    const alpha = await sharp(trimmed).extractChannel(3).raw().toBuffer()
    const sh = Buffer.alloc(t.width * t.height * 4)
    for (let k = 0; k < t.width * t.height; k++) { sh[k * 4 + 3] = Math.round(alpha[k] * 0.22) }
    const shadow = await sharp(sh, { raw: { width: t.width, height: t.height, channels: 4 } })
      .resize(t.width, Math.round(t.height * 0.25), { fit: 'fill' })
      .png().toBuffer()
    const W = t.width + pad * 2
    const H = t.height + pad * 2
    const shadowLayer = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: shadow, left: pad + 6, top: pad + t.height - Math.round(t.height * 0.16) }])
      .png().toBuffer()
    const blurred = await sharp(shadowLayer).blur(Math.max(8, t.width * 0.025)).png().toBuffer()
    flat = await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } })
      .composite([{ input: blurred }, { input: trimmed, left: pad, top: pad }])
      .png().toBuffer()
  } else {
    // culoarea fundalului = media marginii; câștig per canal ca ea să devină alb
    const c = [0, 0, 0]
    let n = 0
    const add = (k) => { c[0] += data[k * 4]; c[1] += data[k * 4 + 1]; c[2] += data[k * 4 + 2]; n++ }
    for (let x = 0; x < w; x++) { add(x); add((h - 1) * w + x) }
    for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1) }
    const gain = c.map((v) => 255 / Math.max(1, (v / n) * 0.985))
    const out = Buffer.alloc(w * h * 3)
    for (let k = 0; k < w * h; k++) {
      for (let ch = 0; ch < 3; ch++) out[k * 3 + ch] = Math.min(255, Math.round(data[k * 4 + ch] * gain[ch]))
    }
    const norm = await sharp(out, { raw: { width: w, height: h, channels: 3 } })
      .trim({ background: '#ffffff', threshold: 18 })
      .png().toBuffer()
    const t = await sharp(norm).metadata()
    const pad = Math.round(Math.max(t.width, t.height) * PAD)
    flat = await sharp(norm).extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#ffffff' }).png().toBuffer()
  }

  const dest = path.join(OUT, `${id}.webp`)
  await sharp(flat).resize(SIZE, SIZE, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 86, effort: 5 }).toFile(dest)
  const m = await sharp(dest).metadata()
  return { id, w: m.width, h: m.height, transparent }
}

const result = []
for (const f of fs.readdirSync(SRC).filter((f) => f.endsWith('.src'))) {
  const r = await prepare(f.slice(0, -4), path.join(SRC, f))
  console.log(r)
  result.push(r)
}
// raportul de aspect al fiecărei poze, pentru planurile din scenă
fs.writeFileSync(path.resolve('src/data/photos.json'), JSON.stringify(Object.fromEntries(result.map((r) => [r.id, +(r.w / r.h).toFixed(4)])), null, 1) + '\n')
