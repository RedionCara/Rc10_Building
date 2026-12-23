import { ArrowUpDown, BellRing, KeyRound, Mailbox } from 'lucide-react'
import { useState } from 'react'
import { mailto } from '../../data/contact'
import { useLanguage } from '../../i18n/LanguageContext'
import { LobbyPlan } from '../plans/FloorPlans'
import Button from '../ui/Button'
import PhotoGallery, { galleryPhotos } from '../ui/PhotoGallery'
import PlanCard from '../ui/PlanCard'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'
import SectionPager from '../ui/SectionPager'

const PHOTOS = galleryPhotos('lobby', ['hero', 'elevators', 'concierge', 'mailroom'])
const FEATURES = [
  ['elevators', ArrowUpDown],
  ['concierge', BellRing],
  ['keycard', KeyRound],
  ['mailroom', Mailbox],
]

export default function Lobby() {
  const { t } = useLanguage()
  const [photo, setPhoto] = useState(null)

  return (
    <section id="lobby" className="py-20 lg:py-28">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-8 lg:col-span-5">
            <SectionHeading align="left" eyebrow={t('lobby.eyebrow')} title={t('lobby.title')} text={t('lobby.text')} />
            <Reveal>
              <PlanCard caption={t('lobby.planCaption')}>
                <LobbyPlan />
              </PlanCard>
            </Reveal>
            <Reveal>
              <div className="rounded-xl border border-terracotta/30 border-l-4 border-l-terracotta bg-white p-5">
                <h3 className="text-xl font-semibold">{t('lobby.features.title')}</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {FEATURES.map(([key, Icon]) => (
                    <li key={key} className="flex items-center gap-3 text-sm font-medium">
                      <Icon className="h-5 w-5 shrink-0 text-terracotta" strokeWidth={1.75} aria-hidden="true" />
                      {t(`lobby.features.${key}`)}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => setPhoto(0)}>{t('lobby.tour')}</Button>
              <Button variant="outline" href={mailto(t('lobby.contact'))}>
                {t('lobby.contact')}
              </Button>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <PhotoGallery photos={PHOTOS} openIndex={photo} onOpenChange={setPhoto} />
          </div>
        </div>

        <SectionPager
          previous={{ id: 'building', labelKey: 'nav.building' }}
          current="lobby.title"
          next={{ id: 'shops', labelKey: 'nav.shops' }}
        />
      </div>
    </section>
  )
}
