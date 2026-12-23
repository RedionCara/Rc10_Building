// Timing of the Hero ⇄ floor selector transition, in one place.
//   1. the outgoing controls or text leave        (EXIT)
//   2. the photo morphs to its new place          (MORPH)
//   3. the incoming controls appear one by one    (STAGGER)
const EASE_OUT = [0.22, 1, 0.36, 1]

export const EXIT = { duration: 0.2, ease: [0.4, 0, 1, 1] }
export const MORPH = { duration: 0.75, ease: [0.5, 0, 0.1, 1] }
export const STAGGER = 0.075
/** Controls start to appear while the photo is settling. */
export const REVEAL_DELAY = 0.35

/** Orchestrates its `itemVariants` children. `custom` is the delay before the first one. */
export const groupVariants = {
  hidden: {},
  visible: (delay = 0) => ({ transition: { delayChildren: delay, staggerChildren: STAGGER } }),
  exit: {},
}

export const itemVariants = {
  hidden: { opacity: 0, x: 28 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE_OUT } },
  exit: { opacity: 0, x: 20, transition: EXIT },
}

/** Entrance of one line of the Hero text. */
export const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE_OUT },
})
