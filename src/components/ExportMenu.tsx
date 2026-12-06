'use client'

import { CalendarPlusIcon, CopyIcon, DownloadIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { downloadICS, FlatEvent, googleSubscribeUrl } from '@/lib/calendar'
import { cn } from '@/lib/utils'

import { GoogleCalendarIcon } from './EventActions'
import { Menu, MenuItem } from './ui/menu'
import { toast } from './ui/toast'

function useFeedUrl() {
  const [url, setUrl] = useState('')
  useEffect(() => {
    setUrl(
      `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/calendar.ics`,
    )
  }, [])
  return url
}

interface ExportMenuProps {
  /** Eventos visíveis com os filtros atuais */
  events: FlatEvent[]
  className?: string
  compact?: boolean
  up?: boolean
  portal?: boolean
}

/** "Exportar agenda": assinar o feed no Google ou baixar os eventos filtrados */
export function ExportMenu({
  events,
  className,
  compact,
  up,
  portal,
}: ExportMenuProps) {
  const feedUrl = useFeedUrl()

  return (
    <Menu
      align="right"
      up={up}
      portal={portal}
      className="min-w-[300px]"
      trigger={({ toggle, ref, open }) => (
        <button
          ref={ref}
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          className={cn(
            'flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-colors hover:bg-foreground/85',
            className,
          )}
        >
          <CalendarPlusIcon className="h-4 w-4" />
          {compact ? 'Agenda' : 'Exportar agenda'}
        </button>
      )}
    >
      {(close) => (
        <>
          <MenuItem
            href={feedUrl ? googleSubscribeUrl(feedUrl) : '#'}
            target="_blank"
            rel="noopener noreferrer"
            onSelect={close}
            icon={<GoogleCalendarIcon className="h-6 w-6 shrink-0" />}
          >
            <span>
              <span className="block">Assinar no Google Agenda</span>
              <span className="block text-xs font-normal text-muted-foreground">
                Todos os eventos, atualizando sozinhos
              </span>
            </span>
          </MenuItem>
          <MenuItem
            as="button"
            onSelect={() => {
              downloadICS(events, 'agenda-tech-brasil')
              toast(`${events.length} eventos exportados (.ics)`)
              close()
            }}
            icon={<DownloadIcon className="h-6 w-6 shrink-0" />}
          >
            <span>
              <span className="block">
                Baixar eventos filtrados ({events.length})
              </span>
              <span className="block text-xs font-normal text-muted-foreground">
                Arquivo .ics para Google, Outlook ou Apple
              </span>
            </span>
          </MenuItem>
          <MenuItem
            as="button"
            onSelect={async () => {
              await navigator.clipboard.writeText(feedUrl)
              toast('URL do calendário copiada')
              close()
            }}
            icon={<CopyIcon className="h-6 w-6 shrink-0" />}
          >
            <span>
              <span className="block">Copiar URL do calendário</span>
              <span className="block text-xs font-normal text-muted-foreground">
                Para assinar em outro app de agenda
              </span>
            </span>
          </MenuItem>
        </>
      )}
    </Menu>
  )
}
