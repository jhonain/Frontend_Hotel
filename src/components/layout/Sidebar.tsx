import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import {
  Hotel, LayoutDashboard, BedDouble, Users, CalendarDays,
  DollarSign, Receipt, ConciergeBell, BarChart3, UserCog,
  ShieldCheck, LogOut, ChevronRight,
} from 'lucide-react'

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'AUDITOR'] },
  { id: 'rooms', label: 'Habitaciones', icon: BedDouble, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'RECEPCIONISTA'] },
  { id: 'guests', label: 'Huéspedes', icon: Users, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'RECEPCIONISTA'] },
  { id: 'reservations', label: 'Reservas', icon: CalendarDays, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'RECEPCIONISTA'] },
  { id: 'cash', label: 'Caja', icon: DollarSign, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'CAJERO'] },
  { id: 'billing', label: 'Facturación', icon: Receipt, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'CAJERO'] },
  { id: 'services', label: 'Servicios Adicionales', icon: ConciergeBell, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'RECEPCIONISTA'] },
  { id: 'reports', label: 'Reportes', icon: BarChart3, roles: ['SUPERADMIN', 'ADMINISTRADOR', 'AUDITOR'] },
  { id: 'staff', label: 'Personal', icon: UserCog, roles: ['SUPERADMIN', 'ADMINISTRADOR'] },
  { id: 'roles', label: 'Roles y Permisos', icon: ShieldCheck, roles: ['SUPERADMIN'] },
]

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN: 'Superadmin', ADMINISTRADOR: 'Administrador',
  RECEPCIONISTA: 'Recepcionista', CAJERO: 'Cajero', AUDITOR: 'Auditor',
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const active = location.pathname.replace('/', '') || 'dashboard'
  const role = user?.role ?? ''

  const visible = NAV.filter(n => n.roles.includes(role))

  return (
    <aside className="w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800">
        <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
          <Hotel size={18} className="text-white" />
        </div>
        <div>
          <div className="text-white font-bold text-sm tracking-tight">Hostal Señorío del Cinto</div>
          <div className="text-slate-500 text-xs">Sistema Hotelero</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visible.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => navigate(`/${id}`)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${isActive ? 'bg-amber-500/15 text-amber-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
            >
              <Icon size={17} className={isActive ? 'text-amber-400' : 'text-slate-500 group-hover:text-slate-300'} />
              <span className="flex-1 text-left">{label}</span>
              {isActive && <ChevronRight size={13} className="text-amber-400" />}
            </button>
          )
        })}
      </nav>

      <div className="border-t border-slate-800 px-4 py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
            <span className="text-amber-400 text-xs font-bold">{ROLE_LABELS[role]?.charAt(0)}</span>
          </div>
          <div className="min-w-0">
            <div className="text-white text-xs font-medium truncate">{user?.username ?? 'Usuario'}</div>
            <div className="text-slate-500 text-xs">{ROLE_LABELS[role]}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 text-xs font-medium transition-all"
        >
          <LogOut size={14} />Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
