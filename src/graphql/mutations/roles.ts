import { gql } from '@apollo/client'

export const CREAR_ROL_MUTATION = gql`
  mutation CrearRol($nombre: String!, $descripcion: String) {
    crearRol(nombre: $nombre, descripcion: $descripcion) {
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

export const EDITAR_ROL_MUTATION = gql`
  mutation EditarRol($id: ID!, $nombre: String, $descripcion: String) {
    editarRol(id: $id, nombre: $nombre, descripcion: $descripcion) {
      id
      nombre
      descripcion
    }
  }
`

export const ELIMINAR_ROL_MUTATION = gql`
  mutation EliminarRol($id: ID!) {
    eliminarRol(id: $id)
  }
`

export const ASIGNAR_PERMISOS_ROL_MUTATION = gql`
  mutation AsignarPermisosARol($rolId: ID!, $permisosIds: [ID!]!) {
    asignarPermisosARol(rolId: $rolId, permisosIds: $permisosIds) {
      id
      nombre
      permisos {
        id
        codigo
        modulo
        descripcion
      }
    }
  }
`

export const REVOCAR_PERMISO_ROL_MUTATION = gql`
  mutation RevocarPermisoDeRol($rolId: ID!, $permisoId: ID!) {
    revocarPermisoDeRol(rolId: $rolId, permisoId: $permisoId) {
      id
      nombre
      permisos {
        id
        codigo
        modulo
        descripcion
      }
    }
  }
`
