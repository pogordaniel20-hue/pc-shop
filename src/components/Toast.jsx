import { motion, AnimatePresence } from 'framer-motion'
import { useShop } from '../store/useShop'
import { Check } from 'lucide-react'
import { EASE } from './ui'

export function Toast() {
  const toast = useShop((s) => s.toast)
  const setCartOpen = useShop((s) => s.setCartOpen)
  return (
    <div className="toast-slot" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.at}
            className="toast"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            <span className="toast-ico" aria-hidden="true">
              <Check size={14} strokeWidth={2.4} />
            </span>
            <span className="toast-text">{toast.text}</span>
            <button type="button" onClick={() => setCartOpen(true)}>
              Vezi coșul
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
