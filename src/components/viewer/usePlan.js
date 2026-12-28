import { useEffect, useState } from 'react'
import { findSpace } from '../../data/nexus12Manifest'

// One small file per drawing, fetched when it is first shown.
const files = import.meta.glob('../../data/plans/*.json', { import: 'default' })
const loaded = {}

/** The drawing of a space, or null until it has arrived. */
export function usePlan(id) {
  const name = findSpace(id).plan
  const [, refresh] = useState(0)

  useEffect(() => {
    if (loaded[name]) return
    let wanted = true
    files[`../../data/plans/${name}.json`]().then(
      (plan) => {
        loaded[name] = plan
        if (wanted) refresh((n) => n + 1)
      },
      () => {},
    )
    return () => {
      wanted = false
    }
  }, [name])

  return loaded[name] ?? null
}
