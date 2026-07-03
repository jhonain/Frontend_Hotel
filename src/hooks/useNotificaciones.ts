import { useEffect } from 'react'
import { useApolloClient } from '@apollo/client/react'
import { createClient } from 'graphql-ws'
import { getToken } from '../utils/token'

const wsClient = createClient({
  url: 'ws://localhost:8080/graphql',
  connectionParams: () => {
    const token = getToken()
    return { Authorization: token ? `Bearer ${token}` : '' }
  },
})

export function useNotificaciones() {
  const client = useApolloClient()

  useEffect(() => {
    const cleanup = wsClient.subscribe(
      {
        query: 'subscription { notificacionesSistema { id mensaje modulo } }',
      },
      {
        next(data: { data?: { notificacionesSistema?: { id: string; mensaje: string; modulo: string } } }) {
          const notif = data?.data?.notificacionesSistema
          if (!notif) return
          console.log('🔔 Notificación recibida:', notif.modulo)

          const refetchMap: Record<string, { fields: string[]; queries: string[] }> = {
            RESERVAS: { fields: ['reservas', 'habitaciones'], queries: ['Reservas', 'Habitaciones'] },
            HABITACIONES: { fields: ['habitaciones'], queries: ['Habitaciones'] },
            CAJA: { fields: ['caja', 'movimientos'], queries: ['Caja', 'Movimientos'] },
          }

          const config = refetchMap[notif.modulo]
          if (config) {
            config.fields.forEach(f => client.cache.evict({ fieldName: f }))
            client.cache.gc()
            client.refetchQueries({ include: config.queries })
          }
        },
        error(err: Error) {
          console.error('❌ WS error:', err)
        },
        complete() {
          console.log('WS connection closed')
        },
      },
    )
    return cleanup
  }, [client])
}
