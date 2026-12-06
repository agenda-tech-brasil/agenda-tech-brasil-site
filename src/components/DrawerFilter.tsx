'use client'

import { useCallback, useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { FlatEvent } from '@/lib/calendar'
import { cn } from '@/lib/utils'

import { ExportMenu } from './ExportMenu'
import { FilterFields, FilterFieldsProps } from './FilterFields'
import { RainbowButtonFilter } from './RaibowButtonFilter'

interface DrawerFilterProps extends FilterFieldsProps {
  visibleEvents: FlatEvent[]
  activeCount: number
}

/** Filtros do celular: botão flutuante que abre um drawer agrupado */
export function DrawerFilter({
  visibleEvents,
  activeCount,
  ...fields
}: DrawerFilterProps) {
  const [showButton, setShowButton] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  const handleScroll = useCallback(() => {
    setShowButton(window.scrollY <= lastScrollY || window.scrollY < 80)
    setLastScrollY(window.scrollY)
  }, [lastScrollY])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  return (
    <div className="block lg:hidden">
      <Drawer>
        <DrawerTrigger asChild>
          <div
            className={cn(
              'fixed bottom-4 right-4 z-30 transition-all duration-300 ease-x',
              showButton
                ? 'translate-y-0 opacity-100'
                : 'pointer-events-none translate-y-20 opacity-0',
            )}
          >
            <RainbowButtonFilter />
            {activeCount > 0 && (
              <span className="absolute -right-1 -top-1 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[11px] font-bold text-white">
                {activeCount}
              </span>
            )}
          </div>
        </DrawerTrigger>
        <DrawerContent className="mx-auto max-h-[90vh] w-full max-w-lg">
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-xl font-extrabold">
              Filtrar
            </DrawerTitle>
            <DrawerDescription>
              Escolha quando, onde e em qual formato.
            </DrawerDescription>
          </DrawerHeader>

          <div className="overflow-y-auto px-4 pb-2">
            <FilterFields layout="stack" {...fields} />
          </div>

          <DrawerFooter className="gap-2">
            <ExportMenu
              events={visibleEvents}
              up
              portal={false}
              className="w-full justify-center"
            />
            <DrawerClose asChild>
              <Button variant="outline" className="w-full rounded-full">
                Ver {visibleEvents.length} eventos
              </Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
