import { gql } from '@apollo/client'

export const SERVICIOS_ADICIONALES_QUERY = gql`
  query ServiciosAdicionales {
    serviciosAdicionales {
      id
      nombre
      descripcion
      precio
      categoria
      disponible
    }
  }
`
