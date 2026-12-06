'use client'

import {
  CalendarIcon,
  CalendarPlusIcon,
  DownloadIcon,
  Share2Icon,
} from 'lucide-react'

import {
  downloadICS,
  FlatEvent,
  formatRange,
  googleCalendarUrl,
  outlookCalendarUrl,
} from '@/lib/calendar'
import { cn } from '@/lib/utils'

import { Menu, MenuItem } from './ui/menu'
import { toast } from './ui/toast'

export function getShareUrl(id: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  return `${window.location.origin}${base}/#${id}`
}

const ICON_BUTTON =
  'flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-foreground/10 aria-expanded:text-foreground [&_svg]:h-[18px] [&_svg]:w-[18px]'

export function GoogleCalendarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('h-5 w-5', className)}>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="3"
        fill="#fff"
        stroke="#dadce0"
      />
      <path d="M3 8h18" stroke="#4285f4" strokeWidth="3" />
      <text
        x="12"
        y="18.5"
        textAnchor="middle"
        fontSize="9"
        fontWeight="700"
        fill="#4285f4"
        fontFamily="Arial, sans-serif"
      >
        31
      </text>
    </svg>
  )
}

/** Botão "Adicionar à agenda" com Google, Outlook e .ics */
export function AddToCalendarMenu({ event }: { event: FlatEvent }) {
  return (
    <Menu
      align="right"
      trigger={({ toggle, ref, open }) => (
        <button
          ref={ref}
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Adicionar ${event.nome} à agenda`}
          title="Adicionar à agenda"
          className={ICON_BUTTON}
        >
          <CalendarPlusIcon />
        </button>
      )}
    >
      {(close) => (
        <>
          <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Adicionar à agenda
          </p>
          <MenuItem
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            onSelect={close}
            icon={<GoogleCalendarIcon />}
          >
            Google Agenda
          </MenuItem>
          <MenuItem
            href={outlookCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            onSelect={close}
            icon={<CalendarIcon className="h-5 w-5 text-[#0078d4]" />}
          >
            Outlook
          </MenuItem>
          <MenuItem
            as="button"
            onSelect={() => {
              downloadICS([event], event.id)
              toast('Arquivo .ics baixado')
              close()
            }}
            icon={<DownloadIcon className="h-5 w-5" />}
          >
            Apple Calendar / .ics
          </MenuItem>
        </>
      )}
    </Menu>
  )
}

export function ShareButton({ event }: { event: FlatEvent }) {
  const share = async () => {
    const url = getShareUrl(event.id)
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.nome,
          text: `${event.nome} — ${formatRange(event)} de ${event.start.getFullYear()}`,
          url,
        })
        return
      } catch {
        // cancelado pelo usuário: copia o link
      }
    }
    await navigator.clipboard.writeText(url)
    toast('Link do evento copiado')
  }

  return (
    <button
      type="button"
      onClick={share}
      aria-label={`Compartilhar ${event.nome}`}
      title="Compartilhar"
      className={ICON_BUTTON}
    >
      <Share2Icon />
    </button>
  )
}
