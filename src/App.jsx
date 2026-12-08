import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { parseRoute } from './route'
import { Header } from './components/Header'
import { WallOverlay } from './components/WallOverlay'
import { ProductPanel } from './components/ProductPanel'
import { BuildsOverlay, BuildPanel } from './components/Builds'
import { CartDrawer } from './components/CartDrawer'
import { Checkout } from './components/Checkout'
import { Credits } from './components/Credits'
import { Compare, CompareBar } from './components/Compare'
import { Toast } from './components/Toast'
import { useKeyboard } from './components/useKeyboard'
import { Wordmark } from './components/Wordmark'

// scena 3D vine într-un chunk separat; interfața apare imediat
const Experience = lazy(() => import('./three/Experience').then((m) => ({ default: m.Experience })))

export default function App() {
  const location = useLocation()
  const route = parseRoute(location.pathname)
  useKeyboard(route)

  return (
    <>
      {/* ecranul de pornire: marca și o linie de încărcare, până aprinde scena primele rafturi */}
      <div className="boot" aria-hidden="true">
        <Wordmark size="hero" as="div" />
        <span className="boot-line" />
        <p className="boot-text">Pregătim showroom-ul</p>
      </div>
      <a className="skip" href="#ui">
        Sari la conținut
      </a>
      <div className={`stage-wrap${route.mode === 'checkout' || route.mode === 'credits' || route.mode === 'compare' ? ' is-dim' : ''}`}>
        <Suspense fallback={<div className="stage-fallback" />}>
          <Experience />
        </Suspense>
      </div>
      <Header route={route} />
      <main id="ui" className="ui">
        <AnimatePresence mode="wait">
          <Routes location={location} key={route.mode}>
            <Route path="/" element={<WallOverlay />} />
            <Route path="/produs/:id" element={<ProductPanel />} />
            <Route path="/pachete" element={<BuildsOverlay />} />
            <Route path="/pachet/:id" element={<BuildPanel />} />
            <Route path="/comparare" element={<Compare />} />
            <Route path="/credite" element={<Credits />} />
            <Route path="/comanda" element={<Checkout />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>
      <CompareBar route={route} />
      <CartDrawer />
      <Toast />
    </>
  )
}
