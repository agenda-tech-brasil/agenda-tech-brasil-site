'use client'

import { useState } from 'react'

import { cn } from '@/lib/utils'

import { Skeleton } from './skeleton'

interface ImageWithSkeletonProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Classe do contêiner (define tamanho/forma do skeleton) */
  wrapperClassName?: string
  /** Renderizado no lugar da imagem se ela falhar */
  fallback?: React.ReactNode
}

/** Imagem que mostra um skeleton até carregar e some com fade ao terminar */
export function ImageWithSkeleton({
  wrapperClassName,
  className,
  fallback = null,
  onLoad,
  onError,
  alt = '',
  ...props
}: ImageWithSkeletonProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(
    'loading',
  )

  if (status === 'error') return <>{fallback}</>

  return (
    <span className={cn('relative block overflow-hidden', wrapperClassName)}>
      {status === 'loading' && (
        <Skeleton className="absolute inset-0 rounded-none" aria-hidden />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={alt}
        loading="lazy"
        decoding="async"
        {...props}
        ref={(img) => {
          // imagem já em cache: o onLoad pode ter disparado antes da hidratação
          if (img?.complete && img.naturalWidth > 0 && status === 'loading') {
            setStatus('loaded')
          }
        }}
        onLoad={(e) => {
          setStatus('loaded')
          onLoad?.(e)
        }}
        onError={(e) => {
          setStatus('error')
          onError?.(e)
        }}
        className={cn(
          'transition-opacity duration-300 ease-x',
          status === 'loaded' ? 'opacity-100' : 'opacity-0',
          className,
        )}
      />
    </span>
  )
}
