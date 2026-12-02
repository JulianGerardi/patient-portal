import { useState } from 'react'
import { ChevronDown, Pill as PillIcon, Pencil, Plus, Trash2, Activity, HeartPulse, Hospital, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, ICONO_TACHO, TARJETA_PANEL, TARJETA_SELECCIONADA } from '@/lib/estilos'
import { Globo } from '@/components/ui/globo'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Drawer, DrawerActions, DrawerSection } from '@/components/ui/drawer'
import { Field } from '@/components/ui/field'
import { aviso } from '@/components/ui/toaster'
import { usePortal } from '@/data/store'
import { CATEGORIAS, type Categoria, type ItemClinico } from '@/data/portal'

export const ICONO_CATEGORIA: Record<Categoria, LucideIcon> = {
  Medication: PillIcon,
  'Medical conditions': HeartPulse,
  Allergies: Activity,
  'Past surgery and hospitalization': Hospital,
}

const SINGULAR: Record<Categoria, string> = {
  Medication: 'medication',
  'Medical conditions': 'medical condition',
  Allergies: 'allergy',
  'Past surgery and hospitalization': 'surgery or hospitalization',
}

const ROTULO_DETALLE: Record<Categoria, string> = {
  Medication: 'Dose and frequency',
  'Medical conditions': 'Details',
  Allergies: 'Reaction',
  'Past surgery and hospitalization': 'Reason',
}

function ItemDrawer({ cat, item, onClose }: { cat: Categoria; item?: ItemClinico; onClose: () => void }) {
  const { guardarItem } = usePortal()
  const [nombre, setNombre] = useState(item?.nombre ?? '')
  const [detalle, setDetalle] = useState(item?.detalle ?? '')
  const [desde, setDesde] = useState(item?.desde ?? '')
  const [intento, setIntento] = useState(false)
  const guardar = () => {
    setIntento(true)
    if (!nombre.trim()) return
    guardarItem(cat, { id: item?.id ?? crypto.randomUUID(), nombre: nombre.trim(), detalle: detalle.trim(), desde: desde.trim() || '—' })
    aviso.ok(item ? `${nombre.trim()} was updated.` : `${nombre.trim()} was added to ${cat.toLowerCase()}.`)
    onClose()
  }
  return (
    <Drawer
      open
      onClose={onClose}
      title={item ? `Edit ${SINGULAR[cat]}` : `Add ${SINGULAR[cat]}`}
      footer={<DrawerActions onCancel={onClose} onSave={guardar} saveLabel={item ? 'Save changes' : 'Add'} />}
    >
      <DrawerSection title={cat}>
        <div className="grid grid-cols-12 gap-x-4 gap-y-4">
          <div className="col-span-12">
            <Field id="item-nombre" label="Name *" value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus aria-invalid={intento && !nombre.trim()} />
            {intento && !nombre.trim() && <p role="alert" className="mt-1 text-[11px] text-dash-bad-fg">Enter a name.</p>}
          </div>
          <Field id="item-detalle" label={ROTULO_DETALLE[cat]} colSpan="col-span-12 sm:col-span-6" value={detalle} onChange={(e) => setDetalle(e.target.value)} />
          <Field id="item-desde" label="Since" colSpan="col-span-12 sm:col-span-6" placeholder="MM/YYYY" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </div>
      </DrawerSection>
      <p className="mt-6 text-[11px] leading-relaxed text-ink-muted">Your dentist reviews every change at your next visit.</p>
    </Drawer>
  )
}

/** Las cuatro cards de historia clínica del Overview: cada una despliega su lista y deja agregar, editar o borrar. */
export function HistoriaClinica() {
  const { historia, borrarItem, restaurarItem } = usePortal()
  const [abierta, setAbierta] = useState<Categoria | null>(null)
  const [editar, setEditar] = useState<{ cat: Categoria; item?: ItemClinico } | null>(null)

  const borrar = (cat: Categoria, it: ItemClinico) => {
    const i = historia[cat].findIndex((x) => x.id === it.id)
    borrarItem(cat, it.id)
    aviso.ok(`${it.nombre} was removed.`, { label: 'Undo', onClick: () => restaurarItem(cat, it, i) })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {CATEGORIAS.map((cat) => {
        const Icon = ICONO_CATEGORIA[cat]
        const items = historia[cat]
        const activa = abierta === cat
        return (
          <Popover key={cat} open={activa} onOpenChange={(v) => setAbierta(v ? cat : null)}>
            <PopoverTrigger asChild>
              <button type="button" className={cn(TARJETA_PANEL, 'flex w-full items-center gap-2.5 px-4 py-2 text-left transition-colors hover:bg-surface-muted/60', activa && TARJETA_SELECCIONADA)}>
                <span className={cn(CAJA_ICONO, 'size-8')}><Icon className="size-4" /></span>
                <span className="truncate text-[13px] font-semibold text-ink">{cat}</span>
                <Globo n={items.length} texto={['item on record', 'items on record']} sinTooltip className="-ml-1.5 text-[13px]" />
                <ChevronDown className={cn('ml-auto size-4 shrink-0 text-ink-muted transition-transform', activa && 'rotate-180')} />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-[300px] p-1.5">
              <div className="flex flex-col gap-0.5">
                {items.length === 0 && <EmptyState title="Nothing recorded" detail={`Add any ${SINGULAR[cat]} your dentist should know about.`} className="py-6" />}
                {items.map((it) => (
                  <div key={it.id} className="rounded-md px-2.5 py-2 transition-colors hover:bg-surface-muted">
                    <p className="text-[13px] font-semibold break-words text-ink">{it.nombre}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-[11px] text-ink-muted">{it.detalle || '—'}</span>
                      <span className="shrink-0 text-[11px] text-ink-muted">Since: {it.desde}</span>
                      <Button variant="ghost" size="sm" iconOnly aria-label={`Edit ${it.nombre}`} onClick={() => { setAbierta(null); setEditar({ cat, item: it }) }} className="-my-1.5"><Pencil /></Button>
                      <button type="button" aria-label={`Delete ${it.nombre}`} onClick={() => borrar(cat, it)} className={cn(ICONO_TACHO, '-my-1.5')}><Trash2 className="size-4" /></button>
                    </div>
                  </div>
                ))}
                <Button variant="secondary" size="sm" onClick={() => { setAbierta(null); setEditar({ cat }) }} className="mt-1 w-full"><Plus /> Add {SINGULAR[cat]}</Button>
              </div>
            </PopoverContent>
          </Popover>
        )
      })}
      {editar && <ItemDrawer cat={editar.cat} item={editar.item} onClose={() => setEditar(null)} />}
    </div>
  )
}
