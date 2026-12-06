'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'

import { cn } from '@/lib/utils'

interface MenuProps {
  trigger: (props: {
    open: boolean
    toggle: () => void
    ref: React.RefObject<HTMLButtonElement>
  }) => React.ReactNode
  children: (close: () => void) => React.ReactNode
  align?: 'left' | 'right'
  /** Abre para cima (ex.: botão no rodapé de um drawer) */
  up?: boolean
  /**
   * Renderiza no `body` (padrão). Use `false` dentro de modais/drawers,
   * que bloqueiam cliques fora do próprio conteúdo.
   */
  portal?: boolean
  className?: string
}

const MARGIN = 8
const GAP = 4

/**
 * Dropdown leve (sombra difusa e cantos arredondados, como os menus do X).
 * Renderiza num portal com posição fixa: não fica atrás de outros cards
 * e nunca sai da tela.
 */
export function Menu({
  trigger,
  children,
  align = 'left',
  up = false,
  portal = true,
  className,
}: MenuProps) {
  const [open, setOpen] = React.useState(false)
  const [style, setStyle] = React.useState<React.CSSProperties>({
    visibility: 'hidden',
  })
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)

  const place = React.useCallback(() => {
    if (!portal) {
      setStyle({})
      return
    }
    const button = buttonRef.current
    const panel = panelRef.current
    if (!button || !panel) return
    const b = button.getBoundingClientRect()
    const width = panel.offsetWidth
    const height = panel.offsetHeight

    let left = align === 'right' ? b.right - width : b.left
    left = Math.max(MARGIN, Math.min(left, window.innerWidth - width - MARGIN))

    const fitsBelow = b.bottom + GAP + height <= window.innerHeight - MARGIN
    const openUp = up || (!fitsBelow && b.top - GAP - height >= MARGIN)
    const top = openUp ? b.top - GAP - height : b.bottom + GAP

    setStyle({ top, left })
  }, [align, up, portal])

  React.useLayoutEffect(() => {
    if (!open) {
      setStyle({ visibility: 'hidden' })
      return
    }
    place()
    // teclado: foco no item marcado (ou no primeiro) depois de posicionar
    const timer = setTimeout(() => {
      const panel = panelRef.current
      const target =
        panel?.querySelector<HTMLElement>('[aria-checked="true"]') ??
        panel?.querySelector<HTMLElement>('[role^="menuitem"]')
      target?.focus({ preventScroll: true })
    }, 0)
    return () => clearTimeout(timer)
  }, [open, place])

  const onPanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ??
        [],
    )
    const index = items.indexOf(document.activeElement as HTMLElement)
    const go = (i: number) => {
      e.preventDefault()
      items[(i + items.length) % items.length]?.focus()
    }
    if (e.key === 'ArrowDown') go(index + 1)
    else if (e.key === 'ArrowUp') go(index - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(items.length - 1)
    else if (e.key === 'Tab') setOpen(false)
  }

  React.useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (
        !panelRef.current?.contains(target) &&
        !buttonRef.current?.contains(target)
      ) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, place])

  const panel = open && (
    <div
      ref={panelRef}
      role="menu"
      style={style}
      onKeyDown={onPanelKeyDown}
      className={cn(
        'z-[60] min-w-[240px] max-w-[calc(100vw-16px)] overflow-hidden rounded-xl border bg-popover py-1 text-popover-foreground shadow-[0_0_15px_hsl(var(--foreground)/0.15),0_0_3px_1px_hsl(var(--foreground)/0.08)] duration-150 animate-in fade-in',
        portal
          ? 'fixed'
          : cn(
              'absolute',
              align === 'right' ? 'right-0' : 'left-0',
              up ? 'bottom-full mb-1' : 'top-full mt-1',
            ),
        className,
      )}
    >
      {children(() => setOpen(false))}
    </div>
  )

  const button = trigger({
    open,
    toggle: () => setOpen((v) => !v),
    ref: buttonRef,
  })

  if (!portal) {
    return (
      <div className="relative">
        {button}
        {panel}
      </div>
    )
  }

  return (
    <>
      {button}
      {panel && createPortal(panel, document.body)}
    </>
  )
}

interface MenuItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  icon?: React.ReactNode
  as?: 'a' | 'button'
  onSelect?: () => void
}

export function MenuItem({
  icon,
  children,
  as = 'a',
  onSelect,
  className,
  ...props
}: MenuItemProps) {
  const classes = cn(
    'flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] font-bold transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06] focus-visible:outline-none',
    className,
  )
  if (as === 'button') {
    return (
      <button
        type="button"
        role="menuitem"
        className={classes}
        onClick={onSelect}
      >
        {icon}
        {children}
      </button>
    )
  }
  return (
    <a role="menuitem" className={classes} onClick={onSelect} {...props}>
      {icon}
      {children}
    </a>
  )
}
