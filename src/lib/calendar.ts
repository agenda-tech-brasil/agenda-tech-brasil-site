import { Evento, Evento2 } from '@/@types/events'

import { MONTH_MAP } from './constants'
import { normalizeMonthName } from './dateUtils'

export const SITE_URL = 'https://agenda-tech-brasil-site.js.org'

export interface FlatEvent extends Evento2 {
  id: string
  mes: string
  ano: number
  /** Primeiro dia do evento (00:00 local) */
  start: Date
  /** Dia seguinte ao último dia (fim exclusivo, padrão de eventos de dia inteiro) */
  end: Date
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/**
 * Converte o par (dias, mês, ano) do JSON em datas reais.
 * Se o último dia for menor que o primeiro, o evento vira o mês.
 */
export function getEventRange(
  days: string[],
  month: string,
  year: number,
): { start: Date; end: Date } | null {
  const monthIndex = MONTH_MAP[normalizeMonthName(month)]
  const numbers = days.map((d) => parseInt(d, 10)).filter((n) => !isNaN(n))
  if (monthIndex === undefined || numbers.length === 0) return null

  const first = numbers[0]
  const last = numbers[numbers.length - 1]
  const start = new Date(year, monthIndex, first)
  const endMonth = last < first ? monthIndex + 1 : monthIndex
  const end = new Date(year, endMonth, last + 1)
  return { start, end }
}

export function getEventId(
  nome: string,
  month: string,
  year: number,
  days: string[] = [],
): string {
  const day = days[0] ? `-${parseInt(days[0], 10)}` : ''
  return `${year}-${slugify(month)}${day}-${slugify(nome)}`
}

export function toFlatEvent(
  ev: Evento2,
  month: string,
  year: number,
): FlatEvent | null {
  const range = getEventRange(ev.data, month, year)
  if (!range) return null
  return {
    ...ev,
    mes: month,
    ano: year,
    id: getEventId(ev.nome, month, year, ev.data),
    ...range,
  }
}

export function flattenEvents(data: Evento[]): FlatEvent[] {
  const list: FlatEvent[] = []
  for (const yearData of data) {
    for (const mesData of yearData.meses) {
      for (const ev of mesData.eventos) {
        const flat = toFlatEvent(ev, mesData.mes, yearData.ano)
        if (flat) list.push(flat)
      }
    }
  }
  return list.sort((a, b) => a.start.getTime() - b.start.getTime())
}

export function isFlatEventPast(ev: FlatEvent, now = new Date()): boolean {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  return ev.end <= today
}

function pad(n: number): string {
  return n.toString().padStart(2, '0')
}

/** YYYYMMDD — formato de data de dia inteiro usado pelo Google e pelo iCal */
export function toCalendarDate(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
}

export function getEventLocation(ev: Evento2): string {
  if (ev.cidade && ev.uf) return `${ev.cidade}, ${ev.uf}`
  if (ev.tipo === 'online') return 'Online'
  return ''
}

function getEventDescription(ev: FlatEvent): string {
  return [
    ev.tipo ? `${ev.nome} (${ev.tipo})` : ev.nome,
    `Mais informações: ${ev.url}`,
    '',
    `Via Agenda Tech Brasil — ${SITE_URL}/#${ev.id}`,
  ].join('\n')
}

export function googleCalendarUrl(ev: FlatEvent): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.nome,
    dates: `${toCalendarDate(ev.start)}/${toCalendarDate(ev.end)}`,
    details: getEventDescription(ev),
    location: getEventLocation(ev),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function outlookCalendarUrl(ev: FlatEvent): string {
  const iso = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: ev.nome,
    startdt: iso(ev.start),
    enddt: iso(ev.end),
    allday: 'true',
    body: getEventDescription(ev),
    location: getEventLocation(ev),
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`
}

function escapeICS(value?: string | null): string {
  return (value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

/** Quebra linhas com mais de 75 octetos, como pede a RFC 5545 */
function foldLine(line: string): string {
  const out: string[] = []
  let current = ''
  for (const char of line) {
    if (new TextEncoder().encode(current + char).length > 74) {
      out.push(current)
      current = ' ' + char
    } else {
      current += char
    }
  }
  out.push(current)
  return out.join('\r\n')
}

export function buildICS(
  events: FlatEvent[],
  name = 'Agenda Tech Brasil',
): string {
  const now = new Date()
  const stamp = `${toCalendarDate(now)}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Agenda Tech Brasil//agenda-tech-brasil-site//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeICS(name)}`,
    'X-WR-CALDESC:Eventos de tecnologia no Brasil',
    'X-WR-TIMEZONE:America/Sao_Paulo',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
  ]

  const seen = new Map<string, number>()
  for (const ev of events) {
    // o JSON tem entradas repetidas: o UID precisa ser único no calendário
    const count = (seen.get(ev.id) ?? 0) + 1
    seen.set(ev.id, count)
    const uid = count > 1 ? `${ev.id}-${count}` : ev.id
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}@agenda-tech-brasil`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${toCalendarDate(ev.start)}`,
      `DTEND;VALUE=DATE:${toCalendarDate(ev.end)}`,
      `SUMMARY:${escapeICS(ev.nome)}`,
      `DESCRIPTION:${escapeICS(getEventDescription(ev))}`,
      `LOCATION:${escapeICS(getEventLocation(ev))}`,
      `URL:${ev.url}`,
      ...(ev.tipo ? [`CATEGORIES:${escapeICS(ev.tipo)}`] : []),
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    )
  }

  lines.push('END:VCALENDAR')
  return lines.map(foldLine).join('\r\n') + '\r\n'
}

export function downloadICS(events: FlatEvent[], filename: string): void {
  const blob = new Blob([buildICS(events)], {
    type: 'text/calendar;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.ics') ? filename : `${filename}.ics`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

/**
 * Link que abre o Google Agenda já oferecendo "assinar" o feed .ics.
 * O Google re-sincroniza o feed sozinho (a cada algumas horas).
 */
export function googleSubscribeUrl(feedUrl: string): string {
  const webcal = feedUrl.replace(/^https?:\/\//, 'webcal://')
  return `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`
}

export function formatRange(ev: FlatEvent): string {
  const last = new Date(ev.end)
  last.setDate(last.getDate() - 1)
  const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString('pt-BR', opts).replace('.', '')
  if (last.getTime() === ev.start.getTime()) {
    return fmt(ev.start, { day: 'numeric', month: 'short' })
  }
  if (last.getMonth() === ev.start.getMonth()) {
    return `${ev.start.getDate()}–${fmt(last, { day: 'numeric', month: 'short' })}`
  }
  return `${fmt(ev.start, { day: 'numeric', month: 'short' })} – ${fmt(last, { day: 'numeric', month: 'short' })}`
}

export function relativeLabel(ev: FlatEvent, now = new Date()): string {
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((ev.start.getTime() - today.getTime()) / 86400000)
  if (ev.start <= today && ev.end > today) return 'acontecendo agora'
  if (diff === 1) return 'amanhã'
  if (diff > 1 && diff <= 30) return `em ${diff} dias`
  if (diff > 30)
    return `em ${Math.round(diff / 30)} ${diff < 60 ? 'mês' : 'meses'}`
  return 'realizado'
}
