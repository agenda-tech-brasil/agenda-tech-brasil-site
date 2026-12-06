import { ArrowUpRightIcon, GithubIcon, PlusIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

const CONTRIBUTING_URL =
  'https://github.com/agenda-tech-brasil/agenda-tech-brasil/blob/main/.github/CONTRIBUTING.md'
const DATA_REPO_URL = 'https://github.com/agenda-tech-brasil/agenda-tech-brasil'
const SITE_REPO_URL =
  'https://github.com/agenda-tech-brasil/agenda-tech-brasil-site'

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const COLUMNS: {
  title: string
  links: { label: string; href: string; external?: boolean }[]
}[] = [
  {
    title: 'Projeto',
    links: [
      { label: 'Dados dos eventos', href: DATA_REPO_URL, external: true },
      { label: 'Código do site', href: SITE_REPO_URL, external: true },
      { label: 'Como contribuir', href: CONTRIBUTING_URL, external: true },
    ],
  },
  {
    title: 'Para devs',
    links: [
      { label: 'API e Swagger', href: '/api/docs' },
      {
        label: 'Calendário (.ics)',
        href: `${base}/calendar.ics`,
        external: true,
      },
      { label: 'OpenAPI (JSON)', href: `${base}/openapi.json`, external: true },
    ],
  },
]

const PEOPLE = [
  { handle: 'pachicodes', role: 'criou o projeto' },
  { handle: 'stephan-lopes', role: 'mantém' },
  { handle: 'fabiobrasileiroo', role: 'criou o site' },
]

/** Rodapé enxuto, no espírito do X: links curtos em cinza e © no fim */
export default function Footer() {
  return (
    <footer className="mt-8 border-t">
      <div className="container mx-auto grid gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-4">
          <div className="flex items-center gap-3">
            <Image
              src={`${base}/agenda-tech.png`}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="rounded-full"
            />
            <span className="text-lg font-extrabold">Agenda Tech Brasil</span>
          </div>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Sabe aquele evento de tecnologia que você procura e não sabe onde
            encontrar? A gente reúne tudo em um só lugar — feito pela
            comunidade, para a comunidade.
          </p>
          <a
            href={CONTRIBUTING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 w-fit items-center gap-2 rounded-full bg-foreground px-5 text-sm font-bold text-background transition-colors duration-200 hover:bg-foreground/85"
          >
            <PlusIcon className="h-4 w-4" />
            Divulgar um evento
          </a>
        </div>

        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="mb-3 text-[15px] font-bold">{column.title}</h2>
            <ul className="flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1 text-[15px] text-muted-foreground transition-colors hover:text-foreground hover:underline"
                    >
                      {link.label}
                      <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-60 transition-opacity group-hover:opacity-100" />
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-[15px] text-muted-foreground transition-colors hover:text-foreground hover:underline"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Linha final no estilo do X: itens curtos separados por "·" */}
      <div className="border-t">
        <div className="container mx-auto flex flex-col gap-3 px-4 py-5 text-[13px] text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            {PEOPLE.map((person, i) => (
              <span
                key={person.handle}
                className="inline-flex items-center gap-1.5"
              >
                {i > 0 && <span aria-hidden>·</span>}
                <a
                  href={`https://github.com/${person.handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-foreground/90 hover:underline"
                >
                  @{person.handle}
                </a>
                {person.role}
              </span>
            ))}
          </p>
          <p className="flex items-center gap-1.5">
            <a
              href="https://github.com/agenda-tech-brasil"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Agenda Tech Brasil no GitHub"
              className="rounded-full p-1 transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <span aria-hidden>·</span>
            <span>© {new Date().getFullYear()} Agenda Tech Brasil</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
