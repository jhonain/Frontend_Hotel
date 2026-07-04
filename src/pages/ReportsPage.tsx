import { useState } from 'react'
import { useQuery } from '@apollo/client/react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Loader2 } from 'lucide-react'
import { REPORTE_HABITACIONES, REPORTE_RESERVAS_PERIODO, REPORTE_FACTURAS_PERIODO } from '../graphql/queries/reportes'
import type { HabitacionResponse, ReservaResponse, FacturaResponse } from '../types/graphql'

const PIE_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899']
const TIPO_HAB_LABELS: Record<string, string> = {
  SIMPLE: 'Simple', DOBLE: 'Doble', SUITE: 'Suite', MATRIMONIAL: 'Matrimonial',
}
const METODO_PAGO_LABELS: Record<string, string> = {
  EFECTIVO: 'Efectivo', TARJETA: 'Tarjeta', TRANSFERENCIA: 'Transferencia', YAPE: 'Yape', PLIN: 'Plin',
}

function getYearRange(year: number) {
  return { inicio: `${year}-01-01`, fin: `${year}-12-31` }
}

export default function ReportsPage() {
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)

  const { inicio, fin } = getYearRange(year)

  const { data: habData } = useQuery<{ habitaciones: HabitacionResponse[] }>(REPORTE_HABITACIONES)
  const { data: resData, loading: resLoading } = useQuery<{ reservasPaginadas: { items: ReservaResponse[]; totalItems: number } }>(REPORTE_RESERVAS_PERIODO, {
    variables: { page: 0, size: 500 },
  })
  const { data: facData, loading: facLoading } = useQuery<{ facturasPaginadas: { items: FacturaResponse[]; totalItems: number } }>(REPORTE_FACTURAS_PERIODO, {
    variables: { page: 0, size: 500, inicio, fin },
  })

  const loading = resLoading || facLoading
  const habitaciones = habData?.habitaciones ?? []
  const todasReservas = resData?.reservasPaginadas?.items ?? []
  const facturas = facData?.facturasPaginadas?.items ?? []

  const facturasDelAnio = facturas

  const ingresosPorMes = Array.from({ length: 12 }, (_, i) => {
    const mes = i + 1
    const ingresos = facturasDelAnio
      .filter(f => {
        const m = parseInt(f.fechaEmision.split('-')[1], 10)
        return m === mes && f.estado === 'ACEPTADO'
      })
      .reduce((s, f) => s + f.total, 0)
    return {
      mes: `${mes}`.padStart(2, '0'),
      ingresos: Math.round(ingresos * 100) / 100,
    }
  })

  const reservasDelAnio = todasReservas.filter(r => {
    const anio = parseInt(r.checkIn.split('-')[0], 10)
    return anio === year
  })

  const ocupacionPorMes = Array.from({ length: 12 }, (_, i) => {
    const mes = i + 1
    const delMes = reservasDelAnio.filter(r => {
      const m = parseInt(r.checkIn.split('-')[1], 10)
      return m === mes && (r.estado === 'ACTIVA' || r.estado === 'COMPLETADA')
    })
    const noches = delMes.reduce((s, r) => {
      const ci = new Date(r.checkIn)
      const co = new Date(r.checkOut)
      const diff = Math.max(0, Math.ceil((co.getTime() - ci.getTime()) / (1000 * 60 * 60 * 24)))
      return s + diff
    }, 0)
    const hotsDisp = habitaciones.length * new Date(year, mes, 0).getDate()
    const pct = hotsDisp > 0 ? Math.round((noches / hotsDisp) * 100) : 0
    return {
      mes: `${mes}`.padStart(2, '0'),
      ocupacion: Math.min(pct, 100),
    }
  })

  const metodoPagoMap: Record<string, number> = {}
  facturasDelAnio.filter(f => f.metodoPago).forEach(f => {
    const key = f.metodoPago!
    metodoPagoMap[key] = (metodoPagoMap[key] || 0) + f.total
  })
  const metodosPago = Object.entries(metodoPagoMap)
    .map(([key, value]) => ({ name: METODO_PAGO_LABELS[key] || key, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value)

  const tipoCount: Record<string, number> = {}
  habitaciones.forEach(h => {
    const key = h.tipo.toUpperCase()
    tipoCount[key] = (tipoCount[key] || 0) + 1
  })
  const tiposHab = Object.entries(tipoCount)
    .map(([key, value]) => ({ name: TIPO_HAB_LABELS[key] || key, value }))
    .sort((a, b) => b.value - a.value)

  const formatoMoneda = (v: number) => `S/ ${v.toFixed(0)}`

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <Loader2 size={32} className="animate-spin text-amber-500" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Reportes</h1>
        <select
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
        >
          {Array.from({ length: 5 }, (_, i) => currentYear - 2 + i).map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Ingresos Mensuales">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ingresosPorMes}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="mes" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={formatoMoneda} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#fff', fontSize: 13 }}
                formatter={(value: any) => [`S/ ${(Number(value) || 0).toFixed(2)}`, 'Ingresos']}
              />
              <Bar dataKey="ingresos" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Ocupación Mensual (%)">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ocupacionPorMes}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="mes" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} tickFormatter={v => `${v}%`} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#fff', fontSize: 13 }}
                formatter={(value: any) => [`${Number(value) || 0}%`, 'Ocupación']}
              />
              <Bar dataKey="ocupacion" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Métodos de Pago">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={metodosPago} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }: any) => `${name} S/ ${Number(value).toFixed(0)}`}>
                {metodosPago.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#fff', fontSize: 13 }}
                formatter={(value: any) => [`S/ ${(Number(value) || 0).toFixed(2)}`, 'Total']}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Habitaciones por Tipo">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={tiposHab} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }: any) => `${name} (${value})`}>
                {tiposHab.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#fff', fontSize: 13 }}
                formatter={(value: any) => [Number(value) || 0, 'Cantidad']}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5">
      <h3 className="text-white font-semibold text-sm mb-4">{title}</h3>
      {children}
    </div>
  )
}
