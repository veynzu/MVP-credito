import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { productosCrediticios, solicitantes, solicitudes, auditorias, desembolsos } from './data.js';
import {
  validarNuevoSolicitante,
  validarActualizacionSolicitante,
  validarNuevaSolicitud
} from './validators.js';
import { ahoraISO, calcularCuotaMensual } from './utils.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Helpers -------------------------------------------------

const findSolicitante = (id) => solicitantes.find((s) => s.id === id);
const findProducto = (id) => productosCrediticios.find((p) => p.id === id);
const findSolicitud = (id) => solicitudes.find((s) => s.id === id);

function registrarAuditoria(solicitud, accion) {
  const registro = {
    id: nanoid(),
    solicitudId: solicitud.id,
    accion,
    timestamp: ahoraISO()
  };
  solicitud.auditoria.push(registro);
  auditorias.push(registro);
  return registro;
}

// Seed auditoría para solicitudes iniciales (si no existiera)
solicitudes.forEach((sol) => {
  if (!Array.isArray(sol.auditoria)) {
    sol.auditoria = [];
  }
});

//---------------------------------------------------------

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: ahoraISO() });
});

// Solicitantes -------------------------------------------

app.get('/solicitantes', (req, res) => {
  const { estado } = req.query;
  const data = estado ? solicitantes.filter((s) => s.estado === estado) : solicitantes;
  res.json(data);
});

app.post('/solicitantes', (req, res) => {
  const { isValid, errors, solicitante } = validarNuevoSolicitante(req.body, solicitantes);
  if (!isValid) {
    return res.status(400).json({ errors });
  }
  const nuevoSolicitante = { id: nanoid(), ...solicitante };
  solicitantes.push(nuevoSolicitante);
  res.status(201).json(nuevoSolicitante);
});

app.patch('/solicitantes/:id', (req, res) => {
  const solicitante = findSolicitante(req.params.id);
  if (!solicitante) {
    return res.status(404).json({ error: 'Solicitante no encontrado.' });
  }
  const { isValid, errors, actualizacion } = validarActualizacionSolicitante(
    req.body,
    solicitante,
    solicitantes
  );
  if (!isValid) {
    return res.status(400).json({ errors });
  }
  Object.assign(solicitante, actualizacion);
  res.json(solicitante);
});

app.delete('/solicitantes/:id', (req, res) => {
  const index = solicitantes.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Solicitante no encontrado.' });
  }
  const tieneSolicitudes = solicitudes.some((sol) => sol.solicitanteId === req.params.id);
  if (tieneSolicitudes) {
    return res
      .status(400)
      .json({ error: 'No es posible eliminar solicitantes con solicitudes registradas.' });
  }
  const [eliminado] = solicitantes.splice(index, 1);
  res.json(eliminado);
});

app.get('/solicitantes/:id/solicitudes-activas', (req, res) => {
  const solicitante = findSolicitante(req.params.id);
  if (!solicitante) {
    return res.status(404).json({ error: 'Solicitante no encontrado.' });
  }
  const pendientes = solicitudes.filter(
    (sol) => sol.solicitanteId === solicitante.id && sol.estado === 'pendiente'
  );
  res.json({ solicitanteId: solicitante.id, pendientes: pendientes.length, solicitudes: pendientes });
});

// Productos ----------------------------------------------

app.get('/productos-crediticios', (_req, res) => {
  res.json(productosCrediticios);
});

// Solicitudes --------------------------------------------

app.get('/solicitudes', (_req, res) => {
  res.json(solicitudes);
});

app.post('/solicitudes', (req, res) => {
  const { isValid, errors, solicitud } = validarNuevaSolicitud(req.body, {
    solicitantes,
    productos: productosCrediticios,
    solicitudes
  });

  if (!isValid) {
    return res.status(400).json({ errors });
  }

  const nuevaSolicitud = {
    id: nanoid(),
    ...solicitud
  };

  registrarAuditoria(nuevaSolicitud, 'CREADA');
  solicitudes.push(nuevaSolicitud);
  res.status(201).json(nuevaSolicitud);
});

app.patch('/solicitudes/:id', (req, res) => {
  const solicitud = findSolicitud(req.params.id);
  if (!solicitud) {
    return res.status(404).json({ error: 'Solicitud no encontrada.' });
  }

  const cambios = {};
  if ('estado' in req.body) {
    const estado = String(req.body.estado).toLowerCase();
    const validos = ['pendiente', 'aprobada', 'rechazada'];
    if (!validos.includes(estado)) {
      return res.status(400).json({ error: `Estado inválido. Valores permitidos: ${validos.join(', ')}.` });
    }
    cambios.estado = estado;
  }

  if ('desembolso' in req.body && req.body.desembolso) {
    const existente = desembolsos.find((d) => d.solicitudId === solicitud.id);
    if (existente) {
      Object.assign(existente, req.body.desembolso, { actualizadoEn: ahoraISO() });
    } else {
      desembolsos.push({ id: nanoid(), solicitudId: solicitud.id, creadoEn: ahoraISO(), ...req.body.desembolso });
    }
  }

  Object.assign(solicitud, cambios);
  if (cambios.estado) {
    registrarAuditoria(solicitud, `ESTADO_${cambios.estado.toUpperCase()}`);
  }

  res.json(solicitud);
});

// Auditorías ---------------------------------------------

app.get('/auditorias', (_req, res) => {
  res.json(auditorias);
});

// Utilidades ---------------------------------------------

app.get('/simulador/cuota', (req, res) => {
  const monto = Number(req.query.monto);
  const tasa = Number(req.query.tasa);
  const plazo = Number(req.query.plazoMeses);

  if ([monto, tasa, plazo].some((val) => Number.isNaN(val) || val <= 0)) {
    return res.status(400).json({ error: 'Debe proporcionar monto, tasa y plazoMeses positivos.' });
  }

  const cuota = calcularCuotaMensual({ monto, tasaAnual: tasa, plazoMeses: plazo });
  res.json({ cuotaMensual: cuota });
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
