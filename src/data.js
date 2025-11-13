import { nanoid } from 'nanoid';

const nowIso = () => new Date().toISOString();

export const productosCrediticios = [
  {
    id: 'prod-1',
    nombre: 'Microcrédito Solidario',
    montoMinimo: 300000,
    montoMaximo: 2000000,
    tasaInteres: 0.24, // anual
    plazoDias: 30
  },
  {
    id: 'prod-2',
    nombre: 'Crédito Emprende',
    montoMinimo: 500000,
    montoMaximo: 5000000,
    tasaInteres: 0.18,
    plazoDias: 30
  },
  {
    id: 'prod-3',
    nombre: 'Crédito Agro',
    montoMinimo: 800000,
    montoMaximo: 7000000,
    tasaInteres: 0.16,
    plazoDias: 30
  }
];

export const solicitantes = [
  {
    id: 'sol-1',
    nombre: 'Ana Rodríguez',
    documento: '1098123456',
    email: 'ana.rodriguez@example.com',
    ingresosDeclarados: 3200000,
    historialCrediticio: 'bueno',
    estado: 'activo'
  },
  {
    id: 'sol-2',
    nombre: 'Luis Pérez',
    documento: '1098123457',
    email: 'luis.perez@example.com',
    ingresosDeclarados: 4500000,
    historialCrediticio: 'excelente',
    estado: 'activo'
  },
  {
    id: 'sol-3',
    nombre: 'María Gómez',
    documento: '1098123458',
    email: 'maria.gomez@example.com',
    ingresosDeclarados: 1500000,
    historialCrediticio: 'regular',
    estado: 'activo'
  },
  {
    id: 'sol-4',
    nombre: 'Carlos Méndez',
    documento: '1098123459',
    email: 'carlos.mendez@example.com',
    ingresosDeclarados: 2200000,
    historialCrediticio: 'bueno',
    estado: 'inactivo'
  },
  {
    id: 'sol-5',
    nombre: 'Sandra Pardo',
    documento: '1098123460',
    email: 'sandra.pardo@example.com',
    ingresosDeclarados: 3800000,
    historialCrediticio: 'bueno',
    estado: 'activo'
  },
  {
    id: 'sol-6',
    nombre: 'Juan Rivera',
    documento: '1098123461',
    email: 'juan.rivera@example.com',
    ingresosDeclarados: 900000,
    historialCrediticio: 'regular',
    estado: 'activo'
  },
  {
    id: 'sol-7',
    nombre: 'Paula Quiroga',
    documento: '1098123462',
    email: 'paula.quiroga@example.com',
    ingresosDeclarados: 5100000,
    historialCrediticio: 'excelente',
    estado: 'activo'
  },
  {
    id: 'sol-8',
    nombre: 'Miguel Arce',
    documento: '1098123463',
    email: 'miguel.arce@example.com',
    ingresosDeclarados: 1700000,
    historialCrediticio: 'bueno',
    estado: 'activo'
  },
  {
    id: 'sol-9',
    nombre: 'Laura Cañón',
    documento: '1098123464',
    email: 'laura.canon@example.com',
    ingresosDeclarados: 2600000,
    historialCrediticio: 'bueno',
    estado: 'activo'
  },
  {
    id: 'sol-10',
    nombre: 'Diego Acosta',
    documento: '1098123465',
    email: 'diego.acosta@example.com',
    ingresosDeclarados: 4200000,
    historialCrediticio: 'bueno',
    estado: 'activo'
  }
];

export const solicitudes = [
  {
    id: 'solic-1',
    solicitanteId: 'sol-1',
    productoId: 'prod-1',
    fechaSolicitud: nowIso(),
    montoSolicitado: 900000,
    plazoMeses: 12,
    estado: 'pendiente',
    cuotaMensual: 85000,
    auditoria: [
      { id: nanoid(), accion: 'CREADA', timestamp: nowIso() }
    ]
  },
  {
    id: 'solic-2',
    solicitanteId: 'sol-2',
    productoId: 'prod-2',
    fechaSolicitud: nowIso(),
    montoSolicitado: 2500000,
    plazoMeses: 18,
    estado: 'aprobada',
    cuotaMensual: 160000,
    auditoria: [
      { id: nanoid(), accion: 'CREADA', timestamp: nowIso() },
      { id: nanoid(), accion: 'APROBADA', timestamp: nowIso() }
    ]
  },
  {
    id: 'solic-3',
    solicitanteId: 'sol-3',
    productoId: 'prod-1',
    fechaSolicitud: nowIso(),
    montoSolicitado: 600000,
    plazoMeses: 10,
    estado: 'pendiente',
    cuotaMensual: 65000,
    auditoria: [
      { id: nanoid(), accion: 'CREADA', timestamp: nowIso() }
    ]
  },
  {
    id: 'solic-4',
    solicitanteId: 'sol-5',
    productoId: 'prod-3',
    fechaSolicitud: nowIso(),
    montoSolicitado: 1500000,
    plazoMeses: 20,
    estado: 'rechazada',
    cuotaMensual: 110000,
    auditoria: [
      { id: nanoid(), accion: 'CREADA', timestamp: nowIso() },
      { id: nanoid(), accion: 'RECHAZADA', timestamp: nowIso() }
    ]
  },
  {
    id: 'solic-5',
    solicitanteId: 'sol-7',
    productoId: 'prod-2',
    fechaSolicitud: nowIso(),
    montoSolicitado: 3200000,
    plazoMeses: 24,
    estado: 'pendiente',
    cuotaMensual: 190000,
    auditoria: [
      { id: nanoid(), accion: 'CREADA', timestamp: nowIso() }
    ]
  }
];

export const auditorias = solicitudes.flatMap((sol) =>
  sol.auditoria.map((registro) => ({
    id: registro.id,
    solicitudId: sol.id,
    accion: registro.accion,
    timestamp: registro.timestamp
  }))
);

export const desembolsos = [];