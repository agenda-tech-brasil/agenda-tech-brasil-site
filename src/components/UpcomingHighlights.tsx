'use client'

import {
  FlatEvent,
  formatRange,
  getEventLocation,
  relativeLabel,
} from '@/lib/calendar'
import { cn } from '@/lib/utils'

import { getHostname } from './EventCard'
import { ImageWithSkeleton } from './ui/image-with-skeleton'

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
        Não perca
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
                className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors duration-200 hover:bg-foreground/[0.03] focus-visible:bg-foreground/[0.06] focus-visible:outline-none"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-snug [overflow-wrap:anywhere] sm:text-base">
                    {ev.nome}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                    <span
                      className={cn(
                        relative === 'acontecendo agora' &&
                          'font-semibold text-green-700 dark:text-green-400',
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
  const dateTile = (
    <span
      aria-hidden
      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border sm:h-[72px] sm:w-[72px]"
    >
      <span className="text-[10px] font-bold tracking-widest text-green-700 dark:text-green-400">
        {MONTHS_SHORT[event.start.getMonth()]}
      </span>
      <span className="text-2xl font-extrabold leading-none">
        {event.start.getDate()}
      </span>
    </span>
  )

  if (!event.imagem) return dateTile

  return (
    <ImageWithSkeleton
      src={event.imagem}
      fallback={dateTile}
      wrapperClassName="h-16 w-16 shrink-0 rounded-xl border sm:h-[72px] sm:w-[72px]"
      className="h-full w-full object-cover"
    />
  )
}
