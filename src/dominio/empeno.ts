import { type Estado, imeiValido, requiereConfirmacion } from './imei';

export type TipoArticulo = 'celular' | 'moto' | 'bicicleta';

export const TIPOS: { id: TipoArticulo; texto: string }[] = [
  { id: 'celular', texto: 'Celular' },
  { id: 'moto', texto: 'Moto' },
  { id: 'bicicleta', texto: 'Bicicleta' },
];

export interface Cliente {
  nombre: string;
  cedula: string;
  celular: string;
  direccion: string;
}

export interface Empeno {
  id: string;
  tiquete: string;
  tipo: TipoArticulo;
  marca: string;
  modelo: string;
  identificador: string; // IMEI para celulares; número de serie o chasis para lo demás
  cliente: Cliente;
  avaluo: number;
  prestamo: number;
  fechaEmpeno: string; // YYYY-MM-DD
  fechaVencimiento: string; // YYYY-MM-DD
  estadoIMEI: Estado | null;
  confirmado: boolean;
  creado: string; // ISO
}

export interface Formulario {
  tipo: TipoArticulo;
  marca: string;
  modelo: string;
  identificador: string;
  nombre: string;
  cedula: string;
  celular: string;
  direccion: string;
  avaluo: string;
  prestamo: string;
  fechaEmpeno: string;
  fechaVencimiento: string;
  estadoIMEI: Estado | null;
  confirmado: boolean;
}

export type Errores = Partial<Record<keyof Formulario, string>>;

const soloDigitos = (s: string) => /^\d+$/.test(s);

export function validarFormulario(f: Formulario): Errores {
  const e: Errores = {};
  if (!f.marca.trim()) e.marca = 'Escribe la marca.';
  if (!f.modelo.trim()) e.modelo = 'Escribe el modelo.';

  if (f.tipo === 'celular') {
    if (!imeiValido(f.identificador)) e.identificador = 'El IMEI no es válido. Revisa los 15 dígitos.';
    if (!f.estadoIMEI) e.estadoIMEI = 'Consulta el IMEI y elige el resultado.';
    else if (requiereConfirmacion(f.estadoIMEI) && !f.confirmado)
      e.confirmado = 'Confirma el registro de un equipo con este estado.';
  }

  if (!f.nombre.trim()) e.nombre = 'Escribe el nombre del cliente.';
  if (!soloDigitos(f.cedula) || f.cedula.length < 5) e.cedula = 'Cédula no válida.';
  if (!soloDigitos(f.celular) || f.celular.length < 7) e.celular = 'Teléfono no válido.';

  const avaluo = Number(f.avaluo);
  const prestamo = Number(f.prestamo);
  if (!(avaluo > 0)) e.avaluo = 'El avalúo debe ser mayor que cero.';
  if (!(prestamo > 0)) e.prestamo = 'El préstamo debe ser mayor que cero.';
  else if (avaluo > 0 && prestamo > avaluo) e.prestamo = 'El préstamo no puede superar el avalúo.';

  if (!f.fechaEmpeno) e.fechaEmpeno = 'Escribe la fecha de empeño.';
  if (!f.fechaVencimiento) e.fechaVencimiento = 'Escribe la fecha de vencimiento.';
  else if (f.fechaEmpeno && f.fechaVencimiento <= f.fechaEmpeno)
    e.fechaVencimiento = 'El vencimiento debe ser posterior a la fecha de empeño.';

  return e;
}

export function siguienteTiquete(lista: Empeno[]): string {
  const mayor = lista.reduce((m, x) => Math.max(m, Number(x.tiquete) || 0), 0);
  return String(mayor + 1).padStart(6, '0');
}

export function crearEmpeno(f: Formulario, lista: Empeno[]): Empeno {
  return {
    id: crypto.randomUUID(),
    tiquete: siguienteTiquete(lista),
    tipo: f.tipo,
    marca: f.marca.trim(),
    modelo: f.modelo.trim(),
    identificador: f.identificador.trim(),
    cliente: {
      nombre: f.nombre.trim(),
      cedula: f.cedula.trim(),
      celular: f.celular.trim(),
      direccion: f.direccion.trim(),
    },
    avaluo: Number(f.avaluo),
    prestamo: Number(f.prestamo),
    fechaEmpeno: f.fechaEmpeno,
    fechaVencimiento: f.fechaVencimiento,
    estadoIMEI: f.tipo === 'celular' ? f.estadoIMEI : null,
    confirmado: f.confirmado,
    creado: new Date().toISOString(),
  };
}

export type Alerta = 'VENCIDO' | 'POR_VENCER' | 'VIGENTE';

// Días que faltan para el vencimiento (negativo si ya venció). Usa fechas locales.
export function diasHastaVencimiento(fechaISO: string, hoy: Date = new Date()): number {
  const [a, m, d] = fechaISO.split('-').map(Number);
  const venc = new Date(a, m - 1, d).getTime();
  const hoyLocal = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  return Math.round((venc - hoyLocal) / 86400000);
}

export function alertaDe(e: Empeno, hoy: Date = new Date()): Alerta {
  const dias = diasHastaVencimiento(e.fechaVencimiento, hoy);
  if (dias < 0) return 'VENCIDO';
  if (dias <= 7) return 'POR_VENCER';
  return 'VIGENTE';
}

// Vencidos primero, luego los que vencen antes.
export function ordenarPorVencimiento(lista: Empeno[], hoy: Date = new Date()): Empeno[] {
  return [...lista].sort(
    (a, b) => diasHastaVencimiento(a.fechaVencimiento, hoy) - diasHastaVencimiento(b.fechaVencimiento, hoy),
  );
}

export function buscarEmpenos(lista: Empeno[], termino: string): Empeno[] {
  const t = termino.trim().toLowerCase();
  if (!t) return lista;
  return lista.filter(
    (e) =>
      e.identificador.toLowerCase().includes(t) ||
      e.cliente.cedula.includes(t) ||
      e.cliente.nombre.toLowerCase().includes(t) ||
      e.tiquete.includes(t),
  );
}
