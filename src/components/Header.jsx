// Bara de sus: logo, navigare, căutarea (cu rezultate pe loc) și coșul.
import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Search, ShoppingBag, X } from 'lucide-react'
import { catLabel, lei, matches, products } from '../data/products'
import { useShop, cartCount } from '../store/useShop'
import { EASE, Thumb } from './ui'

// căutarea: scrie în filtrul peretelui și arată primele potriviri sub câmp
function SearchBar() {
  const navigate = useNavigate()
  const query = useShop((s) => s.query)
  const setQuery = useShop((s) => s.setQuery)
  const [open, setOpen] = useState(false)
  const [sel, setSel] = useState(0)
  const input = useRef(null)
  const box = useRef(null)

  const hits = useMemo(() => (query.trim() ? products.filter((p) => matches(p, query)).slice(0, 7) : []), [query])

  // „/” sau Ctrl+K deschid căutarea de oriunde
  useEffect(() => {
    const onKey = (e) => {
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        input.current?.focus()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    const onDown = (e) => {
      if (!box.current?.contains(e.target)) setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

  const go = (p) => {
    setOpen(false)
    input.current?.blur()
    navigate(`/produs/${p.id}`)
  }
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSel((k) => Math.min(hits.length - 1, k + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSel((k) => Math.max(0, k - 1))
    } else if (e.key === 'Enter' && hits[sel]) go(hits[sel])
    else if (e.key === 'Escape') {
      if (query) setQuery('')
      else input.current?.blur()
      setOpen(false)
    }
  }

  const show = open && query.trim().length > 0
  return (
    <div className={`search${query ? ' has-q' : ''}`} ref={box}>
      <label className="search-field">
        <Search size={16} strokeWidth={1.75} aria-hidden="true" />
        <input
          ref={input}
          type="search"
          value={query}
          placeholder="Caută: RTX 4080, Ryzen, Corsair, AM5…"
          aria-label="Caută componente"
          aria-expanded={show}
          aria-controls="search-pop"
          autoComplete="off"
          spellCheck="false"
          onChange={(e) => {
            setQuery(e.target.value)
            setSel(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {query ? (
          <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Șterge căutarea">
            <X size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </label>
      <AnimatePresence>
        {show && (
          <motion.div
            id="search-pop"
            className="search-pop"
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
          >
            {hits.length === 0 ? (
              <p className="search-empty">Nimic pentru „{query}”. Încearcă o marcă sau un socket, de exemplu „AM5”.</p>
            ) : (
              <>
                <p className="search-head">
                  {products.filter((p) => matches(p, query)).length} rezultate · Enter deschide
                </p>
                {hits.map((p, k) => (
                  <button
                    key={p.id}
                    type="button"
                    role="option"
                    aria-selected={k === sel}
                    className={`search-hit${k === sel ? ' is-sel' : ''}`}
                    onMouseEnter={() => setSel(k)}
                    onClick={() => go(p)}
                  >
                    <Thumb p={p} />
                    <span className="search-text">
                      <span className="search-brand">
                        {p.brand} <em>· {catLabel(p.cat)}</em>
                      </span>
                      <span className="search-name">{p.name}</span>
                    </span>
                    <span className="search-price tabular">{lei(p.price)}</span>
                  </button>
                ))}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Header({ route }) {
  const count = useShop((s) => cartCount(s.cart))
  const favs = useShop((s) => s.favorites.length)
  const onlyFav = useShop((s) => s.onlyFav)
  const setOnlyFav = useShop((s) => s.setOnlyFav)
  const setCartOpen = useShop((s) => s.setCartOpen)
  const navigate = useNavigate()
  const wallActive = route.mode === 'wall' || route.mode === 'product'
  const buildsActive = route.mode === 'builds' || route.mode === 'build'
  return (
    <header className="hdr">
      <div className="hdr-left">
        <NavLink to="/" className="logo" aria-label="PC Shop, pagina principală">
          <span className="logo-mark" aria-hidden="true" />
          <span className="logo-word">PC Shop</span>
        </NavLink>
        <nav className="hdr-nav" aria-label="Principal">
          <NavLink to="/" className={() => (wallActive ? 'is-on' : '')} end>
            Showroom
          </NavLink>
          <NavLink to="/pachete" className={() => (buildsActive ? 'is-on' : '')}>
            Pachete
          </NavLink>
        </nav>
      </div>
      <SearchBar />
      <div className="hdr-right">
        <button
          type="button"
          className={`fav-btn${onlyFav ? ' is-on' : ''}`}
          onClick={() => {
            setOnlyFav(!onlyFav)
            if (route.mode !== 'wall') navigate('/')
          }}
          aria-pressed={onlyFav}
          aria-label={`Favorite, ${favs}`}
          title="Arată doar favoritele"
        >
          <Heart size={17} strokeWidth={1.6} fill={onlyFav ? 'currentColor' : 'none'} aria-hidden="true" />
          {favs > 0 && <span className="cart-count tabular">{favs}</span>}
        </button>
        <button type="button" className="cart-btn" onClick={() => setCartOpen(true)} aria-label={`Coș, ${count} produse`}>
          <ShoppingBag size={18} strokeWidth={1.5} aria-hidden="true" />
          <span className="cart-label">Coș</span>
          <span className="cart-count tabular">{count}</span>
        </button>
      </div>
    </header>
  )
}
