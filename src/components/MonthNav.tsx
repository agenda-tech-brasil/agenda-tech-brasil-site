'use client'

import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

export interface MonthAnchor {
  /** id do elemento da seção do mês */
  id: string
  label: string
  year: number
  count: number
  /** mês que contém hoje */
  current?: boolean
}

/**
 * Scrollspy: o mês ativo é o último cuja seção já começou acima da
 * "linha de leitura" (45% da altura da tela). Funciona igual com a
 * barra fixa alta (desktop médio) ou baixa (celular).
 */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (ids.length === 0) return
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.45
      let current: string | null = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids])

  return active
}

/** Lista de ids estável enquanto os meses não mudam */
function useMonthIds(months: MonthAnchor[]) {
  const key = months.map((m) => m.id).join('|')
  return useMemo(() => (key ? key.split('|') : []), [key])
}

export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

interface MonthNavProps {
  months: MonthAnchor[]
}

/**
 * Sumário lateral estilo Notion: tracinhos por mês na borda esquerda;
 * ao passar o mouse (ou focar) abre a lista com nomes e quantidade.
 */
export function MonthNav({ months }: MonthNavProps) {
  const active = useActiveSection(useMonthIds(months))
  const [open, setOpen] = useState(false)

  if (months.length < 2) return null

  const multiYear = new Set(months.map((m) => m.year)).size > 1

  return (
    <nav
      aria-label="Navegar pelos meses"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      className="fixed left-3 top-1/2 z-30 hidden -translate-y-1/2 xl:block"
    >
      <motion.div
        initial={false}
        animate={open ? 'open' : 'closed'}
        variants={{
          open: { width: 220 },
          closed: { width: 28 },
        }}
        transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
        className={cn(
          'max-h-[70vh] overflow-y-auto overflow-x-hidden rounded-xl border border-transparent py-2 transition-[background-color,border-color,box-shadow] duration-200 [scrollbar-width:none]',
          open && 'border-border bg-popover shadow-lg',
        )}
      >
        <ul className="flex flex-col gap-0.5">
          {months.map((m) => {
            const isActive = active === m.id
            return (
              <li key={m.id}>
                <a
                  href={`#${m.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection(m.id)
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className="group flex h-7 items-center gap-3 rounded-md px-2 text-sm transition-colors hover:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    aria-hidden
                    className={cn(
                      'h-[3px] shrink-0 rounded-full transition-all duration-200',
                      isActive
                        ? 'w-3 bg-green-600'
                        : m.current
                          ? 'w-2.5 bg-green-600/50'
                          : 'w-2 bg-foreground/25 group-hover:bg-foreground/50',
                    )}
                  />
                  <span
                    className={cn(
                      'flex min-w-0 flex-1 items-center justify-between gap-2 whitespace-nowrap capitalize transition-opacity duration-150',
                      open ? 'opacity-100' : 'opacity-0',
                      isActive
                        ? 'font-semibold text-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    <span className="truncate">
                      {m.label}
                      {multiYear && (
                        <span className="ml-1 text-xs opacity-70">
                          {m.year}
                        </span>
                      )}
                    </span>
                    <span className="text-xs tabular-nums opacity-70">
                      {m.count}
                    </span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </motion.div>
    </nav>
  )
}

/** Versão celular/tablet: faixa horizontal de meses que acompanha a rolagem */
export function MonthStrip({ months }: MonthNavProps) {
  const active = useActiveSection(useMonthIds(months))
  const listRef = useRef<HTMLDivElement>(null)

  // mantém o mês ativo visível na faixa
  useEffect(() => {
    if (!active || !listRef.current) return
    const chip = listRef.current.querySelector<HTMLElement>(
      `[data-month="${active}"]`,
    )
    // rola só a faixa na horizontal: scrollIntoView cancelaria
    // a rolagem suave da página que estiver em andamento
    if (chip) {
      const list = listRef.current
      list.scrollTo({
        left: chip.offsetLeft - list.clientWidth / 2 + chip.clientWidth / 2,
        behavior: 'smooth',
      })
    }
  }, [active])

  if (months.length < 2) return null

  return (
    <div
      ref={listRef}
      className="scrollbar-none relative -mx-4 flex gap-2 overflow-x-auto border-t border-border/60 px-4 pb-3 pt-3 xl:hidden"
      aria-label="Ir para o mês"
    >
      {months.map((m) => (
        <button
          key={m.id}
          type="button"
          data-month={m.id}
          onClick={() => scrollToSection(m.id)}
          className={cn(
            'shrink-0 rounded-full border px-3 py-1 text-xs font-semibold capitalize transition-colors duration-200',
            active === m.id
              ? 'border-transparent bg-foreground text-background'
              : 'hover:bg-foreground/[0.06]',
          )}
        >
          {m.label.slice(0, 3)}
          {new Set(months.map((x) => x.year)).size > 1 && (
            <span className="ml-0.5 opacity-60">
              ’{String(m.year).slice(2)}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
