import { memo } from 'react'
import type { EventItem } from '../../types/event'
import type { LandingPageConfig, LandingSection, LandingTemplate, LandingTheme } from '../../types/landing'
import { formatEventWhen } from '../events/eventFormat'
import { fontStack } from './sectionCatalog'

type LandingViewProps = {
  event: EventItem
  page: LandingPageConfig
}

type SectionViewProps = {
  section: LandingSection
  event: EventItem
  theme: LandingTheme
  layout: LandingTemplate
}

const shell = 'mx-auto w-full max-w-4xl px-6 py-14'

const EmptyNote = ({ children }: { children: string }) => {
  return <p className="text-sm opacity-70">{children}</p>
}

const HeroView = ({ section, event, theme, layout }: SectionViewProps & { section: Extract<LandingSection, { type: 'hero' }> }) => {
  const image = section.imageUrl || event.bannerUrl

  if (layout === 'poster') {
    return (
      <section className="px-6 py-20 text-center sm:py-28" style={{ color: theme.textColor }}>
        <p className="text-sm font-semibold tracking-[0.2em] uppercase" style={{ color: theme.primaryColor }}>
          {event.category} · {event.mode === 'online' ? 'Online' : 'In person'}
        </p>
        <h1 className="mx-auto mt-4 max-w-3xl text-5xl font-semibold tracking-tight sm:text-6xl">
          {section.heading || event.name}
        </h1>
        {section.subtitle && (
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-7 opacity-80">{section.subtitle}</p>
        )}
        <p className="mt-6 text-sm font-medium">
          {formatEventWhen(event.date, event.startTime, event.endTime)} · {event.venue}
        </p>
        {image && (
          <img src={image} alt="" className="mx-auto mt-10 h-72 w-full max-w-3xl rounded-3xl object-cover" />
        )}
      </section>
    )
  }

  return (
    <section className="relative overflow-hidden">
      {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div
        className="relative px-6 py-20 sm:py-28"
        style={{
          background: image
            ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.35), rgba(15, 23, 42, 0.72))'
            : theme.primaryColor,
          color: '#ffffff',
        }}
      >
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-medium tracking-wide opacity-90">
            {event.category} · {event.mode === 'online' ? 'Online' : 'In person'}
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            {section.heading || event.name}
          </h1>
          {section.subtitle && (
            <p className="mt-4 max-w-2xl text-lg leading-7 opacity-90">{section.subtitle}</p>
          )}
          <p className="mt-6 text-sm font-medium">
            {formatEventWhen(event.date, event.startTime, event.endTime)} · {event.venue}
          </p>
        </div>
      </div>
    </section>
  )
}

const AboutView = ({ section, theme }: { section: Extract<LandingSection, { type: 'about' }>; theme: LandingTheme }) => {
  return (
    <section className={shell}>
      <h2 className="text-3xl font-semibold tracking-tight">{section.heading}</h2>
      {section.description && (
        <p className="mt-4 max-w-2xl whitespace-pre-wrap text-base leading-7">{section.description}</p>
      )}
      {section.highlights.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2">
          {section.highlights.filter(Boolean).map((highlight) => (
            <li
              key={highlight}
              className="rounded-full px-3 py-1 text-sm font-medium"
              style={{ backgroundColor: `${theme.primaryColor}1a`, color: theme.primaryColor }}
            >
              {highlight}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const ScheduleView = ({ section, theme }: { section: Extract<LandingSection, { type: 'schedule' }>; theme: LandingTheme }) => {
  return (
    <section className={shell}>
      <h2 className="text-3xl font-semibold tracking-tight">{section.heading}</h2>
      {section.items.length === 0 ? (
        <div className="mt-4">
          <EmptyNote>Schedule details will appear here.</EmptyNote>
        </div>
      ) : (
        <ol className="mt-6 space-y-4">
          {section.items.map((item) => (
            <li key={item.id} className="grid gap-2 border-t pt-4 sm:grid-cols-[8rem_1fr]">
              <p className="text-sm font-semibold" style={{ color: theme.primaryColor }}>
                {item.time}
              </p>
              <div>
                <p className="font-medium">{item.title}</p>
                {item.description && <p className="mt-1 text-sm leading-6 opacity-80">{item.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

const SpeakersView = ({ section }: { section: Extract<LandingSection, { type: 'speakers' }> }) => {
  return (
    <section className={shell}>
      <h2 className="text-3xl font-semibold tracking-tight">{section.heading}</h2>
      {section.people.length === 0 ? (
        <div className="mt-4">
          <EmptyNote>Speakers will appear here.</EmptyNote>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {section.people.map((person) => (
            <li key={person.id} className="rounded-2xl border border-black/10 p-4">
              <div className="flex gap-4">
                {person.imageUrl ? (
                  <img src={person.imageUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
                ) : (
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/5 text-lg font-semibold">
                    {person.name.slice(0, 1)}
                  </span>
                )}
                <div>
                  <p className="font-semibold">{person.name}</p>
                  <p className="text-sm opacity-70">{person.role}</p>
                </div>
              </div>
              {person.bio && <p className="mt-3 text-sm leading-6 opacity-80">{person.bio}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const SponsorsView = ({ section, theme }: { section: Extract<LandingSection, { type: 'sponsors' }>; theme: LandingTheme }) => {
  return (
    <section className={shell}>
      <h2 className="text-3xl font-semibold tracking-tight">{section.heading}</h2>
      {section.sponsors.length === 0 ? (
        <div className="mt-4">
          <EmptyNote>Sponsors will appear here.</EmptyNote>
        </div>
      ) : (
        <ul className="mt-6 flex flex-wrap gap-4">
          {section.sponsors.map((sponsor) => {
            const content = (
              <span className="flex h-24 w-40 items-center justify-center rounded-xl border border-black/10 px-3 text-center text-sm font-medium">
                {sponsor.imageUrl ? (
                  <img src={sponsor.imageUrl} alt={sponsor.name} className="max-h-12 max-w-full object-contain" />
                ) : (
                  sponsor.name
                )}
              </span>
            )

            return (
              <li key={sponsor.id}>
                {sponsor.website ? (
                  <a href={sponsor.website} style={{ color: theme.primaryColor }}>
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

const VenueView = ({ section }: { section: Extract<LandingSection, { type: 'venue' }> }) => {
  return (
    <section className={shell}>
      <h2 className="text-3xl font-semibold tracking-tight">{section.heading}</h2>
      <p className="mt-4 text-lg font-medium">{section.location}</p>
      {section.address && <p className="mt-2 whitespace-pre-wrap leading-7 opacity-80">{section.address}</p>}
      {section.directions && (
        <p className="mt-4 whitespace-pre-wrap leading-7 opacity-80">{section.directions}</p>
      )}
    </section>
  )
}

const FaqsView = ({ section }: { section: Extract<LandingSection, { type: 'faqs' }> }) => {
  return (
    <section className={shell}>
      <h2 className="text-3xl font-semibold tracking-tight">{section.heading}</h2>
      {section.items.length === 0 ? (
        <div className="mt-4">
          <EmptyNote>Questions will appear here.</EmptyNote>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-black/10 border-y border-black/10">
          {section.items.map((item) => (
            <details key={item.id} className="py-4">
              <summary className="cursor-pointer font-medium">{item.question}</summary>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 opacity-80">{item.answer}</p>
            </details>
          ))}
        </div>
      )}
    </section>
  )
}

const ContactView = ({ section, theme }: { section: Extract<LandingSection, { type: 'contact' }>; theme: LandingTheme }) => {
  return (
    <section className={shell}>
      <h2 className="text-3xl font-semibold tracking-tight">{section.heading}</h2>
      <div className="mt-4 space-y-2">
        {section.name && <p className="text-lg font-medium">{section.name}</p>}
        {section.email && (
          <a className="block" href={`mailto:${section.email}`} style={{ color: theme.primaryColor }}>
            {section.email}
          </a>
        )}
        {section.phone && <p>{section.phone}</p>}
      </div>
    </section>
  )
}

const SectionView = ({ section, event, theme, layout }: SectionViewProps) => {
  switch (section.type) {
    case 'hero':
      return <HeroView section={section} event={event} theme={theme} layout={layout} />
    case 'about':
      return <AboutView section={section} theme={theme} />
    case 'schedule':
      return <ScheduleView section={section} theme={theme} />
    case 'speakers':
      return <SpeakersView section={section} />
    case 'sponsors':
      return <SponsorsView section={section} theme={theme} />
    case 'venue':
      return <VenueView section={section} />
    case 'faqs':
      return <FaqsView section={section} />
    case 'contact':
      return <ContactView section={section} theme={theme} />
  }
}

const LandingView = ({ event, page }: LandingViewProps) => {
  const poster = page.template === 'poster'

  return (
    <article
      style={{
        background: poster
          ? `linear-gradient(180deg, ${page.theme.primaryColor}22, ${page.theme.backgroundColor} 320px)`
          : page.theme.backgroundColor,
        color: page.theme.textColor,
        fontFamily: fontStack(page.theme.fontFamily),
      }}
    >
      {page.sections.map((section) => {
        const view = (
          <SectionView
            section={section}
            event={event}
            theme={page.theme}
            layout={page.template}
          />
        )

        if (!poster || section.type === 'hero') {
          return <div key={section.id}>{view}</div>
        }

        return (
          <div key={section.id} className="mx-auto max-w-4xl px-6 py-3">
            <div
              className="rounded-3xl border-l-8 bg-white/80 shadow-sm"
              style={{ borderColor: page.theme.primaryColor }}
            >
              {view}
            </div>
          </div>
        )
      })}
    </article>
  )
}

export default memo(LandingView)
