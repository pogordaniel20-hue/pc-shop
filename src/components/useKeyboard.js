// Showroom-ul se folosește și din tastatură: săgeți pe raft, Enter deschide, Esc înapoi.
// Se mișcă doar prin piesele vizibile (după căutare și filtre).
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { builds, bySlug } from '../data/products'
import { selectVisible, useShop } from '../store/useShop'
import { wallCols } from '../three/layout'

// lista prin care navighezi pe pagina produsului: cea vizibilă, plus produsul curent dacă filtrele l-au scos
export function productRing(s, id) {
  const list = selectVisible(s)
  if (!id || list.some((p) => p.id === id)) return list
  const p = bySlug(id)
  return p ? [...list, p] : list
}

export function useKeyboard(route) {
  const navigate = useNavigate()
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return
      const s = useShop.getState()
      if (s.cartOpen) return

      if (route.mode === 'wall') {
        const list = selectVisible(s)
        const n = list.length
        if (!n) return
        const aspect = window.innerWidth / Math.max(200, window.innerHeight - 330)
        const cols = wallCols(aspect, n)
        const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]
        const at = list.findIndex((p) => p.id === s.focusId)
        if (step) {
          e.preventDefault()
          const cur = at < 0 ? (step > 0 ? -step : n - step) : at
          s.setFocusId(list[(((cur + step) % n) + n) % n].id)
        } else if (e.key === 'Enter' && at >= 0 && tag !== 'BUTTON' && tag !== 'A') {
          navigate(`/produs/${list[at].id}`)
        } else if (e.key === 'Escape') s.setFocusId(null)
      }

      if (route.mode === 'product' && route.id) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const ring = productRing(s, route.id)
          const n = ring.length
          const i = ring.findIndex((p) => p.id === route.id)
          const d = e.key === 'ArrowRight' ? 1 : -1
          navigate(`/produs/${ring[(i + d + n) % n].id}`, { replace: true })
        } else if (e.key === 'Escape') {
          s.setFocusId(route.id)
          navigate('/')
        }
      }

      if (route.mode === 'build' && route.index >= 0) {
        const n = builds.length
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const d = e.key === 'ArrowRight' ? 1 : -1
          navigate(`/pachet/${builds[(route.index + d + n) % n].id}`, { replace: true })
        } else if (e.key === 'Escape') navigate('/pachete')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [route.mode, route.id, route.index, navigate])
}
