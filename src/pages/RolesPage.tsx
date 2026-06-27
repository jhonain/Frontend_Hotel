import { useState, useMemo } from 'react'
import { useQuery, useMutation } from '@apollo/client/react'
import { Shield, Check, X as XIcon, Loader2, Plus, Trash2 } from 'lucide-react'
import { useToast } from '../components/ui/Toast'
import { ROLES_QUERY, PERMISOS_QUERY } from '../graphql/queries/roles'
import {
  CREAR_ROL_MUTATION,
  ELIMINAR_ROL_MUTATION,
  ASIGNAR_PERMISOS_ROL_MUTATION,
  REVOCAR_PERMISO_ROL_MUTATION,
} from '../graphql/mutations/roles'
import type { Rol, Permiso } from '../types/graphql'

const ACTIONS = ['Ver', 'Crear', 'Editar', 'Eliminar']

const ACCION_MAP: Record<string, string> = {
  Ver: 'ver',
  Crear: 'crear',
  Editar: 'editar',
  Eliminar: 'eliminar',
}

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

function Loader() {
  return (
    <div className="p-6 flex items-center justify-center min-h-64">
      <Loader2 size={32} className="animate-spin text-amber-500" />
    </div>
  )
}

export default function RolesPage() {
  const toast = useToast()
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null)

  const { data: rolesData, loading: rolesLoading } = useQuery<{ roles: Rol[] }>(ROLES_QUERY)
  const { data: permisosData, loading: permisosLoading } = useQuery<{ permisos: Permiso[] }>(PERMISOS_QUERY)

  const [crearRol] = useMutation(CREAR_ROL_MUTATION, { refetchQueries: ['Roles'] })
  const [eliminarRol] = useMutation(ELIMINAR_ROL_MUTATION, { refetchQueries: ['Roles'] })
  const [asignarPermisos] = useMutation(ASIGNAR_PERMISOS_ROL_MUTATION, { refetchQueries: ['Roles'] })
  const [revocarPermiso] = useMutation(REVOCAR_PERMISO_ROL_MUTATION, { refetchQueries: ['Roles'] })

  const roles = rolesData?.roles ?? []
  const permisos = permisosData?.permisos ?? []

  const selectedRole = roles.find(r => r.id === selectedRoleId) ?? roles[0] ?? null

  const modulos = useMemo(() => {
    const modSet = new Set<string>()
    permisos.forEach(p => {
      if (p.modulo) modSet.add(p.modulo.toUpperCase())
    })
    return Array.from(modSet).sort()
  }, [permisos])

  const getPermisoCodigo = (modulo: string, accion: string): string => {
    const actionCode = ACCION_MAP[accion] ?? accion.toLowerCase()
    return `${modulo.toLowerCase()}:${actionCode}`
  }

  const getPermisoPorCodigo = (codigo: string): Permiso | undefined => {
    return permisos.find(p => p.codigo === codigo)
  }

  const hasPermission = (rol: Rol | null, codigo: string): boolean => {
    if (!rol) return false
    return rol.permisos.some(p => p.codigo === codigo)
  }

  const handleToggle = async (modulo: string, accion: string) => {
    if (!selectedRole || selectedRole.nombre === 'SUPERADMIN') return
    const codigo = getPermisoCodigo(modulo, accion)
    const permiso = getPermisoPorCodigo(codigo)
    if (!permiso) return
    try {
      if (hasPermission(selectedRole, codigo)) {
        await revocarPermiso({ variables: { rolId: selectedRole.id, permisoId: permiso.id } })
      } else {
        const currentIds = selectedRole.permisos.map(p => p.id)
        await asignarPermisos({ variables: { rolId: selectedRole.id, permisosIds: [...currentIds, permiso.id] } })
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al cambiar permiso')
    }
  }

  const handleCreateRol = async () => {
    const name = window.prompt('Nombre del nuevo rol:')
    if (!name) return
    try {
      await crearRol({ variables: { nombre: name.toUpperCase(), descripcion: name } })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Error al crear rol')
    }
  }

  const handleDeleteRol = async (id: string) => {
    if (window.confirm('¿Eliminar este rol?')) {
      try {
        await eliminarRol({ variables: { id } })
      } catch (e) {
        toast.error(e instanceof Error ? e.message : 'Error al eliminar rol')
      }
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
          onClick={handleCreateRol}
          className="cursor-pointer flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95"
        >
          <Plus size={15} />Nuevo Rol
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {roles.map(role => (
          <button
            key={role.id}
            onClick={() => setSelectedRoleId(role.id)}
            className={`cursor-pointer px-4 py-2 rounded-xl text-sm font-medium border transition-all flex items-center gap-2 ${
              selectedRole?.id === role.id
                ? 'border-amber-500/50 bg-amber-500/10 text-amber-400'
                : 'border-slate-700 bg-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
            }`}
          >
            {role.nombre}
            {role.nombre !== 'SUPERADMIN' && (
              <Trash2
                size={12}
                className="text-slate-600 hover:text-red-400"
                onClick={e => { e.stopPropagation(); handleDeleteRol(role.id) }}
              />
            )}
          </button>
        ))}
      </div>

      {selectedRole && (
        <>
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <Shield size={18} className={ROLE_COLORS[selectedRole.nombre] ?? 'text-slate-400'} />
              <div>
                <div className={`font-semibold ${ROLE_COLORS[selectedRole.nombre] ?? 'text-white'}`}>{selectedRole.nombre}</div>
                <div className="text-slate-400 text-xs mt-0.5">{selectedRole.descripcion ?? ''}</div>
              </div>
              {selectedRole.nombre === 'SUPERADMIN' && (
                <span className="ml-auto text-xs bg-red-500/15 text-red-400 px-2.5 py-1 rounded-full font-medium">Permisos bloqueados</span>
              )}
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-3.5 w-48">Módulo</th>
                  {ACTIONS.map(a => (
                    <th key={a} className="text-center text-xs font-medium text-slate-500 px-4 py-3.5">{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modulos.map((mod, i) => (
                  <tr key={mod} className={`border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors ${i % 2 === 0 ? '' : 'bg-slate-700/10'}`}>
                    <td className="px-5 py-3 text-white text-sm font-medium">{MODULO_DISPLAY[mod] ?? mod}</td>
                    {ACTIONS.map(action => {
                      const codigo = getPermisoCodigo(mod, action)
                      const allowed = hasPermission(selectedRole, codigo)
                      const permiso = getPermisoPorCodigo(codigo)
                      return (
                        <td key={action} className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleToggle(mod, action)}
                            disabled={selectedRole.nombre === 'SUPERADMIN' || !permiso}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center mx-auto transition-all ${
                              allowed
                                ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                                : 'bg-slate-700 text-slate-600 hover:bg-slate-600'
                            } ${selectedRole.nombre === 'SUPERADMIN' || !permiso ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                          >
                            {allowed ? <Check size={13} /> : <XIcon size={13} />}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
                {modulos.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-slate-500 py-10 text-sm">No hay permisos configurados</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="text-slate-500 text-xs">
            Haga clic en cada celda para alternar el permiso. Los cambios se aplican automáticamente.
          </p>
        </>
      )}
    </div>
  )
}
