// Pagina produsului: camera a zburat deja la raft; în stânga scrie mare ce piesă e și de la cine,
// în dreapta e cartela cu prețul, opțiunile, stocul și piesele compatibile.
import { useEffect } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Heart, Link2, RotateCcw, Scale, ShieldCheck, Truck } from 'lucide-react'
import { bySlug, catLabel, compatibleWith, lei, optionPrice, stockLabel, variantLabel, variantShade, variantsOf } from '../data/products'
import { useShop, useVariant, useVisible } from '../store/useShop'
import { Price, Thumb, panelIn, itemIn, fadeIn, EASE } from './ui'

const stockLevel = (n) => (n <= 0 ? 'out' : n <= 3 ? 'low' : 'ok')

export function ProductPanel() {
  const { id } = useParams()
  const navigate = useNavigate()
  const p = bySlug(id)
  const v = useVariant(id)
  const visible = useVisible()
  const fav = useShop((s) => s.favorites.includes(id))
  const recentIds = useShop((s) => s.recent)
  const inCompare = useShop((s) => s.compare.includes(id))
  const { setVariant, add, toggleFav, setFocusId, notify, pushRecent, toggleCompare } = useShop.getState()
  // istoricul „văzute recent” se actualizează la fiecare produs deschis
  useEffect(() => {
    if (p) pushRecent(p.id)
  }, [p, pushRecent])
  if (!p) return <Navigate to="/" replace />

  // navighezi prin ce vezi pe perete; produsul curent rămâne în listă chiar dacă filtrele l-au scos
  const ring = visible.some((q) => q.id === p.id) ? visible : [...visible, p]
  const i = ring.indexOf(p)
  const n = ring.length
  const prev = ring[(i - 1 + n) % n]
  const next = ring[(i + 1) % n]
  const price = optionPrice(p, v.opt)
  const kind = catLabel(p.cat)
  const compat = compatibleWith(p).slice(0, 4)
  const recent = recentIds.filter((x) => x !== p.id).map(bySlug).filter(Boolean).slice(0, 4)
  const monthly = Math.ceil(price / 12)
  const siblings = variantsOf(p)
  const share = () => {
    const url = window.location.href
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => notify('Linkul produsului e copiat'), () => notify(url))
    else notify(url)
  }
  const buyNow = () => {
    add(p.id, { opt: v.opt })
    navigate('/comanda')
  }

  return (
    <motion.div className="pd" {...fadeIn}>
      <div className="pd-left">
        <Link to="/" className="back" onClick={() => setFocusId(p.id)}>
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /> Toate componentele
        </Link>
        <AnimatePresence mode="wait">
          <motion.div
            key={p.id}
            className="pd-hero"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE, delay: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            aria-hidden="true"
          >
            <p className="pd-hero-kind">
              {kind} <span>· {p.code}</span>
            </p>
            <p className="pd-hero-brand">{p.brand}</p>
            <p className="pd-hero-name">{p.name}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.aside key={p.id} className="pd-panel" variants={panelIn} initial="initial" animate="animate" exit="exit" aria-labelledby="pd-name">
          <motion.div variants={itemIn} className="pd-top">
            <p className="pd-brand">
              <strong>{p.brand}</strong> · {kind}
            </p>
            <span className="pd-actions">
            <button
              type="button"
              className={`fav${inCompare ? ' is-on' : ''}`}
              aria-pressed={inCompare}
              aria-label={inCompare ? 'Scoate de la comparat' : 'Pune la comparat'}
              title="Compară"
              onClick={() => toggleCompare(p.id)}
            >
              <Scale size={17} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button type="button" className="fav" aria-label="Copiază linkul produsului" onClick={share}>
              <Link2 size={17} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`fav${fav ? ' is-on' : ''}`}
              aria-pressed={fav}
              aria-label={fav ? 'Scoate de la favorite' : 'Pune la favorite'}
              onClick={() => toggleFav(p.id)}
            >
              <Heart size={18} strokeWidth={1.6} aria-hidden="true" />
            </button>
            </span>
          </motion.div>
          <motion.h1 variants={itemIn} id="pd-name" className="pd-name">
            <span className="sr-only">{p.brand} </span>
            {p.name}
          </motion.h1>
          <motion.div variants={itemIn}>
            <Price value={price} className="pd-price" />
            <p className="pd-rate">
              sau <strong className="tabular">{lei(monthly)}</strong> / lună, 12 rate fără dobândă
            </p>
          </motion.div>
          <motion.p variants={itemIn} className="pd-line">
            {p.line}
          </motion.p>

          {siblings.length > 0 && (
            <motion.div variants={itemIn} className="opt variants">
              <p className="variants-h">
                Variantă: <strong>{variantLabel(p)}</strong>
              </p>
              <div className="pills">
                {siblings.map((q) => {
                  const shade = variantShade(q)
                  return (
                    <Link key={q.id} to={`/produs/${q.id}`} replace className={`pill variant${q.id === p.id ? ' is-on' : ''}`} aria-current={q.id === p.id ? 'true' : undefined}>
                      {shade && <span className="swatch" style={{ background: shade }} aria-hidden="true" />}
                      {variantLabel(q)}
                    </Link>
                  )
                })}
              </div>
            </motion.div>
          )}

          {p.option.values.length > 1 && (
            <motion.fieldset variants={itemIn} className="opt">
              <legend>{p.option.label}</legend>
              <div className="pills">
                {p.option.values.map((o, k) => (
                  <label key={o.v} className={`pill${v.opt === k ? ' is-on' : ''}`}>
                    <input type="radio" name="opt" checked={v.opt === k} onChange={() => setVariant(p.id, { opt: k })} />
                    {o.v}
                  </label>
                ))}
              </div>
            </motion.fieldset>
          )}

          <motion.div variants={itemIn} className="buy">
            <motion.button type="button" className="cta" whileTap={{ scale: 0.98 }} onClick={() => add(p.id, { opt: v.opt })}>
              <span>Adaugă în coș</span>
              <span className="cta-price">
                <Price value={price} />
              </span>
            </motion.button>
            <button type="button" className="buy-now" onClick={buyNow}>
              Cumpără acum
            </button>
          </motion.div>
          <motion.p variants={itemIn} className={`stock is-${stockLevel(p.stock)}`}>
            <span className="dot" aria-hidden="true" /> {stockLabel(p.stock)} · livrare în 24 h în toată Moldova
          </motion.p>
          <motion.ul variants={itemIn} className="trust" aria-label="Garanții">
            <li>
              <ShieldCheck size={16} strokeWidth={1.6} aria-hidden="true" /> Garanție 24 luni
            </li>
            <li>
              <RotateCcw size={16} strokeWidth={1.6} aria-hidden="true" /> Retur 14 zile
            </li>
            <li>
              <Truck size={16} strokeWidth={1.6} aria-hidden="true" /> {price >= 5000 ? 'Livrare gratuită' : 'Livrare 49 lei'}
            </li>
          </motion.ul>

          <motion.dl variants={itemIn} className="specs">
            <div>
              <dt>Producător</dt>
              <dd>{p.brand}</dd>
            </div>
            {p.specs.map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </motion.dl>

          {compat.length > 0 && (
            <motion.section variants={itemIn} className="compat" aria-labelledby="compat-h">
              <h2 id="compat-h">Merge cu</h2>
              <ul>
                {compat.map((q) => (
                  <li key={q.id}>
                    <Link to={`/produs/${q.id}`} replace>
                      <Thumb p={q} />
                      <span className="compat-text">
                        <span className="compat-brand">
                          {q.brand} · {catLabel(q.cat)}
                        </span>
                        <span className="compat-name">{q.name}</span>
                      </span>
                      <Price value={q.price} className="compat-price" />
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}

          {recent.length > 0 && (
            <motion.section variants={itemIn} className="compat" aria-labelledby="recent-h">
              <h2 id="recent-h">Văzute recent</h2>
              <ul>
                {recent.map((q) => (
                  <li key={q.id}>
                    <Link to={`/produs/${q.id}`} replace>
                      <Thumb p={q} />
                      <span className="compat-text">
                        <span className="compat-brand">
                          {q.brand} · {catLabel(q.cat)}
                        </span>
                        <span className="compat-name">{q.name}</span>
                      </span>
                      <Price value={q.price} className="compat-price" />
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.section>
          )}

          <motion.p variants={itemIn} className="credit">
            Trage de model ca să-l rotești. Modelat 3D după dimensiunile reale.
          </motion.p>
        </motion.aside>
      </AnimatePresence>

      {n > 1 && (
        <nav className="pd-nav" aria-label="Alte componente">
          <button type="button" onClick={() => navigate(`/produs/${prev.id}`, { replace: true })} aria-label={`Înapoi: ${prev.brand} ${prev.name}`}>
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
            <span className="pd-nav-name">
              <em>{prev.brand}</em> {prev.name}
            </span>
          </button>
          <span className="pd-count tabular" aria-hidden="true">
            {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </span>
          <button type="button" onClick={() => navigate(`/produs/${next.id}`, { replace: true })} aria-label={`Înainte: ${next.brand} ${next.name}`}>
            <span className="pd-nav-name">
              <em>{next.brand}</em> {next.name}
            </span>
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </nav>
      )}
    </motion.div>
  )
}
