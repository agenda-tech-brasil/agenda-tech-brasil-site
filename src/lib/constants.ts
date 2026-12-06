/**
 * Constantes usadas em toda a aplicação
 */

export const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const

export const MONTH_MAP: Record<string, number> = {
  janeiro: 0,
  fevereiro: 1,
  março: 2,
  marco: 2, // março sem acento (normalizado)
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
}

export const EVENT_TYPES = {
  PRESENCIAL: 'presencial',
  HIBRIDO: 'híbrido',
  ONLINE: 'online',
} as const

/**
 * Cores por formato, inspiradas na paleta do X, com significado:
 * presencial = azul (lugar físico), online = verde (conectado),
 * híbrido = roxo (mistura dos dois). Texto tingido sobre fundo suave
 * com contraste >= 4.5:1 nos temas claro e escuro (WCAG AA).
 */
export const TYPE_COLORS = {
  presencial: {
    badge: 'bg-sky-500/15 text-sky-800 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  online: {
    badge: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  híbrido: {
    badge: 'bg-violet-500/15 text-violet-800 dark:text-violet-300',
    dot: 'bg-violet-500',
  },
  default: {
    badge: 'bg-foreground/10 text-foreground',
    dot: 'bg-muted-foreground',
  },
} as const

export function getTypeColors(tipo?: string) {
  return (
    TYPE_COLORS[(tipo?.toLowerCase() ?? '') as keyof typeof TYPE_COLORS] ??
    TYPE_COLORS.default
  )
}

export const BLOCKED_IFRAME_DOMAINS = [
  'https://www.meetup.com',
  'https://www.sympla.com.br',
  'https://www.instagram.com',
] as const
