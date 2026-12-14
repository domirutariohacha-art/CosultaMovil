import type { Empeno } from '../dominio/empeno';

const CLAVE = 'cosultamovil.empenos';

export function cargarEmpenos(): Empeno[] {
  try {
    const datos = localStorage.getItem(CLAVE);
    return datos ? (JSON.parse(datos) as Empeno[]) : [];
  } catch {
    return [];
  }
}

export function guardarEmpenos(lista: Empeno[]): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch {
    // Sin almacenamiento disponible, la lista queda solo en esta sesión.
  }
}
