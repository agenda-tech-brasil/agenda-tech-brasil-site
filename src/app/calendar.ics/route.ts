import { buildICS, flattenEvents } from '@/lib/calendar'
import { fetchEvents } from '@/utils/fetchEvents'

// Gerado no build (funciona no GitHub Pages) e revalidado de hora em hora na Vercel
export const dynamic = 'force-static'
export const revalidate = 3600

/**
 * GET /calendar.ics
 * Feed iCalendar com todos os eventos — usado no "Assinar no Google Agenda".
 */
export async function GET() {
  const events = flattenEvents(await fetchEvents())
  return new Response(buildICS(events), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="agenda-tech-brasil.ics"',
    },
  })
}
