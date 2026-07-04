import { gql } from '@apollo/client'

export const GENERAR_FACTURA_MUTATION = gql`
  mutation GenerarFactura($input: FacturaInput!) {
    generarFactura(input: $input) {
      id
      numeroComprobante
      tipoComprobante
      fechaEmision
      clienteNumeroDoc
      clienteRazonSocial
      clienteDireccion
      opGravadas
      igv
      total
      estado
      codigoSunat
      mensajeSunat
      emisorRuc
      emisorRazonSocial
      serieCodigo
      correlativo
      items {
        id
        item
        descripcion
        cantidad
        valorUnitario
        precioUnitario
        igv
        importeTotal
      }
    }
  }
`

export const CREAR_EMISOR_MUTATION = gql`
  mutation CrearEmisor($input: EmisorInput!) {
    crearEmisor(input: $input) {
      id
      ruc
      razonSocial
      nombreComercial
      direccion
      activo
    }
  }
`

export const EDITAR_EMISOR_MUTATION = gql`
  mutation EditarEmisor($id: ID!, $input: EmisorInput!) {
    editarEmisor(id: $id, input: $input) {
      id
      ruc
      razonSocial
      nombreComercial
      direccion
      activo
    }
  }
`

export const CREAR_SERIE_MUTATION = gql`
  mutation CrearSerie($input: SerieInput!) {
    crearSerie(input: $input) {
      id
      serie
      correlativo
      tipoComprobante
      activo
    }
  }
`
