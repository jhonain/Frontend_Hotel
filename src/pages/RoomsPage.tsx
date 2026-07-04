import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { Plus, Search, BedDouble, Edit2, Trash2, X, Loader2, LayoutGrid, List } from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import { HABITACIONES_QUERY, HABITACIONES_PAGINADAS_QUERY } from '../graphql/queries/habitaciones'
import {
  CREAR_HABITACION_MUTATION,
  EDITAR_HABITACION_MUTATION,
  ELIMINAR_HABITACION_MUTATION,
  CAMBIAR_ESTADO_HABITACION_MUTATION,
} from '../graphql/mutations/habitaciones'
import Pagination from '../components/ui/Pagination'
import type { HabitacionResponse, EstadoHabitacion, HabitacionPage } from '../types/graphql'

const STATUS_FILTERS: { value: EstadoHabitacion | 'TODOS'; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'DISPONIBLE', label: 'Disponible' },
  { value: 'OCUPADA', label: 'Ocupada' },
  { value: 'EN_LIMPIEZA', label: 'En limpieza' },
  { value: 'MANTENIMIENTO', label: 'Mantenimiento' },
  { value: 'BLOQUEADA', label: 'Bloqueada' },
]

const STATUS_CFG: Record<string, string> = {
  DISPONIBLE: 'bg-emerald-500/15 text-emerald-400',
  OCUPADA: 'bg-blue-500/15 text-blue-400',
  EN_LIMPIEZA: 'bg-yellow-500/15 text-yellow-400',
  MANTENIMIENTO: 'bg-red-500/15 text-red-400',
  BLOQUEADA: 'bg-slate-600/50 text-slate-400',
}

const STATUS_TXT: Record<EstadoHabitacion, string> = {
  DISPONIBLE: 'Disponible',
  OCUPADA: 'Ocupada',
  EN_LIMPIEZA: 'En limpieza',
  MANTENIMIENTO: 'Mantenimiento',
  BLOQUEADA: 'Bloqueada',
}

const TYPE_OPTS = ['TODOS', 'Simple', 'Doble', 'Triple', 'Suite', 'Suite Presidencial']

const STATUS_ORDER: EstadoHabitacion[] = ['DISPONIBLE', 'OCUPADA', 'EN_LIMPIEZA', 'MANTENIMIENTO', 'BLOQUEADA']



function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

export default function RoomsPage() {
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [statusF, setStatusF] = useState<EstadoHabitacion | 'TODOS'>('TODOS')
  const [typeF, setTypeF] = useState('TODOS')
  const [editingRoom, setEditingRoom] = useState<HabitacionResponse | null | undefined>(undefined)
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)

  const isFiltering = search.length > 0 || statusF !== 'TODOS' || typeF !== 'TODOS'

  const { data: paginatedData, loading: paginatedLoading } = useQuery<{ habitacionesPaginadas: HabitacionPage }>(
    HABITACIONES_PAGINADAS_QUERY,
    { variables: { page, size }, skip: isFiltering }
  )
  const { data: allData, loading: allLoading } = useQuery<{ habitaciones: HabitacionResponse[] }>(
    HABITACIONES_QUERY,
    { skip: !isFiltering }
  )
  const [crearMutation] = useMutation(CREAR_HABITACION_MUTATION, { refetchQueries: ['Habitaciones', 'HabitacionesPaginadas'] })
  const [editarMutation] = useMutation(EDITAR_HABITACION_MUTATION, { refetchQueries: ['Habitaciones', 'HabitacionesPaginadas'] })
  const [eliminarMutation] = useMutation(ELIMINAR_HABITACION_MUTATION, { refetchQueries: ['Habitaciones', 'HabitacionesPaginadas'] })
  const [cambiarEstadoMutation] = useMutation(CAMBIAR_ESTADO_HABITACION_MUTATION, { refetchQueries: ['Habitaciones', 'HabitacionesPaginadas'] })

  const loading = isFiltering ? allLoading : paginatedLoading
  const allRooms = allData?.habitaciones ?? []
  const paginatedRooms = paginatedData?.habitacionesPaginadas.items ?? []

  const allFiltered = allRooms.filter(r => {
    const q = search.toLowerCase()
    return (r.numero.toLowerCase().includes(q) || r.tipo.toLowerCase().includes(q))
      && (statusF === 'TODOS' || r.estado === statusF)
      && (typeF === 'TODOS' || r.tipo === typeF)
  })

  const rooms = isFiltering
    ? allFiltered.slice(page * size, (page + 1) * size)
    : paginatedRooms

  const totalItems = isFiltering ? allFiltered.length : (paginatedData?.habitacionesPaginadas.totalItems ?? 0)
  const totalPages = isFiltering ? Math.ceil(allFiltered.length / size) : (paginatedData?.habitacionesPaginadas.totalPages ?? 0)

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar esta habitación?')) return
    try {
      await eliminarMutation({ variables: { id } })
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Error al eliminar habitación') }
  }

  const handleStatusChange = async (id: string, estado: EstadoHabitacion) => {
    try {
      await cambiarEstadoMutation({ variables: { id, estado } })
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Error al cambiar estado') }
  }

  if (loading) return <Loader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Gestión de Habitaciones</h1>
          <p className="text-slate-400 text-sm mt-0.5">{totalItems} habitaciones registradas</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800 border border-slate-700 rounded-xl p-1">
            {(['list', 'grid'] as const).map(v => (
              <button key={v} onClick={() => setView(v)} className={`cursor-pointer flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${view === v ? 'bg-amber-500 text-white' : 'text-slate-400 hover:text-white'}`}>
                {v === 'list' ? <List size={13} /> : <LayoutGrid size={13} />}
                {v === 'list' ? 'Lista' : 'Cuadrícula'}
              </button>
            ))}
          </div>
          <button onClick={() => setEditingRoom(null)} className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95">
            <Plus size={15} />Nueva Habitación
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} placeholder="Buscar por número o tipo..." className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" />
        </div>
        <select value={statusF} onChange={e => { setStatusF(e.target.value as EstadoHabitacion | 'TODOS'); setPage(0) }} className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500">
          {STATUS_FILTERS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select value={typeF} onChange={e => { setTypeF(e.target.value); setPage(0) }} className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500">
          {TYPE_OPTS.map(t => <option key={t} value={t}>{t === 'TODOS' ? 'Todos' : t}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-5 gap-3">
        {STATUS_ORDER.map(s => (
          <button key={s} onClick={() => setStatusF(s === statusF ? 'TODOS' : s)} className={`cursor-pointer rounded-xl p-3 text-center border transition-all ${statusF === s ? 'border-amber-500/50 bg-amber-500/5' : 'border-slate-700 bg-slate-800 hover:border-slate-600'}`}>
            <div className={`text-xl font-bold ${STATUS_CFG[s].split(' ')[1]}`}>{rooms.filter(r => r.estado === s).length}</div>
            <div className="text-slate-400 text-xs mt-0.5">{STATUS_TXT[s]}</div>
          </button>
        ))}
      </div>

      {view === 'list' ? (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                {['N° Hab.', 'Tipo', 'Piso', 'Capacidad', 'Precio/noche', 'Estado', 'Imagen', 'Acciones'].map(h => (
                  <th key={h} className="text-left text-xs font-medium text-slate-500 px-5 py-3.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rooms.map(room => (
                <tr key={room.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center">
                        <BedDouble size={13} className="text-slate-400" />
                      </div>
                      <span className="text-white font-semibold text-sm">{room.numero}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-300 text-sm">{room.tipo}</td>
                  <td className="px-5 py-3.5 text-slate-400 text-sm">Piso {room.piso}</td>
                  <td className="px-5 py-3.5 text-slate-400 text-sm">{room.capacidad} pers.</td>
                  <td className="px-5 py-3.5 text-white font-medium text-sm">S/ {room.precio.toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={room.estado}
                      onChange={e => handleStatusChange(room.id, e.target.value as EstadoHabitacion)}
                      disabled={room.estado === 'OCUPADA'}
                      className={`text-xs px-2.5 py-1.5 rounded-full font-medium transition-colors border-0 outline-none ${room.estado === 'OCUPADA' ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${STATUS_CFG[room.estado]}`}
                    >
                      {STATUS_ORDER.map(s => (
                        <option key={s} value={s} className="text-slate-300 bg-slate-800">{STATUS_TXT[s]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    {room.imagenUrl ? (
                      <img src={room.imagenUrl} alt="" className="w-12 h-8 rounded-lg object-cover" />
                    ) : (
                      <div className="w-12 h-8 rounded-lg bg-slate-700 flex items-center justify-center">
                        <BedDouble size={12} className="text-slate-500" />
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setEditingRoom(room)} className={`cursor-pointer p-1.5 rounded-lg transition-colors ${room.estado === 'OCUPADA' ? 'opacity-30 pointer-events-none' : 'text-slate-500 hover:text-blue-400 hover:bg-blue-500/10'}`}><Edit2 size={13} /></button>
                      <button onClick={() => handleDelete(room.id)} className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {rooms.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-slate-500 py-10 text-sm">No hay habitaciones que coincidan</td>
                </tr>
              )}
            </tbody>
          </table>
          <Pagination page={page} totalPages={totalPages} totalItems={totalItems}
            pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rooms.map(room => (
            <div key={room.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden hover:border-slate-600 transition-colors group">
              <div className="relative h-40 overflow-hidden">
                {room.imagenUrl ? (
                  <img src={room.imagenUrl} alt={room.numero} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                    <BedDouble size={40} className="text-slate-600" />
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold flex items-center gap-1.5 ${STATUS_CFG[room.estado]} bg-slate-900/80 backdrop-blur-sm`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${STATUS_CFG[room.estado].split(' ')[1]}`} />
                    {STATUS_TXT[room.estado]}
                  </span>
                </div>
                <div className={`absolute top-2 right-2 ${room.estado === 'OCUPADA' ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'} transition`}>
                  <button onClick={() => setEditingRoom(room)} className="cursor-pointer w-7 h-7 bg-slate-900/80 backdrop-blur-sm rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-400 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <p className="font-bold text-white text-lg">Hab. {room.numero}</p>
                    <p className="text-xs text-slate-500">{room.tipo} · Piso {room.piso}</p>
                  </div>
                  <p className="text-lg font-bold text-amber-400">S/ {room.precio.toFixed(2)}<span className="text-xs text-slate-500 font-normal">/noche</span></p>
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <BedDouble className="w-3.5 h-3.5" />
                    {room.capacidad} {room.capacidad === 1 ? 'persona' : 'personas'}
                  </span>
                </div>
                <div className="mt-3">
                  <select
                    value={room.estado}
                    onChange={e => handleStatusChange(room.id, e.target.value as EstadoHabitacion)}
                    disabled={room.estado === 'OCUPADA'}
                    className={`w-full text-xs px-3 py-2 rounded-xl font-medium transition-colors border border-slate-600 outline-none ${room.estado === 'OCUPADA' ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${STATUS_CFG[room.estado]}`}
                  >
                    {STATUS_ORDER.map(s => (
                      <option key={s} value={s} className="text-slate-300 bg-slate-800">{STATUS_TXT[s]}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
          {rooms.length === 0 && (
            <div className="col-span-full text-center text-slate-500 py-10 text-sm bg-slate-800 border border-slate-700 rounded-2xl">
              No hay habitaciones que coincidan
            </div>
          )}
        </div>
      )}
      {view === 'grid' && rooms.length > 0 && (
        <Pagination page={page} totalPages={totalPages} totalItems={totalItems}
          pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
      )}

      {editingRoom !== undefined && (
        <RoomModal
          room={editingRoom}
          onClose={() => setEditingRoom(undefined)}
          onSave={async (input) => {
            try {
              if (editingRoom) {
                await editarMutation({ variables: { id: editingRoom.id, input } })
              } else {
                await crearMutation({ variables: { input } })
              }
              setEditingRoom(undefined)
            } catch (e) { toast.error(e instanceof Error ? e.message : 'Error al guardar habitación') }
          }}
        />
      )}

    </div>
  )
}

function RoomModal({
  room, onClose, onSave,
}: {
  room: HabitacionResponse | null
  onClose: () => void
  onSave: (input: {
    numero: string; tipo: string; piso: number; capacidad: number
    precio: number; descripcion?: string; estado?: EstadoHabitacion; imagenUrl?: string
  }) => void
}) {
  const [numero, setNumero] = useState(room?.numero ?? '')
  const [tipo, setTipo] = useState(room?.tipo ?? 'Simple')
  const [pisoStr, setPisoStr] = useState(room ? String(room.piso) : '')
  const [capacidadStr, setCapacidadStr] = useState(room ? String(room.capacidad) : '')
  const [precioStr, setPrecioStr] = useState(room ? String(room.precio) : '')
  const [descripcion, setDescripcion] = useState(room?.descripcion ?? '')
  const [imagenUrl, setImagenUrl] = useState(room?.imagenUrl ?? '')
  const [uploading, setUploading] = useState(false)
  const [estado, setEstado] = useState<EstadoHabitacion>(room?.estado ?? 'DISPONIBLE')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 w-full max-w-sm mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-white font-bold text-base">{room ? 'Editar Habitación' : 'Nueva Habitación'}</h3>
          <button onClick={onClose} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">N° Habitación</label>
              <input value={numero} onChange={e => setNumero(e.target.value)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors" placeholder="101" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Piso</label>
              <input value={pisoStr} onChange={e => setPisoStr(e.target.value)} type="number" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Tipo</label>
            <select value={tipo} onChange={e => setTipo(e.target.value)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors">
              {TYPE_OPTS.filter(t => t !== 'TODOS').map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Capacidad</label>
              <input value={capacidadStr} onChange={e => setCapacidadStr(e.target.value)} type="number" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Precio/noche (S/)</label>
              <input value={precioStr} onChange={e => setPrecioStr(e.target.value)} type="number" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Estado</label>
              <select value={estado} onChange={e => setEstado(e.target.value as EstadoHabitacion)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors">
                {STATUS_ORDER.map(s => <option key={s} value={s}>{STATUS_TXT[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Imagen</label>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer flex-1 bg-slate-900 border border-slate-600 border-dashed hover:border-amber-500 text-slate-400 text-xs rounded-xl px-3 py-2 transition-colors text-center whitespace-nowrap overflow-hidden text-ellipsis">
                  {uploading ? 'Subiendo...' : 'Seleccionar'}
                  <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={async e => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setUploading(true)
                    try {
                      const formData = new FormData()
                      formData.append('file', file)
                      const res = await fetch('/api/upload/imagen', { method: 'POST', body: formData })
                      const data = await res.json()
                      if (data.url) setImagenUrl(data.url)
                    } catch { /* error silencioso */ } finally { setUploading(false) }
                  }} />
                </label>
                {imagenUrl && (
                  <button onClick={() => setImagenUrl('')} className="cursor-pointer text-xs text-red-400 hover:text-red-300 shrink-0">Quitar</button>
                )}
              </div>
              {imagenUrl && (
                <img src={imagenUrl} alt="" className="mt-1 w-full h-16 rounded-xl object-cover" />
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Descripción</label>
            <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={1} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 transition-colors resize-none" />
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2 rounded-xl transition-colors">Cancelar</button>
          <button
            onClick={() => onSave({ numero, tipo, piso: Number(pisoStr) || 1, capacidad: Number(capacidadStr) || 1, precio: Number(precioStr) || 0, descripcion, estado, imagenUrl: imagenUrl || undefined })}
            disabled={!numero || !tipo}
            className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2 rounded-xl transition-all active:scale-95"
          >
            {room ? 'Guardar cambios' : 'Crear habitación'}
          </button>
        </div>
      </div>
    </div>
  )
}
