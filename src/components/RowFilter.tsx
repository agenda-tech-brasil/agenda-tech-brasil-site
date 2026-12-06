'use client'

import { FlatEvent } from '@/lib/calendar'

import { ExportMenu } from './ExportMenu'
import { FilterFields, FilterFieldsProps } from './FilterFields'
import { ThemeToggle } from './ThemeToggle'

interface RowFilterProps extends FilterFieldsProps {
  visibleEvents: FlatEvent[]
  showThemeToggle?: boolean
}

/** Filtros do desktop, em linha, dentro da barra fixa */
export function RowFilter({
  visibleEvents,
  showThemeToggle = false,
  ...fields
}: RowFilterProps) {
  return (
    <div className="flex items-end justify-between gap-4 py-1">
      <FilterFields layout="row" {...fields} />

      <div className="flex shrink-0 items-center gap-2">
        <ExportMenu events={visibleEvents} compact />
        {showThemeToggle && (
          <div className="duration-300 animate-in fade-in">
            <ThemeToggle />
          </div>
        )}
      </div>
    </div>
  )
}
