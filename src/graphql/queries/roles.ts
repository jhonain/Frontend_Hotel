import { gql } from '@apollo/client'

export const ROLES_QUERY = gql`
  query Roles {
    roles {
      id
      nombre
      descripcion
      permisos {
        id
        codigo
        modulo
        descripcion
      }
    }
  }
`

export const PERMISOS_QUERY = gql`
  query Permisos {
    permisos {
      id
      codigo
      modulo
      descripcion
    }
  }
`
