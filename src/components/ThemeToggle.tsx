'use client'

import { CheckIcon, MonitorIcon, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

import { Button } from './ui/button'
import { Menu } from './ui/menu'

const OPTIONS = [
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Escuro', Icon: Moon },
  { value: 'system', label: 'Sistema', Icon: MonitorIcon },
] as const

/** Escolha de tema: claro, escuro ou seguir o sistema operacional */
export function ThemeToggle() {
  const [mounted, setMounted] = useState(false)
  const { theme = 'system', resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="icon"
        disabled
        aria-label="Tema"
        className="rounded-full"
      />
    )
  }

  const current = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[2]
  const TriggerIcon =
    theme === 'system' ? MonitorIcon : resolvedTheme === 'dark' ? Moon : Sun

  return (
    <Menu
      align="right"
      className="min-w-[180px]"
      trigger={({ toggle, ref, open }) => (
        <Button
          ref={ref}
          variant="outline"
          size="icon"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Tema: ${current.label}. Alterar tema`}
          title="Tema"
          className="rounded-full"
        >
          <TriggerIcon className="h-[1.1rem] w-[1.1rem]" />
        </Button>
      )}
    >
      {(close) => (
        <>
          <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Tema
          </p>
          {OPTIONS.map(({ value, label, Icon }) => {
            const selected = theme === value
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(value)
                  close()
                }}
                className={cn(
                  'flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06] focus-visible:outline-none',
                  selected && 'font-bold',
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1">{label}</span>
                {selected && <CheckIcon className="h-4 w-4" />}
              </button>
            )
          })}
        </>
      )}
    </Menu>
  )
}
