import { useEffect, useRef } from 'react'
import { useApolloClient } from '@apollo/client/react'
import { createClient } from 'graphql-ws'
import { getToken } from '../utils/token'

const NOTIFICACIONES_QUERY = `subscription {
  notificacionesSistema { id mensaje modulo }
}`

const REFETCH_MAP: Record<string, { fields: string[] }> = {
  RESERVAS: { fields: ['reservasPaginadas', 'reservas', 'reservasPorEstado', 'habitaciones', 'huespedes'] },
  HABITACIONES: { fields: ['habitacionesPaginadas', 'habitaciones'] },
  CAJA: { fields: ['cajaAbierta', 'movimientosDeCaja', 'resumenCaja', 'cajasPorFechaPaginado', 'facturasPaginadas'] },
}

export function useNotificaciones() {
  const apolloClient = useApolloClient()
  const clientRef = useRef(apolloClient)
  clientRef.current = apolloClient

  useEffect(() => {
    const wsClient = createClient({
      url: 'ws://localhost:8080/graphql',
      connectionParams: () => {
        const token = getToken()
        return { Authorization: token ? `Bearer ${token}` : '' }
      },
    })

    const dispose = wsClient.subscribe(
      { query: NOTIFICACIONES_QUERY },
      {
        next: (result) => {
          const notif = (result.data as { notificacionesSistema?: { id: string; mensaje: string; modulo: string } } | undefined)?.notificacionesSistema
          if (!notif) return

          const config = REFETCH_MAP[notif.modulo]
          if (config) {
            const client = clientRef.current
            config.fields.forEach(f => client.cache.evict({ fieldName: f }))
            client.cache.gc()
            client.refetchQueries({ include: 'active' })
          }
        },
        error: (err) => {
          console.error('[WS] error:', err)
        },
        complete: () => {},
      },
    )

    return () => {
      dispose()
      wsClient.dispose()
    }
  }, [])
}
