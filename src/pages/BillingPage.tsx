import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useQuery, useMutation } from '@apollo/client/react'
import {
  Plus, X, Loader2, FileText, Download, Eye, Trash2,
  ChevronDown, ChevronUp, Receipt
} from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import Pagination from '../components/ui/Pagination'
import { FACTURAS_PAGINADAS_QUERY, FACTURA_QUERY, EMISOR_ACTIVO_QUERY, SERIES_QUERY } from '../graphql/queries/facturas'
import { RESERVAS_POR_HUESPED_QUERY } from '../graphql/queries/reservations'
import { HUESPEDES_QUERY } from '../graphql/queries/guests'
import { GENERAR_FACTURA_MUTATION, CREAR_EMISOR_MUTATION, EDITAR_EMISOR_MUTATION, CREAR_SERIE_MUTATION } from '../graphql/mutations/facturas'
import type { FacturaResponse, FacturaPage, EmisorResponse, SerieResponse, HuespedResponse, ReservaResponse, DetalleResponse, FacturaInput } from '../types/graphql'

const TIPO_FILTERS: { value: string; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'FACTURA', label: 'Factura' },
  { value: 'BOLETA', label: 'Boleta' },
]

const ESTADO_FILTERS: { value: string; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'ACEPTADO', label: 'Aceptado' },
  { value: 'BORRADOR', label: 'Borrador' },
  { value: 'RECHAZADO', label: 'Rechazado' },
  { value: 'ANULADO', label: 'Anulado' },
]

const ESTADO_CFG: Record<string, string> = {
  ACEPTADO: 'bg-emerald-500/15 text-emerald-400',
  BORRADOR: 'bg-yellow-500/15 text-yellow-400',
  RECHAZADO: 'bg-red-500/15 text-red-400',
  ANULADO: 'bg-slate-600/50 text-slate-400',
}

const ESTADO_TXT: Record<string, string> = {
  ACEPTADO: 'Aceptado',
  BORRADOR: 'Borrador',
  RECHAZADO: 'Rechazado',
  ANULADO: 'Anulado',
}

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

interface ItemLine {
  id: string
  descripcion: string
  cantidad: number
  precioUnitario: number
}

export default function BillingPage() {
  const toast = useToast()
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)
  const [tipoF, setTipoF] = useState('TODOS')
  const [estadoF, setEstadoF] = useState('TODOS')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')

  const [showBuilder, setShowBuilder] = useState(false)
  const [detailFactura, setDetailFactura] = useState<FacturaResponse | null>(null)
  const [showConfig, setShowConfig] = useState(false)

  const tipoArg = tipoF === 'TODOS' ? undefined : tipoF
  const estadoArg = estadoF === 'TODOS' ? undefined : estadoF
  const fechaInicioArg = fechaInicio || undefined
  const fechaFinArg = fechaFin || undefined

  const { data, loading, refetch } = useQuery<{ facturasPaginadas: FacturaPage }>(FACTURAS_PAGINADAS_QUERY, {
    variables: { page, size, tipo: tipoArg, estado: estadoArg, fechaInicio: fechaInicioArg, fechaFin: fechaFinArg },
    fetchPolicy: 'network-only',
  })

  const { data: facturaDetalle, loading: detalleLoading } = useQuery<{ factura: FacturaResponse }>(FACTURA_QUERY, {
    variables: { id: detailFactura?.id },
    skip: !detailFactura,
  })

  const [generarMutation] = useMutation<{ generarFactura: FacturaResponse }>(GENERAR_FACTURA_MUTATION, { refetchQueries: ['FacturasPaginadas'] })

  const facturas = data?.facturasPaginadas?.items ?? []
  const totalItems = data?.facturasPaginadas?.totalItems ?? 0
  const totalPages = data?.facturasPaginadas?.totalPages ?? 0

  const handleGenerar = async (input: FacturaInput) => {
    try {
      const res = await generarMutation({ variables: { input } })
      if (!res.data?.generarFactura) throw new Error('No se recibió la factura')
      setShowBuilder(false)
      setDetailFactura(res.data.generarFactura)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al generar factura')
    }
  }

  const handleDownloadXml = async (factura: FacturaResponse) => {
    try {
      const res = await fetch(`/api/facturacion/${factura.id}/xml`)
      if (!res.ok) throw new Error('No disponible')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${factura.numeroComprobante}.xml`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('XML no disponible para esta factura')
    }
  }

  if (loading && facturas.length === 0) return <Loader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Facturación Electrónica</h1>
          <p className="text-slate-400 text-sm mt-0.5">{totalItems} comprobantes emitidos</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowConfig(!showConfig)} className="cursor-pointer flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
            {showConfig ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            Configuración
          </button>
          <button onClick={() => setShowBuilder(true)} className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95">
            <Plus size={15} />Nueva Factura
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select value={tipoF} onChange={e => { setTipoF(e.target.value); setPage(0) }} className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500">
          {TIPO_FILTERS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={estadoF} onChange={e => { setEstadoF(e.target.value); setPage(0) }} className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500">
          {ESTADO_FILTERS.map(e => <option key={e.value} value={e.value}>{e.label}</option>)}
        </select>
        <input value={fechaInicio} onChange={e => { setFechaInicio(e.target.value); setPage(0) }} type="date" className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 [color-scheme:dark]" />
        <input value={fechaFin} onChange={e => { setFechaFin(e.target.value); setPage(0) }} type="date" className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 [color-scheme:dark]" />
        <button onClick={() => refetch({ page, size, tipo: tipoArg, estado: estadoArg, fechaInicio: fechaInicioArg, fechaFin: fechaFinArg })} className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all">
          Filtrar
        </button>
      </div>

      <ConfigSection show={showConfig} />

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700">
              {['Comprobante', 'Tipo', 'Cliente', 'Fecha', 'Total', 'Estado', 'Acciones'].map(h => (
                <th key={h} className="text-left text-xs font-medium text-slate-500 px-5 py-3.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {facturas.map(f => (
              <tr key={f.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <FileText size={13} className="text-slate-500" />
                    <span className="text-white font-semibold text-sm">{f.numeroComprobante}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${f.tipoComprobante === 'FACTURA' ? 'bg-blue-500/15 text-blue-400' : 'bg-purple-500/15 text-purple-400'}`}>
                    {f.tipoComprobante === 'FACTURA' ? 'Factura' : 'Boleta'}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-slate-300 text-sm max-w-48 truncate">{f.clienteRazonSocial || f.clienteNumeroDoc || '-'}</td>
                <td className="px-5 py-3.5 text-slate-400 text-sm">{new Date(f.fechaEmision).toLocaleDateString()}</td>
                <td className="px-5 py-3.5 text-white font-medium text-sm">S/ {f.total.toFixed(2)}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${ESTADO_CFG[f.estado] || ''}`}>
                    {ESTADO_TXT[f.estado] || f.estado}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1">
                    <button onClick={() => setDetailFactura(f)} className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 transition-colors" title="Ver detalle">
                      <Eye size={13} />
                    </button>
                    <button onClick={() => handleDownloadXml(f)} className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 transition-colors" title="Descargar XML">
                      <Download size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {facturas.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center text-slate-500 py-10 text-sm">No hay facturas que coincidan</td>
              </tr>
            )}
          </tbody>
        </table>
        {loading && facturas.length > 0 && (
          <div className="flex items-center justify-center py-3 border-t border-slate-700">
            <Loader2 size={16} className="animate-spin text-amber-500" />
            <span className="text-slate-400 text-xs ml-2">Actualizando...</span>
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} totalItems={totalItems}
          pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
      </div>

      {showBuilder && (
        <InvoiceBuilderModal
          onClose={() => setShowBuilder(false)}
          onGenerate={handleGenerar}
        />
      )}

      {detailFactura && (
        <FacturaDetailModal
          factura={facturaDetalle?.factura ?? detailFactura}
          onClose={() => setDetailFactura(null)}
          onDownloadXml={() => handleDownloadXml(detailFactura)}
          loading={detalleLoading}
        />
      )}
    </div>
  )
}

interface EmisorForm {
  ruc: string; razonSocial: string; nombreComercial: string; direccion: string;
  departamento: string; provincia: string; distrito: string; usuarioSol: string; claveSol: string;
}

function ConfigSection({ show }: { show: boolean }) {
  const toast = useToast()
  const { data, refetch } = useQuery<{ emisorActivo: EmisorResponse }>(EMISOR_ACTIVO_QUERY, { skip: !show })
  const { data: seriesData } = useQuery<{ series: SerieResponse[] }>(SERIES_QUERY, { skip: !show })
  const [crearEmisorMutation] = useMutation(CREAR_EMISOR_MUTATION, { refetchQueries: ['EmisorActivo', 'Series'] })
  const [editarEmisorMutation] = useMutation(EDITAR_EMISOR_MUTATION, { refetchQueries: ['EmisorActivo', 'Series'] })
  const [crearSerieMutation] = useMutation(CREAR_SERIE_MUTATION, { refetchQueries: ['Series'] })
  const [editingEmisor, setEditingEmisor] = useState(false)
  const [form, setForm] = useState<EmisorForm>({ ruc: '', razonSocial: '', nombreComercial: '', direccion: '', departamento: '', provincia: '', distrito: '', usuarioSol: '', claveSol: '' })
  const [serieForm, setSerieForm] = useState({ serie: '', tipoComprobante: 'BOLETA' as 'BOLETA' | 'FACTURA' })

  if (!show) return null

  const emisor: EmisorResponse | undefined = data?.emisorActivo
  const series: SerieResponse[] = seriesData?.series ?? []

  const handleSaveEmisor = async () => {
    try {
      if (emisor) {
        await editarEmisorMutation({ variables: { id: emisor.id, input: { ...form, porcentajeIgv: 10.5 } } })
      } else {
        await crearEmisorMutation({ variables: { input: { ...form, porcentajeIgv: 10.5 } } })
      }
      setEditingEmisor(false)
      refetch()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al guardar emisor')
    }
  }

  const handleCrearSerie = async () => {
    try {
      await crearSerieMutation({ variables: { input: serieForm } })
      setSerieForm({ serie: '', tipoComprobante: 'BOLETA' })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al crear serie')
    }
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 space-y-5">
      <h3 className="text-white font-bold">Configuración</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-3">
          <h4 className="text-slate-400 text-sm font-medium">Emisor</h4>
          {emisor && !editingEmisor ? (
            <div className="bg-slate-900 rounded-xl p-4 space-y-1 text-sm">
              <p className="text-white"><span className="text-slate-400">RUC:</span> {emisor.ruc}</p>
              <p className="text-white"><span className="text-slate-400">Razón Social:</span> {emisor.razonSocial}</p>
              <p className="text-white"><span className="text-slate-400">Dirección:</span> {emisor.direccion || '-'}</p>
              <button onClick={() => { setEditingEmisor(true); setForm({ ruc: emisor.ruc, razonSocial: emisor.razonSocial, nombreComercial: emisor.nombreComercial || '', direccion: emisor.direccion || '', departamento: emisor.departamento || '', provincia: emisor.provincia || '', distrito: emisor.distrito || '', usuarioSol: '', claveSol: '' }) }} className="cursor-pointer mt-2 text-amber-400 hover:text-amber-300 text-xs font-medium">Editar</button>
            </div>
          ) : (
            <div className="bg-slate-900 rounded-xl p-4 space-y-2">
              {(['ruc', 'razonSocial', 'nombreComercial', 'direccion', 'departamento', 'provincia', 'distrito', 'usuarioSol', 'claveSol'] as (keyof EmisorForm)[]).map(f => (
                <input key={f} value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} placeholder={f === 'ruc' ? 'RUC' : f === 'razonSocial' ? 'Razón Social' : f === 'nombreComercial' ? 'Nombre Comercial' : f === 'direccion' ? 'Dirección' : f === 'departamento' ? 'Departamento' : f === 'provincia' ? 'Provincia' : f === 'distrito' ? 'Distrito' : f === 'usuarioSol' ? 'Usuario SOL' : 'Clave SOL'} type={f === 'claveSol' ? 'password' : 'text'} className="w-full bg-slate-800 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500" />
              ))}
              <div className="flex gap-2 mt-2">
                <button onClick={handleSaveEmisor} className="cursor-pointer bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2 rounded-xl">Guardar</button>
                {emisor && <button onClick={() => setEditingEmisor(false)} className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium px-4 py-2 rounded-xl">Cancelar</button>}
              </div>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <h4 className="text-slate-400 text-sm font-medium">Series</h4>
          <div className="space-y-2">
            {series.map(s => (
              <div key={s.id} className="bg-slate-900 rounded-xl px-4 py-2.5 flex items-center justify-between text-sm">
                <span className="text-white font-mono">{s.serie}</span>
                <span className="text-slate-400">Correlativo: {s.correlativo}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.tipoComprobante === 'FACTURA' ? 'bg-blue-500/15 text-blue-400' : 'bg-purple-500/15 text-purple-400'}`}>{s.tipoComprobante === 'FACTURA' ? 'Factura' : 'Boleta'}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={serieForm.serie} onChange={e => setSerieForm({ ...serieForm, serie: e.target.value })} placeholder="Ej: F001" className="flex-1 bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 font-mono" />
            <select value={serieForm.tipoComprobante} onChange={e => setSerieForm({ ...serieForm, tipoComprobante: e.target.value as 'BOLETA' | 'FACTURA' })} className="bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500">
              <option value="BOLETA">Boleta</option>
              <option value="FACTURA">Factura</option>
            </select>
            <button onClick={handleCrearSerie} disabled={!serieForm.serie} className="cursor-pointer bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold px-4 py-2 rounded-xl">+</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function InvoiceBuilderModal({ onClose, onGenerate }: { onClose: () => void; onGenerate: (input: FacturaInput) => void }) {
  const toast = useToast()
  const [step, setStep] = useState(1)
  const [busqueda, setBusqueda] = useState('')
  const [selectedHuesped, setSelectedHuesped] = useState<HuespedResponse | null>(null)
  const [selectedReservas, setSelectedReservas] = useState<string[]>([])
  const [tipoComprobante, setTipoComprobante] = useState<'FACTURA' | 'BOLETA'>('BOLETA')
  const [clienteTipoDoc, setClienteTipoDoc] = useState('')
  const [clienteNumeroDoc, setClienteNumeroDoc] = useState('')
  const [clienteRazonSocial, setClienteRazonSocial] = useState('')
  const [clienteDireccion, setClienteDireccion] = useState('')
  const [generating, setGenerating] = useState(false)

  const { data: huespedesData } = useQuery<{ huespedes: HuespedResponse[] }>(HUESPEDES_QUERY)
  const { data: reservasData } = useQuery<{ reservasPorHuesped: ReservaResponse[] }>(RESERVAS_POR_HUESPED_QUERY, {
    variables: { huespedId: selectedHuesped?.id },
    skip: !selectedHuesped,
  })

  const huespedes: HuespedResponse[] = huespedesData?.huespedes ?? []
  const reservas: ReservaResponse[] = (reservasData?.reservasPorHuesped ?? []).filter(
    (r: ReservaResponse) => r.estado === 'COMPLETADA'
  )

  const [items, setItems] = useState<ItemLine[]>([])
  const [newItemDesc, setNewItemDesc] = useState('')
  const [newItemCantStr, setNewItemCantStr] = useState('1')
  const [newItemPriceStr, setNewItemPriceStr] = useState('')

  const filteredHuespedes = busqueda
    ? huespedes.filter(h => {
        const q = busqueda.toLowerCase()
        return h.nombre.toLowerCase().includes(q) || h.apellido.toLowerCase().includes(q) || h.numeroDocumento.includes(q)
      })
    : huespedes

  const buildAutoItems = (selectedIds: string[], reservasList: ReservaResponse[]) => {
    const autoItems: ItemLine[] = []
    reservasList.forEach(r => {
      if (selectedIds.includes(r.id) && r.totalPagar) {
        autoItems.push({
          id: `res-${r.id}`,
          descripcion: `Hospedaje Hab ${r.habitacionNumero} (${new Date(r.checkIn).toLocaleDateString()} - ${new Date(r.checkOut).toLocaleDateString()})`,
          cantidad: 1,
          precioUnitario: r.totalPagar,
        })
      }
    })
    return autoItems
  }

  const handleReservaToggle = (reservaId: string) => {
    const newReservas = selectedReservas.includes(reservaId)
      ? selectedReservas.filter(id => id !== reservaId)
      : [...selectedReservas, reservaId]
    setSelectedReservas(newReservas)
    setItems(buildAutoItems(newReservas, reservas))
  }

  const subtotal = items.reduce((s, i) => s + i.cantidad * i.precioUnitario, 0)
  const opGravadas = subtotal / 1.105
  const igv = subtotal - opGravadas

  const handleGenerate = async () => {
    if (items.length === 0) { toast.error('Agregue al menos un item'); return }
    if (tipoComprobante === 'FACTURA' && !clienteNumeroDoc) { toast.error('Ingrese RUC para factura'); return }
    setGenerating(true)
    try {
      const reservaIds = selectedHuesped ? reservas.filter(r => selectedReservas.includes(r.id)).map(r => r.id) : []
      const input: FacturaInput = {
        tipoComprobante,
        clienteId: selectedHuesped?.id,
        reservaIds: reservaIds.length > 0 ? reservaIds : undefined,
        itemsExtra: items
          .filter(i => i.id.startsWith('manual-'))
          .map(i => ({
            descripcion: i.descripcion,
            cantidad: i.cantidad,
            precioUnitario: i.precioUnitario,
          })),
      }
      if (tipoComprobante === 'FACTURA') {
        input.clienteTipoDoc = clienteTipoDoc || undefined
        input.clienteNumeroDoc = clienteNumeroDoc
        input.clienteRazonSocial = clienteRazonSocial
        input.clienteDireccion = clienteDireccion || undefined
      }
      await onGenerate(input)
    } finally { setGenerating(false) }
  }

  const addManualItem = () => {
    if (!newItemDesc || !newItemPriceStr || Number(newItemPriceStr) <= 0) return
    setItems([...items, { id: `manual-${Date.now()}`, descripcion: newItemDesc, cantidad: Number(newItemCantStr) || 1, precioUnitario: Number(newItemPriceStr) || 0 }])
    setNewItemDesc(''); setNewItemCantStr('1'); setNewItemPriceStr('')
  }

  const removeItem = (id: string) => setItems(items.filter(i => i.id !== id))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-2xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold text-lg">Nueva Factura</h3>
          <button onClick={onClose} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        {/* Steps indicator */}
        <div className="flex gap-1 mb-5">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`flex-1 h-1.5 rounded-full ${step >= s ? 'bg-amber-500' : 'bg-slate-700'}`} />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm font-medium">Paso 1: Seleccionar Cliente</p>
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar por nombre, apellido o DNI..." className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500" />
            <div className="max-h-48 overflow-y-auto space-y-1">
              {filteredHuespedes.map(h => (
                <button key={h.id} onClick={() => { setSelectedHuesped(h); setClienteNumeroDoc(h.numeroDocumento); setClienteRazonSocial(`${h.nombre} ${h.apellido}`); setBusqueda('') }} className={`cursor-pointer w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors ${selectedHuesped?.id === h.id ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'text-slate-300 hover:bg-slate-700 border border-transparent'}`}>
                  <span className="font-medium">{h.nombre} {h.apellido}</span>
                  <span className="text-slate-500 ml-2">{h.tipoDocumento}: {h.numeroDocumento}</span>
                </button>
              ))}
            </div>
            {selectedHuesped && (
              <div className="bg-slate-900 rounded-xl p-3">
                <p className="text-white text-sm font-medium">{selectedHuesped.nombre} {selectedHuesped.apellido}</p>
                <p className="text-slate-400 text-xs">{selectedHuesped.tipoDocumento}: {selectedHuesped.numeroDocumento}</p>
              </div>
            )}
            <div className="flex gap-3 mt-4">
              <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl">Cancelar</button>
              <button onClick={() => setStep(2)} disabled={!selectedHuesped} className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2.5 rounded-xl">Continuar</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm font-medium">Paso 2: Seleccionar Reservas (completadas, opcional)</p>
            <div className="max-h-48 overflow-y-auto space-y-1">
              {reservas.map(r => (
                <label key={r.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-700/50 cursor-pointer transition-colors">
                  <input type="checkbox" checked={selectedReservas.includes(r.id)} onChange={() => handleReservaToggle(r.id)} className="accent-amber-500" />
                  <div className="flex-1">
                    <p className="text-white text-sm">Hab {r.habitacionNumero}</p>
                    <p className="text-slate-500 text-xs">{new Date(r.checkIn).toLocaleDateString()} → {new Date(r.checkOut).toLocaleDateString()}</p>
                  </div>
                  <span className="text-amber-400 font-medium text-sm">S/ {r.totalPagar?.toFixed(2)}</span>
                </label>
              ))}
              {reservas.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No hay reservas completadas sin facturar</p>}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(1)} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl">Atrás</button>
              <button onClick={() => setStep(3)} className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold py-2.5 rounded-xl">Continuar</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm font-medium">Paso 3: Editar Items</p>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {items.map(i => (
                <div key={i.id} className="flex items-center gap-2 bg-slate-900 rounded-xl px-3 py-2">
                  <span className="flex-1 text-white text-sm truncate">{i.descripcion}</span>
                  <span className="text-slate-400 text-xs w-8 text-center">x{i.cantidad}</span>
                  <span className="text-amber-400 text-sm font-medium w-20 text-right">S/ {i.precioUnitario.toFixed(2)}</span>
                  <button onClick={() => removeItem(i.id)} className="cursor-pointer text-red-400 hover:text-red-300 p-1"><Trash2 size={12} /></button>
                </div>
              ))}
              {items.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No hay items. Agregue manualmente.</p>}
            </div>
            <div className="flex gap-2">
              <input value={newItemDesc} onChange={e => setNewItemDesc(e.target.value)} placeholder="Descripción del item" className="flex-1 bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500" />
              <input value={newItemCantStr} onChange={e => setNewItemCantStr(e.target.value)} type="number" min={1} className="w-16 bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-2 py-2 focus:outline-none focus:border-amber-500 text-center" />
              <input value={newItemPriceStr} onChange={e => setNewItemPriceStr(e.target.value)} type="number" min={0} step={0.01} placeholder="Precio" className="w-24 bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500" />
              <button onClick={addManualItem} className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium px-3 py-2 rounded-xl">+</button>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(2)} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl">Atrás</button>
              <button onClick={() => setStep(4)} className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold py-2.5 rounded-xl">Continuar</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <p className="text-slate-400 text-sm font-medium">Paso 4: Tipo de Comprobante</p>
            <div className="flex gap-3">
              <button onClick={() => setTipoComprobante('BOLETA')} className={`cursor-pointer flex-1 py-3 rounded-xl text-sm font-semibold border transition-all ${tipoComprobante === 'BOLETA' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' : 'bg-slate-900 text-slate-400 border-slate-600 hover:border-slate-500'}`}>Boleta</button>
              <button onClick={() => setTipoComprobante('FACTURA')} className={`cursor-pointer flex-1 py-3 rounded-xl text-sm font-semibold border transition-all ${tipoComprobante === 'FACTURA' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' : 'bg-slate-900 text-slate-400 border-slate-600 hover:border-slate-500'}`}>Factura</button>
            </div>
            {tipoComprobante === 'FACTURA' && (
              <div className="space-y-2">
                <input value={clienteNumeroDoc} onChange={e => { setClienteNumeroDoc(e.target.value); setClienteTipoDoc(e.target.value.length === 11 ? '6' : '1') }} placeholder="RUC / N° Documento" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500" />
                <input value={clienteRazonSocial} onChange={e => setClienteRazonSocial(e.target.value)} placeholder="Razón Social" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500" />
                <input value={clienteDireccion} onChange={e => setClienteDireccion(e.target.value)} placeholder="Dirección" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500" />
              </div>
            )}
            <div className="bg-slate-900 rounded-xl p-4 space-y-1">
              <div className="flex justify-between text-sm"><span className="text-slate-400">Items:</span><span className="text-white">{items.length}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">Op. Gravadas:</span><span className="text-slate-300">S/ {opGravadas.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">IGV 10.5%:</span><span className="text-slate-300">S/ {igv.toFixed(2)}</span></div>
              <div className="flex justify-between text-lg font-bold mt-1"><span className="text-white">TOTAL:</span><span className="text-amber-400">S/ {subtotal.toFixed(2)}</span></div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(3)} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl">Atrás</button>
              <button onClick={handleGenerate} disabled={generating} className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2">
                {generating ? <Loader2 size={15} className="animate-spin" /> : <Receipt size={15} />}
                {generating ? 'Generando...' : 'Emitir Comprobante'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const ESTADO_BADGE: Record<string, { label: string; cls: string }> = {
  ACEPTADO: { label: 'Aceptado', cls: 'bg-emerald-500/15 text-emerald-400' },
  RECHAZADO: { label: 'Rechazado', cls: 'bg-red-500/15 text-red-400' },
  BORRADOR: { label: 'Borrador', cls: 'bg-yellow-500/15 text-yellow-400' },
  ANULADO: { label: 'Anulado', cls: 'bg-slate-600/30 text-slate-400' },
}

function numeroALetras(num: number): string {
  const unidades = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE']
  const decenas = ['', '', 'VEINTI', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA']
  const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS']

  const entero = Math.floor(num)
  const decimal = Math.round((num - entero) * 100)

  function convertir(n: number): string {
    if (n === 0) return 'CERO'
    if (n <= 20) return unidades[n]
    if (n < 30) return n === 20 ? 'VEINTE' : 'VEINTI' + unidades[n - 20]
    if (n < 100) {
      const d = Math.floor(n / 10)
      const u = n % 10
      return decenas[d] + (u > 0 ? (d >= 3 ? ' Y ' : '') + unidades[u] : '')
    }
    if (n < 1000) {
      const c = Math.floor(n / 100)
      const r = n % 100
      if (n === 100) return 'CIEN'
      return centenas[c] + (r > 0 ? ' ' + convertir(r) : '')
    }
    if (n < 1000000) {
      const m = Math.floor(n / 1000)
      const r = n % 1000
      return (m === 1 ? 'MIL' : convertir(m) + ' MIL') + (r > 0 ? ' ' + convertir(r) : '')
    }
    if (n < 1000000000) {
      const m = Math.floor(n / 1000000)
      const r = n % 1000000
      return (m === 1 ? 'UN MILLÓN' : convertir(m) + ' MILLONES') + (r > 0 ? ' ' + convertir(r) : '')
    }
    return ''
  }

  const enteroLetras = entero === 0 ? 'CERO' : convertir(entero)
  return `${enteroLetras} CON ${String(decimal).padStart(2, '0')}/100 SOLES`
}

function DocumentoComprobante({ factura, formato, badge, totalLetras }: { factura: FacturaResponse; formato: 'ticket' | 'a4'; badge: { label: string; cls: string }; totalLetras: string }) {
  if (formato === 'ticket') {
    return (
      <div className="ticket-doc" style={{ padding: '3mm 2.5mm 4mm' }}>
        <p className="t-title">{factura.emisorRazonSocial || 'EMPRESA'}</p>
        <p style={{ textAlign: 'center', fontSize: '9px', color: '#555', margin: '0 0 2px' }}>RUC: {factura.emisorRuc}</p>
        <p className="t-title">{factura.tipoComprobante === 'FACTURA' ? 'FACTURA ELECTRÓNICA' : 'BOLETA ELECTRÓNICA'}</p>
        <p className="t-serie">{factura.numeroComprobante}</p>

        <div className="t-info">
          <div><span className="lbl">FECHA:</span> {new Date(factura.fechaEmision).toLocaleDateString()}</div>
          <div><span className="lbl">{factura.clienteTipoDoc === '6' ? 'RUC' : 'DNI'}:</span> {factura.clienteNumeroDoc || '-'}</div>
          <div><span className="lbl">CLIENTE:</span> {factura.clienteRazonSocial || '-'}</div>
          {factura.clienteDireccion && <div><span className="lbl">DIRECCIÓN:</span> {factura.clienteDireccion}</div>}
          <div><span className="lbl">PAGO:</span> {factura.metodoPago || '-'}</div>
        </div>

        <hr className="t-line" />

        <table>
          <thead>
            <tr>
              <th style={{ width: '10%', textAlign: 'center' }}>CANT</th>
              <th className="col-prod">PRODUCTO</th>
              <th style={{ width: '22%', textAlign: 'right' }}>V.U.</th>
              <th style={{ width: '22%', textAlign: 'right' }}>SUB</th>
            </tr>
          </thead>
          <tbody>
            {(factura.items ?? []).map((d: DetalleResponse) => (
              <tr key={d.id}>
                <td style={{ textAlign: 'center' }}>{d.cantidad}</td>
                <td>{d.descripcion}</td>
                <td style={{ textAlign: 'right' }}>{d.valorUnitario?.toFixed(2)}</td>
                <td style={{ textAlign: 'right' }}>{(d.importeTotal ?? 0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="t-totals">
          <div className="row"><span className="lbl">OP. GRAVADAS:</span><span className="val">{factura.opGravadas.toFixed(2)}</span></div>
          <div className="row"><span className="lbl">IGV (10.5%):</span><span className="val">{factura.igv.toFixed(2)}</span></div>
          <div className="row row-total"><span className="lbl">IMPORTE TOTAL:</span><span className="val">{factura.total.toFixed(2)}</span></div>
        </div>

        <p className="t-letras">{totalLetras}</p>

        <hr className="t-line" />

        <div className="t-footer">
          <div className="rep">Representación impresa de {factura.tipoComprobante === 'FACTURA' ? 'Factura' : 'Boleta'} Electrónica</div>
          {factura.codigoSunat && <div>Código SUNAT: {factura.codigoSunat}</div>}
          {factura.mensajeSunat && <div>{factura.mensajeSunat}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className="a4-doc" style={{ padding: '6mm 15mm' }}>
      <div className="a4-header">
        <div className="brand">
          <h1>{factura.emisorRazonSocial || 'EMPRESA'}</h1>
          <p>RUC: {factura.emisorRuc}</p>
        </div>
        <div className="title">
          <h2>{factura.tipoComprobante === 'FACTURA' ? 'FACTURA ELECTRÓNICA' : 'BOLETA ELECTRÓNICA'}</h2>
          <div className="serie">{factura.numeroComprobante}</div>
        </div>
      </div>

      <div className="a4-info">
        <div>
          <p><span className="label">Cliente:</span> {factura.clienteRazonSocial || '-'}</p>
          <p><span className="label">{factura.clienteTipoDoc === '6' ? 'RUC' : 'DNI'}:</span> {factura.clienteNumeroDoc || '-'}</p>
          {factura.clienteDireccion && <p><span className="label">Dirección:</span> {factura.clienteDireccion}</p>}
        </div>
        <div style={{ textAlign: 'right' }}>
          <p><span className="label">Fecha Emisión:</span> {new Date(factura.fechaEmision).toLocaleDateString()}</p>
          {factura.fechaVencimiento && <p><span className="label">Vencimiento:</span> {new Date(factura.fechaVencimiento).toLocaleDateString()}</p>}
          {factura.metodoPago && <p><span className="label">Forma Pago:</span> {factura.metodoPago}</p>}
          <p style={{ marginTop: 4 }}><span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}>{badge.label}</span></p>
        </div>
      </div>

      <table className="a4-table">
        <thead>
          <tr>
            <th style={{ width: '5%', textAlign: 'center' }}>#</th>
            <th style={{ width: '45%' }}>Descripción</th>
            <th style={{ width: '8%', textAlign: 'center' }}>Cant.</th>
            <th style={{ width: '14%', textAlign: 'right' }}>Valor Unit.</th>
            <th style={{ width: '12%', textAlign: 'right' }}>IGV</th>
            <th style={{ width: '16%', textAlign: 'right' }}>Importe</th>
          </tr>
        </thead>
        <tbody>
          {(factura.items ?? []).map((d: DetalleResponse) => (
            <tr key={d.id}>
              <td style={{ textAlign: 'center' }}>{d.item}</td>
              <td>{d.descripcion}</td>
              <td style={{ textAlign: 'center' }}>{d.cantidad}</td>
              <td style={{ textAlign: 'right' }}>S/ {d.valorUnitario?.toFixed(2)}</td>
              <td style={{ textAlign: 'right' }}>S/ {d.igv?.toFixed(2)}</td>
              <td style={{ textAlign: 'right' }}>S/ {d.importeTotal?.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="a4-totals">
        <tbody>
          <tr><td style={{ width: '72%' }}></td><td style={{ width: '14%', fontWeight: 600 }}>Op. Gravadas:</td><td style={{ width: '14%', textAlign: 'right' }}>S/ {factura.opGravadas.toFixed(2)}</td></tr>
          <tr><td></td><td style={{ fontWeight: 600 }}>I.G.V. (10.5%):</td><td style={{ textAlign: 'right' }}>S/ {factura.igv.toFixed(2)}</td></tr>
          <tr className="line-double"><td></td><td style={{ fontWeight: 800, fontSize: '9.5pt', paddingTop: 6 }}>TOTAL</td><td style={{ textAlign: 'right', fontWeight: 800, fontSize: '9.5pt', paddingTop: 6 }}>S/ {factura.total.toFixed(2)}</td></tr>
        </tbody>
      </table>

      <div className="a4-letras"><span>{totalLetras}</span></div>

      <div className="a4-footer">
        <p>Representación impresa de {factura.tipoComprobante === 'FACTURA' ? 'Factura' : 'Boleta'} Electrónica</p>
        {factura.codigoSunat && <p>Código SUNAT: {factura.codigoSunat}</p>}
        {factura.mensajeSunat && <p>{factura.mensajeSunat}</p>}
      </div>
    </div>
  )
}

function FacturaDetailModal({ factura, onClose, onDownloadXml, loading }: { factura: FacturaResponse; onClose: () => void; onDownloadXml: () => void; loading?: boolean }) {
  const [formato, setFormato] = useState<'ticket' | 'a4'>('a4')
  const badge = ESTADO_BADGE[factura.estado] || ESTADO_BADGE.BORRADOR
  const totalLetras = numeroALetras(factura.total)

  if (loading) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )

  const handlePrint = () => {
    document.body.classList.add(`format-${formato}`)
    window.print()
    document.body.classList.remove(`format-${formato}`)
  }

  const printRoot = typeof document !== 'undefined' ? document.getElementById('print-root') : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 rounded-2xl p-0 w-full max-w-3xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-slate-800 z-10 flex items-center justify-between p-4 border-b border-slate-700 no-print">
          <div className="flex items-center gap-1.5">
            <button onClick={() => setFormato('ticket')} className={`cursor-pointer flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${formato === 'ticket' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
              <Receipt size={13} /> Ticket
            </button>
            <button onClick={() => setFormato('a4')} className={`cursor-pointer flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${formato === 'a4' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
              <FileText size={13} /> A4
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handlePrint} className="cursor-pointer bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-2">
              <Download size={14} /> Imprimir
            </button>
            <button onClick={onDownloadXml} className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium px-4 py-2 rounded-xl flex items-center gap-2">
              <FileText size={14} /> XML
            </button>
            <button onClick={onClose} className="cursor-pointer text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
          </div>
        </div>

        {/* Vista previa dentro del modal: solo para pantalla, no participa en la impresión. */}
        <div className={`bg-white rounded-b-2xl formato-${formato}`}>
          <DocumentoComprobante factura={factura} formato={formato} badge={badge} totalLetras={totalLetras} />
        </div>
      </div>

      {/*
        Copia exclusiva para impresión, renderizada por portal directamente en
        #print-root (hermano de #root en index.html), fuera del árbol de Layout.
        Así ninguna altura de ancestros (min-h-screen, sidebar, tabla, etc.) se
        cuela en la paginación y solo sale una hoja por comprobante.
      */}
      {printRoot && createPortal(
        <div className={`print-area bg-white formato-${formato}`}>
          <DocumentoComprobante factura={factura} formato={formato} badge={badge} totalLetras={totalLetras} />
        </div>,
        printRoot
      )}
    </div>
  )
}
