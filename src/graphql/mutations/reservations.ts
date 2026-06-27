import { gql } from '@apollo/client'

export const CREAR_RESERVA_MUTATION = gql`
  mutation CrearReserva($input: ReservaInput!) {
    crearReserva(input: $input) {
      id
      huespedNombre
      habitacionNumero
      checkIn
      checkOut
      estado
      numeroPersonas
      totalPagar
    }
  }
`

export const CHECKIN_RESERVA_MUTATION = gql`
  mutation CheckinReserva($id: ID!, $metodoPago: MetodoPago!) {
    checkinReserva(id: $id, metodoPago: $metodoPago) {
      id
      estado
      fechaCheckIn
    }
  }
`

export const CHECKOUT_RESERVA_MUTATION = gql`
  mutation CheckoutReserva($id: ID!) {
    checkoutReserva(id: $id) {
      id
      estado
    }
  }
`

export const CANCELAR_RESERVA_MUTATION = gql`
  mutation CancelarReserva($id: ID!) {
    cancelarReserva(id: $id) {
      id
      estado
    }
  }
`
