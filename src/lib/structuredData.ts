import { Evento } from '@/@types/events'

import {
  flattenEvents,
  getEventLocation,
  isFlatEventPast,
  SITE_URL,
  toCalendarDate,
} from './calendar'

const ATTENDANCE: Record<string, string> = {
  presencial: 'https://schema.org/OfflineEventAttendanceMode',
  online: 'https://schema.org/OnlineEventAttendanceMode',
  híbrido: 'https://schema.org/MixedEventAttendanceMode',
}

function isoDate(date: Date) {
  const s = toCalendarDate(date)
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`
}

/**
 * JSON-LD (schema.org) do site e dos próximos eventos: ajuda o Google
 * a entender a página e a exibir os eventos nos resultados de busca.
 */
export function buildStructuredData(eventos: Evento[], limit = 50) {
  const upcoming = flattenEvents(eventos)
    .filter((ev) => !isFlatEventPast(ev))
    .slice(0, limit)

  const events = upcoming.map((ev) => {
    const last = new Date(ev.end)
    last.setDate(last.getDate() - 1)
    const tipo = ev.tipo?.toLowerCase() ?? ''
    const online = tipo === 'online'
    const place = {
      '@type': 'Place',
      name: getEventLocation(ev) || 'Brasil',
      address: {
        '@type': 'PostalAddress',
        addressLocality: ev.cidade || undefined,
        addressRegion: ev.uf || undefined,
        addressCountry: 'BR',
      },
    }
    const virtual = { '@type': 'VirtualLocation', url: ev.url }

    return {
      '@type': 'Event',
      '@id': `${SITE_URL}/#${ev.id}`,
      name: ev.nome,
      url: ev.url,
      startDate: isoDate(ev.start),
      endDate: isoDate(last),
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode:
        ATTENDANCE[tipo] ?? 'https://schema.org/OfflineEventAttendanceMode',
      location: online
        ? virtual
        : tipo === 'híbrido'
          ? [place, virtual]
          : place,
      ...(ev.imagem ? { image: [ev.imagem] } : {}),
      inLanguage: 'pt-BR',
    }
  })

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: 'Agenda Tech Brasil',
        inLanguage: 'pt-BR',
        description: 'Agenda colaborativa de eventos de tecnologia no Brasil.',
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#proximos-eventos`,
        name: 'Próximos eventos de tecnologia no Brasil',
        numberOfItems: events.length,
        itemListElement: events.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item,
        })),
      },
    ],
  }
}
