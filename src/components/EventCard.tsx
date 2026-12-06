'use client'

import { ArrowUpRightIcon, MapPinIcon } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Evento2 } from '@/@types/events'
import {
  formatRange,
  getEventLocation,
  isFlatEventPast,
  relativeLabel,
  toFlatEvent,
} from '@/lib/calendar'
import { BADGE_COLORS } from '@/lib/constants'
import { cn } from '@/lib/utils'

import { AddToCalendarMenu, ShareButton } from './EventActions'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from './ui/dialog'

const MONTHS_SHORT = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
]

export function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

interface EventCardProps {
  event: Evento2
  month: string
  year: number
  highlighted?: boolean
}

export function EventCard({ event, month, year, highlighted }: EventCardProps) {
  const [imgError, setImgError] = useState(false)
  const [zoom, setZoom] = useState(false)
  const flat = useMemo(
    () => toFlatEvent(event, month, year),
    [event, month, year],
  )

  if (!flat) return null

  const isPast = isFlatEventPast(flat)
  const relative = relativeLabel(flat)
  const happeningNow = relative === 'acontecendo agora'
  const location = getEventLocation(event)
  const tipo = event.tipo?.toLowerCase() as keyof typeof BADGE_COLORS
  const hasImage = Boolean(event.imagem) && !imgError

  return (
    <article
      id={flat.id}
      aria-labelledby={`${flat.id}-title`}
      className={cn(
        'group relative flex flex-col rounded-2xl border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/40',
        isPast
          ? 'border-dashed opacity-70 grayscale-[35%] hover:opacity-100 hover:grayscale-0'
          : 'border-green-600/40 hover:border-green-500',
        highlighted && 'card-highlight',
      )}
    >
      {hasImage && (
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="relative z-10 block aspect-video w-full overflow-hidden rounded-t-2xl bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Ampliar banner do evento ${event.nome}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={event.imagem}
            alt={`Banner do evento ${event.nome}`}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>
      )}

      <div className="flex flex-1 gap-3 p-4">
        {/* Data em destaque, como uma folhinha de calendário */}
        <div
          className={cn(
            'flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border bg-background',
            !isPast && 'border-green-600/40',
          )}
          aria-hidden
        >
          <span
            className={cn(
              'text-[10px] font-bold tracking-widest',
              isPast ? 'text-muted-foreground' : 'text-green-600',
            )}
          >
            {MONTHS_SHORT[flat.start.getMonth()]}
          </span>
          <span className="text-xl font-extrabold leading-none">
            {flat.start.getDate()}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3
            id={`${flat.id}-title`}
            className="text-base font-bold leading-snug [overflow-wrap:anywhere]"
          >
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none"
            >
              {event.nome}
            </a>
          </h3>

          <p className="mt-1 text-sm text-muted-foreground">
            <time dateTime={flat.start.toISOString().slice(0, 10)}>
              {formatRange(flat)}
            </time>
            <span aria-hidden> · </span>
            <span
              className={cn(
                happeningNow && 'font-semibold text-green-600',
                isPast && 'text-xs font-semibold uppercase tracking-wide',
              )}
            >
              {relative}
            </span>
          </p>

          {location && (
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{location}</span>
            </p>
          )}
        </div>
      </div>

      {/* Rodapé: tipo + ações (ficam acima do link que cobre o card) */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t px-3 py-2 sm:px-4">
        <span
          className={cn(
            'rounded-full px-2.5 py-0.5 text-xs font-medium capitalize text-white',
            BADGE_COLORS[tipo] ?? BADGE_COLORS.default,
          )}
        >
          {event.tipo}
        </span>

        <div className="-mr-2 flex items-center">
          <AddToCalendarMenu event={flat} />
          <ShareButton event={flat} />
          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            title={getHostname(event.url)}
            className="ml-1 flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-foreground/10"
          >
            <span className="max-[359px]:sr-only">Saiba mais</span>
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>
        </div>
      </div>

      {hasImage && (
        <Dialog open={zoom} onOpenChange={setZoom}>
          <DialogContent className="max-w-5xl bg-transparent p-0 shadow-none">
            <DialogTitle className="sr-only">{event.nome}</DialogTitle>
            <DialogDescription className="sr-only">
              Banner ampliado do evento
            </DialogDescription>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={event.imagem}
              alt={`Banner do evento ${event.nome}`}
              className="max-h-[80vh] w-full rounded-2xl object-contain"
            />
            <div className="mt-3 flex justify-center gap-2">
              <a
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white px-5 py-2 text-sm font-bold text-black hover:bg-white/90"
              >
                Ir para o site do evento
              </a>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </article>
  )
}
