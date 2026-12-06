'use client'

import { SearchIcon, XCircleIcon } from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Evento } from '@/@types/events'
import { flattenEvents, getEventId, isFlatEventPast } from '@/lib/calendar'
import { getUniqueYears } from '@/lib/eventUtils'
import { fetchEvents } from '@/utils/fetchEvents'

import { DrawerFilter } from './DrawerFilter'
import { EventCard } from './EventCard'
import { applyEventFilters } from './FilterEvents'
import Footer from './Footer'
import NoEvents from './NoEvents'
import { RowFilter } from './RowFilter'
import ScreenSizeButton from './ScreenSizeButton'
import { ThemeToggle } from './ThemeToggle'
import { SparklesTextTitle } from './TitleSparklesText'
import { Toaster } from './ui/toast'
import { UpcomingHighlights } from './UpcomingHighlights'

interface Props {
  initialEvents: Evento[]
}

export default function EventList({ initialEvents }: Props) {
  const [eventsData, setEventsData] = useState<Evento[]>(initialEvents)
  const [selectedYear, setSelectedYear] = useState(() =>
    new Date().getFullYear().toString(),
  )
  const [selectedMonth, setSelectedMonth] = useState('')
  const [local, setLocal] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [tipo, setTipo] = useState('')
  const [search, setSearch] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)
  const [highlight, setHighlight] = useState<string | null>(null)
  const didInitialScroll = useRef(false)

  const anos = useMemo(() => getUniqueYears(eventsData), [eventsData])

  useEffect(() => {
    const abortController = new AbortController()

    const loadFreshEvents = async () => {
      try {
        const freshEvents = await fetchEvents({
          signal: abortController.signal,
          cache: 'no-store',
          fresh: true,
        })
        setEventsData(freshEvents)
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return
        }
        console.error(
          'Error fetching fresh events, using build-time fallback data:',
          error,
        )
      }
    }

    loadFreshEvents()

    return () => {
      abortController.abort()
    }
  }, [])

  // Detecta se rolou a página
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 200)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const filteredEvents = useMemo(
    () =>
      applyEventFilters(eventsData, {
        year: selectedYear,
        location: local,
        type: tipo,
        startDate,
        endDate,
        month: selectedMonth,
        search,
      }),
    [
      eventsData,
      selectedYear,
      selectedMonth,
      local,
      startDate,
      endDate,
      tipo,
      search,
    ],
  )

  const allFlat = useMemo(() => flattenEvents(eventsData), [eventsData])
  const visibleFlat = useMemo(
    () => flattenEvents(filteredEvents),
    [filteredEvents],
  )
  const upcomingAll = useMemo(
    () => allFlat.filter((ev) => !isFlatEventPast(ev)),
    [allFlat],
  )
  const hasFilters = Boolean(
    selectedMonth || local || startDate || endDate || tipo || search,
  )

  const clearFilters = () => {
    setSelectedMonth('')
    setLocal('')
    setStartDate('')
    setEndDate('')
    setTipo('')
    setSearch('')
  }

  const scrollToCard = useCallback((id: string, flash = true) => {
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (flash) {
      setHighlight(null)
      requestAnimationFrame(() => setHighlight(id))
    }
  }, [])

  // Clique em "Próximos eventos": garante que o card esteja na tela e rola até ele
  const jumpTo = useCallback(
    (id: string) => {
      const target = allFlat.find((ev) => ev.id === id)
      if (!target) return
      if (!visibleFlat.some((ev) => ev.id === id)) {
        clearFilters()
        setSelectedYear(target.ano.toString())
      }
      window.history.replaceState(null, '', `#${id}`)
      setTimeout(() => scrollToCard(id), 80)
    },
    [allFlat, visibleFlat, scrollToCard],
  )

  // Ao abrir: vai para o evento do link compartilhado (#id) ou para o próximo evento
  useEffect(() => {
    if (didInitialScroll.current || allFlat.length === 0) return
    didInitialScroll.current = true

    const hashId = decodeURIComponent(window.location.hash.slice(1))
    const shared = allFlat.find((ev) => ev.id === hashId)
    if (shared) {
      setSelectedYear(shared.ano.toString())
      setTimeout(() => scrollToCard(shared.id), 200)
      return
    }

    const next = visibleFlat.find((ev) => !isFlatEventPast(ev))
    if (next) setTimeout(() => scrollToCard(next.id, false), 200)
  }, [allFlat, visibleFlat, scrollToCard])

  const sharedFilterProps = {
    years: anos,
    selectedYear,
    onYearChange: setSelectedYear,
    selectedMonth,
    onMonthChange: setSelectedMonth,
    location: local,
    setLocation: setLocal,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    mode: tipo,
    setMode: setTipo,
    eventsData,
    visibleEvents: visibleFlat,
  }

  return (
    <div className="min-h-screen bg-background">
      {process.env.NODE_ENV === 'development' && <ScreenSizeButton />}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col items-center gap-2 lg:gap-4">
          <div className="relative w-full">
            <div
              className={`absolute right-0 top-0 transition-opacity duration-300 ${
                isScrolled ? 'pointer-events-none opacity-0' : 'opacity-100'
              }`}
            >
              <ThemeToggle />
            </div>
            <div className="flex flex-col items-center gap-2 lg:gap-4">
              <Image
                className="rounded-full"
                src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/agenda-tech.png`}
                alt="Logo"
                width={150}
                height={150}
                unoptimized
              />
              <SparklesTextTitle />
              <p className="max-w-md text-balance text-center text-muted-foreground">
                {upcomingAll.length} eventos de tecnologia por vir no Brasil —
                leve todos para a sua agenda.
              </p>
            </div>
          </div>

          {/* Busca em pílula */}
          <label className="group mt-2 flex h-12 w-full max-w-xl items-center gap-3 rounded-full border border-transparent bg-muted px-5 transition-colors focus-within:border-green-600 focus-within:bg-background">
            <SearchIcon className="h-5 w-5 shrink-0 text-muted-foreground group-focus-within:text-green-600" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por evento, cidade ou estado"
              aria-label="Buscar eventos"
              className="w-full bg-transparent placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
              >
                <XCircleIcon className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </label>
        </div>

        <DrawerFilter {...sharedFilterProps} />

        <div className="glass sticky top-0 z-20 -mx-4 mb-6 border-b px-4 py-2 max-lg:hidden">
          <RowFilter {...sharedFilterProps} showThemeToggle={isScrolled} />
        </div>

        {!hasFilters && (
          <UpcomingHighlights
            events={upcomingAll.slice(0, 3)}
            onSelect={jumpTo}
          />
        )}

        {filteredEvents.map((yearData) => (
          <div key={yearData.ano} className="mb-8">
            <h2 className="mb-4 text-3xl font-extrabold tracking-tight">
              {yearData.ano}
            </h2>
            {yearData.meses.map((mesData) => (
              <section
                key={mesData.mes}
                id={`month-${mesData.mes.toLowerCase()}`}
                aria-labelledby={`month-${yearData.ano}-${mesData.mes}`}
                className="mb-10 scroll-mt-24"
              >
                <div className="mb-4 flex items-baseline gap-3 border-b pb-2">
                  <h3
                    id={`month-${yearData.ano}-${mesData.mes}`}
                    className="text-2xl font-bold capitalize"
                  >
                    {mesData.mes}
                  </h3>
                  <span className="text-sm text-muted-foreground">
                    {mesData.eventos.length}{' '}
                    {mesData.eventos.length === 1 ? 'evento' : 'eventos'}
                  </span>
                </div>
                <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {mesData.eventos.map((evento, idx) => (
                    <EventCard
                      key={`${evento.nome}-${idx}`}
                      event={evento}
                      month={mesData.mes}
                      year={yearData.ano}
                      highlighted={
                        highlight ===
                        getEventId(
                          evento.nome,
                          mesData.mes,
                          yearData.ano,
                          evento.data,
                        )
                      }
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ))}
        {filteredEvents.length === 0 && (
          <NoEvents onClear={hasFilters ? clearFilters : undefined} />
        )}
      </div>
      <Footer />
      <Toaster />
    </div>
  )
}
