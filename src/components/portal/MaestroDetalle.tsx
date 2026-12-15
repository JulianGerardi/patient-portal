import { useState, type ReactNode } from 'react'
import { FileText, Maximize2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SectionHeader } from '@/components/portal/piezas'

/* Escritorio: la lista a la izquierda y lo abierto a la derecha, en una página del alto de la pantalla; cada columna
   scrollea por su cuenta (portal.md, "Escritorio en una página (3)"). */
export function MaestroDetalle({ titulo, lista, children }: { titulo: string; lista: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
      <SectionHeader title={titulo} />
      <div className="grid h-[calc(100svh-10.5rem)] min-h-[480px] grid-cols-[340px_minmax(0,1fr)] gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="-m-1 flex min-h-0 flex-col gap-5 overflow-y-auto p-1">{lista}</div>
        <div className="min-h-0">{children}</div>
      </div>
    </div>
  )
}

/** Abrir el visor a pantalla completa desde el de la página; al salir, el foco vuelve a Full screen. */
export function usePantallaCompleta() {
  const [completa, setCompleta] = useState(false)
  const salir = () => { setCompleta(false); requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-completa]')?.focus()) }
  return { completa, abrir: () => setCompleta(true), salir }
}

/** El visor de documentos (ui/document-viewer) dentro de la página en vez de a pantalla completa: mismas props, X para
    cerrar y Full screen para abrirlo entero (portal.md, "Escritorio en una página (4)"). */
export function VisorEnLinea({ title, subtitle, status, onBack, onPdf, onCompleta, footer, children }: {
  title: string; subtitle?: string; status?: ReactNode; backLabel?: string; onBack: () => void; onPdf?: () => void; onCompleta?: () => void; footer?: ReactNode; children: ReactNode
}) {
  return (
    <section aria-label={title} className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface">
      <header className="flex items-center gap-3 border-b border-line px-5 py-3">
        <div className="flex min-w-0 flex-1 flex-col">
          {subtitle && <span className="truncate text-[11px] font-medium text-ink-muted">{subtitle}</span>}
          <h2 className="truncate text-[14px] leading-snug font-semibold text-ink">{title}</h2>
        </div>
        {status && <span className="shrink-0">{status}</span>}
        {onCompleta && <Button variant="secondary" size="sm" className="shrink-0" data-completa onClick={onCompleta}><Maximize2 /> Full screen</Button>}
        {onPdf && <Button variant="secondary" size="sm" className="shrink-0" onClick={onPdf}><FileText /> View PDF</Button>}
        <Button variant="ghost" size="sm" aria-label={`Close ${title}`} onClick={onBack} className="size-9 shrink-0 px-0"><X className="size-5" /></Button>
      </header>
      <div tabIndex={0} role="region" aria-label="Document" className="min-h-0 flex-1 overflow-y-auto bg-surface-muted px-5 py-6 outline-none focus-visible:ring-2 focus-visible:ring-dash-blue focus-visible:ring-inset">
        <div className="mx-auto w-full max-w-[900px]">{children}</div>
      </div>
      {footer && <footer className="flex flex-wrap items-center gap-3 border-t border-line bg-surface px-5 py-3">{footer}</footer>}
    </section>
  )
}
