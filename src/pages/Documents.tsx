import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, FileSignature, FileText, FileX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TABLA_ENCABEZADO, TABLA_FILA, TABLA_MARCO } from '@/lib/estilos'
import { Tabs } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { SearchInput } from '@/components/ui/search-input'
import { EmptyState } from '@/components/ui/empty-state'
import { NOMBRE_ESTADO_DOC, SectionHeader, TONO_DOCUMENTO } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { fecha, type EstadoDocumento } from '@/data/portal'

type Filtro = 'All' | EstadoDocumento
const COLUMNAS = 'grid grid-cols-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_150px_130px_96px]'

export default function Documents() {
  const navigate = useNavigate()
  const { documentos } = usePortal()
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('All')
  const cuenta = (f: Filtro) => documentos.filter((d) => f === 'All' || d.estado === f).length
  const lista = documentos
    .filter((d) => filtro === 'All' || d.estado === filtro)
    .filter((d) => d.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()))
    /* Lo que espera firma va primero; después, lo más nuevo. */
    .sort((a, b) => Number(b.estado === 'Pending') - Number(a.estado === 'Pending') || b.creado.localeCompare(a.creado))

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Documents" detail="Review and sign what your clinic sends you. Everything you sign stays here." />
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={busqueda} onChange={setBusqueda} placeholder="Search documents" clearable />
        <Tabs size="sm" aria-label="Filter by status" value={filtro} onChange={setFiltro}
          tabs={(['All', 'Pending', 'Signed', 'Rejected'] as const).map((f) => ({ value: f, count: cuenta(f), label: f === 'Pending' ? 'To sign' : f }))} />
      </div>

      <div className={TABLA_MARCO}>
        <div className={cn(TABLA_ENCABEZADO, COLUMNAS, 'hidden md:grid')}>
          <span>Document</span><span>From</span><span>Created</span><span>Status</span><span className="text-right">Actions</span>
        </div>
        {lista.length === 0 ? (
          <EmptyState icon={FileText} title={busqueda ? 'No matches' : 'No documents'} detail={busqueda ? `Nothing matches "${busqueda}".` : 'Documents your clinic shares with you will appear here.'} />
        ) : lista.map((d) => {
          const Icono = d.estado === 'Pending' ? FileSignature : d.estado === 'Rejected' ? FileX : FileText
          return (
            <div key={d.id} className={cn(TABLA_FILA, COLUMNAS, 'min-h-14')}>
              <div className="flex min-w-0 items-center gap-3">
                <span className={cn(CAJA_ICONO, 'size-8')}><Icono className="size-4" /></span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{d.nombre}</p>
                  <p className="text-[11px] text-ink-muted md:hidden">{d.profesional} · {fecha(d.creado)}</p>
                  <Pill tone={TONO_DOCUMENTO[d.estado]} size="sm" className="mt-1 md:hidden">{NOMBRE_ESTADO_DOC[d.estado]}</Pill>
                </div>
              </div>
              <span className="hidden truncate md:block">{d.profesional}</span>
              <span className="hidden md:block">{fecha(d.creado)}</span>
              <span className="hidden md:block"><Pill tone={TONO_DOCUMENTO[d.estado]}>{NOMBRE_ESTADO_DOC[d.estado]}</Pill></span>
              <div className="flex justify-end">
                {d.estado === 'Pending'
                  ? <Button size="sm" onClick={() => navigate(`/documents/${d.id}`)}>Review</Button>
                  : <Button variant="ghost" size="sm" onClick={() => navigate(`/documents/${d.id}`)}><Eye /> View</Button>}
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-[11px] text-ink-muted">Showing {lista.length} of {documentos.length} documents</p>
    </div>
  )
}
