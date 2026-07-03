import { useState, useMemo, useRef, useEffect } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { Plus, ChevronLeft, ChevronRight, X, UserX, Loader2, Search } from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import { RESERVAS_PAGINADAS_QUERY } from '../graphql/queries/reservations'
import {
  CREAR_RESERVA_MUTATION,
  CHECKIN_RESERVA_MUTATION,
  CHECKOUT_RESERVA_MUTATION,
  CANCELAR_RESERVA_MUTATION,
} from '../graphql/mutations/reservations'
import { HUESPEDES_QUERY } from '../graphql/queries/guests'
import { HABITACIONES_QUERY } from '../graphql/queries/habitaciones'
import { EMPLEADOS_QUERY } from '../graphql/queries/staff'
import { useAuth } from '../auth/useAuth'
import Pagination from '../components/ui/Pagination'
import type { ReservaResponse, EstadoReserva, MetodoPago, HuespedResponse, HabitacionResponse, Empleado, ReservaPage } from '../types/graphql'

const STATUS_CFG: Record<string, string> = {
  PENDIENTE: 'bg-yellow-500/15 text-yellow-400',
  ACTIVA: 'bg-blue-500/15 text-blue-400',
  CANCELADA: 'bg-red-500/15 text-red-400',
  COMPLETADA: 'bg-emerald-500/15 text-emerald-400',
}

const STATUS_TXT: Record<EstadoReserva, string> = {
  PENDIENTE: 'Pendiente',
  ACTIVA: 'Activa',
  CANCELADA: 'Cancelada',
  COMPLETADA: 'Completada',
}

const METODO_PAGO_TXT: Record<MetodoPago, string> = {
  EFECTIVO: 'Efectivo',
  TARJETA: 'Tarjeta',
  TRANSFERENCIA: 'Transferencia',
  YAPE: 'Yape',
  PLIN: 'Plin',
}

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

type ResWithTotals = ReservaResponse & {
  nights?: number
  totalDisplay?: string
}

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

function calcNights(checkIn: string, checkOut: string): number {
  const d1 = new Date(checkIn)
  const d2 = new Date(checkOut)
  return Math.max(0, Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)))
}

export default function ReservationsPage() {
  const toast = useToast()
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const [showNew, setShowNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())

  const { user } = useAuth()
  const userUsername = user?.username ?? ''
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)

  const { data, loading } = useQuery<{ reservasPaginadas: ReservaPage }>(
    RESERVAS_PAGINADAS_QUERY,
    { variables: { page, size } }
  )
  const { data: huespedesData } = useQuery<{ huespedes: HuespedResponse[] }>(HUESPEDES_QUERY)
  const { data: habitacionesData } = useQuery<{ habitaciones: HabitacionResponse[] }>(HABITACIONES_QUERY)
  const { data: empleadosData } = useQuery<{ empleados: Empleado[] }>(EMPLEADOS_QUERY)
  const [crearReserva] = useMutation<{ crearReserva: { id: string } }>(CREAR_RESERVA_MUTATION, {
    refetchQueries: ['Reservas', 'ReservasPaginadas'],
  })
  const [checkinMutation] = useMutation(CHECKIN_RESERVA_MUTATION, { refetchQueries: ['Reservas', 'ReservasPaginadas'] })
  const [checkoutMutation] = useMutation(CHECKOUT_RESERVA_MUTATION, { refetchQueries: ['Reservas', 'ReservasPaginadas'] })
  const [cancelarMutation] = useMutation(CANCELAR_RESERVA_MUTATION, { refetchQueries: ['Reservas', 'ReservasPaginadas'] })

  const huespedes = huespedesData?.huespedes ?? []
  const habitaciones = habitacionesData?.habitaciones ?? []
  const empleados = empleadosData?.empleados ?? []

  const reservations: ResWithTotals[] = (data?.reservasPaginadas.items ?? []).map(r => ({
    ...r,
    nights: calcNights(r.checkIn, r.checkOut),
    totalDisplay: r.totalPagar != null ? `S/ ${r.totalPagar.toFixed(2)}` : '-',
  }))

  const totalItems = data?.reservasPaginadas.totalItems ?? 0
  const totalPages = data?.reservasPaginadas.totalPages ?? 0
  const activeCount = reservations.filter(r => r.estado === 'ACTIVA' || r.estado === 'PENDIENTE').length

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1) } else setMonth(m => m - 1) }
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1) } else setMonth(m => m + 1) }

  const handleCheckout = async (id: string) => {
    if (!window.confirm('¿Confirmar check-out de esta reserva?')) return
    try {
      await checkoutMutation({ variables: { id } })
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Error al hacer check-out') }
  }

  const handleCancel = async (id: string) => {
    if (!window.confirm('¿Cancelar esta reserva?')) return
    try {
      await cancelarMutation({ variables: { id } })
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Error al cancelar reserva') }
  }

  if (loading) return <Loader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Gestión de Reservas</h1>
          <p className="text-slate-400 text-sm mt-0.5">{totalItems} reservas registradas · {activeCount} activas</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-800 border border-slate-700 rounded-xl p-1">
            {(['list', 'calendar'] as const).map(v => (
              <button key={v} onClick={() => setView(v)} className={`cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${view === v ? 'bg-amber-500 text-white' : 'text-slate-400 hover:text-white'}`}>
                {v === 'list' ? 'Lista' : 'Calendario'}
              </button>
            ))}
          </div>
          <button onClick={() => setShowNew(true)} className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95">
            <Plus size={15} />Nueva Reserva
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                {['ID', 'Huésped', 'Habitación', 'Check-in', 'Check-out', 'Noches', 'Total', 'Estado', 'Acciones'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reservations.map(r => {
                const shortId = r.id.length > 8 ? r.id.slice(0, 8) : r.id
                return (
                  <tr key={r.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3.5 text-amber-400 font-mono text-sm font-medium">#{shortId}</td>
                    <td className="px-4 py-3.5">
                      <div className="text-white text-sm font-medium">{r.huespedNombre}</div>
                      <div className="text-slate-500 text-xs">{r.numeroPersonas} pers.</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300 text-sm">{r.habitacionNumero}</td>
                    <td className="px-4 py-3.5 text-slate-300 text-sm">{r.checkIn}</td>
                    <td className="px-4 py-3.5 text-slate-300 text-sm">{r.checkOut}</td>
                    <td className="px-4 py-3.5 text-slate-400 text-sm">{r.nights ?? '-'}</td>
                    <td className="px-4 py-3.5 text-white font-medium text-sm">{r.totalDisplay}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_CFG[r.estado]}`}>
                        {STATUS_TXT[r.estado]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        {r.estado === 'ACTIVA' && (
                          <button onClick={() => handleCheckout(r.id)} className="cursor-pointer flex items-center gap-1 px-2 py-1 bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 text-xs rounded-lg font-medium transition-colors">
                            <UserX size={11} />Check-out
                          </button>
                        )}
                        {(r.estado === 'PENDIENTE' || r.estado === 'ACTIVA') && (
                          <button onClick={() => handleCancel(r.id)} className="cursor-pointer flex items-center gap-1 px-2 py-1 bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs rounded-lg font-medium transition-colors">
                            <X size={11} />Cancelar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {reservations.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center text-slate-500 py-10 text-sm">No hay reservas registradas</td>
                </tr>
              )}
            </tbody>
          </table>
          <Pagination page={page} totalPages={totalPages} totalItems={totalItems}
            pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
        </div>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-semibold">{MONTHS[month]} {year}</h2>
            <div className="flex items-center gap-2">
              <button onClick={prevMonth} className="cursor-pointer p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"><ChevronLeft size={15} /></button>
              <button onClick={nextMonth} className="cursor-pointer p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition-colors"><ChevronRight size={15} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map(d => <div key={d} className="text-center text-xs font-medium text-slate-500 py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }, (_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1
              const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear()
              const isCheckin = reservations.some(r => r.checkIn === ds)
              const isActive = reservations.some(r => ds > r.checkIn && ds < r.checkOut)
              const isCheckout = reservations.some(r => r.checkOut === ds)
              return (
                <div key={day} className={`relative rounded-lg p-1.5 min-h-12 text-xs cursor-pointer hover:bg-slate-700/50 transition-colors ${isToday ? 'ring-1 ring-amber-500' : ''} ${isActive ? 'bg-blue-500/8' : ''}`}>
                  <span className={`font-medium ${isToday ? 'text-amber-400' : 'text-slate-300'}`}>{day}</span>
                  {isCheckin && <div className="mt-1 h-1 bg-emerald-500 rounded-full" />}
                  {isActive && !isCheckin && <div className="mt-1 h-1 bg-blue-500/60 rounded-full" />}
                  {isCheckout && <div className="mt-1 h-1 bg-amber-500 rounded-full" />}
                </div>
              )
            })}
          </div>
          <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-emerald-500 rounded inline-block" />Check-in</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-blue-500/60 rounded inline-block" />Ocupada</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-1 bg-amber-500 rounded inline-block" />Check-out</span>
          </div>
        </div>
      )}

      {showNew && (
        <NewReservaModal
          huespedes={huespedes}
          habitaciones={habitaciones.filter(h => h.estado === 'DISPONIBLE')}
          empleados={empleados}
          userUsername={userUsername}
          errorMsg={errorMsg}
          onClose={() => { setShowNew(false); setErrorMsg('') }}
          onSave={async (input, metodoPago) => {
            setSaving(true)
            setErrorMsg('')
            try {
              const result = await crearReserva({ variables: { input } })
              if (result.error) {
                setErrorMsg(result.error.message)
                return
              }
              const reservaId = result.data?.crearReserva?.id
              if (!reservaId) {
                setErrorMsg('Error: no se pudo crear la reserva')
                return
              }
              const checkinResult = await checkinMutation({ variables: { id: reservaId, metodoPago } })
              if (checkinResult.error) {
                setErrorMsg(`Reserva creada, pero check-in falló: ${checkinResult.error.message}`)
                return
              }
              setShowNew(false)
            } catch (e) {
              setErrorMsg(e instanceof Error ? e.message : 'Error de conexión')
            }
            setSaving(false)
          }}
          saving={saving}
        />
      )}
    </div>
  )
}

function SearchableSelect<T extends { id: string }>({
  items, label, placeholder, getDisplayLabel, getSublabel, selectedId, onSelect,
}: {
  items: T[]
  label: string
  placeholder: string
  getDisplayLabel: (item: T) => string
  getSublabel?: (item: T) => string
  selectedId: string
  onSelect: (id: string) => void
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    if (!query) return items
    const q = query.toLowerCase()
    return items.filter(i => getDisplayLabel(i).toLowerCase().includes(q))
  }, [items, query, getDisplayLabel])

  const selected = items.find(i => i.id === selectedId)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
      {selected ? (
        <div className="flex items-center justify-between w-full bg-slate-900 border border-emerald-600/50 text-white text-sm rounded-xl px-3 py-2.5">
          <div>
            <span className="text-white">{getDisplayLabel(selected)}</span>
            {getSublabel && <span className="text-slate-500 ml-2 text-xs">{getSublabel(selected)}</span>}
          </div>
          <button onClick={() => { onSelect(''); setQuery(''); setOpen(false) }} className="cursor-pointer text-slate-400 hover:text-white ml-2 p-0.5 rounded hover:bg-slate-700 transition-colors">
            <X size={14} />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)}
            className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:border-amber-500 placeholder:text-slate-500"
            placeholder={placeholder}
          />
        </div>
      )}
      {open && !selected && (
        <div className="absolute z-20 mt-1 w-full bg-slate-900 border border-slate-600 rounded-xl max-h-48 overflow-y-auto shadow-2xl">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-slate-500 text-sm">Sin resultados</div>
          ) : (
            filtered.map(item => (
              <button
                key={item.id}
                onClick={() => { onSelect(item.id); setQuery(''); setOpen(false) }}
                className="cursor-pointer w-full text-left px-3 py-2 hover:bg-slate-700/70 transition-colors border-b border-slate-700/50 last:border-0"
              >
                <div className="text-white text-sm">{getDisplayLabel(item)}</div>
                {getSublabel && <div className="text-slate-500 text-xs mt-0.5">{getSublabel(item)}</div>}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

function NewReservaModal({
  huespedes, habitaciones, empleados, userUsername, errorMsg, onClose, onSave, saving,
}: {
  huespedes: HuespedResponse[]
  habitaciones: HabitacionResponse[]
  empleados: Empleado[]
  userUsername: string
  errorMsg: string
  onClose: () => void
  onSave: (input: { huespedId: string; habitacionId: string; checkIn: string; checkOut: string; numeroPersonas: number; empleadoId: string }, metodoPago: MetodoPago) => void
  saving: boolean
}) {
  const [huespedId, setHuespedId] = useState('')
  const [habitacionId, setHabitacionId] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [personas, setPersonas] = useState(1)
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('EFECTIVO')

  const currentEmpleado = empleados.find(e => e.usuario?.username === userUsername)
  const empleadoId = currentEmpleado?.id ?? ''


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold text-lg">Nueva Reserva</h3>
          <button onClick={onClose} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <SearchableSelect<HuespedResponse>
            items={huespedes}
            label="Huésped"
            placeholder="Buscar por nombre..."
            getDisplayLabel={h => `${h.nombre} ${h.apellido}`}
            getSublabel={h => `${h.tipoDocumento}: ${h.numeroDocumento}`}
            selectedId={huespedId}
            onSelect={setHuespedId}
          />
          <SearchableSelect<HabitacionResponse>
            items={habitaciones}
            label="Habitación"
            placeholder="Buscar por número..."
            getDisplayLabel={h => `${h.numero}`}
            getSublabel={h => `${h.tipo} — S/ ${h.precio.toFixed(2)}/noche`}
            selectedId={habitacionId}
            onSelect={setHabitacionId}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Check-in</label>
              <input
                value={checkIn}
                onChange={e => setCheckIn(e.target.value)}
                type="datetime-local"
                className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Check-out</label>
              <input
                value={checkOut}
                onChange={e => setCheckOut(e.target.value)}
                type="datetime-local"
                className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 [color-scheme:dark]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">N° Personas</label>
              <input
                value={personas}
                onChange={e => setPersonas(Number(e.target.value))}
                type="number" min={1}
                className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Método de pago</label>
              <select
                value={metodoPago}
                onChange={e => setMetodoPago(e.target.value as MetodoPago)}
                className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500"
              >
                {Object.entries(METODO_PAGO_TXT).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>
          {currentEmpleado && (
            <div className="flex items-center gap-2 bg-slate-900/50 rounded-xl px-3 py-2.5">
              <span className="text-xs text-slate-500">Empleado:</span>
              <span className="text-sm text-emerald-400 font-medium">{currentEmpleado.nombre} {currentEmpleado.apellido}</span>
            </div>
          )}
        </div>
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2.5 mt-4">
            <p className="text-sm text-red-400 font-medium">{errorMsg}</p>
          </div>
        )}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">Cancelar</button>
          <button
            onClick={() => onSave({
              huespedId,
              habitacionId,
              checkIn: checkIn.replace('T', ' '),
              checkOut: checkOut.replace('T', ' '),
              numeroPersonas: personas,
              empleadoId,
            }, metodoPago)}
            disabled={saving || !huespedId || !habitacionId || !checkIn || !checkOut || !empleadoId}
            className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2.5 rounded-xl transition-all active:scale-95"
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" />Procesando...</span>
            ) : 'Crear y activar reserva'}
          </button>
        </div>
      </div>
    </div>
  )
}


