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
  'flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:h-[18px] [&_svg]:w-[18px]'
const CALENDAR_HOVER =
  'hover:bg-sky-500/10 hover:text-sky-700 aria-expanded:bg-sky-500/10 aria-expanded:text-sky-700 dark:hover:text-sky-400 dark:aria-expanded:text-sky-400'
const SHARE_HOVER =
  'hover:bg-green-500/10 hover:text-green-700 dark:hover:text-green-400'

/** Logo oficial do Google Agenda (2020), usado para indicar a integração */
export function GoogleCalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      className={cn('h-5 w-5 shrink-0', className)}
    >
      <g transform="translate(3.75 3.75)">
        <path
          fill="#FFF"
          d="M148.882 43.618l-47.368-5.263-57.895 5.263L38.355 96.25l5.263 52.632 52.632 6.579 52.632-6.579 5.263-53.947z"
        />
        <path
          fill="#1A73E8"
          d="M65.211 125.276c-3.934-2.658-6.658-6.539-8.145-11.671l9.132-3.763c.829 3.158 2.276 5.605 4.342 7.342 2.053 1.737 4.553 2.592 7.474 2.592 2.987 0 5.553-.908 7.697-2.724s3.224-4.132 3.224-6.934c0-2.868-1.132-5.211-3.395-7.026s-5.105-2.724-8.5-2.724h-5.276v-9.039H76.5c2.921 0 5.382-.789 7.382-2.368 2-1.579 3-3.737 3-6.487 0-2.447-.895-4.395-2.684-5.855s-4.053-2.197-6.803-2.197c-2.684 0-4.816.711-6.395 2.145s-2.724 3.197-3.447 5.276l-9.039-3.763c1.197-3.395 3.395-6.395 6.618-8.987 3.224-2.592 7.342-3.895 12.342-3.895 3.697 0 7.026.711 9.974 2.145 2.947 1.434 5.263 3.421 6.934 5.947 1.671 2.539 2.5 5.382 2.5 8.539 0 3.224-.776 5.947-2.329 8.184-1.553 2.237-3.461 3.947-5.724 5.145v.539a17.379 17.379 0 0 1 7.342 5.724c1.908 2.566 2.868 5.632 2.868 9.211s-.908 6.776-2.724 9.579c-1.816 2.803-4.329 5.013-7.513 6.618-3.197 1.605-6.789 2.421-10.776 2.421-4.618.013-8.881-1.316-12.815-3.974zM121.25 79.961l-9.974 7.25-5.013-7.605 17.987-12.974h6.895v61.197h-9.895z"
        />
        <path
          fill="#EA4335"
          d="M148.882 196.25l47.368-47.368-23.684-10.526-23.684 10.526-10.526 23.684z"
        />
        <path
          fill="#34A853"
          d="M33.092 172.566l10.526 23.684h105.263v-47.368H43.618z"
        />
        <path
          fill="#4285F4"
          d="M12.039-3.75C3.316-3.75-3.75 3.316-3.75 12.039v136.842l23.684 10.526 23.684-10.526V43.618h105.263l10.526-23.684L148.882-3.75H12.039z"
        />
        <path
          fill="#188038"
          d="M-3.75 148.882v31.579c0 8.724 7.066 15.789 15.789 15.789h31.579v-47.368H-3.75z"
        />
        <path
          fill="#FBBC04"
          d="M148.882 43.618v105.263h47.368V43.618l-23.684-10.526z"
        />
        <path
          fill="#1967D2"
          d="M196.25 43.618V12.039c0-8.724-7.066-15.789-15.789-15.789h-31.579v47.368h47.368z"
        />
      </g>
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
          className={cn(ICON_BUTTON, CALENDAR_HOVER)}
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
      className={cn(ICON_BUTTON, SHARE_HOVER)}
    >
      <Share2Icon />
    </button>
  )
}
