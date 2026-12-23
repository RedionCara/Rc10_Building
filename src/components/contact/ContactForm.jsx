import { CircleAlert, CircleCheck, LoaderCircle, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useInquiry } from '../../context/InquiryContext'
import { whatsapp } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import { submitInquiry } from '../../services/inquiry'
import Button from '../ui/Button'
import { FIELDS, isValid } from './validation'

const INTERESTS = ['1+1', '2+1', '3+1', 'penthouse', 'office', 'retail', 'parking']
const EMPTY = { name: '', email: '', phone: '' }

const control =
  'mt-2 block min-h-12 w-full rounded-md border bg-white/5 px-4 text-base text-white transition-colors duration-200 ' +
  'hover:border-white/50 focus:border-terracotta focus:bg-white/10'

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-white/85">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-sm text-[#ffb4a2]">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}

export default function ContactForm() {
  const { t, language } = useLanguage()
  const { topic, setTopic } = useInquiry()
  const [details, setDetails] = useState(EMPTY)
  const [invalid, setInvalid] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | failed | sent | email
  const [whatsappLink, setWhatsappLink] = useState('')
  const resultRef = useRef(null)
  const done = status === 'sent' || status === 'email'
  const values = { ...details, interest: topic.interest }

  useEffect(() => {
    if (done) resultRef.current?.focus({ preventScroll: true })
  }, [done])

  // An enquire button elsewhere on the page starts a new inquiry.
  const [handledTopic, setHandledTopic] = useState(topic)
  if (topic !== handledTopic) {
    setHandledTopic(topic)
    if (topic.interest) {
      setInvalid((current) => ({ ...current, interest: false }))
      setStatus((current) => (current === 'sending' ? current : 'idle'))
    }
  }

  const check = (field, value = values[field]) => setInvalid((current) => ({ ...current, [field]: !isValid(field, value) }))

  // Validate on blur; once a field shows an error, re-check it while typing.
  const bind = (field) => ({
    id: `contact-${field}`,
    name: field,
    required: true,
    value: values[field],
    'aria-invalid': Boolean(invalid[field]),
    'aria-describedby': invalid[field] ? `contact-${field}-error` : undefined,
    className: `${control} ${invalid[field] ? 'border-[#ffb4a2]' : 'border-white/25'}`,
    onBlur: () => values[field] && check(field),
    onChange: ({ target }) => {
      if (field === 'interest') setTopic({ interest: target.value, unitId: '' })
      else setDetails((current) => ({ ...current, [field]: target.value }))
      if (invalid[field]) check(field, target.value)
    },
  })
  const error = (field) => invalid[field] && t(`form.errors.${field}`)

  const onSubmit = async (event) => {
    event.preventDefault()
    const failures = FIELDS.filter((field) => !isValid(field, values[field]))
    setInvalid(Object.fromEntries(failures.map((field) => [field, true])))
    if (failures.length) {
      document.getElementById(`contact-${failures[0]}`)?.focus()
      return
    }

    const space = t('form.options')[values.interest] + (topic.unitId && ` (${t('selector.unit')} ${topic.unitId})`)
    const message = [
      `${t('form.name')}: ${values.name.trim()}`,
      `${t('form.email')}: ${values.email.trim()}`,
      `${t('form.phone')}: ${values.phone.trim()}`,
      `${t('form.interest')}: ${space}`,
    ].join('\n')

    setStatus('sending')
    try {
      const result = await submitInquiry(
        { ...values, unit: topic.unitId || null, language },
        { subject: `${t('form.subject')}: ${space}`, message },
      )
      setWhatsappLink(whatsapp(`${t('form.subject')}\n${message}`))
      setStatus(result)
      if (result === 'sent') setDetails(EMPTY)
    } catch (failure) {
      console.error(failure)
      setStatus('failed')
    }
  }

  if (done) {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="flex flex-col items-center py-10 text-center outline-none">
        <CircleCheck className="h-14 w-14 text-terracotta" strokeWidth={1.5} aria-hidden="true" />
        <p className="mt-5 font-display text-4xl font-semibold">{t('form.success')}</p>
        <p className="mt-3 max-w-sm leading-relaxed text-white/80">{t(status === 'sent' ? 'form.sent' : 'form.emailReady')}</p>
        {status === 'email' && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 hover:text-terracotta"
          >
            {t('form.emailFallback')}
          </a>
        )}
        <Button variant="outlineLight" className="mt-6" onClick={() => setStatus('idle')}>
          {t('form.another')}
        </Button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <p className="text-sm text-white/70">{t('form.required')}</p>
      <Field id="contact-name" label={t('form.name')} error={error('name')}>
        <input type="text" autoComplete="name" {...bind('name')} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-email" label={t('form.email')} error={error('email')}>
          <input type="email" autoComplete="email" {...bind('email')} />
        </Field>
        <Field id="contact-phone" label={t('form.phone')} error={error('phone')}>
          <input type="tel" autoComplete="tel" {...bind('phone')} />
        </Field>
      </div>
      <Field id="contact-interest" label={t('form.interest')} error={error('interest')}>
        <select {...bind('interest')}>
          <option value="" className="text-navy">
            {t('form.choose')}
          </option>
          {INTERESTS.map((option) => (
            <option key={option} value={option} className="text-navy">
              {t('form.options')[option]}
            </option>
          ))}
        </select>
      </Field>
      {topic.unitId && (
        <p className="flex items-center justify-between gap-3 rounded-md bg-terracotta/20 pl-4 text-sm">
          <span>
            {t('form.about')} <strong>{topic.unitId}</strong>
          </span>
          <button
            type="button"
            aria-label={t('form.removeUnit')}
            onClick={() => setTopic({ ...topic, unitId: '' })}
            className="grid h-11 w-11 place-items-center rounded-md hover:bg-white/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </p>
      )}

      <Button type="submit" disabled={status === 'sending'} className="mt-1 min-h-13 disabled:opacity-60">
        {status === 'sending' && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {t(status === 'sending' ? 'form.sending' : 'form.submit')}
      </Button>
      <div role="alert">{status === 'failed' && <p className="text-sm text-[#ffb4a2]">{t('form.errors.send')}</p>}</div>
    </form>
  )
}
