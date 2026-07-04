export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type CajaPage = {
  __typename?: 'CajaPage';
  currentPage: Scalars['Int']['output'];
  items: Array<CajaResponse>;
  totalItems: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type CajaResponse = {
  __typename?: 'CajaResponse';
  codigo: Scalars['String']['output'];
  empleadoId: Scalars['ID']['output'];
  empleadoNombre: Scalars['String']['output'];
  estado: EstadoCaja;
  fechaApertura: Scalars['String']['output'];
  fechaCierre?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  montoFinal?: Maybe<Scalars['Float']['output']>;
  montoInicial: Scalars['Float']['output'];
  totalEgresos: Scalars['Float']['output'];
  totalIngresos: Scalars['Float']['output'];
  turno: Turno;
};

export type Cargo =
  | 'ADMINISTRADOR'
  | 'AUDITOR'
  | 'CAJERO'
  | 'RECEPCIONISTA'
  | 'SUPERADMIN';

export type CategoriaServicio =
  | 'ALIMENTACION'
  | 'GIMNASIO'
  | 'LAVANDERIA'
  | 'OTROS'
  | 'SPA'
  | 'WIFI';

export type EgresoInput = {
  cajaId: Scalars['ID']['input'];
  concepto: Scalars['String']['input'];
  monto: Scalars['Float']['input'];
};

export type EmisorInput = {
  claveSol?: InputMaybe<Scalars['String']['input']>;
  departamento?: InputMaybe<Scalars['String']['input']>;
  direccion?: InputMaybe<Scalars['String']['input']>;
  distrito?: InputMaybe<Scalars['String']['input']>;
  nombreComercial?: InputMaybe<Scalars['String']['input']>;
  porcentajeIgv?: InputMaybe<Scalars['Float']['input']>;
  provincia?: InputMaybe<Scalars['String']['input']>;
  razonSocial: Scalars['String']['input'];
  ruc: Scalars['String']['input'];
  ubigeo?: InputMaybe<Scalars['String']['input']>;
  usuarioSol?: InputMaybe<Scalars['String']['input']>;
};

export type EmisorResponse = {
  __typename?: 'EmisorResponse';
  activo: Scalars['Boolean']['output'];
  departamento?: Maybe<Scalars['String']['output']>;
  direccion?: Maybe<Scalars['String']['output']>;
  distrito?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  nombreComercial?: Maybe<Scalars['String']['output']>;
  porcentajeIgv: Scalars['Float']['output'];
  provincia?: Maybe<Scalars['String']['output']>;
  razonSocial: Scalars['String']['output'];
  ruc: Scalars['String']['output'];
  ubigeo?: Maybe<Scalars['String']['output']>;
};

export type Empleado = {
  __typename?: 'Empleado';
  activo: Scalars['Boolean']['output'];
  apellido: Scalars['String']['output'];
  cargo: Cargo;
  diasParaPago?: Maybe<Scalars['Int']['output']>;
  estadoPago?: Maybe<Scalars['String']['output']>;
  fechaContratacion?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  nombre: Scalars['String']['output'];
  pagoPendiente?: Maybe<Scalars['Boolean']['output']>;
  /**  Cálculos de pago */
  proximoPago?: Maybe<Scalars['String']['output']>;
  salario: Scalars['Float']['output'];
  salarioPendiente?: Maybe<Scalars['Float']['output']>;
  telefono: Scalars['String']['output'];
  turno: TurnoEmpleado;
  usuario?: Maybe<UsuarioInfo>;
};

export type EmpleadoInput = {
  apellido: Scalars['String']['input'];
  cargo: Cargo;
  fechaContratacion?: InputMaybe<Scalars['String']['input']>;
  nombre: Scalars['String']['input'];
  salario: Scalars['Float']['input'];
  telefono: Scalars['String']['input'];
  turno: TurnoEmpleado;
};

export type EstadoCaja =
  | 'ABIERTA'
  | 'CERRADA';

export type EstadoFacturaEnum =
  | 'ACEPTADO'
  | 'ANULADO'
  | 'BORRADOR'
  | 'RECHAZADO';

export type EstadoHabitacion =
  | 'BLOQUEADA'
  | 'DISPONIBLE'
  | 'EN_LIMPIEZA'
  | 'MANTENIMIENTO'
  | 'OCUPADA';

export type EstadoReserva =
  | 'ACTIVA'
  | 'CANCELADA'
  | 'COMPLETADA'
  | 'PENDIENTE';

export type DetalleResponse = {
  __typename?: 'DetalleResponse';
  id: Scalars['ID']['output'];
  item: Scalars['Int']['output'];
  descripcion: Scalars['String']['output'];
  cantidad: Scalars['Float']['output'];
  unidadMedida?: Maybe<Scalars['String']['output']>;
  valorUnitario: Scalars['Float']['output'];
  precioUnitario: Scalars['Float']['output'];
  igv: Scalars['Float']['output'];
  porcentajeIgv: Scalars['Float']['output'];
  valorTotal: Scalars['Float']['output'];
  importeTotal: Scalars['Float']['output'];
};

export type ItemManualInput = {
  descripcion: Scalars['String']['input'];
  cantidad?: Scalars['Float']['input'];
  precioUnitario: Scalars['Float']['input'];
  unidadMedida?: InputMaybe<Scalars['String']['input']>;
};

export type FacturaInput = {
  tipoComprobante: TipoComprobante;
  clienteId?: InputMaybe<Scalars['ID']['input']>;
  reservaIds?: InputMaybe<Array<Scalars['ID']['input']>>;
  itemsExtra?: InputMaybe<Array<ItemManualInput>>;
  clienteTipoDoc?: InputMaybe<Scalars['String']['input']>;
  clienteNumeroDoc?: InputMaybe<Scalars['String']['input']>;
  clienteRazonSocial?: InputMaybe<Scalars['String']['input']>;
  clienteDireccion?: InputMaybe<Scalars['String']['input']>;
};

export type FacturaPage = {
  __typename?: 'FacturaPage';
  currentPage: Scalars['Int']['output'];
  items: Array<FacturaResponse>;
  totalItems: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type FacturaResponse = {
  __typename?: 'FacturaResponse';
  clienteDireccion?: Maybe<Scalars['String']['output']>;
  clienteNumeroDoc?: Maybe<Scalars['String']['output']>;
  clienteRazonSocial?: Maybe<Scalars['String']['output']>;
  clienteTipoDoc?: Maybe<Scalars['String']['output']>;
  codigoSunat?: Maybe<Scalars['String']['output']>;
  correlativo: Scalars['Int']['output'];
  emisorId: Scalars['ID']['output'];
  emisorRazonSocial: Scalars['String']['output'];
  emisorRuc: Scalars['String']['output'];
  estado: EstadoFacturaEnum;
  fechaEmision: Scalars['String']['output'];
  fechaVencimiento?: Maybe<Scalars['String']['output']>;
  huespedId?: Maybe<Scalars['ID']['output']>;
  id: Scalars['ID']['output'];
  igv: Scalars['Float']['output'];
  items: Array<DetalleResponse>;
  mensajeSunat?: Maybe<Scalars['String']['output']>;
  metodoPago?: Maybe<MetodoPago>;
  nombreXml?: Maybe<Scalars['String']['output']>;
  numeroComprobante: Scalars['String']['output'];
  opGravadas: Scalars['Float']['output'];
  reservaId?: Maybe<Scalars['ID']['output']>;
  serieCodigo: Scalars['String']['output'];
  serieId: Scalars['ID']['output'];
  tipoComprobante: TipoComprobante;
  total: Scalars['Float']['output'];
};

export type HabitacionInput = {
  capacidad: Scalars['Int']['input'];
  descripcion?: InputMaybe<Scalars['String']['input']>;
  estado?: InputMaybe<EstadoHabitacion>;
  imagenUrl?: InputMaybe<Scalars['String']['input']>;
  numero: Scalars['String']['input'];
  piso: Scalars['Int']['input'];
  precio: Scalars['Float']['input'];
  tipo: Scalars['String']['input'];
};

export type HabitacionPage = {
  __typename?: 'HabitacionPage';
  currentPage: Scalars['Int']['output'];
  items: Array<HabitacionResponse>;
  totalItems: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type HabitacionResponse = {
  __typename?: 'HabitacionResponse';
  capacidad: Scalars['Int']['output'];
  descripcion?: Maybe<Scalars['String']['output']>;
  estado: EstadoHabitacion;
  id: Scalars['ID']['output'];
  imagenUrl?: Maybe<Scalars['String']['output']>;
  numero: Scalars['String']['output'];
  piso: Scalars['Int']['output'];
  precio: Scalars['Float']['output'];
  tipo: Scalars['String']['output'];
};

export type HuespedInput = {
  apellido: Scalars['String']['input'];
  email?: InputMaybe<Scalars['String']['input']>;
  nacionalidad: Scalars['String']['input'];
  nombre: Scalars['String']['input'];
  numeroDocumento: Scalars['String']['input'];
  telefono?: InputMaybe<Scalars['String']['input']>;
  tipoDocumento: TipoDoc;
};

export type HuespedPage = {
  __typename?: 'HuespedPage';
  currentPage: Scalars['Int']['output'];
  items: Array<HuespedResponse>;
  totalItems: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type HuespedResponse = {
  __typename?: 'HuespedResponse';
  apellido: Scalars['String']['output'];
  email?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  nacionalidad: Scalars['String']['output'];
  nombre: Scalars['String']['output'];
  numeroDocumento: Scalars['String']['output'];
  telefono?: Maybe<Scalars['String']['output']>;
  tipoDocumento: TipoDoc;
};

export type LoginRequest = {
  password: Scalars['String']['input'];
  username: Scalars['String']['input'];
};

export type LoginResponse = {
  __typename?: 'LoginResponse';
  email?: Maybe<Scalars['String']['output']>;
  token: Scalars['String']['output'];
  username: Scalars['String']['output'];
};

export type MetodoPago =
  | 'EFECTIVO'
  | 'PLIN'
  | 'TARJETA'
  | 'TRANSFERENCIA'
  | 'YAPE';

export type MovimientoPage = {
  __typename?: 'MovimientoPage';
  currentPage: Scalars['Int']['output'];
  items: Array<MovimientoResponse>;
  totalItems: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type MovimientoResponse = {
  __typename?: 'MovimientoResponse';
  cajaId: Scalars['ID']['output'];
  concepto: Scalars['String']['output'];
  fecha: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  monto: Scalars['Float']['output'];
  reservaId?: Maybe<Scalars['ID']['output']>;
  tipo: Scalars['String']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  _empty?: Maybe<Scalars['String']['output']>;
  abrirCaja: CajaResponse;
  asignarPermisosARol: Rol;
  asignarUsuarioAEmpleado: Empleado;
  cambiarEstadoEmpleado: Empleado;
  cambiarEstadoHabitacion: HabitacionResponse;
  cancelarReserva: ReservaResponse;
  cerrarCaja: CajaResponse;
  checkinReserva: ReservaResponse;
  checkoutReserva: ReservaResponse;
  crearEmisor: EmisorResponse;
  crearEmpleado: Empleado;
  crearHabitacion: HabitacionResponse;
  crearHuesped: HuespedResponse;
  /**  Permisos */
  crearPermiso: Permiso;
  crearReserva: ReservaResponse;
  /**  Roles */
  crearRol: Rol;
  crearSerie: SerieResponse;
  crearServicioAdicional: ServicioAdicionalResponse;
  editarEmisor: EmisorResponse;
  editarEmpleado: Empleado;
  editarHabitacion: HabitacionResponse;
  editarHuesped: HuespedResponse;
  editarPermiso: Permiso;
  editarReserva: ReservaResponse;
  editarRol: Rol;
  editarServicioAdicional: ServicioAdicionalResponse;
  eliminarEmpleado: Scalars['Boolean']['output'];
  eliminarHabitacion: Scalars['Boolean']['output'];
  eliminarHuesped: Scalars['Boolean']['output'];
  eliminarPermiso: Scalars['Boolean']['output'];
  eliminarReserva: Scalars['Boolean']['output'];
  eliminarRol: Scalars['Boolean']['output'];
  eliminarServicioAdicional: Scalars['Boolean']['output'];
  generarFactura: FacturaResponse;
  login: LoginResponse;
  logout: Scalars['Boolean']['output'];
  register: LoginResponse;
  registrarEgreso: MovimientoResponse;
  revocarPermisoDeRol: Rol;
};


export type MutationAbrirCajaArgs = {
  empleadoId: Scalars['ID']['input'];
  montoInicial: Scalars['Float']['input'];
};


export type MutationAsignarPermisosARolArgs = {
  permisosIds: Array<Scalars['ID']['input']>;
  rolId: Scalars['ID']['input'];
};


export type MutationAsignarUsuarioAEmpleadoArgs = {
  empleadoId: Scalars['ID']['input'];
  usuarioId: Scalars['ID']['input'];
};


export type MutationCambiarEstadoEmpleadoArgs = {
  activo: Scalars['Boolean']['input'];
  id: Scalars['ID']['input'];
};


export type MutationCambiarEstadoHabitacionArgs = {
  estado: EstadoHabitacion;
  id: Scalars['ID']['input'];
};


export type MutationCancelarReservaArgs = {
  id: Scalars['ID']['input'];
};


export type MutationCerrarCajaArgs = {
  id: Scalars['ID']['input'];
  montoFinal: Scalars['Float']['input'];
};


export type MutationCheckinReservaArgs = {
  id: Scalars['ID']['input'];
  metodoPago: MetodoPago;
};


export type MutationCheckoutReservaArgs = {
  id: Scalars['ID']['input'];
};


export type MutationCrearEmisorArgs = {
  input: EmisorInput;
};


export type MutationCrearEmpleadoArgs = {
  input: EmpleadoInput;
};


export type MutationCrearHabitacionArgs = {
  input: HabitacionInput;
};


export type MutationCrearHuespedArgs = {
  input: HuespedInput;
};


export type MutationCrearPermisoArgs = {
  codigo: Scalars['String']['input'];
  descripcion?: InputMaybe<Scalars['String']['input']>;
  modulo: Scalars['String']['input'];
};


export type MutationCrearReservaArgs = {
  input: ReservaInput;
};


export type MutationCrearRolArgs = {
  descripcion?: InputMaybe<Scalars['String']['input']>;
  nombre: Scalars['String']['input'];
};


export type MutationCrearSerieArgs = {
  input: SerieInput;
};


export type MutationCrearServicioAdicionalArgs = {
  input: ServicioAdicionalInput;
};


export type MutationEditarEmisorArgs = {
  id: Scalars['ID']['input'];
  input: EmisorInput;
};


export type MutationEditarEmpleadoArgs = {
  id: Scalars['ID']['input'];
  input: EmpleadoInput;
};


export type MutationEditarHabitacionArgs = {
  id: Scalars['ID']['input'];
  input: HabitacionInput;
};


export type MutationEditarHuespedArgs = {
  id: Scalars['ID']['input'];
  input: HuespedInput;
};


export type MutationEditarPermisoArgs = {
  codigo: Scalars['String']['input'];
  descripcion?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  modulo: Scalars['String']['input'];
};


export type MutationEditarReservaArgs = {
  id: Scalars['ID']['input'];
  input: ReservaInput;
};


export type MutationEditarRolArgs = {
  descripcion?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  nombre?: InputMaybe<Scalars['String']['input']>;
};


export type MutationEditarServicioAdicionalArgs = {
  id: Scalars['ID']['input'];
  input: ServicioAdicionalInput;
};


export type MutationEliminarEmpleadoArgs = {
  id: Scalars['ID']['input'];
};


export type MutationEliminarHabitacionArgs = {
  id: Scalars['ID']['input'];
};


export type MutationEliminarHuespedArgs = {
  id: Scalars['ID']['input'];
};


export type MutationEliminarPermisoArgs = {
  id: Scalars['ID']['input'];
};


export type MutationEliminarReservaArgs = {
  id: Scalars['ID']['input'];
};


export type MutationEliminarRolArgs = {
  id: Scalars['ID']['input'];
};


export type MutationEliminarServicioAdicionalArgs = {
  id: Scalars['ID']['input'];
};


export type MutationGenerarFacturaArgs = {
  input: FacturaInput;
};


export type MutationLoginArgs = {
  loginRequest: LoginRequest;
};


export type MutationLogoutArgs = {
  token: Scalars['String']['input'];
};


export type MutationRegisterArgs = {
  registerRequest: RegisterRequest;
};


export type MutationRegistrarEgresoArgs = {
  input: EgresoInput;
};


export type MutationRevocarPermisoDeRolArgs = {
  permisoId: Scalars['ID']['input'];
  rolId: Scalars['ID']['input'];
};

export type NotificacionHotel = {
  __typename?: 'NotificacionHotel';
  id: Scalars['ID']['output'];
  mensaje: Scalars['String']['output'];
  modulo: Scalars['String']['output'];
};

export type Permiso = {
  __typename?: 'Permiso';
  codigo: Scalars['String']['output'];
  descripcion?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  modulo: Scalars['String']['output'];
};

export type PermisoRequest = {
  codigo: Scalars['String']['input'];
  descripcion?: InputMaybe<Scalars['String']['input']>;
  modulo: Scalars['String']['input'];
};

export type Query = {
  __typename?: 'Query';
  _empty?: Maybe<Scalars['String']['output']>;
  caja?: Maybe<CajaResponse>;
  cajaAbierta?: Maybe<CajaResponse>;
  cajas: Array<CajaResponse>;
  cajasPorEmpleado: Array<CajaResponse>;
  cajasPorFecha: Array<CajaResponse>;
  cajasPorFechaPaginado: CajaPage;
  conteoReservasPorEmpleadoYFecha: Scalars['Int']['output'];
  emisor?: Maybe<EmisorResponse>;
  emisorActivo: EmisorResponse;
  empleado?: Maybe<Empleado>;
  empleados: Array<Empleado>;
  empleadosActivos: Array<Empleado>;
  empleadosConPagoPendiente: Array<Empleado>;
  empleadosPorCargo: Array<Empleado>;
  empleadosPorTurno: Array<Empleado>;
  factura?: Maybe<FacturaResponse>;
  facturaPorNumero?: Maybe<FacturaResponse>;
  facturasPaginadas: FacturaPage;
  facturasPorHuesped: Array<FacturaResponse>;
  detalleFactura: Array<DetalleResponse>;
  facturasPorReserva: Array<FacturaResponse>;
  filtrarHabitaciones: Array<HabitacionResponse>;
  habitacion?: Maybe<HabitacionResponse>;
  habitacionPorNumero?: Maybe<HabitacionResponse>;
  habitaciones: Array<HabitacionResponse>;
  habitacionesDisponibles: Array<HabitacionResponse>;
  habitacionesPaginadas: HabitacionPage;
  habitacionesPorTipo: Array<HabitacionResponse>;
  huesped?: Maybe<HuespedResponse>;
  huespedPorDocumento?: Maybe<HuespedResponse>;
  huespedes: Array<HuespedResponse>;
  huespedesPaginados: HuespedPage;
  me?: Maybe<Usuario>;
  movimientosDeCaja: Array<MovimientoResponse>;
  movimientosDeCajaPaginados: MovimientoPage;
  permiso?: Maybe<Permiso>;
  /**  Permisos */
  permisos: Array<Permiso>;
  reserva?: Maybe<ReservaResponse>;
  reservas: Array<ReservaResponse>;
  reservasPaginadas: ReservaPage;
  reservasPorEmpleado: Array<ReservaResponse>;
  reservasPorEmpleadoYFecha: Array<ReservaResponse>;
  reservasPorEstado: Array<ReservaResponse>;
  reservasPorHabitacion: Array<ReservaResponse>;
  reservasPorHuesped: Array<ReservaResponse>;
  resumenCaja: ResumenCaja;
  rol?: Maybe<Rol>;
  /**  Roles */
  roles: Array<Rol>;
  series: Array<SerieResponse>;
  servicioAdicional?: Maybe<ServicioAdicionalResponse>;
  serviciosAdicionales: Array<ServicioAdicionalResponse>;
};


export type QueryCajaArgs = {
  id: Scalars['ID']['input'];
};


export type QueryCajaAbiertaArgs = {
  empleadoId: Scalars['ID']['input'];
};


export type QueryCajasPorEmpleadoArgs = {
  empleadoId: Scalars['ID']['input'];
};


export type QueryCajasPorFechaArgs = {
  fin: Scalars['String']['input'];
  inicio: Scalars['String']['input'];
};


export type QueryCajasPorFechaPaginadoArgs = {
  fin: Scalars['String']['input'];
  inicio: Scalars['String']['input'];
  page?: Scalars['Int']['input'];
  size?: Scalars['Int']['input'];
};


export type QueryConteoReservasPorEmpleadoYFechaArgs = {
  empleadoId: Scalars['ID']['input'];
  fin: Scalars['String']['input'];
  inicio: Scalars['String']['input'];
};


export type QueryEmisorArgs = {
  id: Scalars['ID']['input'];
};


export type QueryEmpleadoArgs = {
  id: Scalars['ID']['input'];
};


export type QueryEmpleadosPorCargoArgs = {
  cargo: Cargo;
};


export type QueryEmpleadosPorTurnoArgs = {
  turno: TurnoEmpleado;
};


export type QueryFacturaArgs = {
  id: Scalars['ID']['input'];
};


export type QueryFacturaPorNumeroArgs = {
  correlativo: Scalars['Int']['input'];
  serie: Scalars['String']['input'];
};


export type QueryDetalleFacturaArgs = {
  facturaId: Scalars['ID']['input'];
};

export type QueryFacturasPaginadasArgs = {
  page?: Scalars['Int']['input'];
  size?: Scalars['Int']['input'];
  tipo?: InputMaybe<TipoComprobante>;
  estado?: InputMaybe<EstadoFacturaEnum>;
  fechaInicio?: InputMaybe<Scalars['String']['input']>;
  fechaFin?: InputMaybe<Scalars['String']['input']>;
};


export type QueryFacturasPorHuespedArgs = {
  huespedId: Scalars['ID']['input'];
};


export type QueryFacturasPorReservaArgs = {
  reservaId: Scalars['ID']['input'];
};


export type QueryFiltrarHabitacionesArgs = {
  capacidad?: InputMaybe<Scalars['Int']['input']>;
  estado?: InputMaybe<EstadoHabitacion>;
  piso?: InputMaybe<Scalars['Int']['input']>;
  precioMax?: InputMaybe<Scalars['Float']['input']>;
  precioMin?: InputMaybe<Scalars['Float']['input']>;
  tipo?: InputMaybe<Scalars['String']['input']>;
};


export type QueryHabitacionArgs = {
  id: Scalars['ID']['input'];
};


export type QueryHabitacionPorNumeroArgs = {
  numero: Scalars['String']['input'];
};


export type QueryHabitacionesPaginadasArgs = {
  page?: Scalars['Int']['input'];
  size?: Scalars['Int']['input'];
};


export type QueryHabitacionesPorTipoArgs = {
  tipo: Scalars['String']['input'];
};


export type QueryHuespedArgs = {
  id: Scalars['ID']['input'];
};


export type QueryHuespedPorDocumentoArgs = {
  numeroDocumento: Scalars['String']['input'];
};


export type QueryHuespedesPaginadosArgs = {
  page?: Scalars['Int']['input'];
  size?: Scalars['Int']['input'];
};


export type QueryMovimientosDeCajaArgs = {
  cajaId: Scalars['ID']['input'];
};


export type QueryMovimientosDeCajaPaginadosArgs = {
  cajaId: Scalars['ID']['input'];
  page?: Scalars['Int']['input'];
  size?: Scalars['Int']['input'];
};


export type QueryPermisoArgs = {
  id: Scalars['ID']['input'];
};


export type QueryReservaArgs = {
  id: Scalars['ID']['input'];
};


export type QueryReservasPaginadasArgs = {
  page?: Scalars['Int']['input'];
  size?: Scalars['Int']['input'];
};


export type QueryReservasPorEmpleadoArgs = {
  empleadoId: Scalars['ID']['input'];
};


export type QueryReservasPorEmpleadoYFechaArgs = {
  empleadoId: Scalars['ID']['input'];
  fin: Scalars['String']['input'];
  inicio: Scalars['String']['input'];
};


export type QueryReservasPorEstadoArgs = {
  estado: Scalars['String']['input'];
};


export type QueryReservasPorHabitacionArgs = {
  habitacionId: Scalars['ID']['input'];
};


export type QueryReservasPorHuespedArgs = {
  huespedId: Scalars['ID']['input'];
};


export type QueryResumenCajaArgs = {
  fin: Scalars['String']['input'];
  inicio: Scalars['String']['input'];
};


export type QueryRolArgs = {
  id: Scalars['ID']['input'];
};


export type QueryServicioAdicionalArgs = {
  id: Scalars['ID']['input'];
};

export type RegisterRequest = {
  email?: InputMaybe<Scalars['String']['input']>;
  password: Scalars['String']['input'];
  username: Scalars['String']['input'];
};

export type ReservaInput = {
  checkIn: Scalars['String']['input'];
  checkOut: Scalars['String']['input'];
  empleadoId: Scalars['ID']['input'];
  habitacionId: Scalars['ID']['input'];
  huespedId: Scalars['ID']['input'];
  numeroPersonas: Scalars['Int']['input'];
};

export type ReservaPage = {
  __typename?: 'ReservaPage';
  currentPage: Scalars['Int']['output'];
  items: Array<ReservaResponse>;
  totalItems: Scalars['Int']['output'];
  totalPages: Scalars['Int']['output'];
};

export type ReservaResponse = {
  __typename?: 'ReservaResponse';
  checkIn: Scalars['String']['output'];
  checkOut: Scalars['String']['output'];
  empleadoId: Scalars['ID']['output'];
  empleadoNombre: Scalars['String']['output'];
  estado: EstadoReserva;
  fechaCheckIn?: Maybe<Scalars['String']['output']>;
  habitacionId: Scalars['ID']['output'];
  habitacionNumero: Scalars['String']['output'];
  huespedId: Scalars['ID']['output'];
  huespedNombre: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  metodoPago?: Maybe<MetodoPago>;
  numeroPersonas: Scalars['Int']['output'];
  totalPagar?: Maybe<Scalars['Float']['output']>;
};

export type ResumenCaja = {
  __typename?: 'ResumenCaja';
  cajas: Array<CajaResponse>;
  cajasAbiertas: Scalars['Int']['output'];
  saldoTotal: Scalars['Float']['output'];
  totalCajas: Scalars['Int']['output'];
  totalEgresos: Scalars['Float']['output'];
  totalIngresos: Scalars['Float']['output'];
};

/**  ========== TYPES (modelos de salida) ========== */
export type Rol = {
  __typename?: 'Rol';
  descripcion?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  nombre: Scalars['String']['output'];
  permisos: Array<Permiso>;
};

/**  ========== INPUTS (modelos de entrada) ========== */
export type RolRequest = {
  descripcion?: InputMaybe<Scalars['String']['input']>;
  nombre: Scalars['String']['input'];
};

export type SerieInput = {
  serie: Scalars['String']['input'];
  tipoComprobante: TipoComprobante;
};

export type SerieResponse = {
  __typename?: 'SerieResponse';
  activo: Scalars['Boolean']['output'];
  correlativo: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  serie: Scalars['String']['output'];
  tipoComprobante: TipoComprobante;
};

export type ServicioAdicionalInput = {
  categoria: CategoriaServicio;
  descripcion?: InputMaybe<Scalars['String']['input']>;
  disponible?: InputMaybe<Scalars['Boolean']['input']>;
  nombre: Scalars['String']['input'];
  precio: Scalars['Float']['input'];
};

export type ServicioAdicionalResponse = {
  __typename?: 'ServicioAdicionalResponse';
  categoria: CategoriaServicio;
  descripcion?: Maybe<Scalars['String']['output']>;
  disponible: Scalars['Boolean']['output'];
  id: Scalars['ID']['output'];
  nombre: Scalars['String']['output'];
  precio: Scalars['Float']['output'];
};

export type Subscription = {
  __typename?: 'Subscription';
  /**  El frontend se suscribirá aquí para recibir notificaciones en tiempo real */
  notificacionesSistema: NotificacionHotel;
};

export type TipoComprobante =
  | 'BOLETA'
  | 'FACTURA';

export type TipoDoc =
  | 'CE'
  | 'DNI'
  | 'PASAPORTE'
  | 'RUC';

export type Turno =
  | 'DIA'
  | 'NOCHE';

export type TurnoEmpleado =
  | 'DIA'
  | 'NOCHE';

export type Usuario = {
  __typename?: 'Usuario';
  createdAt?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['String']['output']>;
  enabled: Scalars['Boolean']['output'];
  id: Scalars['ID']['output'];
  username: Scalars['String']['output'];
};

export type UsuarioInfo = {
  __typename?: 'UsuarioInfo';
  email?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  username: Scalars['String']['output'];
};
