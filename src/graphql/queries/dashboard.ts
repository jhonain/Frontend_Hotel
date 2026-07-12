import { gql } from '@apollo/client'

export const DASHBOARD_HABITACIONES = gql`
  query DashboardHabitaciones {
    habitaciones {
      id numero tipo piso precio estado
    }
  }
`

export const DASHBOARD_RESERVAS_ACTIVAS = gql`
  query DashboardReservasActivas {
    reservasPorEstado(estado: "ACTIVA") {
      id huespedNombre habitacionNumero checkIn checkOut totalPagar
    }
  }
`

export const DASHBOARD_RESERVAS_PENDIENTES = gql`
  query DashboardReservasPendientes {
    reservasPorEstado(estado: "PENDIENTE") {
      id huespedNombre habitacionNumero checkIn checkOut totalPagar
    }
  }
`

export const DASHBOARD_RESERVAS_RECIENTES = gql`
  query DashboardReservasRecientes {
    reservasPaginadas(page: 0, size: 10) {
      items {
        id huespedNombre habitacionNumero checkIn checkOut estado totalPagar
      }
    }
  }
`

export const DASHBOARD_CAJA = gql`
  query DashboardCaja {
    cajaAbierta {
      id montoInicial totalIngresos totalEgresos estado turno empleadoNombre
    }
  }
`

export const DASHBOARD_FACTURAS_HOY = gql`
  query DashboardFacturasHoy($inicio: String!, $fin: String!) {
    facturasPaginadas(page: 0, size: 100, fechaInicio: $inicio, fechaFin: $fin) {
      items { id total }
    }
  }
`
