import { Outlet } from 'react-router-dom'
import Navbar from './Sidebar'
import { useNotificaciones } from '../../hooks/useNotificaciones'

export default function Layout() {
  useNotificaciones()

  return (
    <div className="min-h-screen bg-slate-900 text-white flex">
      <Navbar />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
