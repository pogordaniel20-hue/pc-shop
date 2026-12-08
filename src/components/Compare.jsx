// Comparația: până la 3 produse unul lângă altul, pe aceleași rânduri de specificații.
// Bara de jos arată ce ai pus la comparat oriunde te afli în showroom.
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Scale, ShoppingBag, X } from 'lucide-react'
import { bySlug, catLabel, stockLabel } from '../data/products'
import { useShop } from '../store/useShop'
import { EASE, Price, Thumb, fadeIn } from './ui'

const useCompared = () => useShop((s) => s.compare).map(bySlug).filter(Boolean)

export function CompareBar({ route }) {
  const list = useCompared()
  const navigate = useNavigate()
  const { toggleCompare, clearCompare } = useShop.getState()
  const show = list.length > 0 && route.mode !== 'compare' && route.mode !== 'checkout'
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className={`cmp-bar${route.mode === 'product' ? ' is-raised' : route.mode === 'wall' ? ' is-wall' : ''}`}
          role="region"
          aria-label="Produse la comparat"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } }}
          exit={{ opacity: 0, y: 24, transition: { duration: 0.2 } }}
        >
          <ul>
            {list.map((p) => (
              <li key={p.id}>
                <Thumb p={p} />
                <button type="button" aria-label={`Scoate ${p.name} de la comparat`} onClick={() => toggleCompare(p.id)}>
                  <X size={12} strokeWidth={2} aria-hidden="true" />
                </button>
              </li>
            ))}
            {Array.from({ length: 3 - list.length }, (_, k) => (
              <li key={'e' + k} className="is-empty" aria-hidden="true" />
            ))}
          </ul>
          <button type="button" className="cmp-go" disabled={list.length < 2} onClick={() => navigate('/comparare')}>
            <Scale size={16} strokeWidth={1.7} aria-hidden="true" />
            {list.length < 2 ? 'Mai alege unul' : `Compară (${list.length})`}
          </button>
          <button type="button" className="cmp-clear" onClick={clearCompare}>
            Golește
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Compare() {
  const list = useCompared()
  const { toggleCompare, add } = useShop.getState()

  // rândurile: tot ce are măcar un produs, în ordinea în care apar
  const keys = []
  for (const p of list) for (const [k] of p.specs) if (!keys.includes(k)) keys.push(k)
  const val = (p, k) => p.specs.find(([kk]) => kk === k)?.[1] ?? '—'
  // cel mai mic preț, doar dacă prețurile chiar diferă
  const prices = list.map((p) => p.price)
  const best = new Set(prices).size > 1 ? Math.min(...prices) : null
  const same = (k) => list.length > 1 && list.every((p) => val(p, k) === val(list[0], k))

  return (
    <motion.section className="page cmp" {...fadeIn}>
      <div className="cmp-inner">
        <Link to="/" className="back">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /> Înapoi în showroom
        </Link>
        <h1>Compară</h1>
        {list.length === 0 ? (
          <p className="lead">Nu ai pus nimic la comparat. Deschide un produs și apasă pe cântar.</p>
        ) : (
          <>
            <p className="lead">Rândurile la care produsele diferă sunt scoase în evidență.</p>
            <div className="cmp-scroll">
              <table className="cmp-table">
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="sr-only">Specificație</span>
                    </th>
                    {list.map((p) => (
                      <th key={p.id} scope="col">
                        <div className="cmp-head">
                          <button type="button" className="cmp-x" aria-label={`Scoate ${p.name}`} onClick={() => toggleCompare(p.id)}>
                            <X size={14} strokeWidth={1.8} aria-hidden="true" />
                          </button>
                          <Link to={`/produs/${p.id}`} className="cmp-thumb">
                            <Thumb p={p} />
                          </Link>
                          <span className="cmp-kind">
                            {p.brand} · {catLabel(p.cat)}
                          </span>
                          <Link to={`/produs/${p.id}`} className="cmp-name">
                            {p.name}
                          </Link>
                          <button type="button" className="cmp-add" onClick={() => add(p.id)}>
                            <ShoppingBag size={15} strokeWidth={1.7} aria-hidden="true" /> În coș
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Preț</th>
                    {list.map((p) => (
                      <td key={p.id} className={p.price === best ? 'is-best' : ''}>
                        <Price value={p.price} />
                        {p.price === best && <span className="cmp-tag">cel mai mic</span>}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Stoc</th>
                    {list.map((p) => (
                      <td key={p.id}>{stockLabel(p.stock)}</td>
                    ))}
                  </tr>
                  {keys.map((k) => (
                    <tr key={k} className={same(k) ? 'is-same' : 'is-diff'}>
                      <th scope="row">{k}</th>
                      {list.map((p) => (
                        <td key={p.id}>{val(p, k)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </motion.section>
  )
}
