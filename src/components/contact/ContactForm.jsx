import { ArrowRight, CircleAlert, CircleCheck, LoaderCircle, LockKeyhole, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useInquiry } from '../../context/InquiryContext'
import { whatsapp } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import { submitInquiry } from '../../services/inquiry'
import Button from '../ui/Button'
import InterestChips from './InterestChips'
import { FIELDS, isValid, PHONE_START, tidyPhone } from './validation'

const EMPTY = { name: '', email: '', phone: '', message: '' }

const control =
  'mt-2 block min-h-11 w-full rounded-lg border bg-[#1a2a3f] px-3.5 text-base text-white transition-[color,background-color,border-color,box-shadow] ' +
  'duration-200 placeholder:text-[#8e9db1] hover:border-sand/50 focus:border-sand focus:bg-[#1f3149] focus:shadow-[0_0_0_4px_rgb(200_122_74/0.22)] ' +
  'focus-visible:outline-none sm:text-[0.9375rem]'
const labelStyle = 'text-xs font-medium uppercase tracking-[0.05em] text-[#c3cedc]'

function ErrorNote({ id, children }) {
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm text-[#ffb4a2]">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className={labelStyle}>
        {label}
      </label>
      {children}
      {error && <ErrorNote id={`${id}-error`}>{error}</ErrorNote>}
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

  const update = (field, value) => {
    setDetails((current) => ({ ...current, [field]: value }))
    if (invalid[field]) check(field, value)
  }
  const chooseInterest = (interest) => {
    setTopic({ interest, unitId: '' })
    if (invalid.interest) check('interest', interest)
  }

  // Validate on blur; once a field shows an error, re-check it while typing.
  const bind = (field) => ({
    id: `contact-${field}`,
    name: field,
    required: true,
    value: values[field],
    placeholder: t(`form.placeholders.${field}`),
    'aria-invalid': Boolean(invalid[field]),
    'aria-describedby': invalid[field] ? `contact-${field}-error` : undefined,
    className: `${control} ${invalid[field] ? 'border-[#ffb4a2]' : 'border-white/15'}`,
    onBlur: () => values[field] && check(field),
    onChange: ({ target }) => update(field, target.value),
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
    const note = values.message.trim()
    const message = [
      `${t('form.name')}: ${values.name.trim()}`,
      `${t('form.email')}: ${values.email.trim()}`,
      `${t('form.phone')}: ${values.phone.trim()}`,
      `${t('form.interest')}: ${space}`,
      ...(note ? [`${t('form.message')}: ${note}`] : []),
    ].join('\n')

    setStatus('sending')
    try {
      const result = await submitInquiry(
        { ...values, message: note, unit: topic.unitId || null, language },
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
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field id="contact-name" label={t('form.name')} error={error('name')}>
        <input type="text" autoComplete="name" {...bind('name')} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-email" label={t('form.email')} error={error('email')}>
          <input type="email" autoComplete="email" {...bind('email')} />
        </Field>
        <Field id="contact-phone" label={t('form.phone')} error={error('phone')}>
          <input
            type="tel"
            autoComplete="tel"
            {...bind('phone')}
            onFocus={() => !values.phone && update('phone', PHONE_START)}
            onBlur={() => {
              const phone = tidyPhone(values.phone)
              setDetails((current) => ({ ...current, phone }))
              if (phone) check('phone', phone)
            }}
          />
        </Field>
      </div>
      <div>
        <InterestChips
          id="contact-interest"
          value={values.interest}
          onChange={chooseInterest}
          invalid={Boolean(invalid.interest)}
          describedBy={invalid.interest ? 'contact-interest-error' : undefined}
          legendClassName={labelStyle}
        />
        {invalid.interest && <ErrorNote id="contact-interest-error">{error('interest')}</ErrorNote>}
      </div>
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

      <Field id="contact-message" label={t('form.messageLabel')}>
        <textarea
          id="contact-message"
          name="message"
          rows={2}
          maxLength={1000}
          value={values.message}
          placeholder={t('form.placeholders.message')}
          onChange={({ target }) => update('message', target.value)}
          className={`${control} resize-y border-white/15 py-2.5 leading-relaxed`}
        />
      </Field>

      <Button type="submit" disabled={status === 'sending'} className="copper mt-1 min-h-12 !whitespace-normal !text-[0.8125rem] disabled:opacity-60 sm:!text-sm">
        {status === 'sending' && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {t(status === 'sending' ? 'form.sending' : 'form.submit')}
        {status !== 'sending' && <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />}
      </Button>
      <p className="flex items-start justify-center gap-1.5 text-xs leading-relaxed text-[#a3b1c4]">
        <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
        {t('form.privacy')}
      </p>
      <div role="alert">{status === 'failed' && <p className="text-sm text-[#ffb4a2]">{t('form.errors.send')}</p>}</div>
    </form>
  )
}
