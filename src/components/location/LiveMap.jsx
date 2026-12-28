import { useReducedMotion } from 'framer-motion'
import { AttributionControl, Map, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MAP_CENTER, MAP_LINK } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import MapPinMarker from './MapPinMarker'
import { lightStreet, mapStyle } from './mapStyle'

setWorkerUrl(workerUrl)

const PATIENCE = 15000
const VIEW = { center: MAP_CENTER, zoom: 16, pitch: 48, bearing: -12 }
/**
 * Beside the form, the card grows and shrinks with it. The map is drawn this
 * much taller than its window, so the card slides open over a finished map
 * instead of having it drawn again in every frame.
 */
const spareHeight = () => (window.matchMedia('(width >= 64rem)').matches ? 260 : 0)
// Keeps the pin clear of the summary card in the top left corner, and centred in the visible part.
const paddingFor = (box) => ({ ...(box.clientWidth < 520 ? { top: 150, left: 0 } : { top: 70, left: 40 }), bottom: spareHeight() })

/**
 * The interactive map. Loaded on demand by MapCard, because the map library is
 * larger than the rest of the site. Calls `onFail` when it cannot be shown (no
 * WebGL, or no connection to the map service).
 */
export default function LiveMap({ onFail }) {
  const { t } = useLanguage()
  const reduceMotion = useReducedMotion()
  const boxRef = useRef(null)
  const [pin] = useState(() => document.createElement('div'))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const box = boxRef.current
    const frame = box.parentElement
    let map
    let width
    let away = false
    const fit = () => {
      // Hidden with its page: keep the map as it is, and show it again on return.
      if (!frame.clientWidth) {
        away = true
        return
      }
      if (away) map?.redraw()
      away = false
      const resized = frame.clientWidth !== width
      if (!resized && frame.clientHeight <= box.clientHeight) return
      width = frame.clientWidth
      box.style.height = `${frame.clientHeight + spareHeight()}px`
      map?.resize().redraw()
      if (resized) map?.setPadding(paddingFor(box))
    }
    fit()
    try {
      if (!document.createElement('canvas').getContext('webgl2')) throw new Error('WebGL 2 is not available')
      map = new Map({
        container: box,
        style: mapStyle(MAP_CENTER),
        ...VIEW,
        ...(!reduceMotion && { zoom: 14.6, pitch: 0, bearing: 0 }),
        minZoom: 12,
        maxZoom: 18.5,
        maxPitch: 60,
        // The page keeps scrolling over the map: zooming takes Ctrl or two fingers.
        cooperativeGestures: true,
        // A tap opens Google Maps, so a second one has nothing to zoom.
        doubleClickZoom: false,
        attributionControl: false,
        trackResize: false, // `fit` does it
        locale: {
          'Map.Title': t('location.mapTitle'),
          'NavigationControl.ZoomIn': t('location.map.zoomIn'),
          'NavigationControl.ZoomOut': t('location.map.zoomOut'),
          'NavigationControl.ResetBearing': t('location.map.north'),
          'CooperativeGesturesHandler.WindowsHelpText': t('location.map.zoomHint'),
          'CooperativeGesturesHandler.MacHelpText': t('location.map.zoomHintMac'),
          'CooperativeGesturesHandler.MobileHelpText': t('location.map.moveHint'),
        },
      })
    } catch (error) {
      console.warn('The live map cannot run here:', error)
      onFail()
      return
    }
    map.setPadding(paddingFor(box))
    map.addControl(new NavigationControl({ visualizePitch: true }), 'bottom-left')
    map.addControl(new AttributionControl({ compact: false }), 'bottom-right')
    new Marker({ element: pin, anchor: 'bottom' }).setLngLat(MAP_CENTER).addTo(map)

    // Only for taps: dragging the map does not count as a click. The pin is a link of its own.
    map.on('click', ({ originalEvent }) => {
      if (!originalEvent.target.closest('a')) window.open(MAP_LINK, '_blank', 'noopener')
    })

    const observer = new ResizeObserver(fit)
    observer.observe(frame)

    // The flight to the pin waits until someone can see it.
    const arrival = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return
        arrival.disconnect()
        map.easeTo({ ...VIEW, duration: 2600, easing: (x) => 1 - (1 - x) ** 4 })
      },
      { threshold: 0.25 },
    )

    const patience = setTimeout(onFail, PATIENCE)
    let loaded = false
    map.on('error', ({ error, sourceId, tile }) => {
      console.warn('Map:', error?.message)
      // The map service itself cannot be reached. A single missing tile is harmless.
      if (!loaded && sourceId === 'map' && !tile) onFail()
    })
    map.once('load', () => {
      clearTimeout(patience)
      loaded = true
      setReady(true)
      lightStreet(map, MAP_CENTER)
      map.once('idle', () => lightStreet(map, MAP_CENTER)) // again with the detailed tiles
      if (!reduceMotion) arrival.observe(frame)
    })
    return () => {
      clearTimeout(patience)
      observer.disconnect()
      arrival.disconnect()
      map.remove()
    }
    // MapCard mounts a new map when the language changes, so `t` is settled here.
  }, [t, pin, reduceMotion, onFail])

  return (
    <>
      <div ref={boxRef} className={`live-map w-full transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`} />
      {createPortal(<MapPinMarker />, pin)}
    </>
  )
}
