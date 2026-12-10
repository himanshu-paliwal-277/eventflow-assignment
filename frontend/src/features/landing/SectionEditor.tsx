import { memo } from 'react'
import TextArea from '../../components/ui/TextArea'
import TextField from '../../components/ui/TextField'
import type { LandingSection } from '../../types/landing'
import ImagePicker from './ImagePicker'
import { newFaq, newScheduleItem, newSpeaker, newSponsor } from './sectionCatalog'

type SectionEditorProps = {
  section: LandingSection
  onChange: (section: LandingSection) => void
}

const removeClass = 'h-11 shrink-0 px-3 text-sm font-medium text-red-700'

const SectionEditor = ({ section, onChange }: SectionEditorProps) => {
  if (section.type === 'hero') {
    return (
      <div className="space-y-4">
        <TextField
          label="Heading"
          value={section.heading}
          onChange={(event) => onChange({ ...section, heading: event.target.value })}
        />
        <TextArea
          label="Subtitle"
          value={section.subtitle}
          onChange={(event) => onChange({ ...section, subtitle: event.target.value })}
        />
        <ImagePicker
          label="Hero image"
          url={section.imageUrl}
          onChange={(imageUrl) => onChange({ ...section, imageUrl })}
        />
      </div>
    )
  }

  if (section.type === 'about') {
    return (
      <div className="space-y-4">
        <TextField
          label="Heading"
          value={section.heading}
          onChange={(event) => onChange({ ...section, heading: event.target.value })}
        />
        <TextArea
          label="Description"
          value={section.description}
          onChange={(event) => onChange({ ...section, description: event.target.value })}
        />
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">Highlights</p>
          {section.highlights.map((highlight, index) => (
            <div key={`${section.id}-${index}`} className="flex gap-2">
              <input
                className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm"
                value={highlight}
                onChange={(event) => {
                  const highlights = [...section.highlights]
                  highlights[index] = event.target.value
                  onChange({ ...section, highlights })
                }}
              />
              <button
                type="button"
                className={removeClass}
                onClick={() =>
                  onChange({
                    ...section,
                    highlights: section.highlights.filter((_, itemIndex) => itemIndex !== index),
                  })
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-sm font-medium text-teal-700"
            onClick={() => onChange({ ...section, highlights: [...section.highlights, ''] })}
          >
            Add highlight
          </button>
        </div>
      </div>
    )
  }

  if (section.type === 'schedule') {
    return (
      <div className="space-y-4">
        <TextField
          label="Heading"
          value={section.heading}
          onChange={(event) => onChange({ ...section, heading: event.target.value })}
        />
        {section.items.map((item) => (
          <div key={item.id} className="space-y-3 rounded-xl border border-slate-200 p-3">
            <TextField
              label="Time"
              value={item.time}
              onChange={(event) =>
                onChange({
                  ...section,
                  items: section.items.map((entry) =>
                    entry.id === item.id ? { ...entry, time: event.target.value } : entry,
                  ),
                })
              }
            />
            <TextField
              label="Title"
              value={item.title}
              onChange={(event) =>
                onChange({
                  ...section,
                  items: section.items.map((entry) =>
                    entry.id === item.id ? { ...entry, title: event.target.value } : entry,
                  ),
                })
              }
            />
            <TextArea
              label="Description"
              value={item.description}
              onChange={(event) =>
                onChange({
                  ...section,
                  items: section.items.map((entry) =>
                    entry.id === item.id ? { ...entry, description: event.target.value } : entry,
                  ),
                })
              }
            />
            <button
              type="button"
              className="text-sm font-medium text-red-700"
              onClick={() =>
                onChange({
                  ...section,
                  items: section.items.filter((entry) => entry.id !== item.id),
                })
              }
            >
              Remove item
            </button>
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-medium text-teal-700"
          onClick={() => onChange({ ...section, items: [...section.items, newScheduleItem()] })}
        >
          Add schedule item
        </button>
      </div>
    )
  }

  if (section.type === 'speakers') {
    return (
      <div className="space-y-4">
        <TextField
          label="Heading"
          value={section.heading}
          onChange={(event) => onChange({ ...section, heading: event.target.value })}
        />
        {section.people.map((person) => (
          <div key={person.id} className="space-y-3 rounded-xl border border-slate-200 p-3">
            <TextField
              label="Name"
              value={person.name}
              onChange={(event) =>
                onChange({
                  ...section,
                  people: section.people.map((entry) =>
                    entry.id === person.id ? { ...entry, name: event.target.value } : entry,
                  ),
                })
              }
            />
            <TextField
              label="Role"
              value={person.role}
              onChange={(event) =>
                onChange({
                  ...section,
                  people: section.people.map((entry) =>
                    entry.id === person.id ? { ...entry, role: event.target.value } : entry,
                  ),
                })
              }
            />
            <TextArea
              label="Bio"
              value={person.bio}
              onChange={(event) =>
                onChange({
                  ...section,
                  people: section.people.map((entry) =>
                    entry.id === person.id ? { ...entry, bio: event.target.value } : entry,
                  ),
                })
              }
            />
            <ImagePicker
              label="Photo"
              url={person.imageUrl}
              onChange={(imageUrl) =>
                onChange({
                  ...section,
                  people: section.people.map((entry) =>
                    entry.id === person.id ? { ...entry, imageUrl } : entry,
                  ),
                })
              }
            />
            <button
              type="button"
              className="text-sm font-medium text-red-700"
              onClick={() =>
                onChange({
                  ...section,
                  people: section.people.filter((entry) => entry.id !== person.id),
                })
              }
            >
              Remove person
            </button>
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-medium text-teal-700"
          onClick={() => onChange({ ...section, people: [...section.people, newSpeaker()] })}
        >
          Add person
        </button>
      </div>
    )
  }

  if (section.type === 'sponsors') {
    return (
      <div className="space-y-4">
        <TextField
          label="Heading"
          value={section.heading}
          onChange={(event) => onChange({ ...section, heading: event.target.value })}
        />
        {section.sponsors.map((sponsor) => (
          <div key={sponsor.id} className="space-y-3 rounded-xl border border-slate-200 p-3">
            <TextField
              label="Name"
              value={sponsor.name}
              onChange={(event) =>
                onChange({
                  ...section,
                  sponsors: section.sponsors.map((entry) =>
                    entry.id === sponsor.id ? { ...entry, name: event.target.value } : entry,
                  ),
                })
              }
            />
            <TextField
              label="Website"
              value={sponsor.website}
              placeholder="https://"
              onChange={(event) =>
                onChange({
                  ...section,
                  sponsors: section.sponsors.map((entry) =>
                    entry.id === sponsor.id ? { ...entry, website: event.target.value } : entry,
                  ),
                })
              }
            />
            <ImagePicker
              label="Logo"
              url={sponsor.imageUrl}
              onChange={(imageUrl) =>
                onChange({
                  ...section,
                  sponsors: section.sponsors.map((entry) =>
                    entry.id === sponsor.id ? { ...entry, imageUrl } : entry,
                  ),
                })
              }
            />
            <button
              type="button"
              className="text-sm font-medium text-red-700"
              onClick={() =>
                onChange({
                  ...section,
                  sponsors: section.sponsors.filter((entry) => entry.id !== sponsor.id),
                })
              }
            >
              Remove sponsor
            </button>
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-medium text-teal-700"
          onClick={() => onChange({ ...section, sponsors: [...section.sponsors, newSponsor()] })}
        >
          Add sponsor
        </button>
      </div>
    )
  }

  if (section.type === 'venue') {
    return (
      <div className="space-y-4">
        <TextField
          label="Heading"
          value={section.heading}
          onChange={(event) => onChange({ ...section, heading: event.target.value })}
        />
        <TextField
          label="Location"
          value={section.location}
          onChange={(event) => onChange({ ...section, location: event.target.value })}
        />
        <TextArea
          label="Address"
          value={section.address}
          onChange={(event) => onChange({ ...section, address: event.target.value })}
        />
        <TextArea
          label="Directions"
          value={section.directions}
          onChange={(event) => onChange({ ...section, directions: event.target.value })}
        />
      </div>
    )
  }

  if (section.type === 'faqs') {
    return (
      <div className="space-y-4">
        <TextField
          label="Heading"
          value={section.heading}
          onChange={(event) => onChange({ ...section, heading: event.target.value })}
        />
        {section.items.map((item) => (
          <div key={item.id} className="space-y-3 rounded-xl border border-slate-200 p-3">
            <TextField
              label="Question"
              value={item.question}
              onChange={(event) =>
                onChange({
                  ...section,
                  items: section.items.map((entry) =>
                    entry.id === item.id ? { ...entry, question: event.target.value } : entry,
                  ),
                })
              }
            />
            <TextArea
              label="Answer"
              value={item.answer}
              onChange={(event) =>
                onChange({
                  ...section,
                  items: section.items.map((entry) =>
                    entry.id === item.id ? { ...entry, answer: event.target.value } : entry,
                  ),
                })
              }
            />
            <button
              type="button"
              className="text-sm font-medium text-red-700"
              onClick={() =>
                onChange({
                  ...section,
                  items: section.items.filter((entry) => entry.id !== item.id),
                })
              }
            >
              Remove question
            </button>
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-medium text-teal-700"
          onClick={() => onChange({ ...section, items: [...section.items, newFaq()] })}
        >
          Add question
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <TextField
        label="Heading"
        value={section.heading}
        onChange={(event) => onChange({ ...section, heading: event.target.value })}
      />
      <TextField
        label="Name"
        value={section.name}
        onChange={(event) => onChange({ ...section, name: event.target.value })}
      />
      <TextField
        label="Email"
        type="email"
        value={section.email}
        onChange={(event) => onChange({ ...section, email: event.target.value })}
      />
      <TextField
        label="Phone"
        value={section.phone}
        onChange={(event) => onChange({ ...section, phone: event.target.value })}
      />
    </div>
  )
}

export default memo(SectionEditor)
