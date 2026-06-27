import { Wifi, UtensilsCrossed, Dumbbell, Sparkles, ShoppingCart, RefreshCw } from 'lucide-react'

const SERVICES = [
  { name: 'WiFi Premium', icon: Wifi, price: 'S/ 25/día', desc: 'Internet de alta velocidad' },
  { name: 'Desayuno Buffet', icon: UtensilsCrossed, price: 'S/ 45/pers.', desc: 'De 6:30 a 10:00 a.m.' },
  { name: 'Lavandería', icon: RefreshCw, price: 'S/ 30/prenda', desc: 'Recojo y entrega en habitación' },
  { name: 'Gimnasio', icon: Dumbbell, price: 'Gratuito', desc: 'Abierto 24/7' },
  { name: 'Spa', icon: Sparkles, price: 'S/ 120/sesión', desc: 'Masajes y tratamientos' },
  { name: 'Room Service', icon: ShoppingCart, price: 'S/ 15 cargo', desc: 'Menú disponible 24 horas' },
]

export default function ServicesPage() {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Servicios del Hotel</h1>
        <p className="text-slate-400 text-sm mt-0.5">Catálogo de servicios disponibles</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SERVICES.map(s => {
          const Icon = s.icon
          return (
            <div key={s.name} className="bg-slate-800 border border-slate-700 rounded-2xl p-5 hover:border-slate-600 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                  <Icon size={18} className="text-amber-400" />
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{s.name}</div>
                  <div className="text-amber-400 text-xs font-medium">{s.price}</div>
                </div>
              </div>
              <p className="text-slate-400 text-xs">{s.desc}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
