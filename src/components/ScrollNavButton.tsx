'use client'

import { ArrowDownIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { RainbowButton } from './ui/rainbow-button'

interface ScrollNavButtonProps {
  /** Rola até os eventos de hoje (acontecendo ou o próximo) */
  onGoToToday: () => void
  /** id do card "de hoje": se ele já está na tela, "Hoje" não aparece */
  todayId?: string
  className?: string
}

type Mode = 'hidden' | 'up' | 'down'

/** Distância mínima rolada para considerar que a pessoa mudou de direção */
const MIN_DELTA = 24
const SHOW_AFTER = 400
/** some sozinho depois que a pessoa para de rolar */
const IDLE_HIDE_MS = 2500

/**
 * Botão flutuante no estilo do filtro (RainbowButton) que segue a intenção
 * da rolagem: subindo → "Topo"; descendo → "Hoje". Some perto do topo.
 */
export function ScrollNavButton({
  onGoToToday,
  todayId,
  className,
}: ScrollNavButtonProps) {
  const [mode, setMode] = useState<Mode>('hidden')
  const [todayVisible, setTodayVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const anchorY = useRef(0)
  const idleTimer = useRef<ReturnType<typeof setTimeout>>()
  // depois de um clique, a rolagem suave é nossa, não da pessoa: ignora
  const ignoreUntil = useRef(0)

  // o card de hoje está na tela? então "Hoje" não faz sentido
  useEffect(() => {
    const el = todayId ? document.getElementById(todayId) : null
    if (!el) {
      setTodayVisible(false)
      return
    }
    const observer = new IntersectionObserver(([entry]) =>
      setTodayVisible(entry.isIntersecting),
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [todayId])

  useEffect(() => {
    anchorY.current = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Date.now() < ignoreUntil.current) {
        anchorY.current = y
        return
      }
      clearTimeout(idleTimer.current)
      if (y < SHOW_AFTER) {
        setMode('hidden')
        anchorY.current = y
        return
      }
      const delta = y - anchorY.current
      if (Math.abs(delta) >= MIN_DELTA) {
        setMode(delta < 0 ? 'up' : 'down')
        anchorY.current = y
      }
      idleTimer.current = setTimeout(() => setMode('hidden'), IDLE_HIDE_MS)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(idleTimer.current)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // com o mouse em cima, não some
  useEffect(() => {
    if (hovered) clearTimeout(idleTimer.current)
  }, [hovered])

  const visible = mode === 'up' || (mode === 'down' && !todayVisible)

  const up = mode === 'up'
  const label = up ? 'Voltar ao topo' : 'Ir para os eventos de hoje'

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="scroll-nav"
          initial={{ opacity: 0, y: 16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.9 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className={cn('fixed z-30', className)}
          // só mouse de verdade segura o botão (no toque não existe "sair")
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
        >
          <RainbowButton
            type="button"
            aria-label={label}
            title={label}
            onClick={() => {
              setMode('hidden')
              setHovered(false)
              ignoreUntil.current = Date.now() + 1500
              if (up) window.scrollTo({ top: 0, behavior: 'smooth' })
              else onGoToToday()
            }}
            className="h-11 gap-2 rounded-full px-4"
          >
            <motion.span
              animate={{ rotate: up ? 180 : 0 }}
              transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 flex"
            >
              <ArrowDownIcon className="h-5 w-5 text-white" />
            </motion.span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={up ? 'up' : 'down'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="relative z-10 text-sm font-semibold text-white"
              >
                {up ? 'Topo' : 'Hoje'}
              </motion.span>
            </AnimatePresence>
          </RainbowButton>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
