import type { Estado } from '../dominio/imei';

export interface Consulta {
  id: string;
  imei: string;
  estado: Estado;
  fecha: string; // ISO 8601
  confirmado: boolean;
}

const CLAVE = 'cosultamovil.consultas';

// Guarda en el almacenamiento local del teléfono; funciona sin internet.
export function cargarConsultas(): Consulta[] {
  try {
    const datos = localStorage.getItem(CLAVE);
    return datos ? (JSON.parse(datos) as Consulta[]) : [];
  } catch {
    return [];
  }
}

export function guardarConsulta(consulta: Consulta): Consulta[] {
  const lista = [consulta, ...cargarConsultas()];
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch {
    // Si el almacenamiento falla, la lista queda solo en memoria de esta sesión.
  }
  return lista;
}
