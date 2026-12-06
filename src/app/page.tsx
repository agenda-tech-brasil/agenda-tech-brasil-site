import { Evento } from '@/@types/events'
import EventList from '@/components/EventList'
import { buildStructuredData } from '@/lib/structuredData'
import { fetchEvents } from '@/utils/fetchEvents'

export default async function HomePage() {
  // Na Vercel a página é regenerada a cada 10 min (ISR); no export estático vale o build
  const events: Evento[] = await fetchEvents({ next: { revalidate: 600 } })
  const jsonLd = buildStructuredData(events)

  return (
    <>
      <script
        type="application/ld+json"
        // "<" escapado: nenhum texto do JSON pode fechar a tag <script>
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <EventList initialEvents={events} />
    </>
  )
}
