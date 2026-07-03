import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import {
  DollarSign, TrendingUp, TrendingDown, Lock, Unlock,
  X, Loader2, Clock, Eye,
} from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import { useAuth } from '../auth/useAuth'
import { CAJA_ABIERTA_QUERY, MOVIMIENTOS_CAJA_QUERY, RESUMEN_CAJA_QUERY, CAJAS_POR_FECHA_PAGINADAS_QUERY } from '../graphql/queries/caja'
import { EMPLEADOS_QUERY } from '../graphql/queries/staff'
import { ABRIR_CAJA_MUTATION, CERRAR_CAJA_MUTATION, REGISTRAR_EGRESO_MUTATION } from '../graphql/mutations/caja'
import Pagination from '../components/ui/Pagination'
import type { CajaResponse, MovimientoResponse, CajaPage, Empleado } from '../types/graphql'

const ESTADO_TXT: Record<string, string> = {
  ABIERTA: 'Abierta',
  CERRADA: 'Cerrada',
}

const TURNO_TXT: Record<string, string> = {
  DIA: 'Turno Día',
  NOCHE: 'Turno Noche',
}

const TIPO_CFG: Record<string, { label: string, bg: string, txt: string }> = {
  INGRESO: { label: 'Ingreso', bg: 'bg-emerald-500/15', txt: 'text-emerald-400' },
  EGRESO: { label: 'Egreso', bg: 'bg-red-500/15', txt: 'text-red-400' },
}

function formatFecha(iso: string) {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function formatHora(iso: string) {
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

export default function CajaPage() {
  const toast = useToast()
  const { user } = useAuth()
  const { data: empleadosData } = useQuery<{ empleados: Empleado[] }>(EMPLEADOS_QUERY)
  const empleado = empleadosData?.empleados?.find(e => e.usuario?.username === user?.username)
  const empleadoId = empleado?.id ?? ''

  const [showAbrirModal, setShowAbrirModal] = useState(false)
  const [showEgresoModal, setShowEgresoModal] = useState(false)
  const [showCerrarModal, setShowCerrarModal] = useState(false)
  const [showHistorial, setShowHistorial] = useState(false)
  const [cajaSeleccionada, setCajaSeleccionada] = useState<CajaResponse | null>(null)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)
  const [fechaInicio, setFechaInicio] = useState(() => {
    const d = new Date(); d.setDate(1)
    return d.toISOString().split('T')[0]
  })
  const [fechaFin, setFechaFin] = useState(() => new Date().toISOString().split('T')[0])

  const { data: cajaData, loading: cajaLoading } = useQuery<{ cajaAbierta: CajaResponse }>(
    CAJA_ABIERTA_QUERY,
    { variables: { empleadoId }, fetchPolicy: 'network-only' }
  )

  const cajaActiva = cajaData?.cajaAbierta

  const { data: movData, loading: movLoading } = useQuery<{ movimientosDeCaja: MovimientoResponse[] }>(
    MOVIMIENTOS_CAJA_QUERY,
    { variables: { cajaId: cajaActiva?.id || 0 }, skip: !cajaActiva || cajaActiva.estado !== 'ABIERTA', fetchPolicy: 'network-only' }
  )

  const { data: historialData, loading: histLoading } = useQuery<{ cajasPorFechaPaginado: CajaPage }>(
    CAJAS_POR_FECHA_PAGINADAS_QUERY,
    { variables: { inicio: fechaInicio, fin: fechaFin, page, size }, skip: !showHistorial, fetchPolicy: 'network-only' }
  )

  const { data: resumenData } = useQuery<{ resumenCaja: { totalCajas: number; cajasAbiertas: number; totalIngresos: number; totalEgresos: number; saldoTotal: number } }>(
    RESUMEN_CAJA_QUERY,
    { variables: { inicio: fechaInicio, fin: fechaFin }, skip: !showHistorial }
  )

  const [abrirCajaMutation] = useMutation(ABRIR_CAJA_MUTATION, { refetchQueries: ['CajaAbierta'] })
  const [cerrarCajaMutation] = useMutation(CERRAR_CAJA_MUTATION, { refetchQueries: ['CajaAbierta', 'CajasPorFecha', 'ResumenCaja', 'CajasPorFechaPaginado'] })
  const [registrarEgresoMutation] = useMutation(REGISTRAR_EGRESO_MUTATION, { refetchQueries: ['MovimientosDeCaja'] })

  const movimientos = movData?.movimientosDeCaja ?? []
  const historial = historialData?.cajasPorFechaPaginado?.items ?? []
  const historialTotalItems = historialData?.cajasPorFechaPaginado?.totalItems ?? 0
  const historialTotalPages = historialData?.cajasPorFechaPaginado?.totalPages ?? 0
  const resumen = resumenData?.resumenCaja

  const totalIngresos = movimientos.filter(m => m.tipo === 'INGRESO').reduce((a, b) => a + b.monto, 0)
  const totalEgresos = movimientos.filter(m => m.tipo === 'EGRESO').reduce((a, b) => a + b.monto, 0)
  const saldoActual = (cajaActiva?.montoInicial ?? 0) + totalIngresos - totalEgresos

  const handleAbrirCaja = async (montoInicial: number) => {
    try {
      await abrirCajaMutation({ variables: { empleadoId, montoInicial } })
      setShowAbrirModal(false)
      toast.success('Caja abierta correctamente')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al abrir caja')
    }
  }

  const handleCerrarCaja = async (montoFinal: number) => {
    try {
      await cerrarCajaMutation({ variables: { id: cajaActiva?.id, montoFinal } })
      setShowCerrarModal(false)
      toast.success('Caja cerrada correctamente')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al cerrar caja')
    }
  }

  const handleEgreso = async (monto: number, concepto: string) => {
    try {
      await registrarEgresoMutation({ variables: { input: { cajaId: cajaActiva?.id, monto, concepto } } })
      setShowEgresoModal(false)
      toast.success('Egreso registrado')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al registrar egreso')
    }
  }

  if (cajaLoading) return <Loader />

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Caja</h1>
          <p className="text-slate-400 text-sm mt-0.5">Gestión de turnos y movimientos de caja</p>
        </div>
        <button
          onClick={() => setShowHistorial(!showHistorial)}
          className={`cursor-pointer flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-xl transition-all active:scale-95 ${showHistorial ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' : 'bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600'}`}
        >
          <Clock size={15} /> Historial
        </button>
      </div>

      {/* Banner */}
      {cajaActiva && cajaActiva.estado === 'ABIERTA' ? (
        <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-5">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <Unlock size={22} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-white font-bold text-lg">{cajaActiva.codigo}</h3>
                  <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full font-medium">{TURNO_TXT[cajaActiva.turno] || cajaActiva.turno}</span>
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    En vivo
                  </span>
                </div>
                <p className="text-slate-400 text-sm mt-0.5">
                  Cajero: {cajaActiva.empleadoNombre} · Apertura: {formatFecha(cajaActiva.fechaApertura)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowEgresoModal(true)} className="cursor-pointer flex items-center gap-1.5 px-3.5 py-2 bg-red-500/80 hover:bg-red-500 text-white text-sm font-medium rounded-xl transition-all active:scale-95">
                <TrendingDown size={15} /> Egreso
              </button>
              <button onClick={() => setShowCerrarModal(true)} className="cursor-pointer flex items-center gap-1.5 px-3.5 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-xl transition-all active:scale-95">
                <Lock size={15} /> Cerrar
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-700 rounded-xl flex items-center justify-center flex-shrink-0">
                <Lock size={22} className="text-slate-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">Sin turno activo</h3>
                <p className="text-slate-400 text-sm">Abre un turno para comenzar a registrar movimientos</p>
              </div>
            </div>
            <button onClick={() => setShowAbrirModal(true)} className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95">
              <Unlock size={16} /> Abrir Caja
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {cajaActiva && cajaActiva.estado === 'ABIERTA' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Monto Inicial', value: cajaActiva.montoInicial, icon: DollarSign, color: 'text-slate-300', bg: 'bg-slate-800 border-slate-700' },
            { label: 'Total Ingresos', value: totalIngresos, icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/5 border-emerald-500/20' },
            { label: 'Total Egresos', value: totalEgresos, icon: TrendingDown, color: 'text-red-400', bg: 'bg-red-500/5 border-red-500/20' },
            { label: 'Saldo Actual', value: saldoActual, icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-500/5 border-amber-500/20' },
          ].map(card => {
            const Icon = card.icon
            return (
              <div key={card.label} className={`${card.bg} border rounded-xl p-4`}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={15} className={card.color} />
                  <span className="text-xs font-medium text-slate-500">{card.label}</span>
                </div>
                <p className={`text-2xl font-bold ${card.color}`}>S/ {card.value.toFixed(2)}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Movements Table */}
      {cajaActiva && cajaActiva.estado === 'ABIERTA' && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
            <h2 className="text-sm font-semibold text-white">Movimientos del Turno</h2>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              En tiempo real
            </div>
          </div>
          {movLoading ? (
            <div className="p-6 flex justify-center"><Loader2 size={20} className="animate-spin text-amber-500" /></div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  {['Hora', 'Tipo', 'Concepto', 'Reserva', 'Monto'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-slate-500 px-5 py-3.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {movimientos.map(mov => {
                  const cfg = TIPO_CFG[mov.tipo] || { label: mov.tipo, bg: 'bg-slate-600/30', txt: 'text-slate-300' }
                  return (
                    <tr key={mov.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                      <td className="px-5 py-3.5 text-slate-400 text-xs font-mono">{formatHora(mov.fecha)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.txt}`}>
                          {mov.tipo === 'INGRESO' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                          {cfg.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-300 text-sm">{mov.concepto}</td>
                      <td className="px-5 py-3.5 text-slate-500 text-xs font-mono">{mov.reservaId ? `#${mov.reservaId}` : '—'}</td>
                      <td className={`px-5 py-3.5 text-sm font-semibold ${mov.tipo === 'INGRESO' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {mov.tipo === 'INGRESO' ? '+' : '-'} S/ {mov.monto.toFixed(2)}
                      </td>
                    </tr>
                  )
                })}
                {movimientos.length === 0 && (
                  <tr><td colSpan={5} className="text-center text-slate-500 py-10 text-sm">No hay movimientos en este turno</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Historial Section */}
      {showHistorial && (
        <div className="space-y-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-sm font-semibold text-white mr-2">Resumen del Período</h2>
              <div className="flex items-center gap-2">
                <input type="date" value={fechaInicio} onChange={e => setFechaInicio(e.target.value)}
                  className="bg-slate-900 border border-slate-600 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-500" />
                <span className="text-slate-500 text-xs">a</span>
                <input type="date" value={fechaFin} onChange={e => setFechaFin(e.target.value)}
                  className="bg-slate-900 border border-slate-600 text-white text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-500" />
              </div>
            </div>
            {resumen && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
                {[
                  { label: 'Total Cajas', value: resumen.totalCajas, color: 'text-white' },
                  { label: 'Abiertas', value: resumen.cajasAbiertas, color: 'text-emerald-400' },
                  { label: 'Ingresos', value: resumen.totalIngresos, color: 'text-emerald-400', prefix: 'S/ ' },
                  { label: 'Egresos', value: resumen.totalEgresos, color: 'text-red-400', prefix: 'S/ ' },
                  { label: 'Saldo Neto', value: resumen.saldoTotal, color: 'text-amber-400', prefix: 'S/ ' },
                ].map(c => (
                  <div key={c.label} className="bg-slate-900 rounded-lg p-3 text-center">
                    <p className="text-xs text-slate-500 mb-1">{c.label}</p>
                    <p className={`text-lg font-bold ${c.color}`}>{c.prefix || ''}{typeof c.value === 'number' ? c.value.toFixed(2) : c.value}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-700">
              <h2 className="text-sm font-semibold text-white">Historial de Cajas</h2>
            </div>
            {histLoading ? (
              <div className="p-6 flex justify-center"><Loader2 size={20} className="animate-spin text-amber-500" /></div>
            ) : (
              <>
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      {['Código', 'Cajero', 'Turno', 'Apertura', 'Cierre', 'Monto Inicial', 'Estado', ''].map(h => (
                        <th key={h} className="text-left text-xs font-medium text-slate-500 px-5 py-3.5">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {historial.map(caja => (
                      <tr key={caja.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors cursor-pointer" onClick={() => setCajaSeleccionada(caja)}>
                        <td className="px-5 py-3.5 text-white font-semibold text-sm">{caja.codigo}</td>
                        <td className="px-5 py-3.5 text-slate-300 text-sm">{caja.empleadoNombre}</td>
                        <td className="px-5 py-3.5 text-slate-400 text-xs">{TURNO_TXT[caja.turno] || caja.turno}</td>
                        <td className="px-5 py-3.5 text-slate-400 text-xs font-mono">{formatFecha(caja.fechaApertura)}</td>
                        <td className="px-5 py-3.5 text-slate-400 text-xs font-mono">{caja.fechaCierre ? formatFecha(caja.fechaCierre) : '—'}</td>
                        <td className="px-5 py-3.5 text-slate-300 text-sm font-medium">S/ {caja.montoInicial.toFixed(2)}</td>
                        <td className="px-5 py-3.5">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${caja.estado === 'ABIERTA' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-600/30 text-slate-400'}`}>
                            {ESTADO_TXT[caja.estado] || caja.estado}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <button className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 transition-colors">
                            <Eye size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {historial.length === 0 && (
                      <tr><td colSpan={8} className="text-center text-slate-500 py-10 text-sm">No hay cajas en este período</td></tr>
                    )}
                  </tbody>
                </table>
                <Pagination page={page} totalPages={historialTotalPages} totalItems={historialTotalItems}
                  pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal: Abrir Caja */}
      {showAbrirModal && (
        <AbrirCajaModal
          onClose={() => setShowAbrirModal(false)}
          onConfirm={handleAbrirCaja}
        />
      )}

      {/* Modal: Registrar Egreso */}
      {showEgresoModal && (
        <EgresoModal
          onClose={() => setShowEgresoModal(false)}
          onConfirm={handleEgreso}
        />
      )}

      {/* Modal: Cerrar Caja */}
      {showCerrarModal && (
        <CerrarCajaModal
          montoInicial={cajaActiva?.montoInicial ?? 0}
          totalIngresos={totalIngresos}
          totalEgresos={totalEgresos}
          saldoEsperado={saldoActual}
          onClose={() => setShowCerrarModal(false)}
          onConfirm={handleCerrarCaja}
        />
      )}

      {/* Modal: Ver detalle de caja */}
      {cajaSeleccionada && (
        <DetalleCajaModal
          caja={cajaSeleccionada}
          onClose={() => setCajaSeleccionada(null)}
        />
      )}
    </div>
  )
}

function AbrirCajaModal({ onClose, onConfirm }: { onClose: () => void, onConfirm: (monto: number) => void }) {
  const [monto, setMonto] = useState(200)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
            <Unlock size={20} className="text-amber-400" />
          </div>
          <h3 className="text-white font-bold text-lg">Abrir Caja</h3>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Monto Inicial (S/)</label>
          <input value={monto} onChange={e => setMonto(Number(e.target.value))} type="number" step="0.01"
            className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" autoFocus />
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">Cancelar</button>
          <button onClick={() => onConfirm(monto)} disabled={monto < 0} className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2.5 rounded-xl transition-all active:scale-95">
            Abrir Caja
          </button>
        </div>
      </div>
    </div>
  )
}

function EgresoModal({ onClose, onConfirm }: { onClose: () => void, onConfirm: (monto: number, concepto: string) => void }) {
  const [monto, setMonto] = useState(0)
  const [concepto, setConcepto] = useState('')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
            <TrendingDown size={20} className="text-red-400" />
          </div>
          <h3 className="text-white font-bold text-lg">Registrar Egreso</h3>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Concepto</label>
            <input value={concepto} onChange={e => setConcepto(e.target.value)} placeholder="Descripción del egreso"
              className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" autoFocus />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Monto (S/)</label>
            <input value={monto} onChange={e => setMonto(Number(e.target.value))} type="number" step="0.01" placeholder="0.00"
              className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" />
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">Cancelar</button>
          <button onClick={() => onConfirm(monto, concepto)} disabled={!concepto || monto <= 0} className="cursor-pointer flex-1 bg-red-500 hover:bg-red-400 disabled:bg-red-500/60 text-white text-sm font-semibold py-2.5 rounded-xl transition-all active:scale-95">
            Registrar
          </button>
        </div>
      </div>
    </div>
  )
}

function CerrarCajaModal({
  montoInicial, totalIngresos, totalEgresos, saldoEsperado, onClose, onConfirm,
}: {
  montoInicial: number; totalIngresos: number; totalEgresos: number; saldoEsperado: number
  onClose: () => void; onConfirm: (montoFinal: number) => void
}) {
  const [montoFinal, setMontoFinal] = useState(saldoEsperado)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-slate-600/50 rounded-xl flex items-center justify-center">
            <Lock size={20} className="text-slate-300" />
          </div>
          <h3 className="text-white font-bold text-lg">Cerrar Turno</h3>
        </div>
        <div className="bg-slate-900 rounded-xl p-4 mb-4 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-400">Monto inicial:</span><span className="text-white font-medium">S/ {montoInicial.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Total ingresos:</span><span className="text-emerald-400 font-medium">+S/ {totalIngresos.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-slate-400">Total egresos:</span><span className="text-red-400 font-medium">-S/ {totalEgresos.toFixed(2)}</span></div>
          <div className="flex justify-between border-t border-slate-700 pt-2"><span className="text-white font-bold">Monto esperado:</span><span className="text-amber-400 font-bold">S/ {saldoEsperado.toFixed(2)}</span></div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Monto contado (S/)</label>
          <input value={montoFinal} onChange={e => setMontoFinal(Number(e.target.value))} type="number" step="0.01"
            className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" autoFocus />
          {montoFinal !== saldoEsperado && (
            <p className={`text-xs mt-1.5 ${Math.abs(montoFinal - saldoEsperado) < 0.01 ? 'text-emerald-400' : 'text-yellow-400'}`}>
              Diferencia: S/ {(montoFinal - saldoEsperado).toFixed(2)}
            </p>
          )}
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">Cancelar</button>
          <button onClick={() => onConfirm(montoFinal)} disabled={montoFinal < 0} className="cursor-pointer flex-1 bg-slate-600 hover:bg-slate-500 text-white text-sm font-semibold py-2.5 rounded-xl transition-all active:scale-95">
            Cerrar y Generar Arqueo
          </button>
        </div>
      </div>
    </div>
  )
}

function DetalleCajaModal({ caja, onClose }: { caja: CajaResponse; onClose: () => void }) {
  const { data, loading } = useQuery<{ movimientosDeCaja: MovimientoResponse[] }>(
    MOVIMIENTOS_CAJA_QUERY,
    { variables: { cajaId: caja.id } }
  )
  const movimientos = data?.movimientosDeCaja ?? []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-2xl mx-4 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-white font-bold text-lg">{caja.codigo}</h3>
            <p className="text-slate-400 text-sm">{caja.empleadoNombre} · {TURNO_TXT[caja.turno] || caja.turno}</p>
          </div>
          <button onClick={onClose} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-slate-900 rounded-xl p-3">
            <p className="text-xs text-slate-500">Monto Inicial</p>
            <p className="text-white font-bold mt-0.5">S/ {caja.montoInicial.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900 rounded-xl p-3">
            <p className="text-xs text-slate-500">Monto Final</p>
            <p className="text-white font-bold mt-0.5">{caja.montoFinal != null ? `S/ ${caja.montoFinal.toFixed(2)}` : '—'}</p>
          </div>
          <div className="bg-slate-900 rounded-xl p-3">
            <p className="text-xs text-slate-500">Total Ingresos</p>
            <p className="text-emerald-400 font-bold mt-0.5">S/ {caja.totalIngresos.toFixed(2)}</p>
          </div>
          <div className="bg-slate-900 rounded-xl p-3">
            <p className="text-xs text-slate-500">Total Egresos</p>
            <p className="text-red-400 font-bold mt-0.5">S/ {caja.totalEgresos.toFixed(2)}</p>
          </div>
        </div>

        <h4 className="text-white font-semibold text-sm mb-3">Movimientos</h4>
        {loading ? (
          <div className="flex justify-center p-4"><Loader2 size={20} className="animate-spin text-amber-500" /></div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-xs font-medium text-slate-500 px-3 py-2">Tipo</th>
                <th className="text-left text-xs font-medium text-slate-500 px-3 py-2">Concepto</th>
                <th className="text-right text-xs font-medium text-slate-500 px-3 py-2">Monto</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map(mov => (
                <tr key={mov.id} className="border-b border-slate-700/50">
                  <td className="px-3 py-2.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${mov.tipo === 'INGRESO' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                      {mov.tipo}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-300 text-sm">{mov.concepto}</td>
                  <td className={`px-3 py-2.5 text-right text-sm font-semibold ${mov.tipo === 'INGRESO' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {mov.tipo === 'INGRESO' ? '+' : '-'}S/ {mov.monto.toFixed(2)}
                  </td>
                </tr>
              ))}
              {movimientos.length === 0 && (
                <tr><td colSpan={3} className="text-center text-slate-500 py-6 text-sm">Sin movimientos</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
