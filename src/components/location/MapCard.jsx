import { useInView } from 'framer-motion'
import { ArrowRight, BusFront, Clock, LoaderCircle, MapPin, Timer } from 'lucide-react'
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { MAP_LINK, mapEmbed } from '../../data/contact'
import { useCalm } from '../../hooks/useCalm'
import { useLanguage } from '../../i18n/LanguageContext'
import Button from '../ui/Button'

const loadLiveMap = () => import('./LiveMap')
const LiveMap = lazy(loadLiveMap)
const FACTS = { center: Timer, transport: BusFront, hours: Clock }

/** Shows the simple map when the live one breaks or cannot be downloaded. */
class MapBoundary extends Component {
  componentDidCatch() {
    this.props.onFail()
  }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  state = { failed: false }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** The map with its floating summary, and the three facts under it. */
export default function MapCard() {
  const { t, language } = useLanguage()
  const stage = useRef(null)
  // The map is heavy, so it stays out of the way while the page opens. After that
  // it gets ready a little before it scrolls into view.
  const calm = useCalm()
  const near = useInView(stage, { margin: '600px 0px' })
  const visible = useInView(stage)
  // Once shown it stays, but it never starts while its page is hidden.
  const [wanted, setWanted] = useState(false)
  if (!wanted && (visible || (near && calm))) setWanted(true)
  const [failed, setFailed] = useState(false)
  const fail = useCallback(() => setFailed(true), [])

  // Fetches the code ahead of time, so scrolling to the map stays smooth.
  useEffect(() => {
    if (calm) loadLiveMap().catch(() => {}) // tried again, and handled, when the map is shown
  }, [calm])

  return (
    <div className="brass-card flex h-full flex-col overflow-hidden">
      <div ref={stage} className="relative min-h-[30rem] flex-1 bg-[#13202f] sm:min-h-[26rem]">
        <LoaderCircle className="absolute left-1/2 top-2/3 h-7 w-7 -translate-x-1/2 animate-spin text-sand/60" strokeWidth={1.5} aria-hidden="true" />
        <div className="absolute inset-0 overflow-hidden [container-type:size]">
          {failed ? (
            <>
              <iframe
                key={language}
                src={mapEmbed(language)}
                title={t('location.mapTitle')}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
              {/* Same as the live map: a tap anywhere opens Google Maps. Keyboards use the button below. */}
              <a href={MAP_LINK} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" className="absolute inset-0" />
            </>
          ) : (
            wanted && (
              <MapBoundary onFail={fail}>
                <Suspense fallback={null}>
                  <LiveMap key={language} onFail={fail} />
                </Suspense>
              </MapBoundary>
            )
          )}
        </div>

        <div className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-1.5rem)] rounded-xl border border-white/15 bg-[#17263a]/85 p-4 shadow-xl shadow-black/30 backdrop-blur-md sm:left-4 sm:top-4">
          <h3 className="font-sans text-[0.9375rem] font-semibold leading-snug text-white">{t('location.card.title')}</h3>
          <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-[#b3c0d1]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
            {t('location.card.note')}
          </p>
          <Button href={MAP_LINK} target="_blank" rel="noreferrer" className="copper pointer-events-auto mt-3 !px-3.5">
            {t('location.openMap')}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <dl className="relative grid border-t border-white/10 bg-[#111e31] px-5 py-1 sm:grid-cols-3 sm:px-2 sm:py-4">
        {Object.entries(FACTS).map(([key, Icon]) => (
          <div key={key} className="flex gap-2.5 border-white/12 py-3 max-sm:not-last:border-b sm:px-3 sm:py-0.5 sm:not-last:border-r">
            <Icon className="mt-px h-4 w-4 shrink-0 text-sand" strokeWidth={1.6} aria-hidden="true" />
            <div>
              <dt className="text-xs font-semibold uppercase leading-snug tracking-[0.04em] text-sand">{t(`location.facts.${key}.label`)}</dt>
              <dd className="mt-0.5 text-xs leading-snug text-[#b3c0d1]">{t(`location.facts.${key}.text`)}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  )
}
