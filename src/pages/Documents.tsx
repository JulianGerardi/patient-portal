import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, FileText, Signature } from 'lucide-react'
import { Pill } from '@/components/ui/pill'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { DataTable, TextCell, type DataTableColumn } from '@/components/ui/data-table'
import { SearchInput } from '@/components/ui/search-input'
import { EmptyState } from '@/components/ui/empty-state'
import { NOMBRE_ESTADO_DOC, SectionHeader, TONO_DOCUMENTO, TarjetaDocumento, Vence, porVencimiento } from '@/components/portal/piezas'
import { useMejora } from '@/data/mejoras'
import { usePortal } from '@/data/store'
import { fecha, type Documento } from '@/data/portal'

/* La tabla estándar de red-clone (ui/data-table), como Patient Profile › Documents: sin íconos en las filas. */
const COLUMNAS: DataTableColumn<Documento>[] = [
  { key: 'nombre', header: 'Name', locked: true, cell: (d) => <TextCell>{d.nombre}</TextCell> },
  { key: 'profesional', header: 'From', width: 180, hideOnTablet: true, cell: (d) => d.profesional },
  { key: 'formato', header: 'Format', width: 80, hideOnTablet: true, cell: () => 'PDF' },
  { key: 'estado', header: 'Status', width: 140, cell: (d) => <Pill tone={TONO_DOCUMENTO[d.estado]}>{NOMBRE_ESTADO_DOC[d.estado]}</Pill> },
  { key: 'creado', header: 'Created', width: 130, cell: (d) => fecha(d.creado) },
]

const VENCE: DataTableColumn<Documento> = { key: 'vence', header: 'Due', width: 140, cell: (d) => (d.estado === 'Pending' && d.vence ? <Vence fecha={d.vence} /> : <span className="text-ink-faint">—</span>) }

export default function Documents() {
  const navigate = useNavigate()
  const { documentos } = usePortal()
  /* Lo que espera firma va primero; después, lo más nuevo. */
  const conVence = useMejora('simple')
  const filas = [...documentos].sort((a, b) => Number(b.estado === 'Pending') - Number(a.estado === 'Pending') || (conVence ? porVencimiento(a.vence, b.vence) : 0) || b.creado.localeCompare(a.creado))
  const columnas = conVence ? [...COLUMNAS.slice(0, 4), VENCE, ...COLUMNAS.slice(4)] : COLUMNAS
  const abrir = (d: Documento) => navigate(`/documents/${d.id}`)
  const [q, setQ] = useState('')
  const coincide = (d: Documento, t: string) => d.nombre.toLowerCase().includes(t.toLowerCase())
  const enCelular = filas.filter((d) => coincide(d, q.trim()))

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Documents" />
      {/* En el celular la tabla no entra: las tarjetas del Overview (design-reference/portal.md, "Celular"). */}
      <div className="flex flex-col gap-3 sm:hidden">
        <SearchInput value={q} onChange={setQ} size="lg" clearable placeholder="Search documents" />
        {enCelular.length
          ? enCelular.map((d) => <TarjetaDocumento key={d.id} d={d} verVencido onAbrir={() => abrir(d)} />)
          : <EmptyState icon={FileText} title="No documents found" detail="Try a different document name." />}
      </div>
      <div className="max-sm:hidden">
      <DataTable
        ariaLabel="Documents"
        columns={columnas}
        rows={filas}
        rowKey={(d) => d.id}
        rowLabel={(d) => d.nombre}
        onRowClick={abrir}
        search={{ placeholder: 'Search documents', match: coincide }}
        rowActions={(d) => (
          <DropdownMenuItem onSelect={() => abrir(d)}>
            {d.estado === 'Pending' ? <><Signature className="size-4 shrink-0" /> Review and sign</> : <><Eye className="size-4 shrink-0" /> View</>}
          </DropdownMenuItem>
        )}
        empty={{ icon: FileText, title: 'No documents found', detail: 'Try a different document name.' }}
      />
      </div>
    </div>
  )
}
