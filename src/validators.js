import { calcularCuotaMensual, normalizarTexto, validarEmail, ahoraISO } from './utils.js';

const HISTORIALES_VALIDOS = ['excelente', 'bueno', 'regular', 'malo'];
const ESTADOS_VALIDOS = ['activo', 'inactivo'];

function parseNumber(value, field, errors, { min } = {}) {
  if (value === undefined || value === null || value === '') {
    errors.push(`${field} es obligatorio.`);
    return null;
  }
  const numero = Number(value);
  if (Number.isNaN(numero)) {
    errors.push(`${field} debe ser numérico.`);
    return null;
  }
  if (min !== undefined && numero < min) {
    errors.push(`${field} debe ser mayor o igual a ${min}.`);
  }
  return numero;
}

export function validarNuevoSolicitante(payload, existentes) {
  const errors = [];
  const nombre = normalizarTexto(payload?.nombre);
  const documento = normalizarTexto(payload?.documento);
  const email = normalizarTexto(payload?.email);
  const ingresosDeclarados = parseNumber(payload?.ingresosDeclarados, 'ingresosDeclarados', errors, { min: 0 });
  const historial = normalizarTexto(payload?.historialCrediticio)?.toLowerCase();
  const estado = normalizarTexto(payload?.estado)?.toLowerCase();

  if (!nombre) errors.push('nombre es obligatorio.');
  if (!documento) errors.push('documento es obligatorio.');
  if (!email) errors.push('email es obligatorio.');
  if (email && !validarEmail(email)) errors.push('email no es válido.');
  if (historial && !HISTORIALES_VALIDOS.includes(historial)) {
    errors.push(`historialCrediticio debe ser uno de: ${HISTORIALES_VALIDOS.join(', ')}.`);
  }
  if (!historial) errors.push('historialCrediticio es obligatorio.');
  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    errors.push(`estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`);
  }
  if (!estado) errors.push('estado es obligatorio.');

  if (documento && existentes.some((s) => s.documento === documento)) {
    errors.push('Ya existe un solicitante con ese documento.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    solicitante: errors.length
      ? null
      : {
          nombre,
          documento,
          email,
          ingresosDeclarados,
          historialCrediticio: historial,
          estado
        }
  };
}

export function validarActualizacionSolicitante(payload, solicitante, existentes) {
  const errors = [];
  const actualizacion = {};

  if ('nombre' in payload) {
    const nombre = normalizarTexto(payload.nombre);
    if (!nombre) errors.push('nombre no puede ser vacío.');
    else actualizacion.nombre = nombre;
  }

  if ('documento' in payload) {
    const documento = normalizarTexto(payload.documento);
    if (!documento) errors.push('documento no puede ser vacío.');
    else if (existentes.some((s) => s.documento === documento && s.id !== solicitante.id)) {
      errors.push('Ya existe un solicitante con ese documento.');
    } else {
      actualizacion.documento = documento;
    }
  }

  if ('email' in payload) {
    const email = normalizarTexto(payload.email);
    if (!email) errors.push('email no puede ser vacío.');
    else if (!validarEmail(email)) errors.push('email no es válido.');
    else actualizacion.email = email;
  }

  if ('ingresosDeclarados' in payload) {
    const ingresos = Number(payload.ingresosDeclarados);
    if (Number.isNaN(ingresos) || ingresos < 0) {
      errors.push('ingresosDeclarados debe ser un número positivo.');
    } else {
      actualizacion.ingresosDeclarados = ingresos;
    }
  }

  if ('historialCrediticio' in payload) {
    const historial = normalizarTexto(payload.historialCrediticio)?.toLowerCase();
    if (!HISTORIALES_VALIDOS.includes(historial)) {
      errors.push(`historialCrediticio debe ser uno de: ${HISTORIALES_VALIDOS.join(', ')}.`);
    } else {
      actualizacion.historialCrediticio = historial;
    }
  }

  if ('estado' in payload) {
    const estado = normalizarTexto(payload.estado)?.toLowerCase();
    if (!ESTADOS_VALIDOS.includes(estado)) {
      errors.push(`estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`);
    } else {
      actualizacion.estado = estado;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    actualizacion
  };
}

export function validarNuevaSolicitud(payload, contexto) {
  const { solicitantes, productos, solicitudes } = contexto;
  const errors = [];

  const solicitanteId = payload?.solicitanteId;
  const productoId = payload?.productoId;
  const montoSolicitado = parseNumber(payload?.montoSolicitado, 'montoSolicitado', errors, { min: 1 });
  const plazoMeses = parseNumber(payload?.plazoMeses, 'plazoMeses', errors, { min: 1 });

  const solicitante = solicitantes.find((s) => s.id === solicitanteId);
  if (!solicitante) errors.push('Solicitante no encontrado.');
  const producto = productos.find((p) => p.id === productoId);
  if (!producto) errors.push('Producto crediticio no encontrado.');

  if (plazoMeses !== null && (plazoMeses < 1 || plazoMeses > 36)) {
    errors.push('plazoMeses debe estar entre 1 y 36.');
  }

  if (solicitante && solicitante.estado !== 'activo') {
    errors.push('El solicitante debe estar activo para crear una solicitud.');
  }

  if (solicitante && solicitante.historialCrediticio === 'malo') {
    errors.push('El solicitante tiene historial crediticio "malo". Solicitud rechazada.');
  }

  if (solicitante) {
    const pendientes = solicitudes.filter(
      (sol) => sol.solicitanteId === solicitante.id && sol.estado === 'pendiente'
    ).length;
    if (pendientes >= 2) {
      errors.push('El solicitante ya cuenta con 2 solicitudes pendientes.');
    }
  }

  if (producto && montoSolicitado !== null) {
    if (montoSolicitado < producto.montoMinimo || montoSolicitado > producto.montoMaximo) {
      errors.push(
        `El monto solicitado debe estar entre ${producto.montoMinimo} y ${producto.montoMaximo} para el producto seleccionado.`
      );
    }
  }

  let cuotaMensual = null;
  if (producto && montoSolicitado !== null && plazoMeses !== null && errors.length === 0) {
    cuotaMensual = calcularCuotaMensual({
      monto: montoSolicitado,
      tasaAnual: producto.tasaInteres,
      plazoMeses
    });

    if (solicitante && solicitante.ingresosDeclarados < cuotaMensual * 3) {
      errors.push('Los ingresos declarados deben ser al menos 3 veces la cuota mensual calculada.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    solicitud: errors.length
      ? null
      : {
          solicitanteId,
          productoId,
          montoSolicitado,
          plazoMeses,
          fechaSolicitud: ahoraISO(),
          estado: 'pendiente',
          cuotaMensual,
          auditoria: []
        }
  };
}
