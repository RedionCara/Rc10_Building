import { MAP_LINK } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'

/** The glowing Nexus 12 pin. Its point is the bottom centre of the box. It opens Google Maps. */
export default function MapPinMarker() {
  const { t } = useLanguage()

  return (
    <a
      href={MAP_LINK}
      target="_blank"
      rel="noreferrer"
      draggable={false}
      aria-label={`Nexus 12: ${t('location.openMap')}`}
      className="group relative block h-13 w-11 cursor-pointer rounded-md outline-offset-4"
    >
      <span aria-hidden="true" className="absolute left-1/2 top-[18px] h-24 w-24 -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(200_122_74/0.55),transparent_68%)]" />
      <span aria-hidden="true" className="map-pulse absolute left-1/2 top-[18px] h-20 w-20 rounded-full border border-sand/70" />
      <span aria-hidden="true" className="map-pulse absolute left-1/2 top-[18px] h-20 w-20 rounded-full border border-sand/70 [animation-delay:1.4s]" />
      <svg
        viewBox="0 0 44 52"
        aria-hidden="true"
        className="relative h-full w-full origin-bottom drop-shadow-[0_6px_10px_rgb(0_0_0/0.5)] transition-transform duration-300 ease-premium group-hover:scale-110 group-active:scale-95"
      >
        <path d="M22 51C15 41 6 32 6 19a16 16 0 0 1 32 0c0 13-9 22-16 32z" fill="#c87a4a" stroke="#f0c39b" strokeWidth="1.5" />
        <circle cx="22" cy="19" r="6.5" fill="#fff8ef" />
      </svg>
      <span className="absolute left-full top-1 ml-0.5 whitespace-nowrap rounded-md border border-[#e9b184] bg-linear-to-b from-[#cf8456] to-terracotta-dark px-2.5 py-1.5 text-sm font-semibold leading-none text-white shadow-[0_0_1.25rem_rgb(200_122_74/0.6)]">
        NEXUS 12
      </span>
    </a>
  )
}
