import { useQuery } from '@apollo/client/react'
import { BedDouble, CalendarCheck, TrendingUp, DollarSign, CheckCircle, Clock, AlertTriangle, Loader2 } from 'lucide-react'
import { DASHBOARD_HABITACIONES, DASHBOARD_RESERVAS_ACTIVAS, DASHBOARD_RESERVAS_PENDIENTES, DASHBOARD_RESERVAS_RECIENTES, DASHBOARD_CAJA, DASHBOARD_FACTURAS_HOY } from '../graphql/queries/dashboard'
import type { HabitacionResponse, ReservaResponse, CajaResponse, FacturaResponse } from '../types/graphql'

const today = new Date().toISOString().split('T')[0]

const STATUS_COLORS: Record<string, string> = {
  DISPONIBLE: 'bg-emerald-500 border-emerald-400',
  OCUPADA: 'bg-red-500 border-red-400',
  EN_LIMPIEZA: 'bg-amber-500 border-amber-400',
  MANTENIMIENTO: 'bg-orange-500 border-orange-400',
  BLOQUEADA: 'bg-slate-500 border-slate-400',
}

const STATUS_LABELS: Record<string, string> = {
  DISPONIBLE: 'Disponible',
  OCUPADA: 'Ocupada',
  EN_LIMPIEZA: 'En Limpieza',
  MANTENIMIENTO: 'Mantenimiento',
  BLOQUEADA: 'Bloqueada',
}

const STATUS_DOT: Record<string, string> = {
  DISPONIBLE: 'bg-emerald-500',
  OCUPADA: 'bg-red-500',
  EN_LIMPIEZA: 'bg-amber-500',
  MANTENIMIENTO: 'bg-orange-500',
  BLOQUEADA: 'bg-slate-400',
}

function getDay(str: string) {
  return str?.split('T')[0]?.split(' ')[0] ?? str
}

export default function DashboardPage() {
  const { data: habData, loading: habLoading } = useQuery<{ habitaciones: HabitacionResponse[] }>(DASHBOARD_HABITACIONES)
  const { data: actData, loading: actLoading } = useQuery<{ reservasPorEstado: ReservaResponse[] }>(DASHBOARD_RESERVAS_ACTIVAS)
  const { data: penData, loading: penLoading } = useQuery<{ reservasPorEstado: ReservaResponse[] }>(DASHBOARD_RESERVAS_PENDIENTES)
  const { data: recData, loading: recLoading } = useQuery<{ reservasPaginadas: { items: ReservaResponse[] } }>(DASHBOARD_RESERVAS_RECIENTES)
  const { data: cajaData, loading: cajaLoading } = useQuery<{ cajaAbierta: CajaResponse }>(DASHBOARD_CAJA)
  const { data: facData, loading: facLoading } = useQuery<{ facturasPaginadas: { items: FacturaResponse[] } }>(DASHBOARD_FACTURAS_HOY, {
    variables: { inicio: today, fin: today },
  })

  const loading = habLoading || actLoading || penLoading || recLoading || cajaLoading || facLoading

  const habitaciones = habData?.habitaciones ?? []
  const activas = actData?.reservasPorEstado ?? []
  const pendientes = penData?.reservasPorEstado ?? []
  const recientes = recData?.reservasPaginadas?.items ?? []
  const caja = cajaData?.cajaAbierta
  const facturasHoy = facData?.facturasPaginadas?.items ?? []

  const totalHabs = habitaciones.length
  const ocupadas = habitaciones.filter(h => h.estado === 'OCUPADA').length
  const ocupacionPct = totalHabs > 0 ? Math.round((ocupadas / totalHabs) * 100) : 0

  const ingresosHoy = facturasHoy.reduce((s, f) => s + f.total, 0)
  const saldoCaja = caja ? caja.montoInicial + caja.totalIngresos - caja.totalEgresos : 0

  const todayArrivals = [...activas, ...pendientes].filter(r => getDay(r.checkIn) === today)
  const todayDepartures = activas.filter(r => getDay(r.checkOut) === today)

  const mantenimientoAlerts = habitaciones.filter(h => h.estado === 'MANTENIMIENTO' || h.estado === 'BLOQUEADA')

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <Loader2 size={32} className="animate-spin text-amber-500" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-bold text-white">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={BedDouble}
          label="Habitaciones Ocupadas"
          value={`${ocupadas}/${totalHabs}`}
          sub={`${ocupacionPct}% ocupación`}
          accent="bg-sky-500/10 text-sky-400"
        />
        <StatCard
          icon={CalendarCheck}
          label="Reservas Activas"
          value={activas.length}
          sub={`${pendientes.length} pendientes`}
          accent="bg-emerald-500/10 text-emerald-400"
        />
        <StatCard
          icon={TrendingUp}
          label="Ingresos del Día"
          value={`S/ ${ingresosHoy.toFixed(2)}`}
          sub={`${facturasHoy.length} comprobantes`}
          accent="bg-amber-500/10 text-amber-400"
        />
        <StatCard
          icon={DollarSign}
          label="Estado de Caja"
          value={`S/ ${saldoCaja.toFixed(2)}`}
          sub={caja ? `Turno ${caja.turno} — ${caja.empleadoNombre}` : 'Sin caja abierta'}
          accent="bg-orange-500/10 text-orange-400"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-slate-800 border border-slate-700 rounded-2xl">
          <div className="flex items-center justify-between p-5 border-b border-slate-700">
            <h2 className="font-semibold text-white">Estado de Habitaciones</h2>
            <div className="flex gap-3 text-xs">
              {Object.entries(STATUS_LABELS).map(([key, label]) => (
                <span key={key} className="flex items-center gap-1.5 text-slate-400">
                  <span className={`w-2 h-2 rounded-full ${STATUS_DOT[key]}`} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <div className="p-5 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {habitaciones.map(hab => (
              <div
                key={hab.id}
                className="relative group cursor-pointer"
                title={`Hab. ${hab.numero} — ${STATUS_LABELS[hab.estado] || hab.estado} (${hab.tipo})`}
              >
                <div className={`w-full aspect-square rounded-lg border-2 flex flex-col items-center justify-center text-white text-xs font-semibold transition-transform group-hover:scale-105 ${STATUS_COLORS[hab.estado] || 'bg-slate-600 border-slate-500'}`}>
                  <span>{hab.numero}</span>
                  <span className="text-[9px] opacity-80 mt-0.5 capitalize">{hab.tipo.slice(0, 3)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl">
            <div className="flex items-center gap-2 p-4 border-b border-slate-700">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-white text-sm">Llegadas Hoy</h3>
              <span className="ml-auto text-xs bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full">{todayArrivals.length}</span>
            </div>
            <div className="p-3 space-y-2 max-h-48 overflow-y-auto">
              {todayArrivals.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-2">Sin llegadas hoy</p>
              ) : todayArrivals.map(r => (
                <div key={r.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-700/50 transition">
                  <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 font-semibold text-xs">
                    {r.huespedNombre?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{r.huespedNombre}</p>
                    <p className="text-xs text-slate-400">Hab. {r.habitacionNumero}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl">
            <div className="flex items-center gap-2 p-4 border-b border-slate-700">
              <Clock className="w-4 h-4 text-amber-400" />
              <h3 className="font-semibold text-white text-sm">Salidas Hoy</h3>
              <span className="ml-auto text-xs bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full">{todayDepartures.length}</span>
            </div>
            <div className="p-3 space-y-2 max-h-48 overflow-y-auto">
              {todayDepartures.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-2">Sin salidas hoy</p>
              ) : todayDepartures.map(r => (
                <div key={r.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-700/50 transition">
                  <div className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 font-semibold text-xs">
                    {r.huespedNombre?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{r.huespedNombre}</p>
                    <p className="text-xs text-slate-400">Hab. {r.habitacionNumero}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {mantenimientoAlerts.length > 0 && (
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-orange-400" />
                <span className="text-sm font-semibold text-orange-300">Alertas</span>
              </div>
              {mantenimientoAlerts.map(h => (
                <p key={h.id} className="text-xs text-orange-400/80 mt-1">
                  Hab. {h.numero} en {STATUS_LABELS[h.estado]?.toLowerCase() || h.estado.toLowerCase()}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h2 className="font-semibold text-white">Reservas Recientes</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                {['Huésped', 'Habitación', 'Check-In', 'Check-Out', 'Estado', 'Total'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recientes.map(r => (
                <tr key={r.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition">
                  <td className="px-5 py-3.5 font-medium text-slate-200">{r.huespedNombre}</td>
                  <td className="px-5 py-3.5">
                    <span className="bg-slate-700 px-2 py-0.5 rounded text-xs font-medium text-slate-300">#{r.habitacionNumero}</span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400">{new Date(r.checkIn).toLocaleDateString()}</td>
                  <td className="px-5 py-3.5 text-slate-400">{new Date(r.checkOut).toLocaleDateString()}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      r.estado === 'ACTIVA' ? 'bg-emerald-500/15 text-emerald-400' :
                      r.estado === 'PENDIENTE' ? 'bg-amber-500/15 text-amber-400' :
                      r.estado === 'COMPLETADA' ? 'bg-blue-500/15 text-blue-400' :
                      'bg-red-500/15 text-red-400'
                    }`}>
                      {r.estado.charAt(0) + r.estado.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-semibold text-slate-200">
                    {r.totalPagar ? `S/ ${r.totalPagar.toFixed(2)}` : '-'}
                  </td>
                </tr>
              ))}
              {recientes.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-slate-500 py-10 text-sm">No hay reservas recientes</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, sub, accent }: {
  icon: React.ComponentType<{ size?: number; className?: string }>
  label: string
  value: string | number
  sub: string
  accent: string
}) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accent}`}>
          <Icon size={20} />
        </div>
        <span className="text-xs text-slate-500 bg-slate-700/50 border border-slate-600 px-2 py-1 rounded-full">Hoy</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-slate-400 mt-1">{label}</p>
      <p className={`text-xs mt-1 font-medium ${accent}`}>{sub}</p>
    </div>
  )
}
