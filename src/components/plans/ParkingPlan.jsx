import { useLanguage } from '../../i18n/LanguageContext'

const LINE = '#ffffff'
const INK = '#1b2a41'

const bays = (count, x, y, stepX, stepY, w, h, fill = 'none') =>
  Array.from({ length: count }, (_, i) => (
    <rect key={`${x}-${y}-${i}`} x={x + i * stepX} y={y + i * stepY} width={w} height={h} fill={fill} stroke="#ffffff" strokeOpacity="0.4" />
  ))

/** Drawn in white lines, for dark panels. */
export default function ParkingPlan() {
  const { t } = useLanguage()
  const label = (key, x, y, props) => (
    <text x={x} y={y} textAnchor="middle" fontSize="10" fontWeight="600" fill={LINE} {...props}>
      {t(`parking.plan.${key}`)}
    </text>
  )

  return (
    <svg viewBox="0 0 360 240" className="w-full" role="img" aria-label={t('parking.planCaption')}>
      {bays(16, 52, 6, 16, 0, 16, 34)}
      {bays(12, 52, 200, 16, 0, 16, 34)}
      {bays(8, 6, 52, 0, 17, 34, 17)}
      {bays(8, 320, 52, 0, 17, 34, 17)}

      {bays(6, 74, 86, 16, 0, 16, 30, '#1f6b45')}
      {bays(6, 74, 116, 16, 0, 16, 30, '#1f6b45')}
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={`M${84 + (i % 6) * 16} ${i < 6 ? 93 : 123}l-5 9h4l-2 7 6-9h-4z`}
          fill="#a7e3bd"
        />
      ))}
      {label('ev', 122, 160)}

      <g stroke={LINE} strokeWidth="2" fill="none">
        <rect x="190" y="86" width="44" height="60" />
        <rect x="234" y="86" width="58" height="60" />
      </g>
      <path d="M198 94h28v22h-28zm0 0l28 22m0-22l-28 22" fill="none" stroke={LINE} />
      {label('lifts', 212, 160)}
      <g fill="none" stroke={LINE}>
        {[246, 264, 282].map((x) => (
          <path key={x} d={`M${x - 5} 98v36`} />
        ))}
      </g>
      {label('bikes', 270, 160)}

      <g fill="none" stroke="#c87a4a" strokeWidth="2" strokeLinecap="round">
        <path d="M80 62h200m-8-5l8 5-8 5M280 180H80m8-5l-8 5 8 5" />
      </g>
      <rect x="252" y="200" width="56" height="34" fill="#f7ece4" stroke={LINE} strokeWidth="2" />
      {label('ramp', 280, 221, { fill: INK })}
      <rect x="3" y="3" width="354" height="234" fill="none" stroke={LINE} strokeWidth="4" />
      <path d="M262 237h36" stroke="#f7ece4" strokeWidth="6" />
    </svg>
  )
}
