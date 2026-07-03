import { gql } from '@apollo/client'

export const ABRIR_CAJA_MUTATION = gql`
  mutation AbrirCaja($empleadoId: ID!, $montoInicial: Float!) {
    abrirCaja(empleadoId: $empleadoId, montoInicial: $montoInicial) {
      id
      codigo
      empleadoId
      empleadoNombre
      fechaApertura
      montoInicial
      totalIngresos
      totalEgresos
      estado
      turno
    }
  }
`

export const CERRAR_CAJA_MUTATION = gql`
  mutation CerrarCaja($id: ID!, $montoFinal: Float!) {
    cerrarCaja(id: $id, montoFinal: $montoFinal) {
      id
      codigo
      estado
      fechaCierre
      montoFinal
    }
  }
`

export const REGISTRAR_EGRESO_MUTATION = gql`
  mutation RegistrarEgreso($input: EgresoInput!) {
    registrarEgreso(input: $input) {
      id
      cajaId
      tipo
      monto
      concepto
      fecha
    }
  }
`
