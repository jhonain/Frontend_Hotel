import { gql } from '@apollo/client'

export const CREAR_EMPLEADO_MUTATION = gql`
  mutation CrearEmpleado($input: EmpleadoInput!) {
    crearEmpleado(input: $input) {
      id
      nombre
      apellido
      cargo
      turno
      telefono
      salario
      activo
      usuario {
        id
        username
      }
    }
  }
`

export const EDITAR_EMPLEADO_MUTATION = gql`
  mutation EditarEmpleado($id: ID!, $input: EmpleadoInput!) {
    editarEmpleado(id: $id, input: $input) {
      id
      nombre
      apellido
      cargo
      turno
      telefono
      salario
      activo
      usuario {
        id
        username
      }
    }
  }
`

export const ELIMINAR_EMPLEADO_MUTATION = gql`
  mutation EliminarEmpleado($id: ID!) {
    eliminarEmpleado(id: $id)
  }
`

export const ASIGNAR_USUARIO_A_EMPLEADO_MUTATION = gql`
  mutation AsignarUsuarioAEmpleado($empleadoId: ID!, $usuarioId: ID!) {
    asignarUsuarioAEmpleado(empleadoId: $empleadoId, usuarioId: $usuarioId) {
      id
      nombre
      apellido
      cargo
      usuario {
        id
        username
      }
    }
  }
`
