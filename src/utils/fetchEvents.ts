import { Evento, Evento2, Root, Tba } from '@/@types/events'

export const DATABASE_URL =
  'https://raw.githubusercontent.com/agenda-tech-brasil/agenda-tech-brasil/refs/heads/main/src/db/database.json'

/**
 * Limpa a URL do banner: o JSON às vezes chega com aspas ou ">" sobrando
 * no fim (ex.: `https://...png\"`). Só aceita http/https.
 */
export function sanitizeImageUrl(value?: string | null): string | undefined {
  if (!value) return undefined
  const cleaned = value.trim().replace(/["'>\s]+$/g, '')
  try {
    const url = new URL(cleaned)
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : undefined
  } catch {
    return undefined
  }
}

function withCleanImage<T extends Evento2 | Tba>(ev: T): T {
  return { ...ev, imagem: sanitizeImageUrl(ev.imagem) }
}

/**
 * API de conteúdo do GitHub: devolve o mesmo arquivo com cache de 60s
 * (o raw.githubusercontent.com segura até 5 min e ignora query string).
 * Limite de 60 req/hora por IP, então só é usada na atualização no navegador.
 */
export const DATABASE_API_URL =
  'https://api.github.com/repos/agenda-tech-brasil/agenda-tech-brasil/contents/src/db/database.json?ref=main'

async function requestDatabase(
  init: RequestInit,
  fresh: boolean,
): Promise<Response> {
  if (fresh) {
    try {
      const response = await fetch(DATABASE_API_URL, {
        ...init,
        headers: { Accept: 'application/vnd.github.raw+json' },
      })
      if (response.ok) return response
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') throw error
    }
  }
  return fetch(DATABASE_URL, init)
}

/** JSON completo da agenda: eventos com data + eventos "TBA" (data a definir) */
export async function fetchAgenda(
  init?: RequestInit & { fresh?: boolean },
): Promise<Root> {
  const { fresh = false, ...requestInit } = init ?? {}
  const response = await requestDatabase(requestInit, fresh)
  if (!response.ok) {
    throw new Error('Failed to fetch events')
  }
  const data = (await response.json()) as Partial<Root>
  const eventos: Evento[] = (data.eventos ?? []).map((ano) => ({
    ...ano,
    meses: ano.meses.map((mes) => ({
      ...mes,
      eventos: mes.eventos.map(withCleanImage),
    })),
  }))
  return { eventos, tba: (data.tba ?? []).map(withCleanImage) }
}

export async function fetchEvents(
  init?: RequestInit & { fresh?: boolean },
): Promise<Evento[]> {
  const { eventos } = await fetchAgenda(init)
  return eventos
}
