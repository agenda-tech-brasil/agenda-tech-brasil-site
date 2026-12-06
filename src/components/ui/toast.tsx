'use client'

import { useEffect, useState } from 'react'

const TOAST_EVENT = 'agenda:toast'

/** Dispara um toast de qualquer lugar do app */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }))
}

/** Toast azul no rodapé, igual ao "Copiado para a área de transferência" do X */
export function Toaster() {
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const onToast = (e: Event) => {
      clearTimeout(timer)
      setMessage((e as CustomEvent<string>).detail)
      timer = setTimeout(() => setMessage(null), 2600)
    }
    window.addEventListener(TOAST_EVENT, onToast)
    return () => {
      clearTimeout(timer)
      window.removeEventListener(TOAST_EVENT, onToast)
    }
  }, [])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 z-[60] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-md bg-primary px-4 py-3 text-[15px] text-primary-foreground shadow-lg duration-200 animate-in fade-in slide-in-from-bottom-4 sm:bottom-6"
    >
      {message}
    </div>
  )
}
