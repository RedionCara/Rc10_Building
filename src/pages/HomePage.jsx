import { memo, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import Hero from '../components/sections/Hero'
import Location from '../components/sections/Location'
import { ROUTES } from '../data/navigation'
import { usePageMeta } from '../hooks/usePageMeta'

// Leaving and coming back changes nothing in these, so they are not drawn again.
const HeroSection = memo(Hero)
const LocationSection = memo(Location)

export default function HomePage({ location, active }) {
  const navigate = useNavigate()
  const hero = useRef(null)
  usePageMeta('meta', active)

  // "Check availability" on the Urban Life page opens the floor selector here.
  const openFloors = active && location.state?.openFloors
  useEffect(() => {
    if (!openFloors) return
    hero.current.openFloors()
    // Forget the request, so a reload shows the page as usual.
    navigate(ROUTES.home, { replace: true, state: null })
  }, [openFloors, navigate])

  return (
    <>
      <HeroSection ref={hero} />
      <LocationSection />
    </>
  )
}
