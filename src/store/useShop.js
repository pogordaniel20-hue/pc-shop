import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { bySlug, buildBySlug, buildPrice, optionPrice, visibleProducts } from '../data/products'

let toastTimer
// câte piese stau pe perete deodată: puține modele 3D = scenă fluidă; restul se cer cu „Arată încă”
export const PAGE = 8

export const useShop = create(
  persist(
    (set, get) => ({
      // coș: { key, id, opt, qty } sau, pentru un pachet, { key, id, bundle: true, qty }
      cart: [],
      // opțiunea aleasă în pagina produsului: id -> { opt }
      variants: {},

      // favorite: lista de id-uri, salvată
      favorites: [],
      // produsele deschise recent, cel mai nou primul (salvate)
      recent: [],
      // produsele puse la comparat (cel mult 3, salvate)
      compare: [],
      toggleCompare: (id) => {
        const on = get().compare.includes(id)
        if (!on && get().compare.length >= 3) return get().notify('Poți compara cel mult 3 produse')
        set((s) => ({ compare: on ? s.compare.filter((x) => x !== id) : [...s.compare, id] }))
        get().notify(on ? 'Scos de la comparat' : `${bySlug(id).name} e la comparat`)
      },
      clearCompare: () => set({ compare: [] }),
      pushRecent: (id) => set((s) => (s.recent[0] === id ? {} : { recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 9) })),

      // starea showroom-ului (nu se salvează)
      filter: 'all',
      brand: 'all',
      // pentru ce dispozitiv: all, pc, laptop, phone
      platform: 'all',
      query: '',
      sort: 'featured',
      onlyFav: false,
      // intervalul de preț, în lei; null = fără limită
      priceMin: null,
      priceMax: null,
      limit: PAGE,
      hovered: null,
      focusId: null,
      cartOpen: false,
      // miniaturile randate din modelele 3D: id -> dataURL
      thumbs: {},
      setThumb: (id, url) => set((s) => ({ thumbs: { ...s.thumbs, [id]: url } })),
      toast: null,

      setVariant: (id, patch) =>
        set((s) => ({ variants: { ...s.variants, [id]: { ...variantOf(s, id), ...patch } } })),

      add: (id, { opt = 0, qty = 1, bundle = false } = {}) => {
        const key = bundle ? `pachet:${id}` : `${id}:${opt}`
        set((s) => {
          const hit = s.cart.find((i) => i.key === key)
          const cart = hit
            ? s.cart.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i))
            : [...s.cart, bundle ? { key, id, bundle, qty } : { key, id, opt, qty }]
          return { cart }
        })
        get().notify(`${bundle ? buildBySlug(id).name : bySlug(id).name} e în coș`)
      },
      setQty: (key, qty) =>
        set((s) => ({
          cart: qty <= 0 ? s.cart.filter((i) => i.key !== key) : s.cart.map((i) => (i.key === key ? { ...i, qty } : i)),
        })),
      clear: () => set({ cart: [] }),

      setFilter: (filter) => set({ filter, focusId: null, limit: PAGE }),
      setPlatform: (platform) => set({ platform, focusId: null, limit: PAGE }),
      setBrand: (brand) => set({ brand, focusId: null, limit: PAGE }),
      setQuery: (query) => set({ query, focusId: null, limit: PAGE }),
      setSort: (sort) => set({ sort, limit: PAGE }),
      setPrice: (priceMin, priceMax) => set({ priceMin, priceMax, focusId: null, limit: PAGE }),
      setOnlyFav: (onlyFav) => set({ onlyFav, focusId: null, limit: PAGE }),
      resetFilters: () => set({ filter: 'all', brand: 'all', platform: 'all', query: '', onlyFav: false, sort: 'featured', priceMin: null, priceMax: null, focusId: null, limit: PAGE }),
      showMore: () => set((s) => ({ limit: s.limit + PAGE })),
      toggleFav: (id) => {
        const on = get().favorites.includes(id)
        set((s) => ({ favorites: on ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] }))
        get().notify(on ? 'Scos de la favorite' : `${bySlug(id).brand} ${bySlug(id).name} e la favorite`)
      },
      setHovered: (hovered) => set({ hovered }),
      setFocusId: (focusId) => set({ focusId }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      notify: (text) => {
        clearTimeout(toastTimer)
        set({ toast: { text, at: Date.now() } })
        toastTimer = setTimeout(() => set({ toast: null }), 2600)
      },
    }),
    {
      name: 'pcshop',
      // v2: catalog nou; coșurile vechi conțin produse care nu mai există
      version: 3,
      // v3: catalog extins; coșul vechi rămâne valabil (id-urile s-au păstrat)
      migrate: (old, v) => (v === 2 ? { ...old, favorites: [] } : { cart: [], variants: {}, favorites: [] }),
      partialize: (s) => ({ cart: s.cart, variants: s.variants, favorites: s.favorites, recent: s.recent, compare: s.compare }),
    },
  ),
)

// opțiunea curentă pentru un produs
export function variantOf(state, id) {
  return { opt: 0, ...state.variants[id] }
}
// hook: selectează obiectul brut (stabil) și îl completează în afara selectorului
export function useVariant(id) {
  const raw = useShop((s) => s.variants[id])
  return { opt: 0, ...raw }
}

// toate piesele care trec de filtre; selectorul întoarce un obiect nou, deci îl memorăm pe chei
let memoKey = ''
let memoList = []
export function selectMatches(s) {
  const key = [s.filter, s.platform, s.brand, s.query, s.sort, s.onlyFav, s.onlyFav ? s.favorites.join() : '', s.priceMin, s.priceMax].join('|')
  if (key !== memoKey) {
    memoKey = key
    memoList = visibleProducts(s)
  }
  return memoList
}
export const useMatches = () => useShop(selectMatches)

// ce stă pe perete: primele „limit” din potriviri
let pageKey = null
let pageList = []
export function selectVisible(s) {
  const all = selectMatches(s)
  if (pageKey?.all !== all || pageKey.limit !== s.limit) {
    pageKey = { all, limit: s.limit }
    pageList = all.slice(0, s.limit)
  }
  return pageList
}
export const useVisible = () => useShop(selectVisible)

export const cartCount = (cart) => cart.reduce((n, i) => n + i.qty, 0)
// prețul unei linii; pachetul are reducerea lui, piesele separate au prețul opțiunii
export const lineTotal = (i) => {
  if (i.bundle) return buildBySlug(i.id) ? buildPrice(buildBySlug(i.id)).total * i.qty : 0
  return bySlug(i.id) ? optionPrice(bySlug(i.id), i.opt) * i.qty : 0
}
export const cartTotal = (cart) => cart.reduce((n, i) => n + lineTotal(i), 0)
