import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'

/**
 * Full-screen dialog built on <dialog>, which provides the focus trap, Escape to
 * close and focus return. Mount it to open it, unmount it to close it.
 * `bleed` lets the content fill the whole screen.
 */
export default function Modal({ label, onClose, bleed, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement
    if (!dialog.open) dialog.showModal()
    return () => {
      dialog.close()
      opener?.focus?.({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        // React also brings the Escape of a dialog opened on top of this one here.
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onClose()
      }}
      // Closed from outside, when its page was left.
      onClose={() => ref.current && !ref.current.open && onClose()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-navy/95 p-0 text-white backdrop:bg-navy/80"
    >
      <motion.div
        className={bleed ? 'h-full' : 'flex h-full flex-col gap-4 overflow-y-auto p-4 sm:p-8'}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </dialog>
  )
}
