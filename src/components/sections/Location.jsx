import { ExternalLink, MapPin } from 'lucide-react'
import { MAP_LINK, mapEmbed } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import ContactForm from '../contact/ContactForm'
import ContactLinks from '../contact/ContactLinks'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'

export default function Location() {
  const { t, language } = useLanguage()

  return (
    <section id="location" className="bg-white py-20 lg:py-28">
      <div className="container-page">
        <SectionHeading eyebrow={t('location.eyebrow')} title={t('location.title')} text={t('location.text')} />

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <Reveal className="flex flex-col overflow-hidden rounded-xl border border-navy/10 bg-cream shadow-md shadow-navy/10">
            <iframe
              key={language}
              src={mapEmbed(language)}
              title={t('location.mapTitle')}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="min-h-80 w-full flex-1 border-0 bg-navy/5"
            />
            <div className="p-5 sm:p-6">
              <p className="flex items-center gap-3 font-display text-xl font-semibold">
                <MapPin className="h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                {t('location.address')}
              </p>
              <a
                href={MAP_LINK}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-terracotta-ink underline-offset-4 hover:underline"
              >
                {t('location.openMap')}
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <ContactLinks className="mt-2 flex flex-wrap gap-x-8 border-t border-navy/10 pt-3" />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="rounded-xl bg-navy p-6 text-white shadow-xl shadow-navy/20 sm:p-10">
            <h3 className="mb-3 text-3xl font-semibold leading-tight">{t('form.title')}</h3>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
