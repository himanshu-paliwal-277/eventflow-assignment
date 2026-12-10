import { DragDropContext, Draggable, Droppable } from '@hello-pangea/dnd'
import type { DropResult } from '@hello-pangea/dnd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { memo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../../api/client'
import { saveLandingPage } from '../../api/landing'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import SelectField from '../../components/ui/SelectField'
import type { EventDetails } from '../../types/event'
import type { LandingFont, LandingPageConfig, LandingTemplate, SectionType } from '../../types/landing'
import { landingFonts, landingTemplates } from '../../types/landing'
import LandingView from './LandingView'
import SectionEditor from './SectionEditor'
import { blankSection, sectionLabel, sectionTypes } from './sectionCatalog'

type LandingBuilderProps = {
  event: EventDetails
}

const LandingBuilder = ({ event }: LandingBuilderProps) => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [page, setPage] = useState<LandingPageConfig>(event.landingPage)
  const [sectionType, setSectionType] = useState<SectionType>('about')
  const [error, setError] = useState('')
  const [savedNote, setSavedNote] = useState('')

  const save = useMutation({
    mutationFn: (nextPage: LandingPageConfig) => saveLandingPage(event.id, nextPage),
    onSuccess: (landingPage) => {
      queryClient.setQueryData(['events', event.id], { ...event, landingPage })
      setSavedNote('Landing page saved')
      setError('')
    },
    onError: (saveError) => {
      setSavedNote('')
      if (saveError instanceof ApiRequestError) {
        setError(Object.values(saveError.fieldErrors)[0] || saveError.message)
        return
      }

      setError('The landing page could not be saved.')
    },
  })

  const onDragEnd = (result: DropResult) => {
    if (!result.destination || result.destination.index === result.source.index) {
      return
    }

    setSavedNote('')
    setPage((current) => {
      const sections = [...current.sections]
      const [item] = sections.splice(result.source.index, 1)
      sections.splice(result.destination?.index ?? result.source.index, 0, item)
      return { ...current, sections }
    })
  }

  const moveSection = (index: number, direction: -1 | 1) => {
    setSavedNote('')
    setPage((current) => {
      const nextIndex = index + direction

      if (nextIndex < 0 || nextIndex >= current.sections.length) {
        return current
      }

      const sections = [...current.sections]
      const [item] = sections.splice(index, 1)
      sections.splice(nextIndex, 0, item)
      return { ...current, sections }
    })
  }

  const openPreview = () => {
    save.mutate(page, {
      onSuccess: () => navigate(`/dashboard/events/${event.id}/preview`),
    })
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Template, colors, and font</h2>
        <div className="mt-4 max-w-xs">
          <SelectField
            label="Template"
            value={page.template}
            options={landingTemplates.map((template) => ({
              value: template,
              label: template === 'classic' ? 'Classic' : 'Poster',
            }))}
            onChange={(event) => {
              setSavedNote('')
              setPage((current) => ({
                ...current,
                template: event.target.value as LandingTemplate,
              }))
            }}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Primary</span>
            <input
              type="color"
              className="h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
              value={page.theme.primaryColor}
              onChange={(event) => {
                setSavedNote('')
                setPage((current) => ({
                  ...current,
                  theme: { ...current.theme, primaryColor: event.target.value },
                }))
              }}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Background</span>
            <input
              type="color"
              className="h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
              value={page.theme.backgroundColor}
              onChange={(event) => {
                setSavedNote('')
                setPage((current) => ({
                  ...current,
                  theme: { ...current.theme, backgroundColor: event.target.value },
                }))
              }}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">Text</span>
            <input
              type="color"
              className="h-11 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
              value={page.theme.textColor}
              onChange={(event) => {
                setSavedNote('')
                setPage((current) => ({
                  ...current,
                  theme: { ...current.theme, textColor: event.target.value },
                }))
              }}
            />
          </label>
        </div>
        <div className="mt-4 max-w-xs">
          <SelectField
            label="Font"
            value={page.theme.fontFamily}
            options={landingFonts.map((font) => ({ value: font, label: font }))}
            onChange={(event) => {
              setSavedNote('')
              setPage((current) => ({
                ...current,
                theme: { ...current.theme, fontFamily: event.target.value as LandingFont },
              }))
            }}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Sections</h2>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <SelectField
              label="Add a section"
              value={sectionType}
              options={sectionTypes}
              onChange={(event) => setSectionType(event.target.value as SectionType)}
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setSavedNote('')
              setPage((current) => ({
                ...current,
                sections: [...current.sections, blankSection(sectionType)],
              }))
            }}
          >
            Add section
          </Button>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="landing-sections">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps} className="mt-6 space-y-4">
          {page.sections.map((section, index) => (
            <Draggable key={section.id} draggableId={section.id} index={index}>
              {(dragProvided) => (
            <article
              ref={dragProvided.innerRef}
              {...dragProvided.draggableProps}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-medium text-slate-900">
                  {index + 1}. {sectionLabel(section.type)}
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="inline-flex h-11 items-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700"
                    {...dragProvided.dragHandleProps}
                  >
                    Drag
                  </button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={index === 0}
                    onClick={() => moveSection(index, -1)}
                  >
                    Up
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={index === page.sections.length - 1}
                    onClick={() => moveSection(index, 1)}
                  >
                    Down
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setSavedNote('')
                      setPage((current) => ({
                        ...current,
                        sections: current.sections.filter((item) => item.id !== section.id),
                      }))
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </div>
              <SectionEditor
                section={section}
                onChange={(next) => {
                  setSavedNote('')
                  setPage((current) => ({
                    ...current,
                    sections: current.sections.map((item) => (item.id === section.id ? next : item)),
                  }))
                }}
              />
            </article>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
          {page.sections.length === 0 && (
            <p className="text-sm text-slate-500">Add a section to start the page.</p>
          )}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </section>

      {error && <Alert>{error}</Alert>}
      {savedNote && (
        <p className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-800">
          {savedNote}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="button" isLoading={save.isPending} onClick={() => save.mutate(page)}>
          Save page
        </Button>
        <Button type="button" variant="secondary" isLoading={save.isPending} onClick={openPreview}>
          Save and preview
        </Button>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">Draft preview</h2>
        <p className="mt-1 text-sm text-slate-500">
          This uses the same layout as the full preview.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <LandingView event={event} page={page} />
        </div>
      </section>
    </div>
  )
}

export default memo(LandingBuilder)
