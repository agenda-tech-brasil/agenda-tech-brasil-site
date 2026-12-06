'use client'
import Image from 'next/image'

const NoEvents: React.FC<{ onClear?: () => void }> = ({ onClear }) => {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center gap-3 text-center">
      <Image
        width={80}
        height={80}
        src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/no-events.gif`}
        alt=""
        unoptimized
      />
      <p className="text-2xl font-extrabold">Nenhum evento encontrado</p>
      <p className="max-w-sm text-muted-foreground">
        Tente outra busca, mude o ano ou remova alguns filtros.
      </p>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="mt-2 rounded-full bg-foreground px-6 py-2.5 font-semibold text-background transition-colors hover:bg-foreground/85"
        >
          Limpar filtros
        </button>
      )}
    </div>
  )
}

export default NoEvents
