import { SHOP_UNITS } from '../../data/shopUnits'
import { useLanguage } from '../../i18n/LanguageContext'

export default function ShopsPlan({ selected, onSelect }) {
  const { t } = useLanguage()

  return (
    <svg viewBox="0 0 360 240" className="w-full" role="group" aria-label={t('shops.planLabel')}>
      <rect x="3" y="95" width="354" height="50" fill="#f1f3f7" />
      <path d="M20 120h320" stroke="#94a3b8" strokeDasharray="6 6" />
      {SHOP_UNITS.map(({ number, x, y, w, h }) => {
        const active = number === selected
        return (
          <g
            key={number}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            aria-label={`${t('shops.unit')} ${number}: ${t(`shops.units.u${number}`)}`}
            onClick={() => onSelect(number)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              onSelect(number)
            }}
            className="group cursor-pointer"
          >
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              stroke="#1b2a41"
              strokeWidth="2"
              className={`transition-colors duration-200 ${active ? 'fill-terracotta' : 'fill-white group-hover:fill-[#f7ece4]'}`}
            />
            <text
              x={x + w / 2}
              y={y + h / 2 + 5}
              textAnchor="middle"
              fontSize="15"
              fontWeight="600"
              className={active ? 'fill-white' : 'fill-navy'}
            >
              {number}
            </text>
          </g>
        )
      })}
      <rect x="3" y="3" width="354" height="234" fill="none" stroke="#1b2a41" strokeWidth="5" pointerEvents="none" />
    </svg>
  )
}
