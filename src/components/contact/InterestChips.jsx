import { AnimatePresence, motion } from 'framer-motion'
import { Building2, CircleParking, House, ShoppingBag } from 'lucide-react'
import { useId } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'

const ICONS = { office: Building2, residence: House, retail: ShoppingBag, parking: CircleParking }
/** Apartment types: more exact answers than "residence". */
const TYPOLOGIES = ['1+1', '2+1', '3+1', 'penthouse']

const chip =
  'relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-1.5 text-center text-sm xl:gap-1.5 xl:text-[0.8125rem] 2xl:text-sm font-medium ' +
  'leading-tight transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-sand'

/** Radio buttons drawn as chips; the copper marker slides to the chosen one. */
function Chips({ options, value, onChange, firstId, invalid, columns }) {
  const group = useId()

  return (
    <div className={`mt-2 grid gap-2 sm:gap-3 ${columns}`}>
      {options.map(({ id, label, Icon }, index) => {
        const selected = id === value
        return (
          <label
            key={id}
            className={`${chip} ${
              selected
                ? 'border-transparent text-white'
                : `${invalid ? 'border-[#ffb4a2]' : 'border-white/15'} bg-[#1a2a3f] text-[#dbe2ec] hover:border-sand/60 hover:text-white`
            }`}
          >
            <input
              id={index === 0 ? firstId : undefined}
              type="radio"
              name={group}
              value={id}
              checked={selected}
              onChange={() => onChange(id)}
              className="absolute inset-0 cursor-pointer appearance-none opacity-0"
            />
            {selected && (
              <motion.span
                layoutId={group}
                aria-hidden="true"
                className="absolute -inset-px rounded-lg border border-[#eab588] bg-linear-to-r from-[#cf8456] to-terracotta-dark shadow-[0_0.25rem_1rem_rgb(200_122_74/0.35)]"
                transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              />
            )}
            {Icon && <Icon className="relative h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />}
            <span className="relative">{label}</span>
          </label>
        )
      })}
    </div>
  )
}

/**
 * What the inquiry is about. "Residences" also offers the apartment types, so
 * a type chosen in the floor selector stays visible and can be changed here.
 */
export default function InterestChips({ id, value, onChange, invalid, describedBy, legendClassName }) {
  const { t } = useLanguage()
  const isType = TYPOLOGIES.includes(value)
  const chosen = isType ? 'residence' : value

  return (
    <div>
      <fieldset role="radiogroup" aria-required="true" aria-invalid={invalid} aria-describedby={describedBy}>
        <legend className={legendClassName}>{t('form.interest')}</legend>
        <Chips
          firstId={id}
          columns="grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_1fr]"
          options={Object.entries(ICONS).map(([key, Icon]) => ({ id: key, Icon, label: t(`form.interests.${key}`) }))}
          value={chosen}
          onChange={onChange}
          invalid={invalid}
        />
      </fieldset>

      <AnimatePresence initial={false}>
        {chosen === 'residence' && (
          <motion.div
            className="-mx-2 overflow-hidden px-2"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ height: { duration: 0.5, ease: [0.4, 0, 0.2, 1] }, opacity: { duration: 0.3 } }}
          >
            <fieldset role="radiogroup" className="pb-1.5 pt-4">
              <legend className={`${legendClassName} float-left`}>{t('form.typology')}</legend>
              <div className="clear-both pt-px">
                <Chips
                  columns="grid-cols-4"
                  options={TYPOLOGIES.map((type) => ({ id: type, label: t('selector.types')[type] }))}
                  value={isType ? value : ''}
                  onChange={onChange}
                />
              </div>
            </fieldset>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
