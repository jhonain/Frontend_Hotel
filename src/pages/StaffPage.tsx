import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { Plus, Sun, Moon, User, Phone, Edit2, X, Loader2, Key, AlertCircle } from 'lucide-react'
import { EMPLEADOS_QUERY } from '../graphql/queries/staff'
import {
  CREAR_EMPLEADO_MUTATION,
  EDITAR_EMPLEADO_MUTATION,
  ELIMINAR_EMPLEADO_MUTATION,
} from '../graphql/mutations/staff'
import { useToast } from '../components/ui/useToast'
import type { Empleado, Cargo, TurnoEmpleado } from '../types/graphql'

const CARGO_TXT: Record<Cargo, string> = {
  CAJERO: 'Cajero',
  RECEPCIONISTA: 'Recepcionista',
  AUDITOR: 'Auditor',
  ADMINISTRADOR: 'Administrador',
  SUPERADMIN: 'Superadmin',
}

const CARGO_ENUM: Record<string, Cargo> = {
  Cajero: 'CAJERO',
  Cajera: 'CAJERO',
  Recepcionista: 'RECEPCIONISTA',
  Auditor: 'AUDITOR',
  Administrador: 'ADMINISTRADOR',
  Superadmin: 'SUPERADMIN',
}

const TURNO_TXT: Record<TurnoEmpleado, string> = {
  DIA: 'Día',
  NOCHE: 'Noche',
}

const TURNO_ENUM: Record<string, TurnoEmpleado> = {
  Día: 'DIA',
  Noche: 'NOCHE',
  Rotativo: 'DIA',
}

const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

export default function StaffPage() {
  const toast = useToast()
  const [showModal, setShowModal] = useState(false)
  const [editEmp, setEditEmp] = useState<Empleado | null>(null)
  const [createdCreds, setCreatedCreds] = useState<{ username: string } | null>(null)

  const { data, loading } = useQuery<{ empleados: Empleado[] }>(EMPLEADOS_QUERY)
  const [crearEmpleado, { loading: creating }] = useMutation<
    { crearEmpleado: { usuario: { username: string } | null } },
    { input: Record<string, unknown> }
  >(CREAR_EMPLEADO_MUTATION, { refetchQueries: ['Empleados'] })
  const [editarEmpleado, { loading: editing }] = useMutation(EDITAR_EMPLEADO_MUTATION, { refetchQueries: ['Empleados'] })
  const [eliminarEmpleado] = useMutation(ELIMINAR_EMPLEADO_MUTATION, { refetchQueries: ['Empleados'] })

  const employees = data?.empleados ?? []

  const dayStaff = employees.filter(e => e.turno === 'DIA')
  const nightStaff = employees.filter(e => e.turno === 'NOCHE')

  const handleSave = async (formData: {
    nombre: string; apellido: string; cargo: string; turno: string
    telefono: string; salario: number
  }) => {
    try {
      const input = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        cargo: CARGO_ENUM[formData.cargo] ?? 'CAJERO' as Cargo,
        turno: TURNO_ENUM[formData.turno] ?? 'DIA' as TurnoEmpleado,
        telefono: formData.telefono,
        salario: formData.salario,
      }
      if (editEmp) {
        const result = await editarEmpleado({ variables: { id: editEmp.id, input } })
        if ((result as { error?: { message: string } }).error) { toast.error((result as { error: { message: string } }).error.message); return }
        toast.success('Empleado actualizado')
        setShowModal(false)
        setEditEmp(null)
      } else {
        const result = await crearEmpleado({ variables: { input } })
        if ((result as { error?: { message: string } }).error) { toast.error((result as { error: { message: string } }).error.message); return }
        const username = result.data?.crearEmpleado?.usuario?.username
        if (username) {
          setCreatedCreds({ username })
        }
        toast.success('Empleado registrado exitosamente')
        setShowModal(false)
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error al guardar empleado')
      console.error(e)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Eliminar este empleado?')) {
      try {
        const result = await eliminarEmpleado({ variables: { id } })
        if ((result as { error?: { message: string } }).error) { toast.error((result as { error: { message: string } }).error.message); return }
        toast.success('Empleado eliminado')
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : 'Error al eliminar empleado')
      }
    }
  }

  if (loading) return <Loader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Gestión de Personal</h1>
          <p className="text-slate-400 text-sm mt-0.5">{employees.length} empleados registrados · Usuario creado automáticamente al registrar</p>
        </div>
        <button
          onClick={() => { setEditEmp(null); setShowModal(true) }}
          className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95"
        >
          <Plus size={16} />Nuevo Empleado
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {employees.map(emp => (
          <div key={emp.id} className="bg-slate-800 border border-slate-700 rounded-2xl p-4 hover:border-slate-600 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                  <User size={16} className="text-slate-400" />
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{emp.nombre} {emp.apellido}</div>
                  <div className="text-slate-400 text-xs">{CARGO_TXT[emp.cargo] ?? emp.cargo}</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => { setEditEmp(emp); setShowModal(true) }} className="cursor-pointer p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors flex-shrink-0">
                  <Edit2 size={13} />
                </button>
                <button onClick={() => handleDelete(emp.id)} className="cursor-pointer p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0">
                  <X size={13} />
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-slate-400 text-xs">
                <Phone size={11} />{emp.telefono}
              </div>
              {emp.usuario && (
                <div className="flex items-center gap-2 text-slate-400 text-xs">
                  <Key size={11} />{emp.usuario.username}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700">
              <span className={`flex items-center gap-1.5 text-xs font-medium ${emp.turno === 'DIA' ? 'text-amber-400' : 'text-blue-400'}`}>
                {emp.turno === 'DIA' ? <Sun size={12} /> : <Moon size={12} />}
                Turno {TURNO_TXT[emp.turno] ?? emp.turno}
              </span>
              <span className="flex items-center gap-1 text-xs text-emerald-400">
                <Key size={10} /> {emp.usuario?.username ?? '—'}
              </span>
            </div>
          </div>
        ))}
        {employees.length === 0 && (
          <div className="col-span-full text-center text-slate-500 py-10 text-sm">No hay empleados registrados</div>
        )}
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-700">
          <h2 className="text-white font-semibold text-sm">Distribución Semanal por Turno</h2>
          <p className="text-slate-500 text-xs mt-0.5">Semana actual</p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sun size={14} className="text-amber-400" />
              <span className="text-amber-400 text-sm font-medium">Turno Día (06:00–14:00)</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {days.map(day => (
                <div key={day} className="bg-slate-900 rounded-xl p-2 text-center">
                  <div className="text-slate-500 text-xs mb-2">{day}</div>
                  {dayStaff.map(e => (
                    <div key={e.id} className="bg-amber-500/10 border border-amber-500/20 rounded-lg px-1.5 py-1 mb-1">
                      <div className="text-amber-300 text-xs truncate">{e.nombre}</div>
                      <div className="text-amber-500/70 text-xs truncate">{CARGO_TXT[e.cargo] ?? e.cargo}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Moon size={14} className="text-blue-400" />
              <span className="text-blue-400 text-sm font-medium">Turno Noche (22:00–06:00)</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {days.map(day => (
                <div key={day} className="bg-slate-900 rounded-xl p-2 text-center">
                  <div className="text-slate-500 text-xs mb-2">{day}</div>
                  {nightStaff.map(e => (
                    <div key={e.id} className="bg-blue-500/10 border border-blue-500/20 rounded-lg px-1.5 py-1 mb-1">
                      <div className="text-blue-300 text-xs truncate">{e.nombre}</div>
                      <div className="text-blue-500/70 text-xs truncate">{CARGO_TXT[e.cargo] ?? e.cargo}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Employee form modal */}
      <EmployeeFormModal
        key={editEmp?.id ?? 'new'}
        show={showModal}
        emp={editEmp}
        saving={creating || editing}
        onClose={() => { setShowModal(false); setEditEmp(null) }}
        onSave={handleSave}
      />

      {/* Credentials notification */}
      {createdCreds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white font-bold text-lg">Empleado Registrado</h3>
              <button onClick={() => setCreatedCreds(null)} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 space-y-2">
              <p className="text-emerald-400 text-sm font-medium">Credenciales del sistema:</p>
              <div className="text-white text-sm space-y-1">
                <p><span className="text-slate-400">Usuario:</span> {createdCreds.username}</p>
                <p><span className="text-slate-400">Contraseña:</span> {createdCreds.username}</p>
              </div>
              <p className="text-slate-500 text-xs mt-2">El empleado debe cambiar su contraseña al iniciar sesión.</p>
            </div>
            <button onClick={() => setCreatedCreds(null)} className="cursor-pointer w-full mt-4 bg-amber-500 hover:bg-amber-400 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">
              Entendido
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function EmployeeFormModal({
  show, emp, saving, onClose, onSave,
}: {
  show: boolean
  emp: Empleado | null
  saving: boolean
  onClose: () => void
  onSave: (data: { nombre: string; apellido: string; cargo: string; turno: string; telefono: string; salario: number; usuarioId?: string }) => void
}) {
  const [nombre, setNombre] = useState(emp?.nombre ?? '')
  const [apellido, setApellido] = useState(emp?.apellido ?? '')
  const [cargo, setCargo] = useState(emp ? CARGO_TXT[emp.cargo] : 'Cajero')
  const [turno, setTurno] = useState(emp ? TURNO_TXT[emp.turno] : 'Día')
  const [telefono, setTelefono] = useState(emp?.telefono ?? '')
  const [salarioStr, setSalarioStr] = useState(emp ? String(emp.salario) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!nombre.trim()) errs.nombre = 'El nombre es obligatorio'
    if (!apellido.trim()) errs.apellido = 'El apellido es obligatorio'
    if (!telefono.trim()) errs.telefono = 'El teléfono es obligatorio'
    if (!salarioStr || Number(salarioStr) <= 0) errs.salario = 'El salario debe ser mayor a 0'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const clearError = (field: string) => setErrors(prev => ({ ...prev, [field]: '' }))

  if (!show) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white font-bold text-lg">{emp ? 'Editar Empleado' : 'Nuevo Empleado'}</h3>
          <button onClick={onClose} className="cursor-pointer text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre</label>
              <input value={nombre} onChange={e => { setNombre(e.target.value); clearError('nombre') }} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.nombre ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} />
              {errors.nombre && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.nombre}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Apellidos</label>
              <input value={apellido} onChange={e => { setApellido(e.target.value); clearError('apellido') }} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.apellido ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} />
              {errors.apellido && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.apellido}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Rol</label>
              <select value={cargo} onChange={e => setCargo(e.target.value)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500">
                {Object.keys(CARGO_ENUM).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Turno</label>
              <select value={turno} onChange={e => setTurno(e.target.value)} className="w-full bg-slate-900 border border-slate-600 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-500">
                <option>Día</option>
                <option>Noche</option>
                <option>Rotativo</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Teléfono</label>
            <input value={telefono} onChange={e => { setTelefono(e.target.value); clearError('telefono') }} className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.telefono ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} />
            {errors.telefono && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.telefono}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Salario (S/)</label>
            <input value={salarioStr} onChange={e => { setSalarioStr(e.target.value); clearError('salario') }} type="number" className={`w-full bg-slate-900 border text-sm rounded-xl px-3 py-2.5 focus:outline-none text-white transition-colors ${errors.salario ? 'border-red-500 focus:border-red-500' : 'border-slate-600 focus:border-amber-500'}`} />
            {errors.salario && <p className="flex items-center gap-1 text-red-400 text-xs mt-1"><AlertCircle size={11} />{errors.salario}</p>}
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="cursor-pointer flex-1 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">Cancelar</button>
          <button
            onClick={() => {
              if (!validate()) return
              onSave({ nombre, apellido, cargo, turno, telefono, salario: Number(salarioStr) || 0 })
            }}
            disabled={saving}
            className="cursor-pointer flex-1 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/60 text-white text-sm font-semibold py-2.5 rounded-xl transition-all active:scale-95"
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" />Guardando...</span>
            ) : (
              emp ? 'Guardar cambios' : 'Registrar empleado'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
