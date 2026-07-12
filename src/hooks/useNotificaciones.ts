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
      // Por defecto graphql-ws reintenta solo 5 veces y despues se queda muerto en
      // silencio (por eso hacia falta recargar la pagina). Con retryAttempts alto y
      // shouldRetry siempre true, sigue intentando reconectar indefinidamente con
      // backoff exponencial incorporado por la libreria.
      retryAttempts: Infinity,
      shouldRetry: () => true,
      keepAlive: 10_000,
      on: {
        connected: () => console.info('[WS] conectado'),
        closed: (event) => console.warn('[WS] conexion cerrada', event),
        error: (err) => console.error('[WS] error de conexion', err),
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
            // Solo se evictan los campos del modulo afectado. Esto es suficiente:
            // Apollo detecta que a las queries activas les falta ese campo en cache
            // y las vuelve a pedir solas. No usamos refetchQueries({include:'active'})
            // porque eso fuerza a refrescar TODA query activa en TODA la app a la vez
            // (Dashboard, Roles, Servicios, lo que sea que este montado), lo que hace
            // que la pantalla entera parpadee como si fuera un reload del navegador.
            config.fields.forEach(f => client.cache.evict({ fieldName: f }))
            client.cache.gc()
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
