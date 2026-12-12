import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, FileText, Signature } from 'lucide-react'
import { Pill } from '@/components/ui/pill'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { DataTable, TextCell, type DataTableColumn } from '@/components/ui/data-table'
import { SearchInput } from '@/components/ui/search-input'
import { EmptyState } from '@/components/ui/empty-state'
import { Card, FilaToque, NOMBRE_ESTADO_DOC, SectionHeader, TONO_DOCUMENTO } from '@/components/portal/piezas'
import { Globo } from '@/components/ui/globo'
import { usePortal } from '@/data/store'
import { fecha, type Documento } from '@/data/portal'

const GRUPOS: [string, Documento['estado'][]][] = [['To sign', ['Pending']], ['Signed', ['Signed']], ['Expired and rejected', ['Expired', 'Rejected']]]

/* La tabla estándar de red-clone (ui/data-table), como Patient Profile › Documents: sin íconos en las filas. */
const COLUMNAS: DataTableColumn<Documento>[] = [
  { key: 'nombre', header: 'Name', locked: true, cell: (d) => <TextCell>{d.nombre}</TextCell> },
  { key: 'profesional', header: 'From', width: 180, hideOnTablet: true, cell: (d) => d.profesional },
  { key: 'formato', header: 'Format', width: 80, hideOnTablet: true, cell: () => 'PDF' },
  { key: 'estado', header: 'Status', width: 140, cell: (d) => <Pill tone={TONO_DOCUMENTO[d.estado]}>{NOMBRE_ESTADO_DOC[d.estado]}</Pill> },
  { key: 'creado', header: 'Created', width: 130, cell: (d) => fecha(d.creado) },
]

export default function Documents() {
  const navigate = useNavigate()
  const { documentos } = usePortal()
  /* Lo que espera firma va primero; después, lo más nuevo. */
  const filas = [...documentos].sort((a, b) => Number(b.estado === 'Pending') - Number(a.estado === 'Pending') || b.creado.localeCompare(a.creado))
  const abrir = (d: Documento) => navigate(`/documents/${d.id}`)
  const [q, setQ] = useState('')
  const coincide = (d: Documento, t: string) => d.nombre.toLowerCase().includes(t.toLowerCase())
  const enCelular = filas.filter((d) => coincide(d, q.trim()))

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Documents" />
      {/* Celular: buscador y los documentos por estado, en listas compactas que se tocan enteras (portal.md, "Celular (8)"). */}
      <div className="flex flex-col gap-5 sm:hidden">
        <SearchInput value={q} onChange={setQ} size="lg" clearable placeholder="Search documents" />
        {enCelular.length === 0 ? <EmptyState icon={FileText} title="No documents found" detail="Try a different document name." /> : GRUPOS.map(([titulo, estados]) => {
          const del = enCelular.filter((d) => estados.includes(d.estado))
          return del.length > 0 && (
            <section key={titulo} aria-label={titulo} className="flex flex-col gap-2">
              <h2 className="flex items-center gap-2 px-1 text-[15px] font-bold text-ink">{titulo} <Globo n={del.length} texto={['document', 'documents']} /></h2>
              <Card className="overflow-hidden">
                <ul className="divide-y divide-line-soft">
                  {del.map((d) => (
                    <li key={d.id}>
                      <FilaToque icon={d.estado === 'Pending' ? Signature : FileText} titulo={d.nombre} onClick={() => abrir(d)}
                        tonoIcono={d.estado === 'Pending' ? 'bg-warn-bg text-attn-fg' : undefined}
                        sub={<><span className="whitespace-nowrap">{d.estado === 'Signed' && d.firmado ? `Signed ${fecha(d.firmado)}` : `Sent ${fecha(d.creado)}`}</span> · <span className="whitespace-nowrap">{d.profesional}</span></>}
                        pill={d.estado !== 'Pending' && d.estado !== 'Signed' && <Pill tone={TONO_DOCUMENTO[d.estado]} size="sm" className="shrink-0">{NOMBRE_ESTADO_DOC[d.estado]}</Pill>} pillAlLado />
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )
        })}
      </div>
      <div className="max-sm:hidden">
      <DataTable
        ariaLabel="Documents"
        columns={COLUMNAS}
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
