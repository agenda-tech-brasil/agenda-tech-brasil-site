import { Evento } from '@/@types/events'
import EventList from '@/components/EventList'
import { fetchEvents } from '@/utils/fetchEvents'

export default async function HomePage() {
  // Na Vercel a página é regenerada a cada 10 min (ISR); no export estático vale o build
  const events: Evento[] = await fetchEvents({ next: { revalidate: 600 } })

  return <EventList initialEvents={events} />
}
