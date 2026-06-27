import { gql } from '@apollo/client'

export const HUESPEDES_QUERY = gql`
  query Huespedes {
    huespedes {
      id
      nombre
      apellido
      tipoDocumento
      numeroDocumento
      email
      telefono
      nacionalidad
    }
  }
`

export const HUESPEDES_PAGINADOS_QUERY = gql`
  query HuespedesPaginados($page: Int!, $size: Int!) {
    huespedesPaginados(page: $page, size: $size) {
      items {
        id
        nombre
        apellido
        tipoDocumento
        numeroDocumento
        email
        telefono
        nacionalidad
      }
      totalItems
      totalPages
      currentPage
    }
  }
`
