import { gql } from '@apollo/client'

export const CREAR_SERVICIO_ADICIONAL_MUTATION = gql`
  mutation CrearServicioAdicional($input: ServicioAdicionalInput!) {
    crearServicioAdicional(input: $input) {
      id
      nombre
      descripcion
      precio
      categoria
      disponible
    }
  }
`

export const EDITAR_SERVICIO_ADICIONAL_MUTATION = gql`
  mutation EditarServicioAdicional($id: ID!, $input: ServicioAdicionalInput!) {
    editarServicioAdicional(id: $id, input: $input) {
      id
      nombre
      descripcion
      precio
      categoria
      disponible
    }
  }
`

export const ELIMINAR_SERVICIO_ADICIONAL_MUTATION = gql`
  mutation EliminarServicioAdicional($id: ID!) {
    eliminarServicioAdicional(id: $id)
  }
`
