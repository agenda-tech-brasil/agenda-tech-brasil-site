'use client'

import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

// curva das transições do X: entra rápido e desacelera
const EASE_X = [0.2, 0, 0, 1] as const

type Place = 'visible' | 'above' | 'below'

interface RevealOnScrollProps {
  children: React.ReactNode
  /** coluna na grade: define o atraso da cascata */
  column?: number
  /** antes da hidratação tudo fica visível (SEO e conexões lentas) */
  enabled: boolean
}

/**
 * Efeito cascata: os cards entram em sequência (coluna por coluna) e,
 * ao sair da tela, esmaecem deslizando na direção da rolagem.
 */
export function RevealOnScroll({
  children,
  column = 0,
  enabled,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [place, setPlace] = useState<Place>('visible')
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setPlace('visible')
        else {
          // saiu por cima (já passou) ou por baixo (ainda vai chegar)?
          setPlace(entry.boundingClientRect.top < 0 ? 'above' : 'below')
        }
      },
      // a faixa de "visível" fica um pouco para dentro da tela
      { rootMargin: '-6% 0px -6% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [enabled])

  const distance = reduceMotion ? 0 : 28

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={place}
      variants={{
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.45, ease: EASE_X, delay: column * 0.07 },
        },
        above: {
          opacity: 0,
          y: -distance,
          scale: reduceMotion ? 1 : 0.97,
          transition: { duration: 0.3, ease: EASE_X },
        },
        below: {
          opacity: 0,
          y: distance,
          scale: reduceMotion ? 1 : 0.97,
          transition: { duration: 0.3, ease: EASE_X },
        },
      }}
    >
      {children}
    </motion.div>
  )
}
