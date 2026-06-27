import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-6xl font-extrabold text-blue-400 mb-4">404</h1>
        <p className="text-slate-400 text-lg mb-6">Página no encontrada</p>
        <Link
          to="/"
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-all inline-block"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
