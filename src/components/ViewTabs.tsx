'use client'

import { motion } from 'motion/react'

import { cn } from '@/lib/utils'

export type EventView = 'todos' | 'proximos' | 'mes'

const VIEWS: { id: EventView; label: string; hint: string }[] = [
  { id: 'todos', label: 'Todos', hint: 'Todos os eventos do ano' },
  {
    id: 'proximos',
    label: 'Próximos',
    hint: 'Acontecendo agora e em breve',
  },
  { id: 'mes', label: 'Este mês', hint: 'Eventos do mês atual' },
]

interface ViewTabsProps {
  value: EventView
  onChange: (view: EventView) => void
  counts?: Partial<Record<EventView, number>>
  className?: string
}

/** Abas com indicador em pílula que desliza (como as abas do X) */
export function ViewTabs({
  value,
  onChange,
  counts,
  className,
}: ViewTabsProps) {
  return (
    <div
      role="group"
      aria-label="Mostrar eventos"
      className={cn('flex', className)}
    >
      {VIEWS.map((view) => {
        const selected = value === view.id
        return (
          <button
            key={view.id}
            type="button"
            aria-pressed={selected}
            title={view.hint}
            onClick={() => onChange(view.id)}
            className="flex flex-1 justify-center rounded-md transition-colors duration-200 hover:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none sm:px-6"
          >
            <span
              className={cn(
                'relative flex items-center gap-1.5 py-3 text-[15px] transition-colors duration-200',
                selected
                  ? 'font-bold text-foreground'
                  : 'font-medium text-muted-foreground',
              )}
            >
              {view.label}
              {counts?.[view.id] !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 text-xs tabular-nums',
                    selected
                      ? 'bg-green-600/15 text-green-800 dark:text-green-400'
                      : 'bg-foreground/[0.06]',
                  )}
                >
                  {counts[view.id]}
                </span>
              )}
              {selected && (
                <motion.span
                  layoutId="view-tab-indicator"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  className="absolute inset-x-0 bottom-0 mx-auto h-1 min-w-14 rounded-full bg-green-600"
                />
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
