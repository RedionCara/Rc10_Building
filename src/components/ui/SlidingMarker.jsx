import { motion } from 'framer-motion'

/** Slides behind the chosen one of `count` equally wide options. Place it first in a `relative` row. */
export default function SlidingMarker({ index, count, className }) {
  return (
    <motion.span
      aria-hidden="true"
      className={`absolute left-0 ${className}`}
      style={{ width: `${100 / count}%` }}
      initial={false}
      animate={{ x: `${index * 100}%` }}
      transition={{ type: 'spring', stiffness: 380, damping: 36 }}
    />
  )
}
