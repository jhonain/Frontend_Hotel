import { gql } from '@apollo/client'

export const RESERVAS_QUERY = gql`
  query Reservas {
    reservas {
      id
      huespedNombre
      habitacionNumero
      checkIn
      checkOut
      estado
      numeroPersonas
      totalPagar
      empleadoNombre
      huespedId
      habitacionId
      empleadoId
    }
  }
`

export const RESERVAS_PAGINADAS_QUERY = gql`
  query ReservasPaginadas($page: Int!, $size: Int!) {
    reservasPaginadas(page: $page, size: $size) {
      items {
        id
        huespedNombre
        habitacionNumero
        checkIn
        checkOut
        estado
        numeroPersonas
        totalPagar
        empleadoNombre
        huespedId
        habitacionId
        empleadoId
      }
      totalItems
      totalPages
      currentPage
    }
  }
`

export const RESERVAS_POR_HUESPED_QUERY = gql`
  query ReservasPorHuesped($huespedId: ID!) {
    reservasPorHuesped(huespedId: $huespedId) {
      id
      habitacionNumero
      checkIn
      checkOut
      totalPagar
      estado
    }
  }
`
