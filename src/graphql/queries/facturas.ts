import { gql } from '@apollo/client'

export const FACTURAS_PAGINADAS_QUERY = gql`
  query FacturasPaginadas($page: Int!, $size: Int!, $tipo: TipoComprobante, $estado: EstadoFacturaEnum, $fechaInicio: String, $fechaFin: String) {
    facturasPaginadas(page: $page, size: $size, tipo: $tipo, estado: $estado, fechaInicio: $fechaInicio, fechaFin: $fechaFin) {
      items {
        id
        numeroComprobante
        tipoComprobante
        fechaEmision
        clienteNumeroDoc
        clienteRazonSocial
        total
        estado
        emisorRuc
        emisorRazonSocial
        serieCodigo
        correlativo
        opGravadas
        igv
        codigoSunat
        mensajeSunat
        metodoPago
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
      totalItems
      totalPages
      currentPage
    }
  }
`

export const FACTURA_QUERY = gql`
  query Factura($id: ID!) {
    factura(id: $id) {
      id
      numeroComprobante
      tipoComprobante
      fechaEmision
      fechaVencimiento
      clienteTipoDoc
      clienteNumeroDoc
      clienteRazonSocial
      clienteDireccion
      opGravadas
      igv
      total
      nombreXml
      codigoSunat
      mensajeSunat
      estado
      reservaId
      huespedId
      metodoPago
      emisorRuc
      emisorRazonSocial
      serieCodigo
      correlativo
      items {
        id
        item
        descripcion
        cantidad
        unidadMedida
        valorUnitario
        precioUnitario
        igv
        porcentajeIgv
        valorTotal
        importeTotal
      }
    }
  }
`

export const DETALLE_FACTURA_QUERY = gql`
  query DetalleFactura($facturaId: ID!) {
    detalleFactura(facturaId: $facturaId) {
      id
      item
      descripcion
      cantidad
      unidadMedida
      valorUnitario
      precioUnitario
      igv
      porcentajeIgv
      valorTotal
      importeTotal
    }
  }
`

export const EMISOR_ACTIVO_QUERY = gql`
  query EmisorActivo {
    emisorActivo {
      id
      ruc
      razonSocial
      nombreComercial
      direccion
      ubigeo
      departamento
      provincia
      distrito
      porcentajeIgv
      activo
    }
  }
`

export const SERIES_QUERY = gql`
  query Series {
    series {
      id
      serie
      correlativo
      tipoComprobante
      activo
    }
  }
`

export const RESERVAS_FACTURABLES_QUERY = gql`
  query ReservasFacturables($huespedId: ID!) {
    reservasPorHuesped(huespedId: $huespedId) {
      id
      habitacionNumero
      checkIn
      checkOut
      totalPagar
      estado
    }
  }
`
