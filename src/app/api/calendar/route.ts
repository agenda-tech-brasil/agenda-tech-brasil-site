import { NextRequest, NextResponse } from 'next/server'

import { buildICS, flattenEvents, isFlatEventPast } from '@/lib/calendar'
import { normalizeMonthName } from '@/lib/dateUtils'
import { fetchEvents } from '@/utils/fetchEvents'

// Lê query params: precisa de servidor (Vercel). Não existe no export estático.
export const dynamic = 'force-dynamic'

/**
 * GET /api/calendar
 *
 * Feed iCalendar (.ics) filtrável — só funciona com servidor (Vercel).
 * Ex.: /api/calendar?uf=SP&type=presencial → assine só os eventos de SP.
 *
 * Query Parameters:
 * - type: presencial | online | híbrido
 * - uf: sigla do estado (SP, RJ…)
 * - city: cidade (busca parcial, sem acento)
 * - year: ano
 * - upcoming: "true" para apenas eventos que ainda não aconteceram
 */
export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams
    const type = params.get('type')?.toLowerCase()
    const uf = params.get('uf')?.toUpperCase()
    const city = params.get('city')
    const year = params.get('year')
    const upcoming = params.get('upcoming') === 'true'

    const validTypes = ['presencial', 'online', 'híbrido']
    if (type && !validTypes.includes(type)) {
      return NextResponse.json(
        {
          success: false,
          error: `Parâmetro inválido: type deve ser 'presencial', 'online' ou 'híbrido'`,
        },
        { status: 400 },
      )
    }

    const events = flattenEvents(
      await fetchEvents({ next: { revalidate: 600 } }),
    ).filter((ev) => {
      if (type && ev.tipo?.toLowerCase() !== type) return false
      if (uf && ev.uf?.toUpperCase() !== uf) return false
      if (
        city &&
        !normalizeMonthName(ev.cidade ?? '').includes(normalizeMonthName(city))
      ) {
        return false
      }
      if (year && ev.ano.toString() !== year) return false
      if (upcoming && isFlatEventPast(ev)) return false
      return true
    })

    const name = ['Agenda Tech Brasil', uf, type].filter(Boolean).join(' · ')

    return new Response(buildICS(events, name), {
      headers: {
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'inline; filename="agenda-tech-brasil.ics"',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        'Access-Control-Allow-Origin': '*',
      },
    })
  } catch (error) {
    console.error('Error building calendar:', error)
    return NextResponse.json(
      { success: false, error: 'Erro ao gerar o calendário.' },
      { status: 500 },
    )
  }
}
