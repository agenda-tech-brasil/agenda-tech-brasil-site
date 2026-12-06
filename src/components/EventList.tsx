'use client'

import { SearchIcon, XCircleIcon } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Evento } from '@/@types/events'
import {
  flattenEvents,
  getEventId,
  isFlatEventPast,
  slugify,
  toFlatEvent,
} from '@/lib/calendar'
import { MONTH_NAMES } from '@/lib/constants'
import { getPeriodRange, normalizeMonthName, Period } from '@/lib/dateUtils'
import {
  filterEventTree,
  getUniqueEventTypes,
  getUniqueStates,
  getUniqueYears,
} from '@/lib/eventUtils'
import { fetchEvents } from '@/utils/fetchEvents'

import { DrawerFilter } from './DrawerFilter'
import { EventCard } from './EventCard'
import { EventCardSkeleton } from './EventCardSkeleton'
import { applyEventFilters } from './FilterEvents'
import Footer from './Footer'
import { MonthAnchor, MonthNav, MonthStrip } from './MonthNav'
import NoEvents from './NoEvents'
import { RevealOnScroll } from './RevealOnScroll'
import { RowFilter } from './RowFilter'
import ScreenSizeButton from './ScreenSizeButton'
import { ScrollNavButton } from './ScrollNavButton'
import { ThemeToggle } from './ThemeToggle'
import { SparklesTextTitle } from './TitleSparklesText'
import { Toaster } from './ui/toast'
import { UpcomingHighlights } from './UpcomingHighlights'
import { EventView, ViewTabs } from './ViewTabs'

interface Props {
  initialEvents: Evento[]
}

function monthSectionId(ano: number, mes: string) {
  return `mes-${ano}-${slugify(mes)}`
}

export default function EventList({ initialEvents }: Props) {
  const today = new Date()
  const currentYear = today.getFullYear().toString()
  const currentMonth = MONTH_NAMES[today.getMonth()]

  const [eventsData, setEventsData] = useState<Evento[]>(initialEvents)
  const [loading, setLoading] = useState(initialEvents.length === 0)
  const [view, setView] = useState<EventView>('todos')
  const [selectedYear, setSelectedYear] = useState(currentYear)
  const [selectedMonth, setSelectedMonth] = useState('')
  const [period, setPeriod] = useState<Period>('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [uf, setUf] = useState('')
  const [tipo, setTipo] = useState('')
  const [search, setSearch] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)
  const [highlight, setHighlight] = useState<string | null>(null)
  // A cascata só liga depois da hidratação: na primeira pintura os cards
  // ficam visíveis direto (SEO e conexões lentas)
  const [animateIn, setAnimateIn] = useState(false)
  const didInitialScroll = useRef(false)

  useEffect(() => {
    setAnimateIn(true)
  }, [])

  useEffect(() => {
    const abortController = new AbortController()

    fetchEvents({
      signal: abortController.signal,
      cache: 'no-store',
      fresh: true,
    })
      .then(setEventsData)
      .catch((error) => {
        if (error instanceof Error && error.name === 'AbortError') return
        console.error(
          'Error fetching fresh events, using build-time fallback data:',
          error,
        )
      })
      .finally(() => setLoading(false))

    return () => abortController.abort()
  }, [])

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 200)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const years = useMemo(() => getUniqueYears(eventsData), [eventsData])
  const states = useMemo(() => getUniqueStates(eventsData), [eventsData])
  const types = useMemo(() => getUniqueEventTypes(eventsData), [eventsData])

  const filteredEvents = useMemo(() => {
    const base = applyEventFilters(eventsData, {
      year: selectedYear,
      type: tipo,
      startDate,
      endDate,
      month: selectedMonth,
      search,
      uf,
    })
    if (view !== 'proximos') return base
    return filterEventTree(base, (ev, mes, ano) => {
      const flat = toFlatEvent(ev, mes, ano)
      return Boolean(flat) && !isFlatEventPast(flat!)
    })
  }, [
    eventsData,
    selectedYear,
    selectedMonth,
    tipo,
    startDate,
    endDate,
    search,
    uf,
    view,
  ])

  const allFlat = useMemo(() => flattenEvents(eventsData), [eventsData])
  const visibleFlat = useMemo(
    () => flattenEvents(filteredEvents),
    [filteredEvents],
  )
  const upcomingAll = useMemo(
    () => allFlat.filter((ev) => !isFlatEventPast(ev)),
    [allFlat],
  )

  const counts = useMemo(
    () => ({
      todos: allFlat.filter((ev) => ev.ano.toString() === currentYear).length,
      proximos: upcomingAll.length,
      mes: allFlat.filter(
        (ev) =>
          ev.ano.toString() === currentYear &&
          normalizeMonthName(ev.mes) === normalizeMonthName(currentMonth),
      ).length,
    }),
    [allFlat, upcomingAll, currentYear, currentMonth],
  )

  const monthAnchors: MonthAnchor[] = useMemo(
    () =>
      filteredEvents.flatMap((yearData) =>
        yearData.meses.map((mesData) => ({
          id: monthSectionId(yearData.ano, mesData.mes),
          label: mesData.mes,
          year: yearData.ano,
          count: mesData.eventos.length,
          current:
            yearData.ano.toString() === currentYear &&
            normalizeMonthName(mesData.mes) ===
              normalizeMonthName(currentMonth),
        })),
      ),
    [filteredEvents, currentYear, currentMonth],
  )

  const monthFilterActive = Boolean(selectedMonth) && view !== 'mes'
  const activeCount = [period, uf, tipo, monthFilterActive].filter(
    Boolean,
  ).length
  const hasFilters = activeCount > 0 || Boolean(search)

  const changeView = (next: EventView) => {
    setView(next)
    if (next === 'todos') {
      setSelectedYear(currentYear)
      setSelectedMonth('')
    } else if (next === 'proximos') {
      setSelectedYear('')
      setSelectedMonth('')
    } else {
      setSelectedYear(currentYear)
      setSelectedMonth(currentMonth)
    }
  }

  const changePeriod = (next: Period) => {
    setPeriod(next)
    const range = getPeriodRange(next)
    if (range) {
      setStartDate(range.startDate)
      setEndDate(range.endDate)
      setSelectedYear('') // o período pode atravessar o ano
      setSelectedMonth('')
    } else if (next === '') {
      setStartDate('')
      setEndDate('')
    }
  }

  const clearFilters = () => {
    changePeriod('')
    setUf('')
    setTipo('')
    setSearch('')
    if (view !== 'mes') setSelectedMonth('')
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

  // Atalhos ("Próximos eventos"): garante que o card esteja na tela
  const jumpTo = (id: string) => {
    const target = allFlat.find((ev) => ev.id === id)
    if (!target) return
    if (!visibleFlat.some((ev) => ev.id === id)) {
      clearFilters()
      setView('todos')
      setSelectedYear(target.ano.toString())
      setSelectedMonth('')
    }
    window.history.replaceState(null, '', `#${id}`)
    setTimeout(() => scrollToCard(id), 80)
  }

  const goToToday = () => {
    const next = visibleFlat.find((ev) => !isFlatEventPast(ev))
    if (next) return scrollToCard(next.id)
    // nada por vir na visão atual: muda para "Próximos"
    changeView('proximos')
    setTimeout(() => {
      document
        .querySelector('article[id]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 120)
  }

  // Ao abrir: evento do link compartilhado (#id) ou o próximo evento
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

  const filterProps = {
    years,
    selectedYear,
    onYearChange: (year: string) => {
      setSelectedYear(year)
      if (view === 'mes') setView('todos')
    },
    selectedMonth,
    onMonthChange: (month: string) => {
      setSelectedMonth(month)
      if (view === 'mes') setView('todos')
    },
    period,
    onPeriodChange: changePeriod,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    uf,
    setUf,
    states,
    mode: tipo,
    setMode: setTipo,
    types,
    hasFilters,
    onClear: clearFilters,
  }

  return (
    <MotionConfig reducedMotion="user">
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
                  alt="Agenda Tech Brasil"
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
            <label className="group mt-2 flex h-12 w-full max-w-xl items-center gap-3 rounded-full border border-transparent bg-muted px-5 transition-colors duration-200 focus-within:border-foreground/40 focus-within:bg-background">
              <SearchIcon className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-focus-within:text-foreground" />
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

          <DrawerFilter
            {...filterProps}
            visibleEvents={visibleFlat}
            activeCount={activeCount}
          />

          {/* Barra fixa: filtros (desktop) + abas + faixa de meses (celular) */}
          <div className="glass sticky top-0 z-20 -mx-4 mb-6 border-b px-4">
            <div className="pt-2 max-lg:hidden">
              <RowFilter
                {...filterProps}
                visibleEvents={visibleFlat}
                showThemeToggle={isScrolled}
              />
            </div>
            <ViewTabs
              value={view}
              onChange={changeView}
              counts={counts}
              className="-mx-2 mt-1"
            />
            <MonthStrip months={monthAnchors} />
          </div>

          <MonthNav months={monthAnchors} />

          {!hasFilters && view === 'todos' && (
            <UpcomingHighlights
              events={upcomingAll.slice(0, 3)}
              onSelect={jumpTo}
            />
          )}

          {loading && eventsData.length === 0 && (
            <div
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
              aria-busy="true"
              aria-label="Carregando eventos"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <EventCardSkeleton key={i} withImage={i % 3 === 0} />
              ))}
            </div>
          )}

          {filteredEvents.map((yearData) => (
            <div key={yearData.ano} className="mb-8">
              <h2 className="mb-4 text-3xl font-extrabold tracking-tight">
                {yearData.ano}
              </h2>
              {yearData.meses.map((mesData) => {
                const sectionId = monthSectionId(yearData.ano, mesData.mes)
                return (
                  <section
                    key={mesData.mes}
                    id={sectionId}
                    aria-labelledby={`${sectionId}-titulo`}
                    className="mb-10 scroll-mt-44"
                  >
                    <div className="mb-4 flex items-baseline gap-3 border-b pb-2">
                      <h3
                        id={`${sectionId}-titulo`}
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
                        <RevealOnScroll
                          key={`${view}-${evento.nome}-${idx}`}
                          column={idx % 3}
                          enabled={animateIn}
                        >
                          <EventCard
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
                        </RevealOnScroll>
                      ))}
                    </div>
                  </section>
                )
              })}
            </div>
          ))}
          {!loading && filteredEvents.length === 0 && (
            <NoEvents onClear={hasFilters ? clearFilters : undefined} />
          )}
        </div>
        <ScrollNavButton
          onGoToToday={goToToday}
          todayId={visibleFlat.find((ev) => !isFlatEventPast(ev))?.id}
          className="bottom-20 right-4 lg:bottom-6 lg:right-6"
        />
        <Footer />
        <Toaster />
      </div>
    </MotionConfig>
  )
}
