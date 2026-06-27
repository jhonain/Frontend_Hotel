import { BarChart3, TrendingUp, Users, BedDouble, DollarSign, Download } from 'lucide-react'

const REPORTS = [
  { name: 'Ocupación Mensual', icon: BedDouble, desc: 'Porcentaje de ocupación por mes', color: 'text-blue-400' },
  { name: 'Ingresos por Período', icon: DollarSign, desc: 'Facturación total en un rango de fechas', color: 'text-emerald-400' },
  { name: 'Huéspedes Frecuentes', icon: Users, desc: 'Top huéspedes con más estadías', color: 'text-purple-400' },
  { name: 'Rendimiento por Empleado', icon: TrendingUp, desc: 'Métricas de gestión por empleado', color: 'text-amber-400' },
  { name: 'Resumen de Caja', icon: BarChart3, desc: 'Reporte consolidado de caja', color: 'text-cyan-400' },
]

export default function ReportsPage() {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Reportes</h1>
        <p className="text-slate-400 text-sm mt-0.5">Informes y estadísticas del hotel</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {REPORTS.map(r => {
          const Icon = r.icon
          return (
            <div key={r.name} className="bg-slate-800 border border-slate-700 rounded-2xl p-5 hover:border-slate-600 transition-colors cursor-pointer group">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 bg-slate-700 rounded-xl flex items-center justify-center ${r.color}`}>
                  <Icon size={18} />
                </div>
                <Download size={14} className="text-slate-600 group-hover:text-amber-400 transition-colors" />
              </div>
              <div className="text-white font-semibold text-sm mb-1">{r.name}</div>
              <p className="text-slate-400 text-xs">{r.desc}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
