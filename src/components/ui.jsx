// Piese mici refolosite: număr animat, miniatura produsului, animații de intrare.
import { useEffect, useRef } from 'react'
import { animate, useReducedMotion } from 'framer-motion'
import { lei } from '../data/products'
import { useShop } from '../store/useShop'

export function Price({ value, className }) {
  const ref = useRef(null)
  const prev = useRef(value)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduce) {
      el.textContent = lei(value)
      prev.current = value
      return
    }
    const c = animate(prev.current, value, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => (el.textContent = lei(Math.round(v))),
    })
    prev.current = value
    return () => c.stop()
  }, [value, reduce])
  return (
    <span ref={ref} className={className}>
      {lei(value)}
    </span>
  )
}

// miniatura: randarea 3D a produsului (făcută în fundal de scenă); până e gata,
// inițialele mărcii pe o placă întunecată
export function Thumb({ p, className = '' }) {
  const src = useShop((s) => s.thumbs[p.id])
  // randarea se cere doar când miniatura apare; modulul 3D se încarcă separat
  useEffect(() => {
    if (src) return
    import('../three/thumbs').then((m) => m.requestThumb(p.id, useShop.getState().setThumb))
  }, [src, p.id])
  return (
    <span className={`thumb ${className}${src ? ' is-ready' : ''}`} data-brand={p.brand.slice(0, 2).toUpperCase()}>
      {src && <img src={src} alt="" decoding="async" />}
    </span>
  )
}

// intrare/ieșire pentru panourile de peste scenă
export const EASE = [0.22, 1, 0.36, 1]
export const panelIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE, delay: 0.2, staggerChildren: 0.05, delayChildren: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: EASE } },
}
export const itemIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE } },
}
export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.36, ease: EASE, delay: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: EASE } },
}
