'use client'

import { XIcon } from 'lucide-react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getTypeColors, MONTH_NAMES } from '@/lib/constants'
import { Period, PERIOD_OPTIONS } from '@/lib/dateUtils'
import { cn } from '@/lib/utils'

import { Input } from './ui/input'

export interface FilterFieldsProps {
  years: string[]
  selectedYear: string
  onYearChange: (year: string) => void
  selectedMonth: string
  onMonthChange: (month: string) => void
  period: Period
  onPeriodChange: (period: Period) => void
  startDate: string
  setStartDate: (date: string) => void
  endDate: string
  setEndDate: (date: string) => void
  uf: string
  setUf: (uf: string) => void
  states: string[]
  mode: string
  setMode: (mode: string) => void
  types: string[]
  hasFilters: boolean
  onClear: () => void
}

const ALL = 'all'
const TRIGGER = 'h-9 rounded-full px-4 text-sm'

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function Group({
  title,
  children,
  layout,
}: {
  title: string
  children: React.ReactNode
  layout: 'row' | 'stack'
}) {
  return (
    <fieldset
      className={cn(
        'min-w-0',
        layout === 'stack' && 'border-b pb-4 last:border-b-0',
      )}
    >
      <legend
        className={cn(
          'font-bold',
          layout === 'row'
            ? 'mb-1 text-[11px] uppercase tracking-wider text-muted-foreground'
            : 'mb-2 text-lg',
        )}
      >
        {title}
      </legend>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </fieldset>
  )
}

/**
 * Filtros agrupados por significado, como na busca avançada do X:
 * Quando (ano, mês, período), Onde (estado) e Formato (tipo).
 */
export function FilterFields({
  layout,
  ...f
}: FilterFieldsProps & { layout: 'row' | 'stack' }) {
  const stack = layout === 'stack'

  return (
    <div
      className={cn(
        stack
          ? 'flex flex-col gap-4'
          : 'flex flex-wrap items-end gap-x-6 gap-y-3',
      )}
    >
      <Group title="Quando" layout={layout}>
        <Select
          value={f.selectedYear || ALL}
          onValueChange={(v) => f.onYearChange(v === ALL ? '' : v)}
        >
          <SelectTrigger
            aria-label="Ano"
            className={cn(TRIGGER, stack ? 'w-[46%]' : 'w-[110px]')}
          >
            <SelectValue placeholder="Ano" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os anos</SelectItem>
            {f.years.map((year) => (
              <SelectItem key={year} value={year}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={f.selectedMonth || ALL}
          onValueChange={(v) => f.onMonthChange(v === ALL ? '' : v)}
        >
          <SelectTrigger
            aria-label="Mês"
            className={cn(TRIGGER, stack ? 'w-[46%]' : 'w-[170px]')}
          >
            <SelectValue placeholder="Mês" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todos os meses</SelectItem>
            {MONTH_NAMES.map((month) => (
              <SelectItem key={month} value={month}>
                {capitalize(month)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={f.period || ALL}
          onValueChange={(v) =>
            f.onPeriodChange(v === ALL ? '' : (v as Period))
          }
        >
          <SelectTrigger
            aria-label="Período"
            className={cn(
              TRIGGER,
              stack ? 'w-full' : 'w-[170px]',
              f.period && 'border-foreground/40 font-semibold',
            )}
          >
            <SelectValue placeholder="Qualquer data" />
          </SelectTrigger>
          <SelectContent>
            {PERIOD_OPTIONS.map((option) => (
              <SelectItem key={option.value || ALL} value={option.value || ALL}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {f.period === 'custom' && (
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              De
              <Input
                type="date"
                value={f.startDate}
                max={f.endDate || undefined}
                onChange={(e) => f.setStartDate(e.target.value)}
                className="h-9 w-[150px] rounded-full text-sm text-foreground"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              até
              <Input
                type="date"
                value={f.endDate}
                min={f.startDate || undefined}
                onChange={(e) => f.setEndDate(e.target.value)}
                className="h-9 w-[150px] rounded-full text-sm text-foreground"
              />
            </label>
          </div>
        )}
      </Group>

      <Group title="Onde" layout={layout}>
        <Select
          value={f.uf || ALL}
          onValueChange={(v) => f.setUf(v === ALL ? '' : v)}
        >
          <SelectTrigger
            aria-label="Estado"
            className={cn(
              TRIGGER,
              stack ? 'w-full' : 'w-[150px]',
              f.uf && 'border-foreground/40 font-semibold',
            )}
          >
            <SelectValue placeholder="Todo o Brasil" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todo o Brasil</SelectItem>
            {f.states.map((uf) => (
              <SelectItem key={uf} value={uf}>
                {uf}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Group>

      <Group title="Formato" layout={layout}>
        {f.types.map((type) => {
          const active = f.mode.toLowerCase() === type
          return (
            <button
              key={type}
              type="button"
              aria-pressed={active}
              onClick={() => f.setMode(active ? '' : type)}
              className={cn(
                'flex h-9 items-center gap-2 rounded-full border px-4 text-sm font-semibold capitalize transition-colors duration-200 ease-x',
                active
                  ? 'border-transparent bg-foreground text-background'
                  : 'hover:bg-foreground/[0.06]',
              )}
            >
              <span
                aria-hidden
                className={cn('h-2 w-2 rounded-full', getTypeColors(type).dot)}
              />
              {type}
            </button>
          )
        })}
      </Group>

      {f.hasFilters && (
        <button
          type="button"
          onClick={f.onClear}
          className={cn(
            'flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-red-600 transition-colors duration-200 hover:bg-red-500/10 dark:text-red-400',
            stack && 'self-start',
          )}
        >
          <XIcon className="h-4 w-4" />
          Limpar filtros
        </button>
      )}
    </div>
  )
}
