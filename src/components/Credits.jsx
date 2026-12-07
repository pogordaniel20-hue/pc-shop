// Atribuirea fotografiilor: toate vin din Wikimedia Commons, sub licențe Creative Commons.
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { products } from '../data/products'
import { Thumb, fadeIn } from './ui'

export function Credits() {
  return (
    <motion.section className="page" {...fadeIn}>
      <div className="page-inner">
        <Link to="/" className="back">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" /> Înapoi la vitrină
        </Link>
        <h1>Fotografii</h1>
        <p className="lead">
          Toate pozele produselor sunt de pe Wikimedia Commons. Le-am adus pe fundal alb și le-am redimensionat; în rest sunt neschimbate.
        </p>
        <ul className="credits">
          {products.map((p) => (
            <li key={p.id}>
              <Thumb p={p} className="credit-thumb" />
              <div>
                <strong>
                  {p.brand} {p.name}
                </strong>
                <span>
                  <a href={p.credit.page} target="_blank" rel="noreferrer">
                    {p.credit.title}
                  </a>
                </span>
                <span>
                  {p.credit.artist},{' '}
                  <a href={p.credit.licenseUrl} target="_blank" rel="noreferrer">
                    {p.credit.license}
                  </a>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </motion.section>
  )
}
