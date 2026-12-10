import { toDataURL } from 'qrcode'
import { memo, useEffect, useState } from 'react'
import Button from '../../components/ui/Button'
import { formatEventWhen } from '../events/eventFormat'
import type { RegistrationConfirmation } from '../../types/registration'

type RegistrationTicketProps = {
  confirmation: RegistrationConfirmation
}

const ticketLink = (confirmation: RegistrationConfirmation) =>
  `${window.location.origin}/event/${confirmation.eventSlug}/confirmation/${confirmation.code}`

const wrapText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) => {
  const words = text.split(' ')
  let line = ''
  let cursor = y

  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word

    if (context.measureText(next).width > maxWidth && line) {
      context.fillText(line, x, cursor)
      line = word
      cursor += lineHeight
    } else {
      line = next
    }
  })

  if (line) {
    context.fillText(line, x, cursor)
    cursor += lineHeight
  }

  return cursor
}

const downloadTicket = async (confirmation: RegistrationConfirmation, qrDataUrl: string) => {
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 1100
  const context = canvas.getContext('2d')

  if (!context) {
    return
  }

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#0f766e'
  context.fillRect(0, 0, canvas.width, 148)
  context.fillStyle = '#ffffff'
  context.font = '600 22px sans-serif'
  context.fillText('EVENTFLOW', 48, 62)
  context.font = '700 34px sans-serif'
  context.fillText('ADMIT ONE', 48, 112)

  context.fillStyle = '#0f172a'
  context.font = '700 36px sans-serif'
  let cursor = wrapText(context, confirmation.eventName, 48, 220, 704, 46)
  context.fillStyle = '#334155'
  context.font = '400 24px sans-serif'
  cursor = wrapText(context, confirmation.attendeeName, 48, cursor + 16, 704, 34)
  context.fillText(confirmation.ticketName, 48, cursor + 8)
  cursor += 52

  if (confirmation.date) {
    context.fillText(
      formatEventWhen(confirmation.date, confirmation.startTime, confirmation.endTime),
      48,
      cursor,
    )
    cursor += 40
  }

  if (confirmation.venue) {
    cursor = wrapText(context, confirmation.venue, 48, cursor, 704, 34)
  }

  context.fillStyle = '#64748b'
  context.font = '600 18px sans-serif'
  context.fillText('REGISTRATION ID', 48, cursor + 28)
  context.fillStyle = '#0f172a'
  context.font = '700 32px sans-serif'
  context.fillText(confirmation.code, 48, cursor + 70)

  const image = new Image()
  image.src = qrDataUrl
  await image.decode()
  context.drawImage(image, 200, 760, 400, 400)
  context.fillStyle = '#64748b'
  context.font = '400 18px sans-serif'
  context.textAlign = 'center'
  context.fillText('Scan to open this ticket', 400, 1060)

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png')
  })

  if (!blob) {
    return
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${confirmation.code}-ticket.png`
  link.click()
  URL.revokeObjectURL(url)
}

const RegistrationTicket = ({ confirmation }: RegistrationTicketProps) => {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    toDataURL(ticketLink(confirmation), {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 400,
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url)
        }
      })
      .catch(() => {
        if (active) {
          setError('The QR code could not be created.')
        }
      })

    return () => {
      active = false
    }
  }, [confirmation])

  const when = confirmation.date
    ? formatEventWhen(confirmation.date, confirmation.startTime, confirmation.endTime)
    : ''

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200">
      <div className="bg-teal-800 px-5 py-4 text-white">
        <p className="text-xs font-semibold tracking-wide">EVENTFLOW</p>
        <p className="mt-1 text-lg font-semibold">Admit one</p>
      </div>
      <div className="space-y-3 px-5 py-5">
        <div>
          <p className="text-sm text-slate-500">Event</p>
          <p className="text-lg font-semibold text-slate-900">{confirmation.eventName}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Attendee</p>
          <p className="text-slate-900">{confirmation.attendeeName}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Ticket</p>
          <p className="text-slate-900">{confirmation.ticketName}</p>
        </div>
        {when ? (
          <div>
            <p className="text-sm text-slate-500">When</p>
            <p className="text-slate-900">{when}</p>
          </div>
        ) : null}
        {confirmation.venue ? (
          <div>
            <p className="text-sm text-slate-500">Where</p>
            <p className="text-slate-900">{confirmation.venue}</p>
          </div>
        ) : null}
        <div className="flex flex-col items-center pt-2">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt={`QR code for ${confirmation.code}`} className="h-44 w-44" />
          ) : (
            <p className="text-sm text-slate-500">{error || 'Preparing the QR code...'}</p>
          )}
          <p className="mt-2 font-mono text-sm font-semibold tracking-wide text-slate-900">
            {confirmation.code}
          </p>
          <p className="mt-1 text-center text-sm text-slate-500">Scan to open this ticket</p>
        </div>
        <Button
          type="button"
          className="w-full"
          disabled={!qrDataUrl}
          isLoading={isDownloading}
          onClick={() => {
            setIsDownloading(true)
            void downloadTicket(confirmation, qrDataUrl)
              .catch(() => setError('The ticket could not be downloaded.'))
              .finally(() => setIsDownloading(false))
          }}
        >
          Download ticket
        </Button>
      </div>
    </section>
  )
}

export default memo(RegistrationTicket)
