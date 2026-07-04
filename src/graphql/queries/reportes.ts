import { gql } from '@apollo/client'

export const REPORTE_HABITACIONES = gql`
  query ReporteHabitaciones {
    habitaciones {
      id numero tipo piso precio estado
    }
  }
`

export const REPORTE_RESERVAS_PERIODO = gql`
  query ReporteReservasPeriodo($page: Int!, $size: Int!) {
    reservasPaginadas(page: $page, size: $size) {
      items {
        id huespedNombre habitacionNumero checkIn checkOut estado totalPagar metodoPago
      }
      totalItems
    }
  }
`

export const REPORTE_FACTURAS_PERIODO = gql`
  query ReporteFacturasPeriodo($page: Int!, $size: Int!, $inicio: String!, $fin: String!) {
    facturasPaginadas(page: $page, size: $size, fechaInicio: $inicio, fechaFin: $fin) {
      items {
        id numeroComprobante tipoComprobante fechaEmision total estado metodoPago
      }
      totalItems
    }
  }
`
