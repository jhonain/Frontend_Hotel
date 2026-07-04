import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { Plus, Search, X, User, Loader2, Pencil, Trash2, AlertCircle } from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import { HUESPEDES_QUERY, HUESPEDES_PAGINADOS_QUERY } from '../graphql/queries/guests'
import { RESERVAS_POR_HUESPED_QUERY } from '../graphql/queries/reservations'
import { CREAR_HUESPED_MUTATION, EDITAR_HUESPED_MUTATION, ELIMINAR_HUESPED_MUTATION } from '../graphql/mutations/guests'
import Pagination from '../components/ui/Pagination'
import type { HuespedResponse, TipoDoc, ReservaResponse, HuespedPage } from '../types/graphql'

const TIPO_DOC_TXT: Record<TipoDoc, string> = {
  DNI: 'DNI',
  PASAPORTE: 'Pasaporte',
  CE: 'CE',
  RUC: 'RUC',
}

const HISTORY_STATUS: Record<string, string> = {
  COMPLETADA: 'text-emerald-400',
  ACTIVA: 'text-blue-400',
  PENDIENTE: 'text-yellow-400',
  CANCELADA: 'text-red-400',
}

const HISTORY_STATUS_TXT: Record<string, string> = {
  COMPLETADA: 'Completada',
  ACTIVA: 'Activa',
  PENDIENTE: 'Pendiente',
  CANCELADA: 'Cancelada',
}

function formatFecha(iso: string) {
  const d = new Date(iso)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

export default function GuestsPage() {
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [editingGuest, setEditingGuest] = useState<HuespedResponse | null | undefined>(undefined)
  const [selected, setSelected] = useState<HuespedResponse | null>(null)
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(20)

  const isFiltering = search.length > 0

  const { data: paginatedData, loading: paginatedLoading } = useQuery<{ huespedesPaginados: HuespedPage }>(
    HUESPEDES_PAGINADOS_QUERY,
    { variables: { page, size }, skip: isFiltering }
  )
  const { data: allData, loading: allLoading } = useQuery<{ huespedes: HuespedResponse[] }>(
    HUESPEDES_QUERY,
    { skip: !isFiltering }
  )
  const { data: historyData, loading: historyLoading } = useQuery<{ reservasPorHuesped: ReservaResponse[] }>(
    RESERVAS_POR_HUESPED_QUERY,
    { variables: { huespedId: selected?.id ?? '' }, skip: !selected }
  )
  const [crearHuesped, { loading: creating }] = useMutation(CREAR_HUESPED_MUTATION, { refetchQueries: ['Huespedes', 'HuespedesPaginados'] })
  const [editarHuesped, { loading: editing }] = useMutation(EDITAR_HUESPED_MUTATION, { refetchQueries: ['Huespedes', 'HuespedesPaginados'] })
  const [eliminarHuesped] = useMutation(ELIMINAR_HUESPED_MUTATION, { refetchQueries: ['Huespedes', 'HuespedesPaginados'] })

  const loading = isFiltering ? allLoading : paginatedLoading
  const allGuests = allData?.huespedes ?? []
  const paginatedGuests = paginatedData?.huespedesPaginados.items ?? []

  const allFiltered = allGuests.filter(g => {
    const q = search.toLowerCase()
    return g.nombre.toLowerCase().includes(q) || g.numeroDocumento.includes(q) || (g.email ?? '').toLowerCase().includes(q)
  })

  const guests = isFiltering
    ? allFiltered.slice(page * size, (page + 1) * size)
    : paginatedGuests

  const totalItems = isFiltering ? allFiltered.length : (paginatedData?.huespedesPaginados.totalItems ?? 0)
  const totalPages = isFiltering ? Math.ceil(allFiltered.length / size) : (paginatedData?.huespedesPaginados.totalPages ?? 0)

  const history = historyData?.reservasPorHuesped ?? []

  const handleCreate = async (input: {
    nombre: string; apellido: string; tipoDoc: string; numDoc: string
    email: string; telefono: string; nacionalidad: string
  }) => {
    try {
      await crearHuesped({
        variables: {
          input: {
            nombre: input.nombre,
            apellido: input.apellido,
            tipoDocumento: input.tipoDoc as TipoDoc,
            numeroDocumento: input.numDoc,
            email: input.email || null,
            telefono: input.telefono || null,
            nacionalidad: input.nacionalidad,
          },
        },
      })
      setShowNew(false)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al crear huésped')
    }
  }

  const handleEdit = async (id: string, input: {
    nombre: string; apellido: string; tipoDoc: string; numDoc: string
    email: string; telefono: string; nacionalidad: string
  }) => {
    try {
      await editarHuesped({
        variables: {
          id,
          input: {
            nombre: input.nombre,
            apellido: input.apellido,
            tipoDocumento: input.tipoDoc as TipoDoc,
            numeroDocumento: input.numDoc,
            email: input.email || null,
            telefono: input.telefono || null,
            nacionalidad: input.nacionalidad,
          },
        },
      })
      setEditingGuest(undefined)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al editar huésped')
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Eliminar este huésped?')) {
      try {
        await eliminarHuesped({ variables: { id } })
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Error al eliminar huésped')
      }
    }
  }

  if (loading) return <Loader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Gestión de Huéspedes</h1>
          <p className="text-slate-400 text-sm mt-0.5">{totalItems} huéspedes registrados</p>
        </div>
        <button onClick={() => setShowNew(true)} className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95">
          <Plus size={15} />Nuevo Huésped
        </button>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(0) }} placeholder="Buscar por nombre, DNI o pasaporte..." className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:border-amber-500 transition-colors" />
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700">
              {['Huésped', 'Documento', 'Contacto', 'Nacionalidad', ''].map(h => (
                <th key={h} className="text-left text-xs font-medium text-slate-500 px-5 py-3.5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guests.map(g => (
              <tr key={g.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                      <User size={13} className="text-slate-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-white text-sm font-medium">{g.nombre} {g.apellido}</span>
                      </div>
                      <div className="text-slate-500 text-xs">{g.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="text-slate-300 text-sm">{g.numeroDocumento}</div>
                  <div className="text-slate-500 text-xs">{TIPO_DOC_TXT[g.tipoDocumento] ?? g.tipoDocumento}</div>
                </td>
                <td className="px-5 py-3.5 text-slate-400 text-sm">{g.telefono}</td>
                <td className="px-5 py-3.5 text-slate-400 text-sm">{g.nacionalidad}</td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1">
                    <button onClick={() => setSelected(g)} className="cursor-pointer text-amber-400 hover:text-amber-300 text-xs font-medium transition-colors">Ver historial</button>
                    <button onClick={() => setEditingGuest(g)} className="cursor-pointer text-blue-400 hover:text-blue-300 text-xs font-medium transition-colors ml-2">
                      <Pencil size={12} className="inline mr-0.5" />
                    </button>
                    <button onClick={() => handleDelete(g.id)} className="cursor-pointer text-red-500 hover:text-red-400 text-xs font-medium transition-colors ml-2"><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {guests.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-slate-500 py-10 text-sm">No se encontraron huéspedes</td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination page={page} totalPages={totalPages} totalItems={totalItems}
          pageSize={size} onPageChange={setPage} onPageSizeChange={setSize} />
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-800 border border-slate-700 rounded-t-2xl sm:rounded-2xl p-6 w-full max-w-lg mx-0 sm:mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-white font-bold">{selected.nombre} {selected.apellido}</h3>
                <p className="text-slate-400 text-xs mt-0.5">{TIPO_DOC_TXT[selected.tipoDocumento]} {selected.numeroDocumento}</p>
              </div>
              <button onClick={() => setSelected(null)} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-wider mb-3">Historial de estadías</p>
            {historyLoading ? (
              <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-amber-500" /></div>
            ) : history.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-8">Sin reservas registradas</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {history.map(h => (
                  <div key={h.id} className="flex items-center justify-between bg-slate-900 rounded-xl px-4 py-3">
                    <div>
                      <div className="text-white text-sm font-medium">{h.habitacionNumero}</div>
                      <div className="text-slate-400 text-xs">{formatFecha(h.checkIn)} &rarr; {formatFecha(h.checkOut)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-white text-sm font-bold">S/ {h.totalPagar?.toFixed(2)}</div>
                      <div className={`text-xs ${HISTORY_STATUS[h.estado]}`}>{HISTORY_STATUS_TXT[h.estado]}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showNew && (
        <GuestFormModal
          onClose={() => setShowNew(false)}
          onSave={handleCreate}
          saving={creating}
        />
      )}

      {editingGuest !== undefined && (
        <GuestFormModal
          guest={editingGuest}
          onClose={() => setEditingGuest(undefined)}
          onSave={(input) => editingGuest ? handleEdit(editingGuest.id, input) : null}
          saving={editing}
        />
      )}
    </div>
  )
}

function GuestFormModal({
  guest, onClose, onSave, saving,
}: {
  guest?: HuespedResponse | null
  onClose: () => void
  onSave: (data: { nombre: string; apellido: string; tipoDoc: string; numDoc: string; email: string; telefono: string; nacionalidad: string }) => void
  saving: boolean
}) {
  const [nombre, setNombre] = useState(guest?.nombre ?? '')
  const [apellido, setApellido] = useState(guest?.apellido ?? '')
  const [tipoDoc, setTipoDoc] = useState(guest?.tipoDocumento ?? 'DNI')
  const [numDoc, setNumDoc] = useState(guest?.numeroDocumento ?? '')
  const [email, setEmail] = useState(guest?.email ?? '')
  const [telefono, setTelefono] = useState(guest?.telefono ?? '')
  const [nacionalidad, setNacionalidad] = useState(guest?.nacionalidad ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!nombre.trim()) errs.nombre = 'El nombre es obligatorio'
    if (!apellido.trim()) errs.apellido = 'El apellido es obligatorio'
    if (!numDoc.trim()) errs.numDoc = 'El N° documento es obligatorio'
    if (!telefono.trim()) errs.telefono = 'El teléfono es obligatorio'
    if (!nacionalidad.trim()) errs.nacionalidad = 'La nacionalidad es obligatoria'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const clearError = (field: string) => setErrors(prev => ({ ...prev, [field]: '' }))

  const isEditing = !!guest

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-bold text-lg">{isEditing ? 'Editar Huésped' : 'Registrar Huésped'}</h3>
          <button onClick={onClose} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre</label>
              <input value={nombre} onChange={e => { setNombre(e.target.value); clearError('nombre') }} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.nombre ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} placeholder="Carlos" />
              {errors.nombre && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.nombre}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Apellido</label>
              <input value={apellido} onChange={e => { setApellido(e.target.value); clearError('apellido') }} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.apellido ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} placeholder="Ramírez" />
              {errors.apellido && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.apellido}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-400 mb-1.5">Tipo doc.</label>
              <select value={tipoDoc} onChange={e => setTipoDoc(e.target.value as TipoDoc)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500">
                <option>DNI</option><option>PASAPORTE</option><option>CE</option><option>RUC</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">N° Documento</label>
              <input value={numDoc} onChange={e => { setNumDoc(e.target.value); clearError('numDoc') }} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.numDoc ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} placeholder="12345678" />
              {errors.numDoc && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.numDoc}</p>}
            </div>
          </div>
          <div><label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label><input value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500" placeholder="correo@email.com" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Teléfono</label>
              <input value={telefono} onChange={e => { setTelefono(e.target.value); clearError('telefono') }} maxLength={9} minLength={8} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.telefono ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} placeholder="987654321" />
              {errors.telefono && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.telefono}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nacionalidad</label>
              <input value={nacionalidad} onChange={e => { setNacionalidad(e.target.value); clearError('nacionalidad') }} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.nacionalidad ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} placeholder="Peruana" />
              {errors.nacionalidad && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.nacionalidad}</p>}
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">Cancelar</button>
          <button
            onClick={() => {
              if (!validate()) return
              onSave({ nombre, apellido, tipoDoc, numDoc, email, telefono, nacionalidad })
            }}
            disabled={saving}
            className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2.5 rounded-xl transition-all active:scale-95"
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" />{isEditing ? 'Guardando...' : 'Registrando...'}</span>
            ) : isEditing ? 'Guardar cambios' : 'Registrar'}
          </button>
        </div>
      </div>
    </div>
  )
}
