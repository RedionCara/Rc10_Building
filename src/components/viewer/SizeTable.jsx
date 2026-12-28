import { useLanguage } from '../../i18n/LanguageContext'
import { boundsOf, countWidths, formatLength, isWindow, roomSize } from './measure'
import { roomsOf } from './rooms'

/** Every measurement of a plan as a table. The numbers are those in MeasuredPlan. */
export default function SizeTable({ plan, total, nameOf, areaOf, onRoom, dark }) {
  const { t, language } = useLanguage()
  const metres = (cm) => formatLength(cm, language)
  const outer = boundsOf(plan.walls)
  const widths = (list) => countWidths(list).map(([cm, n]) => `${metres(cm)} m${n > 1 ? ` (${n})` : ''}`).join(', ')
  const doors = plan.openings.filter((o) => !isWindow(o))
  // Assumed windows (offices and gym) have no true width.
  const windows = plan.assumed?.includes('windows') ? [] : plan.openings.filter(isWindow)
  const uneven = roomsOf(plan).some((room) => !roomSize(room).plain)
  const line = dark ? 'border-white/15' : 'border-navy/10'
  const sum = (rooms) => rooms.reduce((all, room) => all + room.area, 0)
  const facts = [
    [t('plan.sizes.inside'), areaOf(sum(plan.rooms))],
    [t('plan.sizes.outside'), plan.outdoor.length > 0 && areaOf(sum(plan.outdoor))],
    [t('plan.sizes.outer'), `${metres(outer[2] - outer[0])} × ${metres(outer[3] - outer[1])} m`],
    [t('plan.sizes.doors'), widths(doors)],
    [t('plan.sizes.windows'), widths(windows)],
  ].filter(([, value]) => value)

  return (
    <div className={`rounded-xl border p-3 text-xs sm:p-4 ${dark ? 'border-white/15 bg-white/5 text-white' : 'border-navy/10 bg-white text-navy'}`}>
      <table className="w-full border-collapse tabular-nums">
        <caption className="pb-2 text-left font-display text-lg font-semibold">{t('plan.sizes.title')}</caption>
        <thead>
          <tr className={`border-b text-left ${line}`}>
            <th scope="col" className="py-2 pr-2 font-semibold"><span className="sr-only">{t('plan.sizes.number')}</span></th>
            <th scope="col" className="py-2 pr-2 font-semibold">{t('plan.sizes.room')}</th>
            <th scope="col" className="py-2 pr-2 text-right font-semibold">{t('plan.sizes.size')}</th>
            <th scope="col" className="py-2 text-right font-semibold">{t('plan.sizes.area')}</th>
          </tr>
        </thead>
        <tbody>
          {roomsOf(plan).map((room, i) => {
            const { width, length, plain } = roomSize(room)
            return (
              <tr key={room.id} className={`border-b ${line}`}>
                <td className="pr-2 font-semibold opacity-70">{i + 1}</td>
                <th scope="row" className="pr-2 text-left font-medium">
                  {onRoom ? (
                    <button type="button" onClick={() => onRoom(room.id)} title={t('plan.sizes.open')} className="min-h-11 text-left underline decoration-current/30 underline-offset-4 transition-colors hover:decoration-current">
                      {nameOf(room.id)}
                    </button>
                  ) : (
                    <span className="inline-flex min-h-11 items-center">{nameOf(room.id)}</span>
                  )}
                </th>
                <td className="whitespace-nowrap pr-2 text-right">{metres(width)} × {metres(length)}{plain ? '' : ' *'}</td>
                <td className="whitespace-nowrap text-right">{areaOf(room.area)}</td>
              </tr>
            )
          })}
          <tr className="text-sm font-semibold">
            <td />
            <th scope="row" colSpan={2} className="py-3 text-left">{t('plan.sizes.total')}</th>
            <td className="whitespace-nowrap py-3 text-right">{areaOf(total)}</td>
          </tr>
        </tbody>
      </table>
      <dl className={`grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t pt-3 tabular-nums ${line}`}>
        {facts.map(([name, value]) => (
          <div key={name} className="col-span-2 grid grid-cols-subgrid">
            <dt className="font-semibold">{name}</dt>
            <dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-pretty text-[0.6875rem] leading-relaxed opacity-75">
        {uneven && `${t('plan.sizes.uneven')} `}
        {t('plan.sizes.note')}
      </p>
    </div>
  )
}
