import { gql } from '@apollo/client'

export const EMPLEADOS_QUERY = gql`
  query Empleados {
    empleados {
      id
      nombre
      apellido
      cargo
      turno
      telefono
      salario
      activo
      fechaContratacion
      usuario {
        id
        username
      }
    }
  }
`

export const EMPLEADOS_ACTIVOS_QUERY = gql`
  query EmpleadosActivos {
    empleadosActivos {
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
