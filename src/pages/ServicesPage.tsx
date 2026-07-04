import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import {
  Plus, Search, Edit2, Trash2, X, Loader2, Wifi, UtensilsCrossed,
  RefreshCw, Dumbbell, Sparkles, Package,
} from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import { SERVICIOS_ADICIONALES_QUERY } from '../graphql/queries/servicios'
import {
  CREAR_SERVICIO_ADICIONAL_MUTATION,
  EDITAR_SERVICIO_ADICIONAL_MUTATION,
  ELIMINAR_SERVICIO_ADICIONAL_MUTATION,
} from '../graphql/mutations/servicios'
import type { ServicioAdicionalResponse, CategoriaServicio } from '../types/graphql'

const CATEGORIA_ICON: Record<string, typeof Wifi> = {
  WIFI: Wifi,
  ALIMENTACION: UtensilsCrossed,
  LAVANDERIA: RefreshCw,
  GIMNASIO: Dumbbell,
  SPA: Sparkles,
  OTROS: Package,
}

const CATEGORIA_TXT: Record<string, string> = {
  WIFI: 'WiFi',
  ALIMENTACION: 'Alimentación',
  LAVANDERIA: 'Lavandería',
  GIMNASIO: 'Gimnasio',
  SPA: 'Spa',
  OTROS: 'Otros',
}

const CATEGORIA_COLOR: Record<string, string> = {
  WIFI: 'text-blue-400 bg-blue-500/10',
  ALIMENTACION: 'text-amber-400 bg-amber-500/10',
  LAVANDERIA: 'text-cyan-400 bg-cyan-500/10',
  GIMNASIO: 'text-emerald-400 bg-emerald-500/10',
  SPA: 'text-purple-400 bg-purple-500/10',
  OTROS: 'text-slate-400 bg-slate-600/30',
}

const CATEGORIA_OPTS = Object.keys(CATEGORIA_TXT) as CategoriaServicio[]

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

export default function ServicesPage() {
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [editingService, setEditingService] = useState<ServicioAdicionalResponse | null | undefined>(undefined)

  const { data, loading } = useQuery<{ serviciosAdicionales: ServicioAdicionalResponse[] }>(
    SERVICIOS_ADICIONALES_QUERY,
    { fetchPolicy: 'network-only' }
  )

  const [crearMutation] = useMutation(CREAR_SERVICIO_ADICIONAL_MUTATION, {
    refetchQueries: ['ServiciosAdicionales'],
  })
  const [editarMutation] = useMutation(EDITAR_SERVICIO_ADICIONAL_MUTATION, {
    refetchQueries: ['ServiciosAdicionales'],
  })
  const [eliminarMutation] = useMutation(ELIMINAR_SERVICIO_ADICIONAL_MUTATION, {
    refetchQueries: ['ServiciosAdicionales'],
  })

  const allServices = data?.serviciosAdicionales ?? []

  const filtered = allServices.filter(s => {
    const q = search.toLowerCase()
    return s.nombre.toLowerCase().includes(q)
      || (s.descripcion?.toLowerCase().includes(q) ?? false)
      || CATEGORIA_TXT[s.categoria]?.toLowerCase().includes(q)
  })

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar este servicio?')) return
    try {
      await eliminarMutation({ variables: { id } })
      toast.success('Servicio eliminado')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al eliminar servicio')
    }
  }

  if (loading) return <Loader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Servicios Adicionales</h1>
          <p className="text-slate-400 text-sm mt-0.5">{allServices.length} servicios registrados</p>
        </div>
        <button
          onClick={() => setEditingService(null)}
          className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95"
        >
          <Plus size={15} />Nuevo Servicio
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar servicio..."
          className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-amber-500 transition-colors"
        />
      </div>

      {/* Availability counters */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center">
          <div className="text-lg font-bold text-emerald-400">{allServices.filter(s => s.disponible).length}</div>
          <div className="text-xs text-slate-500 mt-0.5">Disponibles</div>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-center">
          <div className="text-lg font-bold text-slate-400">{allServices.filter(s => !s.disponible).length}</div>
          <div className="text-xs text-slate-500 mt-0.5">No disponibles</div>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700">
              {['Servicio', 'Descripción', 'Precio', 'Categoría', 'Disponible', 'Acciones'].map(h => (
                <th key={h} className="text-left text-xs font-medium text-slate-500 px-5 py-3.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => {
              const Icon = CATEGORIA_ICON[s.categoria] || Package
              return (
                <tr key={s.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center">
                        <Icon size={13} className="text-slate-400" />
                      </div>
                      <span className="text-white font-semibold text-sm">{s.nombre}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-400 text-xs max-w-48 truncate">{s.descripcion || '—'}</td>
                  <td className="px-5 py-3.5 text-white font-medium text-sm">S/ {s.precio.toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${CATEGORIA_COLOR[s.categoria]}`}>
                      <Icon size={11} />
                      {CATEGORIA_TXT[s.categoria] || s.categoria}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${s.disponible ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-600/30 text-slate-400'}`}>
                      {s.disponible ? 'Sí' : 'No'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingService(s)}
                        className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 transition-colors"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="cursor-pointer p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-slate-500 py-10 text-sm">
                  {search ? 'No hay servicios que coincidan' : 'No hay servicios registrados'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editingService !== undefined && (
        <ServicioModal
          servicio={editingService}
          onClose={() => setEditingService(undefined)}
          onSave={async (input) => {
            try {
              if (editingService) {
                await editarMutation({ variables: { id: editingService.id, input } })
              } else {
                await crearMutation({ variables: { input } })
              }
              setEditingService(undefined)
              toast.success(editingService ? 'Servicio actualizado' : 'Servicio creado')
            } catch (e) {
              toast.error(e instanceof Error ? e.message : 'Error al guardar servicio')
            }
          }}
        />
      )}
    </div>
  )
}

function ServicioModal({
  servicio, onClose, onSave,
}: {
  servicio: ServicioAdicionalResponse | null
  onClose: () => void
  onSave: (input: {
    nombre: string; descripcion?: string; precio: number
    categoria: CategoriaServicio; disponible?: boolean
  }) => void
}) {
  const [nombre, setNombre] = useState(servicio?.nombre ?? '')
  const [descripcion, setDescripcion] = useState(servicio?.descripcion ?? '')
  const [precioStr, setPrecioStr] = useState(servicio ? String(servicio.precio) : '')
  const [categoria, setCategoria] = useState<CategoriaServicio>(servicio?.categoria ?? 'OTROS')
  const [disponible, setDisponible] = useState(servicio?.disponible ?? true)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold text-lg">{servicio ? 'Editar Servicio' : 'Nuevo Servicio'}</h3>
          <button onClick={onClose} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre</label>
            <input value={nombre} onChange={e => setNombre(e.target.value)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" placeholder="WiFi Premium" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Descripción</label>
            <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={2} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors resize-none" placeholder="Descripción del servicio" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Precio (S/)</label>
              <input value={precioStr} onChange={e => setPrecioStr(e.target.value)} type="number" step="0.01" min="0" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Categoría</label>
              <select value={categoria} onChange={e => setCategoria(e.target.value as CategoriaServicio)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500 transition-colors">
                {CATEGORIA_OPTS.map(c => <option key={c} value={c}>{CATEGORIA_TXT[c]}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input type="checkbox" id="disponible" checked={disponible} onChange={e => setDisponible(e.target.checked)} className="w-4 h-4 rounded border-slate-600 bg-slate-900 text-amber-500 focus:ring-amber-500" />
            <label htmlFor="disponible" className="text-sm text-slate-300">Servicio disponible</label>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">Cancelar</button>
          <button
            onClick={() => onSave({ nombre, descripcion: descripcion || undefined, precio: Number(precioStr) || 0, categoria, disponible })}
            disabled={!nombre || !precioStr || Number(precioStr) <= 0}
            className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2.5 rounded-xl transition-all active:scale-95"
          >
            {servicio ? 'Guardar cambios' : 'Crear servicio'}
          </button>
        </div>
      </div>
    </div>
  )
}
