// Peretele: titlul, filtrele (categorie, marcă, ordine), numărul de rezultate,
// starea goală și bara de derulare a peretelui.
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Cpu, LayoutGrid, Laptop, Plus, RotateCcw, Smartphone } from 'lucide-react'
import { BRANDS, CATEGORIES, PLATFORMS, forPlatform, products } from '../data/products'
import { PAGE, useMatches, useShop, useVisible } from '../store/useShop'
import { EASE, fadeIn } from './ui'
import { Wordmark } from './Wordmark'
import { view } from '../three/layout'

const SORTS = [
  { id: 'featured', label: 'Recomandate' },
  { id: 'price-asc', label: 'Preț crescător' },
  { id: 'price-desc', label: 'Preț descrescător' },
  { id: 'year-desc', label: 'Cele mai noi' },
  { id: 'year-asc', label: 'Cele mai vechi' },
  { id: 'name', label: 'Model (A–Z)' },
  { id: 'brand', label: 'Firmă (A–Z)' },
  { id: 'stock', label: 'Cele mai multe în stoc' },
]

// intervalele rapide de preț, în lei
const PRICES = [
  { id: 'p1', label: 'Sub 2.000', min: null, max: 2000 },
  { id: 'p2', label: '2.000 – 8.000', min: 2000, max: 8000 },
  { id: 'p3', label: '8.000 – 20.000', min: 8000, max: 20000 },
  { id: 'p4', label: 'Peste 20.000', min: 20000, max: null },
]
const toNum = (v) => {
  const n = parseInt(String(v).replace(/\D/g, ''), 10)
  return Number.isFinite(n) ? n : null
}

const PLATFORM_ICON = { all: LayoutGrid, pc: Cpu, laptop: Laptop, phone: Smartphone }
// categoriile care au produse pentru platforma aleasă
export const categoriesFor = (platform) => CATEGORIES.filter((c) => c.id === 'all' || products.some((p) => p.cat === c.id && forPlatform(p, platform)))

// platforma, ordonarea și intervalul de preț, deasupra listei de mărci
function RailControls() {
  const platform = useShop((s) => s.platform)
  const sort = useShop((s) => s.sort)
  const priceMin = useShop((s) => s.priceMin)
  const priceMax = useShop((s) => s.priceMax)
  const { setSort, setPrice, setPlatform, setFilter } = useShop.getState()
  const pickPlatform = (id) => {
    // categoria aleasă poate să nu existe pentru platforma nouă
    const f = useShop.getState().filter
    if (f !== 'all' && !categoriesFor(id).some((c) => c.id === f)) setFilter('all')
    setPlatform(id)
  }
  const go = (fn) => {
    fn()
    view.target = 0
  }
  return (
    <>
      <p className="rail-title">Pentru</p>
      <ul className="rail-sorts">
        {PLATFORMS.map((o) => {
          const Icon = PLATFORM_ICON[o.id]
          const n = products.filter((p) => forPlatform(p, o.id)).length
          return (
            <li key={o.id}>
              <button type="button" className={`rail-opt rail-platform${platform === o.id ? ' is-on' : ''}`} aria-pressed={platform === o.id} onClick={() => go(() => pickPlatform(o.id))}>
                <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                <span className="rail-name">{o.label}</span>
                <span className="rail-count tabular">{n}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <p className="rail-title">Ordonează</p>
      <ul className="rail-sorts">
        {SORTS.map((o) => (
          <li key={o.id}>
            <button type="button" className={`rail-opt${sort === o.id ? ' is-on' : ''}`} aria-pressed={sort === o.id} onClick={() => go(() => setSort(o.id))}>
              <span className="rail-dot" aria-hidden="true" />
              {o.label}
            </button>
          </li>
        ))}
      </ul>

      <p className="rail-title">Preț, lei</p>
      <div className="rail-price">
        <input
          type="text"
          inputMode="numeric"
          placeholder="Minim"
          aria-label="Preț minim"
          value={priceMin ?? ''}
          onChange={(e) => go(() => setPrice(toNum(e.target.value), priceMax))}
        />
        <span aria-hidden="true">–</span>
        <input
          type="text"
          inputMode="numeric"
          placeholder="Maxim"
          aria-label="Preț maxim"
          value={priceMax ?? ''}
          onChange={(e) => go(() => setPrice(priceMin, toNum(e.target.value)))}
        />
      </div>
      <div className="rail-ranges">
        {PRICES.map((r) => {
          const on = priceMin === r.min && priceMax === r.max
          return (
            <button key={r.id} type="button" className={`rail-range${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => go(() => (on ? setPrice(null, null) : setPrice(r.min, r.max)))}>
              {r.label}
            </button>
          )
        })}
      </div>
    </>
  )
}

// bara cu mărci din stânga: un click arată doar piesele firmei respective
function BrandRail() {
  const brand = useShop((s) => s.brand)
  const filter = useShop((s) => s.filter)
  const platform = useShop((s) => s.platform)
  const { setBrand, setFilter, setQuery } = useShop.getState()
  const scope = (p) => (filter === 'all' || p.cat === filter) && forPlatform(p, platform)
  const inCat = (b) => products.filter((p) => p.brand === b && scope(p)).length
  const pick = (b) => {
    setQuery('')
    // dacă firma n-are nimic în categoria aleasă, arătăm toate piesele ei
    if (b !== 'all' && !inCat(b)) setFilter('all')
    setBrand(b)
    view.target = 0
  }
  return (
    <nav className="brand-rail" aria-label="Ordonare, preț și mărci">
      <RailControls />
      <p className="rail-title">Mărci</p>
      <ul className="rail-brands">
        <li>
          <button type="button" className={`rail-item${brand === 'all' ? ' is-on' : ''}`} aria-pressed={brand === 'all'} onClick={() => pick('all')}>
            <span className="rail-mark" aria-hidden="true">∗</span>
            <span className="rail-name">Toate</span>
            <span className="rail-count tabular">{products.filter(scope).length}</span>
          </button>
        </li>
        {BRANDS.map((b) => {
          const n = inCat(b)
          const on = brand === b
          return (
            <li key={b}>
              <button type="button" className={`rail-item${on ? ' is-on' : ''}${n ? '' : ' is-dim'}`} aria-pressed={on} onClick={() => pick(b)}>
                {on && <motion.span layoutId="rail-bg" className="rail-bg" transition={{ duration: 0.22, ease: EASE }} />}
                <span className="rail-mark" aria-hidden="true">
                  {b.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()}
                </span>
                <span className="rail-name">{b}</span>
                <span className="rail-count tabular">{n || products.filter((p) => p.brand === b).length}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function WallOverlay() {
  const filter = useShop((s) => s.filter)
  const brand = useShop((s) => s.brand)
  const sort = useShop((s) => s.sort)
  const query = useShop((s) => s.query)
  const onlyFav = useShop((s) => s.onlyFav)
  const { setFilter, setBrand, setSort, resetFilters, showMore } = useShop.getState()
  const list = useVisible()
  const all = useMatches()
  const brands = new Set(all.map((p) => p.brand)).size
  const units = all.reduce((n, p) => n + p.stock, 0)
  const left = all.length - list.length
  const priced = useShop((s) => s.priceMin != null || s.priceMax != null)
  const platform = useShop((s) => s.platform)
  const filtered = filter !== 'all' || platform !== 'all' || brand !== 'all' || query || onlyFav || priced || sort !== 'featured'
  // mărcile care au produse în categoria aleasă
  const brandChoices = BRANDS.filter((b) => products.some((p) => p.brand === b && (filter === 'all' || p.cat === filter) && forPlatform(p, platform)))
  const chips = categoriesFor(platform)

  return (
    <motion.section className="wall-ui" {...fadeIn}>
      <div className="wall-head">
        <p className="eyebrow">
          <span>Showroom 3D de tehnică</span>
          <span className="eyebrow-line" aria-hidden="true" />
          <span>livrare în 24 h în toată Moldova</span>
        </p>
        {onlyFav || query || brand !== 'all' ? (
          <h1>{onlyFav ? 'Favoritele tale' : query ? `„${query}”` : `Toate produsele ${brand}`}</h1>
        ) : (
          <Wordmark as="h1" />
        )}
        <dl className="stats">
          <div>
            <dt>piese</dt>
            <dd className="tabular">{all.length}</dd>
          </div>
          <div>
            <dt>{brands === 1 ? 'marcă' : 'mărci'}</dt>
            <dd className="tabular">{brands}</dd>
          </div>
          <div>
            <dt>bucăți în stoc</dt>
            <dd className="tabular">{units}</dd>
          </div>
        </dl>
      </div>

      <AnimatePresence>
        {list.length === 0 && (
          <motion.div className="empty-wall" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }}>
            <p>{onlyFav ? 'Încă n-ai pus nimic la favorite. Apasă inima din pagina unui produs.' : 'Nicio piesă nu se potrivește cu filtrele.'}</p>
            <button type="button" className="ghost" onClick={resetFilters}>
              Arată toate piesele
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <BrandRail />

      <div className="wall-scrollbar" aria-hidden="true">
        <span />
      </div>

      <div className="wall-foot">
        <div className="chips" role="group" aria-label="Filtrează după categorie">
          {chips.map((c) => (
            <button key={c.id} type="button" className={`chip${filter === c.id ? ' is-on' : ''}`} aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>
              {filter === c.id && <motion.span layoutId="chip-bg" className="chip-bg" transition={{ duration: 0.22, ease: EASE }} />}
              <span className="chip-label">{c.label}</span>
            </button>
          ))}
        </div>
        <div className="toolbar">
          <label className="select">
            <span>Marcă</span>
            <select value={brandChoices.includes(brand) ? brand : 'all'} onChange={(e) => setBrand(e.target.value)}>
              <option value='all'>Toate mărcile</option>
              {brandChoices.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          <label className="select">
            <span>Ordine</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          {left > 0 && (
            <button type="button" className="more" onClick={showMore}>
              <Plus size={14} strokeWidth={2} aria-hidden="true" />
              Arată încă {Math.min(PAGE, left)}
              <span className="more-count tabular">
                {list.length} din {all.length}
              </span>
            </button>
          )}
          {filtered && (
            <button type="button" className="reset" onClick={resetFilters}>
              <RotateCcw size={13} strokeWidth={1.75} aria-hidden="true" /> Resetează
            </button>
          )}
          <p className="foot-note">
            <span aria-hidden="true">
              <kbd>/</kbd> caută
            </span>
          </p>
        </div>
      </div>

      {/* aceeași listă, pentru cititoare de ecran și tastatură */}
      <nav className="sr-list" aria-label="Componentele afișate">
        <ul>
          {list.map((p) => (
            <li key={p.id}>
              <Link to={`/produs/${p.id}`}>
                {p.brand} {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </motion.section>
  )
}
