import { Skeleton } from './ui/skeleton'

/** Esqueleto com o mesmo formato do EventCard, para o carregamento inicial */
export function EventCardSkeleton({
  withImage = false,
}: {
  withImage?: boolean
}) {
  return (
    <div className="flex flex-col rounded-2xl border" aria-hidden>
      {withImage && (
        <Skeleton className="aspect-video w-full rounded-b-none rounded-t-2xl" />
      )}
      <div className="flex gap-3 p-4">
        <Skeleton className="h-14 w-14 shrink-0 rounded-xl" />
        <div className="flex flex-1 flex-col gap-2 pt-1">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-2/5" />
        </div>
      </div>
      <div className="flex items-center justify-between border-t px-4 py-3">
        <Skeleton className="h-5 w-20 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      </div>
    </div>
  )
}
