'use client'

import '@scalar/api-reference-react/style.css'
import 'swagger-ui-react/swagger-ui.css'

import { ApiReferenceReact } from '@scalar/api-reference-react'
import { ArrowLeftIcon } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false,
  loading: () => <Loading />,
})

function Loading() {
  return (
    <div className="flex justify-center py-16">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-primary/30 border-t-primary" />
    </div>
  )
}

/** Deploy com servidor (rotas /api/* dinâmicas) */
const API_SERVER = 'https://agenda-tech-brasil-site.vercel.app'

type Spec = Record<string, unknown> & {
  servers?: { url: string; description?: string }[]
}

export default function ApiDocsPage() {
  const [activeTab, setActiveTab] = useState<'swagger' | 'scalar'>('swagger')
  const [spec, setSpec] = useState<Spec | null>(null)
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

  // "Try it out": com servidor (Vercel/local) usa a própria origem;
  // no GitHub Pages (estático) usa a API hospedada na Vercel.
  useEffect(() => {
    fetch(`${base}/openapi.json`)
      .then((r) => r.json())
      .then((json: Spec) => {
        const current = `${window.location.origin}${base}`
        const servers = (json.servers ?? []).filter((s) => s.url !== current)
        const isStatic = process.env.NEXT_PUBLIC_DEPLOY_TARGET === 'static'
        setSpec({
          ...json,
          servers: isStatic
            ? [
                ...servers.filter((s) => s.url === API_SERVER),
                ...servers.filter((s) => s.url !== API_SERVER),
              ]
            : [{ url: current, description: 'Este servidor' }, ...servers],
        })
      })
  }, [base])

  return (
    <div className="min-h-screen bg-background">
      <header className="glass sticky top-0 z-20 border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-2">
          <Link
            href="/"
            aria-label="Voltar para a agenda"
            className="rounded-full p-2 transition-colors hover:bg-foreground/10"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-extrabold leading-6">
              API da Agenda Tech Brasil
            </h1>
            <p className="text-[13px] text-muted-foreground">
              Eventos em JSON e feeds .ics para calendários
            </p>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl" aria-label="Visualização">
          {(['swagger', 'scalar'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className="flex flex-1 justify-center transition-colors hover:bg-foreground/[0.06] sm:flex-none sm:px-8"
            >
              <span
                className={cn(
                  'relative py-4 text-[15px]',
                  activeTab === t
                    ? 'font-bold'
                    : 'font-medium text-muted-foreground',
                )}
              >
                {t === 'swagger' ? 'Swagger UI' : 'Scalar'}
                {activeTab === t && (
                  <span className="absolute inset-x-0 bottom-0 mx-auto h-1 min-w-14 rounded-full bg-primary" />
                )}
              </span>
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {!spec ? (
          <Loading />
        ) : activeTab === 'swagger' ? (
          <div className="overflow-hidden rounded-2xl border bg-white text-black">
            <SwaggerUI
              spec={spec}
              deepLinking
              defaultModelsExpandDepth={1}
              defaultModelExpandDepth={1}
              displayRequestDuration
              filter
              tryItOutEnabled
            />
          </div>
        ) : (
          <div className="min-h-[600px] overflow-hidden rounded-2xl border">
            <ApiReferenceReact
              configuration={{ content: spec, theme: 'default' }}
            />
          </div>
        )}
      </main>
    </div>
  )
}
