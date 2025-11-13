export function calcularCuotaMensual({ monto, tasaAnual, plazoMeses }) {
  const tasaMensual = tasaAnual / 12;
  if (tasaMensual <= 0) {
    return Math.round(monto / plazoMeses);
  }
  const factor = Math.pow(1 + tasaMensual, plazoMeses);
  const cuota = monto * (tasaMensual * factor) / (factor - 1);
  return Math.round(cuota);
}

export function validarEmail(email) {
  if (typeof email !== 'string') return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

export function normalizarTexto(texto) {
  return typeof texto === 'string' ? texto.trim() : texto;
}

export function ahoraISO() {
  return new Date().toISOString();
}
