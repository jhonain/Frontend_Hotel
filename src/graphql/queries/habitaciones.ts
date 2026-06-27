import { gql } from '@apollo/client'

export const HABITACIONES_QUERY = gql`
  query Habitaciones {
    habitaciones {
      id
      numero
      tipo
      piso
      capacidad
      precio
      estado
      descripcion
      imagenUrl
    }
  }
`

export const HABITACIONES_PAGINADAS_QUERY = gql`
  query HabitacionesPaginadas($page: Int!, $size: Int!) {
    habitacionesPaginadas(page: $page, size: $size) {
      items {
        id
        numero
        tipo
        piso
        capacidad
        precio
        estado
        descripcion
        imagenUrl
      }
      totalItems
      totalPages
      currentPage
    }
  }
`
