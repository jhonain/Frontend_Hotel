import { useAuth } from '../auth/useAuth'

export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-blue-400 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-slate-300 mb-1">Habitaciones</h2>
          <p className="text-3xl font-bold text-white">--</p>
        </div>
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-slate-300 mb-1">Empleados</h2>
          <p className="text-3xl font-bold text-white">--</p>
        </div>
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-slate-300 mb-1">Usuarios</h2>
          <p className="text-3xl font-bold text-white">--</p>
        </div>
      </div>

      <div className="mt-8 bg-slate-800 rounded-xl border border-slate-700 p-6">
        <h2 className="text-lg font-semibold text-slate-300 mb-2">Bienvenido</h2>
        <p className="text-slate-400">
          Has iniciado sesión como <span className="text-white font-medium">{user?.username}</span>
        </p>
      </div>
    </div>
  )
}
