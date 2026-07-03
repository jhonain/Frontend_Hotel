import { useState, useMemo, useEffect } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { Shield, Check, X as XIcon, Loader2, Plus, Trash2, Edit3, Lock } from 'lucide-react'
import { useToast } from '../components/ui/useToast'
import { ROLES_QUERY, PERMISOS_QUERY } from '../graphql/queries/roles'
import {
  CREAR_ROL_MUTATION,
  EDITAR_ROL_MUTATION,
  ELIMINAR_ROL_MUTATION,
  ASIGNAR_PERMISOS_ROL_MUTATION,
  REVOCAR_PERMISO_ROL_MUTATION,
} from '../graphql/mutations/roles'
import type { Rol, Permiso } from '../types/graphql'

const ROLE_COLORS: Record<string, string> = {
  SUPERADMIN: 'text-red-400',
  ADMINISTRADOR: 'text-purple-400',
  RECEPCIONISTA: 'text-blue-400',
  CAJERO: 'text-emerald-400',
  AUDITOR: 'text-yellow-400',
}

const MODULO_DISPLAY: Record<string, string> = {
  DASHBOARD: 'Dashboard',
  HABITACIONES: 'Habitaciones',
  HUESPEDES: 'Huéspedes',
  RESERVAS: 'Reservas',
  CAJA: 'Caja',
  FACTURACION: 'Facturación',
  SERVICIOS: 'Servicios',
  REPORTES: 'Reportes',
  PERSONAL: 'Personal',
  ROLES: 'Roles y permisos',
}

const ACTION_DISPLAY: Record<string, string> = {
  ver: 'Ver',
  crear: 'Crear',
  editar: 'Editar',
  eliminar: 'Eliminar',
  checkin: 'Check-In',
  checkout: 'Check-Out',
  cancelar: 'Cancelar',
  configurar: 'Configurar',
  emitir: 'Emitir',
  exportar: 'Exportar',
  asignar_permisos: 'Asignar Permisos',
  cambiar_estado: 'Cambiar Estado',
}

function actionLabel(codigo: string): string {
  const action = codigo.split(':')[1] ?? codigo
  return ACTION_DISPLAY[action] ?? action.charAt(0).toUpperCase() + action.slice(1).replace(/_/g, ' ')
}

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-lg font-bold text-white mb-4">{title}</h2>
        {children}
      </div>
    </div>
  )
}

export default function RolesPage() {
  const toast = useToast()
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)

  const { data: rolesData, loading: rolesLoading } = useQuery<{ roles: Rol[] }>(ROLES_QUERY)
  const { data: permisosData, loading: permisosLoading } = useQuery<{ permisos: Permiso[] }>(PERMISOS_QUERY)

  const [crearRol] = useMutation(CREAR_ROL_MUTATION, { refetchQueries: ['Roles'] })
  const [editarRol] = useMutation(EDITAR_ROL_MUTATION, { refetchQueries: ['Roles'] })
  const [eliminarRol] = useMutation(ELIMINAR_ROL_MUTATION, { refetchQueries: ['Roles'] })
  const [asignarPermisos] = useMutation(ASIGNAR_PERMISOS_ROL_MUTATION, { refetchQueries: ['Roles'] })
  const [revocarPermiso] = useMutation(REVOCAR_PERMISO_ROL_MUTATION, { refetchQueries: ['Roles'] })

  const roles = useMemo(() => rolesData?.roles ?? [], [rolesData])
  const permisos = useMemo(() => permisosData?.permisos ?? [], [permisosData])
  const effectiveRoleId = selectedRoleId ?? roles[0]?.id ?? null
  const selectedRole = useMemo(() => roles.find(r => r.id === effectiveRoleId) ?? null, [roles, effectiveRoleId])

  const permisosByModule = useMemo(() => {
    const displayOrder = ['DASHBOARD', 'HABITACIONES', 'HUESPEDES', 'RESERVAS', 'CAJA', 'FACTURACION', 'SERVICIOS', 'REPORTES', 'PERSONAL', 'ROLES']
    const map = new Map<string, Permiso[]>()
    permisos.forEach(p => {
      const mod = (p.modulo ?? '').toUpperCase()
      if (!map.has(mod)) map.set(mod, [])
      map.get(mod)!.push(p)
    })
    for (const perms of map.values()) {
      perms.sort((a, b) => a.codigo.localeCompare(b.codigo))
    }
    return Array.from(map.entries()).sort((a, b) => {
      const ai = displayOrder.indexOf(a[0])
      const bi = displayOrder.indexOf(b[0])
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi)
    })
  }, [permisos])

  const hasPermission = (rol: Rol | null, codigo: string): boolean => {
    if (!rol) return false
    return rol.permisos.some(p => p.codigo === codigo)
  }

  const handleToggle = async (permiso: Permiso) => {
    if (!selectedRole || selectedRole.nombre === 'SUPERADMIN') return
    try {
      if (hasPermission(selectedRole, permiso.codigo)) {
        await revocarPermiso({ variables: { rolId: selectedRole.id, permisoId: permiso.id } })
      } else {
        const currentIds = selectedRole.permisos.map(p => p.id)
        await asignarPermisos({ variables: { rolId: selectedRole.id, permisosIds: [...currentIds, permiso.id] } })
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al cambiar permiso')
    }
  }

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const nombre = (data.get('nombre') as string)?.trim()
    if (!nombre) return
    try {
      await crearRol({ variables: { nombre: nombre.toUpperCase(), descripcion: (data.get('descripcion') as string)?.trim() || undefined } })
      setShowCreateModal(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al crear rol')
    }
  }

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedRole) return
    const form = e.currentTarget
    const data = new FormData(form)
    const nombre = (data.get('nombre') as string)?.trim()
    if (!nombre) return
    try {
      await editarRol({ variables: { id: selectedRole.id, nombre: nombre.toUpperCase(), descripcion: (data.get('descripcion') as string)?.trim() || undefined } })
      setShowEditModal(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al editar rol')
    }
  }

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (!window.confirm('¿Eliminar este rol?')) return
    try {
      await eliminarRol({ variables: { id } })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al eliminar rol')
    }
  }

  if (rolesLoading || permisosLoading) return <Loader />

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Roles y Permisos</h1>
          <p className="text-slate-400 text-sm mt-0.5">Matriz de control de acceso por módulo</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95"
        >
          <Plus size={15} />Nuevo Rol
        </button>
      </div>

      <div className="flex gap-3 flex-wrap">
        {roles.map(role => {
          const active = selectedRole?.id === role.id
          const isSuper = role.nombre === 'SUPERADMIN'
          const color = ROLE_COLORS[role.nombre] ?? 'text-slate-300'
          return (
            <button
              key={role.id}
              onClick={() => setSelectedRoleId(role.id)}
              className={`cursor-pointer relative flex flex-col items-center gap-2 px-5 py-3 rounded-xl border transition-all min-w-[110px] ${
                active
                  ? `${color} border-current bg-current/10 ring-2 ring-amber-500/30`
                  : 'border-slate-700 bg-slate-800/50 text-slate-500 hover:border-slate-600 hover:text-slate-300'
              }`}
            >
              <Shield size={22} />
              <span className="text-xs font-semibold leading-tight">{role.nombre}</span>
              {isSuper && (
                <Lock size={10} className="text-red-400 absolute top-2 right-2" />
              )}
              {!isSuper && (
                <Trash2
                  size={12}
                  className="text-slate-600 hover:text-red-400 absolute top-2 right-2"
                  onClick={e => handleDelete(role.id, e)}
                />
              )}
            </button>
          )
        })}
      </div>

      {selectedRole && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex items-center gap-3">
          <Shield size={20} className={ROLE_COLORS[selectedRole.nombre] ?? 'text-slate-400'} />
          <div className="flex-1 min-w-0">
            <div className={`font-semibold text-sm ${ROLE_COLORS[selectedRole.nombre] ?? 'text-white'}`}>
              {selectedRole.nombre}
            </div>
            <div className="text-slate-400 text-xs mt-0.5 truncate">{selectedRole.descripcion ?? 'Sin descripción'}</div>
          </div>
          {selectedRole.nombre === 'SUPERADMIN' ? (
            <span className="text-xs bg-red-500/15 text-red-400 px-2.5 py-1 rounded-full font-medium flex items-center gap-1 shrink-0">
              <Lock size={11} /> Permisos bloqueados
            </span>
          ) : (
            <button
              onClick={() => setShowEditModal(true)}
              className="cursor-pointer flex items-center gap-1.5 text-slate-400 hover:text-white text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-600 hover:border-slate-500 transition-all shrink-0"
            >
              <Edit3 size={12} /> Editar
            </button>
          )}
        </div>
      )}

      {selectedRole && (
        <div className="space-y-3">
          {permisosByModule.length === 0 ? (
            <div className="text-center text-slate-500 py-10 text-sm">No hay permisos configurados en el sistema</div>
          ) : (
            permisosByModule.map(([mod, perms]) => (
              <div key={mod} className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-slate-300 mb-3">
                  {MODULO_DISPLAY[mod] ?? mod}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {perms.map(p => {
                    const allowed = hasPermission(selectedRole, p.codigo)
                    const locked = selectedRole.nombre === 'SUPERADMIN'
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleToggle(p)}
                        disabled={locked}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          allowed
                            ? locked
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30'
                            : locked
                              ? 'bg-slate-700/50 text-slate-600 border-slate-600/30'
                              : 'bg-slate-700/30 text-slate-500 border-slate-600/30 hover:bg-slate-700/50'
                        } ${locked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        {allowed ? <Check size={11} className="shrink-0" /> : <XIcon size={11} className="shrink-0" />}
                        {actionLabel(p.codigo)}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Nuevo Rol">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre del rol</label>
            <input
              name="nombre"
              required
              autoFocus
              placeholder="Ej: GERENTE"
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-500/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Descripción (opcional)</label>
            <textarea
              name="descripcion"
              rows={3}
              placeholder="Breve descripción del rol"
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-500/50 transition-colors resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setShowCreateModal(false)} className="cursor-pointer px-4 py-2 text-sm font-medium text-slate-400 hover:text-white rounded-lg border border-slate-600 hover:border-slate-500 transition-all">
              Cancelar
            </button>
            <button type="submit" className="cursor-pointer px-4 py-2 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-400 rounded-lg transition-all active:scale-95">
              Crear Rol
            </button>
          </div>
        </form>
      </Modal>

      {selectedRole && (
        <Modal open={showEditModal} onClose={() => setShowEditModal(false)} title={`Editar ${selectedRole.nombre}`}>
          <form onSubmit={handleEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Nombre del rol</label>
              <input
                name="nombre"
                required
                autoFocus
                defaultValue={selectedRole.nombre}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Descripción</label>
              <textarea
                name="descripcion"
                rows={3}
                defaultValue={selectedRole.descripcion ?? ''}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-500/50 transition-colors resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowEditModal(false)} className="cursor-pointer px-4 py-2 text-sm font-medium text-slate-400 hover:text-white rounded-lg border border-slate-600 hover:border-slate-500 transition-all">
                Cancelar
              </button>
              <button type="submit" className="cursor-pointer px-4 py-2 text-sm font-semibold text-white bg-amber-500 hover:bg-amber-400 rounded-lg transition-all active:scale-95">
                Guardar
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
