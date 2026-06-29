import { gql } from '@apollo/client'

export const CREAR_HABITACION_MUTATION = gql`
  mutation CrearHabitacion($input: HabitacionInput!) {
    crearHabitacion(input: $input) {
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

export const EDITAR_HABITACION_MUTATION = gql`
  mutation EditarHabitacion($id: ID!, $input: HabitacionInput!) {
    editarHabitacion(id: $id, input: $input) {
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

export const ELIMINAR_HABITACION_MUTATION = gql`
  mutation EliminarHabitacion($id: ID!) {
    eliminarHabitacion(id: $id)
  }
`

export const CAMBIAR_ESTADO_HABITACION_MUTATION = gql`
  mutation CambiarEstadoHabitacion($id: ID!, $estado: EstadoHabitacion!) {
    cambiarEstadoHabitacion(id: $id, estado: $estado) {
      id
      estado
    }
  }
`
