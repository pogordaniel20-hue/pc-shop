// Ruta curentă tradusă în „ce vede camera”. Folosită și de scenă, și de interfață.
import { products, builds } from './data/products'

export function parseRoute(pathname) {
  const [, a, b] = pathname.split('/')
  if (a === 'produs') {
    const index = products.findIndex((p) => p.id === b)
    return { mode: 'product', id: b, index }
  }
  if (a === 'pachete') return { mode: 'builds', id: null, index: -1 }
  if (a === 'pachet') {
    const index = builds.findIndex((x) => x.id === b)
    return { mode: 'build', id: b, index }
  }
  if (a === 'comanda') return { mode: 'checkout', id: null, index: -1 }
  if (a === 'comparare') return { mode: 'compare', id: null, index: -1 }
  if (a === 'credite') return { mode: 'credits', id: null, index: -1 }
  return { mode: 'wall', id: null, index: -1 }
}
