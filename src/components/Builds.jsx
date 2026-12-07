// Vitrina de pachete și pagina unui pachet: piese compatibile, luate împreună cu reducere.
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { builds, buildBySlug, buildPrice, bySlug, lei, BUILD_DISCOUNT } from '../data/products'
import { useShop } from '../store/useShop'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Thumb, Price, EASE, fadeIn, itemIn, panelIn } from './ui'

export function BuildsOverlay() {
  return (
    <motion.section className="builds-ui" {...fadeIn}>
      <div className="wall-head">
        <h1>Pachete care se potrivesc.</h1>
        <p className="lead">Piese verificate să meargă împreună. Luat întreg, un pachet costă cu 5% mai puțin decât piesele separat.</p>
      </div>
      <nav className="sr-list" aria-label="Pachete">
        <ul>
          {builds.map((b) => (
            <li key={b.id}>
              <Link to={`/pachet/${b.id}`}>{b.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </motion.section>
  )
}

export function BuildPanel() {
  const { id } = useParams()
  const navigate = useNavigate()
  const b = buildBySlug(id)
  const add = useShop((s) => s.add)
  const setHovered = useShop((s) => s.setHovered)

  if (!b) return <Navigate to="/pachete" replace />

  const { sum, total } = buildPrice(b)
  const i = builds.indexOf(b)
  const next = builds[(i + 1) % builds.length]

  const addAll = () => add(b.id, { bundle: true })

  return (
    <motion.div className="pd" {...fadeIn}>
      <div className="pd-left">
        <Link to="/pachete" className="back">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /> Toate pachetele
        </Link>
        <AnimatePresence mode="wait">
          <motion.p
            key={b.id}
            className="pd-code"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE, delay: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            aria-hidden="true"
          >
            {b.code}
          </motion.p>
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.aside key={b.id} className="pd-panel" variants={panelIn} initial="initial" animate="animate" exit="exit" aria-labelledby="bd-name">
          <motion.p variants={itemIn} className="pd-brand">
            {b.code}
          </motion.p>
          <motion.h1 variants={itemIn} id="bd-name" className="pd-name">
            {b.name}
          </motion.h1>
          <motion.div variants={itemIn} className="bd-price">
            <Price value={total} className="pd-price" />
            <s>{lei(sum)}</s>
            <span className="save">−{Math.round(BUILD_DISCOUNT * 100)}% față de piese separate</span>
          </motion.div>
          <motion.p variants={itemIn} className="pd-line">
            {b.line}
          </motion.p>
          <motion.ul variants={itemIn} className="parts">
            {b.parts.map((pid) => {
              const p = bySlug(pid)
              return (
                <li key={pid}>
                  <Link
                    to={`/produs/${pid}`}
                    onMouseEnter={() => setHovered(pid)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(pid)}
                    onBlur={() => setHovered(null)}
                  >
                    <Thumb p={p} className="parts-thumb" />
                    <span className="parts-name">{p.name}</span>
                    <span className="parts-price tabular">{lei(p.price)}</span>
                  </Link>
                </li>
              )
            })}
          </motion.ul>
          <motion.button variants={itemIn} type="button" className="cta" whileTap={{ scale: 0.98 }} onClick={addAll}>
            <span>Adaugă pachetul în coș</span>
            <span className="cta-price">{lei(total)}</span>
          </motion.button>
          <motion.p variants={itemIn} className="stock">
            <span className="dot" aria-hidden="true" /> Toate piesele în stoc · garanție oficială
          </motion.p>
        </motion.aside>
      </AnimatePresence>

      <nav className="pd-nav" aria-label="Alte pachete">
        <span />
        <span className="pd-count tabular" aria-hidden="true">
          {String(i + 1).padStart(2, '0')} / {String(builds.length).padStart(2, '0')}
        </span>
        <button type="button" onClick={() => navigate(`/pachet/${next.id}`, { replace: true })} aria-label={`Următorul: ${next.name}`}>
          <span className="pd-nav-name">{next.name}</span>
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </nav>
    </motion.div>
  )
}
