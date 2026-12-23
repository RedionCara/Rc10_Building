// Schematic top-down plans drawn in SVG so their labels follow the language.
import { useLanguage } from '../../i18n/LanguageContext'

const NAVY = '#1b2a41'

function Plan({ title, height = 240, children }) {
  return (
    <svg viewBox={`0 0 360 ${height}`} className="w-full" role="img" aria-label={title}>
      {children}
      <rect x="3" y="3" width="354" height={height - 6} fill="none" stroke={NAVY} strokeWidth="5" />
    </svg>
  )
}

function Room({ x, y, w, h, label, fill = '#ffffff', children }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={NAVY} strokeWidth="2" />
      {children}
      {label && (
        <text x={x + w / 2} y={y + h - 9} textAnchor="middle" fontSize="10" fontWeight="600" fill={NAVY}>
          {label}
        </text>
      )}
    </g>
  )
}

const Lifts = ({ x, y, count = 3, size = 30 }) =>
  Array.from({ length: count }, (_, i) => (
    <g key={i} stroke={NAVY} fill="#e8ecf2">
      <rect x={x + i * (size + 6)} y={y} width={size} height={size} />
      <path d={`M${x + i * (size + 6)} ${y}l${size} ${size}m0 -${size}l-${size} ${size}`} />
    </g>
  ))

const Stairs = ({ x, y, steps = 8, h = 30 }) => (
  <path d={Array.from({ length: steps }, (_, i) => `M${x + i * 7} ${y}v${h}`).join('')} stroke={NAVY} />
)

const Desks = ({ x, y, cols, rows }) =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect key={i} x={x + (i % cols) * 26} y={y + Math.floor(i / cols) * 18} width="18" height="9" rx="1" fill="#c9d1dc" />
  ))

export function LobbyPlan() {
  const { t } = useLanguage()
  const p = (key) => t(`lobby.plan.${key}`)

  return (
    <Plan title={t('lobby.planCaption')}>
      <Room x={3} y={3} w={104} h={96} label={p('reception')}>
        <path d="M24 30h62v18H24z" fill="#c87a4a" fillOpacity="0.35" />
      </Room>
      <Room x={107} y={3} w={164} h={70} label={p('elevators')}>
        <Lifts x={138} y={14} />
      </Room>
      <Room x={271} y={3} w={86} h={120} />
      <Room x={3} y={161} w={120} h={76} label={p('mailroom')}>
        <path d="M14 172h98m-98 12h98m-84-12v12m16-12v12m16-12v12m16-12v12m16-12v12" stroke={NAVY} fill="none" />
      </Room>
      <Room x={176} y={161} w={95} h={76} label={p('stairs')}>
        <Stairs x={196} y={175} />
      </Room>
      <Room x={271} y={161} w={86} h={76} />
      <text x="190" y="122" textAnchor="middle" fontSize="13" fontWeight="700" fill={NAVY}>{p('lobby')}</text>
      <path d="M3 108v44" stroke="#ffffff" strokeWidth="8" />
      <path d="M3 108a22 22 0 0 1 22 22a22 22 0 0 1-22 22" fill="none" stroke="#c87a4a" strokeWidth="2" />
      <text x="34" y="134" fontSize="10" fontWeight="600" fill="#9a5530">{p('entrance')}</text>
    </Plan>
  )
}

export function OfficePlan({ level }) {
  const { t } = useLanguage()
  const p = (key) => t(`offices.plan.${key}`)

  return (
    <Plan title={t(`offices.planCaption.floor${level}`)}>
      <Room x={3} y={3} w={80} h={78} label={p('conference')}>
        <rect x="18" y="24" width="50" height="22" rx="11" fill="#c9d1dc" />
      </Room>
      <Room x={3} y={81} w={80} h={78} label={p('suites')}>
        <Desks x={20} y={100} cols={2} rows={2} />
      </Room>
      <Room x={3} y={159} w={80} h={78} label={p('suites')}>
        <Desks x={20} y={178} cols={2} rows={2} />
      </Room>
      <Room x={132} y={70} w={104} h={100} label={p('core')} fill="#f1f3f7">
        <Lifts x={140} y={80} size={24} />
        <Stairs x={158} y={116} h={28} />
      </Room>
      <Desks x={98} y={18} cols={5} rows={3} />
      <Desks x={98} y={188} cols={5} rows={2} />
      <text x="156" y="232" textAnchor="middle" fontSize="10" fontWeight="600" fill={NAVY}>{p('coworking')}</text>
      {level === 2 ? (
        <Room x={248} y={3} w={109} h={234} label={p('gym')} fill="#f7ece4">
          {[24, 62, 100, 138, 176].map((y) => (
            <g key={y} fill="#c87a4a" fillOpacity="0.5">
              <rect x="266" y={y} width="28" height="14" rx="3" />
              <rect x="312" y={y} width="28" height="14" rx="3" />
            </g>
          ))}
        </Room>
      ) : (
        <>
          <Room x={272} y={3} w={85} h={120} label={p('suites')}>
            <Desks x={292} y={28} cols={2} rows={4} />
          </Room>
          <Room x={272} y={123} w={85} h={114} label={p('kitchen')}>
            <circle cx="314" cy="168" r="18" fill="#c9d1dc" />
          </Room>
        </>
      )}
    </Plan>
  )
}

export function GymPlan() {
  const { t } = useLanguage()
  const p = (key) => t(`gym.plan.${key}`)
  const machines = (x, y, n) =>
    Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * 22} y={y} width="12" height="32" rx="3" fill="#c9d1dc" />)

  return (
    <Plan title={t('gym.planCaption')}>
      <Room x={3} y={3} w={120} h={130} label={p('cardio')}>{machines(18, 30, 4)}</Room>
      <Room x={123} y={3} w={100} h={130} label={p('strength')}>{machines(138, 30, 4)}</Room>
      <Room x={223} y={3} w={72} h={130} label={p('yoga')} fill="#f7ece4">{machines(234, 30, 3)}</Room>
      <Room x={295} y={3} w={62} h={130} label={p('terrace')} fill="#e6f0e4">
        {[24, 54, 84].map((y) => <circle key={y} cx="326" cy={y} r="10" fill="#9bbf94" />)}
      </Room>
      <Room x={3} y={145} w={140} h={92} label={p('changing')}>
        <path d="M15 160h112m-90 0v30m22-30v30m22-30v30m22-30v30" stroke={NAVY} fill="none" />
      </Room>
      <Room x={143} y={145} w={84} h={92} fill="#f1f3f7"><Lifts x={153} y={170} count={2} /></Room>
      <Room x={227} y={145} w={130} h={92} label={p('lounge')}>
        <path d="M245 165h60v14h-60z M320 162h20v40h-20z" fill="#c9d1dc" />
      </Room>
    </Plan>
  )
}
