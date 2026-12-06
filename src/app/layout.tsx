import './globals.css'

import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'

import { ThemeProvider } from '@/components/ThemeProvider'
import { SITE_URL } from '@/lib/calendar'

// Inter versionada no repo: o build não depende de baixar fontes do Google
const inter = localFont({
  src: [
    { path: './fonts/Inter-VariableFont_opsz,wght.ttf', style: 'normal' },
    {
      path: './fonts/Inter-Italic-VariableFont_opsz,wght.ttf',
      style: 'italic',
    },
  ],
  display: 'swap',
})

const DESCRIPTION =
  'Agenda colaborativa de eventos de tecnologia no Brasil: conferências, meetups, hackathons e workshops presenciais, online e híbridos. Filtre por cidade, mês e formato e adicione ao Google Agenda.'

export const metadata: Metadata = {
  title: {
    default: 'Agenda Tech Brasil — eventos de tecnologia no Brasil',
    template: '%s | Agenda Tech Brasil',
  },
  description: DESCRIPTION,
  applicationName: 'Agenda Tech Brasil',
  metadataBase: new URL(SITE_URL),
  keywords: [
    'eventos de tecnologia',
    'eventos tech Brasil',
    'agenda tech',
    'conferências de tecnologia',
    'meetups de programação',
    'hackathons',
    'workshops de programação',
    'eventos de desenvolvimento',
    'eventos de TI',
    'comunidades de tecnologia',
    'calendário de eventos tech',
  ],
  authors: [{ name: 'Agenda Tech Brasil', url: SITE_URL }],
  creator: 'Agenda Tech Brasil',
  publisher: 'Agenda Tech Brasil',
  alternates: {
    canonical: '/',
    types: {
      // feed iCalendar: leitores e agregadores conseguem descobrir a agenda
      'text/calendar': '/calendar.ics',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Agenda Tech Brasil',
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'Agenda Tech Brasil',
    images: [
      {
        url: '/bg-preview.png',
        width: 1200,
        height: 630,
        alt: 'Agenda Tech Brasil — eventos de tecnologia no Brasil',
      },
    ],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Agenda Tech Brasil',
    description: DESCRIPTION,
    images: ['/bg-preview.png'],
  },
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }],
    apple: '/agenda-tech.png',
  },
  manifest: '/site.webmanifest',
  category: 'technology',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={true}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
