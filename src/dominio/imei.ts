// Validación del IMEI con el algoritmo de Luhn (dígito de control).
export function imeiValido(imei: string): boolean {
  if (!/^\d{15}$/.test(imei)) return false;
  let suma = 0;
  for (let i = 0; i < 15; i++) {
    let digito = Number(imei[14 - i]);
    if (i % 2 === 1) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    suma += digito;
  }
  return suma % 10 === 0;
}

export type Estado = 'LIMPIO' | 'ROBADO' | 'BLOQUEADO_MORA' | 'PENDIENTE';

export const ESTADOS: { id: Estado; texto: string; clase: string }[] = [
  { id: 'LIMPIO', texto: 'Limpio', clase: 'estado-ok' },
  { id: 'ROBADO', texto: 'Robado', clase: 'estado-error' },
  { id: 'BLOQUEADO_MORA', texto: 'Bloqueado por mora', clase: 'estado-error' },
  { id: 'PENDIENTE', texto: 'Pendiente de revisión', clase: 'estado-aviso' },
];

// Estos estados no se guardan sin confirmación expresa del operador.
export const requiereConfirmacion = (estado: Estado): boolean =>
  estado === 'ROBADO' || estado === 'BLOQUEADO_MORA';
