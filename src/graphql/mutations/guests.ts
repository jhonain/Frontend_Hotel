import { gql } from '@apollo/client'

export const CREAR_HUESPED_MUTATION = gql`
  mutation CrearHuesped($input: HuespedInput!) {
    crearHuesped(input: $input) {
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

export const EDITAR_HUESPED_MUTATION = gql`
  mutation EditarHuesped($id: ID!, $input: HuespedInput!) {
    editarHuesped(id: $id, input: $input) {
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

export const ELIMINAR_HUESPED_MUTATION = gql`
  mutation EliminarHuesped($id: ID!) {
    eliminarHuesped(id: $id)
  }
`
