import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { bySlug, buildBySlug, BUILD_DISCOUNT, lei } from '../data/products'
import { useShop, cartTotal, cartCount, lineTotal } from '../store/useShop'
import { Minus, Plus, X } from 'lucide-react'
import { Thumb, Price, EASE } from './ui'

const FREE_SHIP = 5000

export function CartLines({ editable = true }) {
  const cart = useShop((s) => s.cart)
  const setQty = useShop((s) => s.setQty)
  return (
    <ul className="lines">
      <AnimatePresence initial={false}>
        {cart.map((it) => {
          const b = it.bundle ? buildBySlug(it.id) : null
          const p = b ? bySlug(b.parts[0]) : bySlug(it.id)
          if (!p) return null
          const name = b ? b.name : p.name
          const meta = b ? `Pachet, ${b.parts.length} piese, −${Math.round(BUILD_DISCOUNT * 100)}%` : `${p.brand} · ${p.option.values[it.opt]?.v}`
          return (
            <motion.li
              key={it.key}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="line"
            >
              <Thumb p={p} className="line-thumb" />
              <div className="line-info">
                <strong>{name}</strong>
                <span className="line-meta">
                  {meta}
                </span>
              </div>
              {editable ? (
                <div className="qty" role="group" aria-label={`Cantitate ${name}`}>
                  <button type="button" onClick={() => setQty(it.key, it.qty - 1)} aria-label="Scade">
                    <Minus size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                  <span className="tabular" aria-live="polite">
                    {it.qty}
                  </span>
                  <button type="button" onClick={() => setQty(it.key, it.qty + 1)} aria-label="Adaugă">
                    <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span className="tabular line-q">× {it.qty}</span>
              )}
              <span className="line-price tabular">{lei(lineTotal(it))}</span>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )
}

export function CartDrawer() {
  const open = useShop((s) => s.cartOpen)
  const setOpen = useShop((s) => s.setCartOpen)
  const total = useShop((s) => cartTotal(s.cart))
  const count = useShop((s) => cartCount(s.cart))
  const navigate = useNavigate()
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: EASE }}
          >
            <div className="drawer-head">
              <h2 id="cart-title">
                Coșul tău <span className="tabular">({count})</span>
              </h2>
              <button ref={closeRef} type="button" className="x" onClick={() => setOpen(false)} aria-label="Închide coșul">
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            {count === 0 ? (
              <div className="empty">
                <p>Coșul e gol.</p>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setOpen(false)
                    navigate('/')
                  }}
                >
                  Mergi la showroom
                </button>
              </div>
            ) : (
              <>
                <CartLines />
                <div className="drawer-foot">
                  <div className="sum">
                    <span>Total</span>
                    <Price value={total} className="sum-val" />
                  </div>
                  {/* bara spre livrarea gratuită: cât mai lipsește, cu umplere animată */}
                  <div className="ship">
                    <p className="fine">
                      {total >= FREE_SHIP ? 'Livrarea e gratuită' : <>Încă <strong className="tabular">{lei(FREE_SHIP - total)}</strong> până la livrare gratuită</>}
                    </p>
                    <span className="ship-bar" aria-hidden="true">
                      <motion.span initial={false} animate={{ scaleX: Math.min(1, total / FREE_SHIP) }} transition={{ duration: 0.5, ease: EASE }} />
                    </span>
                  </div>
                  <button
                    type="button"
                    className="cta"
                    onClick={() => {
                      setOpen(false)
                      navigate('/comanda')
                    }}
                  >
                    <span>Finalizează comanda</span>
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
