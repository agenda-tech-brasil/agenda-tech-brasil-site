'use client'

import { useState } from 'react'

import {
  FlatEvent,
  formatRange,
  getEventLocation,
  relativeLabel,
} from '@/lib/calendar'
import { cn } from '@/lib/utils'

import { getHostname } from './EventCard'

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

interface Props {
  events: FlatEvent[]
  onSelect: (id: string) => void
}

/** Lista "Próximos eventos" no formato das notícias do Explorar do X */
export function UpcomingHighlights({ events, onSelect }: Props) {
  if (events.length === 0) return null

  return (
    <section
      aria-labelledby="destaques-title"
      className="mb-10 overflow-hidden rounded-2xl border"
    >
      <h2
        id="destaques-title"
        className="px-4 pb-1 pt-4 text-xl font-extrabold tracking-tight"
      >
        Próximos eventos
      </h2>
      <ul>
        {events.map((ev) => {
          const relative = relativeLabel(ev)
          const location = getEventLocation(ev)
          return (
            <li key={ev.id}>
              <button
                type="button"
                onClick={() => onSelect(ev.id)}
                className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06] focus-visible:outline-none"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-snug [overflow-wrap:anywhere] sm:text-base">
                    {ev.nome}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                    <span
                      className={cn(
                        relative === 'acontecendo agora' &&
                          'font-semibold text-green-600',
                      )}
                    >
                      {relative}
                    </span>
                    {' · '}
                    {formatRange(ev)}
                    {location && ` · ${location}`}
                    {' · '}
                    {getHostname(ev.url)}
                  </span>
                </span>
                <Thumbnail event={ev} />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Thumbnail({ event }: { event: FlatEvent }) {
  const [failed, setFailed] = useState(false)

  if (event.imagem && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={event.imagem}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-16 w-16 shrink-0 rounded-xl border object-cover sm:h-[72px] sm:w-[72px]"
      />
    )
  }

  return (
    <span
      aria-hidden
      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-green-600/40 sm:h-[72px] sm:w-[72px]"
    >
      <span className="text-[10px] font-bold tracking-widest text-green-600">
        {MONTHS_SHORT[event.start.getMonth()]}
      </span>
      <span className="text-2xl font-extrabold leading-none">
        {event.start.getDate()}
      </span>
    </span>
  )
}
