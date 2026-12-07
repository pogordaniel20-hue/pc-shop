import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useShop, cartTotal, cartCount } from '../store/useShop'
import { lei } from '../data/products'
import { CartLines } from './CartDrawer'
import { ArrowLeft } from 'lucide-react'
import { fadeIn } from './ui'

const FREE_FROM = 5000
const DELIVERY = 80

function Field({ label, name, error, ...rest }) {
  const id = useId()
  return (
    <div className={`field${error ? ' has-err' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} aria-invalid={!!error} aria-describedby={error ? id + '-e' : undefined} {...rest} />
      {error && (
        <span className="err" id={id + '-e'}>
          {error}
        </span>
      )}
    </div>
  )
}

export function Checkout() {
  const cart = useShop((s) => s.cart)
  const clear = useShop((s) => s.clear)
  const subtotal = cartTotal(cart)
  const [form, setForm] = useState({ name: '', phone: '', city: 'Chișinău', address: '', ship: 'curier', pay: 'card' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)

  const ship = form.ship === 'ridicare' || subtotal >= FREE_FROM ? 0 : DELIVERY
  const total = subtotal + ship
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (form.name.trim().length < 3) er.name = 'Scrie numele complet.'
    if (form.phone.replace(/\D/g, '').length < 8) er.phone = 'Avem nevoie de un număr de telefon valid.'
    if (form.ship === 'curier' && form.address.trim().length < 5) er.address = 'Scrie strada și numărul.'
    setErrors(er)
    if (Object.keys(er).length) {
      document.querySelector('.has-err input')?.focus()
      return
    }
    setDone({ nr: 'PC-' + Math.floor(100000 + Math.random() * 900000), total, items: cartCount(cart), name: form.name.split(' ')[0] })
    clear()
  }

  return (
    <motion.section className="checkout" {...fadeIn}>
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div key="ok" className="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <p className="eyebrow">Comanda {done.nr}</p>
            <h1>Mulțumim, {done.name}</h1>
            <p>
              Am înregistrat {done.items} produse, în total {lei(done.total)}. Te sunăm ca să confirmăm livrarea.
            </p>
            <p className="fine">Magazin demonstrativ: comanda nu este trimisă nicăieri.</p>
            <Link to="/" className="cta cta-inline">
              <span>Înapoi în showroom</span>
            </Link>
          </motion.div>
        ) : cart.length === 0 ? (
          <motion.div key="empty" className="ok" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1>Coșul e gol</h1>
            <p>Alege întâi câteva piese de pe raft</p>
            <Link to="/" className="cta cta-inline">
              <span>Mergi la showroom</span>
            </Link>
          </motion.div>
        ) : (
          <motion.div key="form" className="co-grid" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <form className="co-form" onSubmit={submit} noValidate>
              <Link to="/" className="back">
                <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /> Continuă cumpărăturile
              </Link>
              <h1>Finalizează comanda</h1>
              <Field label="Nume și prenume" name="name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
              <Field label="Telefon" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={set('phone')} error={errors.phone} />
              <fieldset className="opt">
                <legend>Livrare</legend>
                <div className="pills">
                  {[
                    ['curier', 'Curier, 24 h'],
                    ['ridicare', 'Ridicare din showroom'],
                  ].map(([v, l]) => (
                    <label key={v} className={`pill${form.ship === v ? ' is-on' : ''}`}>
                      <input type="radio" name="ship" value={v} checked={form.ship === v} onChange={set('ship')} />
                      {l}
                    </label>
                  ))}
                </div>
              </fieldset>
              <AnimatePresence initial={false}>
                {form.ship === 'curier' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="co-addr">
                    <Field label="Oraș" name="city" autoComplete="address-level2" value={form.city} onChange={set('city')} />
                    <Field label="Stradă și număr" name="address" autoComplete="street-address" value={form.address} onChange={set('address')} error={errors.address} />
                  </motion.div>
                )}
              </AnimatePresence>
              <fieldset className="opt">
                <legend>Plată</legend>
                <div className="pills">
                  {[
                    ['card', 'Card la livrare'],
                    ['cash', 'Numerar'],
                    ['rate', 'În rate'],
                  ].map(([v, l]) => (
                    <label key={v} className={`pill${form.pay === v ? ' is-on' : ''}`}>
                      <input type="radio" name="pay" value={v} checked={form.pay === v} onChange={set('pay')} />
                      {l}
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" className="cta">
                <span>Plasează comanda</span>
                <span className="cta-price">{lei(total)}</span>
              </button>
            </form>
            <aside className="co-sum" aria-label="Sumarul comenzii">
              <h2>Sumar</h2>
              <CartLines editable />
              <dl className="co-totals">
                <div>
                  <dt>Produse</dt>
                  <dd className="tabular">{lei(subtotal)}</dd>
                </div>
                <div>
                  <dt>Livrare</dt>
                  <dd className="tabular">{ship ? lei(ship) : 'gratuită'}</dd>
                </div>
                <div className="co-total">
                  <dt>Total</dt>
                  <dd className="tabular">{lei(total)}</dd>
                </div>
              </dl>
            </aside>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
