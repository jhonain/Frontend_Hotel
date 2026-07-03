import { gql } from '@apollo/client'

export const CAJA_ABIERTA_QUERY = gql`
  query CajaAbierta($empleadoId: ID!) {
    cajaAbierta(empleadoId: $empleadoId) {
      id
      codigo
      empleadoId
      empleadoNombre
      fechaApertura
      fechaCierre
      montoInicial
      montoFinal
      totalIngresos
      totalEgresos
      estado
      turno
    }
  }
`

export const MOVIMIENTOS_CAJA_QUERY = gql`
  query MovimientosDeCaja($cajaId: ID!) {
    movimientosDeCaja(cajaId: $cajaId) {
      id
      cajaId
      reservaId
      tipo
      monto
      concepto
      fecha
    }
  }
`

export const CAJAS_POR_FECHA_QUERY = gql`
  query CajasPorFecha($inicio: String!, $fin: String!) {
    cajasPorFecha(inicio: $inicio, fin: $fin) {
      id
      codigo
      empleadoId
      empleadoNombre
      fechaApertura
      fechaCierre
      montoInicial
      montoFinal
      totalIngresos
      totalEgresos
      estado
      turno
    }
  }
`

export const RESUMEN_CAJA_QUERY = gql`
  query ResumenCaja($inicio: String!, $fin: String!) {
    resumenCaja(inicio: $inicio, fin: $fin) {
      totalCajas
      cajasAbiertas
      totalIngresos
      totalEgresos
      saldoTotal
    }
  }
`

export const CAJAS_POR_FECHA_PAGINADAS_QUERY = gql`
  query CajasPorFechaPaginado($inicio: String!, $fin: String!, $page: Int!, $size: Int!) {
    cajasPorFechaPaginado(inicio: $inicio, fin: $fin, page: $page, size: $size) {
      items {
        id
        codigo
        empleadoId
        empleadoNombre
        fechaApertura
        fechaCierre
        montoInicial
        montoFinal
        totalIngresos
        totalEgresos
        estado
        turno
      }
      totalItems
      totalPages
      currentPage
    }
  }
`

export const MOVIMIENTOS_CAJA_PAGINADOS_QUERY = gql`
  query MovimientosDeCajaPaginados($cajaId: ID!, $page: Int!, $size: Int!) {
    movimientosDeCajaPaginados(cajaId: $cajaId, page: $page, size: $size) {
      items {
        id
        cajaId
        reservaId
        tipo
        monto
        concepto
        fecha
      }
      totalItems
      totalPages
      currentPage
    }
  }
`
